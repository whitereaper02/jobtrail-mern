import { Application } from '../models/Application.js';
import {
  ACTIVE_STATUSES,
  APPLICATION_STATUSES,
  WORK_MODES,
} from '../constants/application.js';
import { ApiError } from '../utils/ApiError.js';
import { escapeRegex, validateApplicationPayload } from '../utils/validators.js';

const SORT_MAP = {
  newest: { updatedAt: -1, createdAt: -1 },
  oldest: { createdAt: 1 },
  followUp: { followUpDate: 1, updatedAt: -1 },
  company: { company: 1, role: 1 },
};

const ALLOWED_FIELDS = [
  'company',
  'role',
  'location',
  'workMode',
  'status',
  'priority',
  'source',
  'salaryMin',
  'salaryMax',
  'jobUrl',
  'appliedDate',
  'followUpDate',
  'notes',
];

function sanitizePayload(payload) {
  const clean = {};
  for (const field of ALLOWED_FIELDS) {
    if (payload[field] !== undefined) {
      if ((field === 'salaryMin' || field === 'salaryMax') && payload[field] === '') {
        clean[field] = undefined;
      } else if (
        (field === 'appliedDate' || field === 'followUpDate') &&
        payload[field] === ''
      ) {
        clean[field] = undefined;
      } else {
        clean[field] = payload[field];
      }
    }
  }
  return clean;
}

/**
 * Lists applications matching search, filter, sort, and pagination parameters.
 */
export async function listApplications(query = {}) {
  const filter = {};

  if (query.status && query.status !== 'All') {
    filter.status = query.status;
  }

  if (query.priority && query.priority !== 'All') {
    filter.priority = query.priority;
  }

  if (query.workMode && query.workMode !== 'All') {
    filter.workMode = query.workMode;
  }

  if (query.overdue === 'true') {
    filter.followUpDate = { $lt: new Date() };
    filter.status = { $nin: ['Offer', 'Rejected'] };
  }

  if (query.q && query.q.trim()) {
    const regex = new RegExp(escapeRegex(query.q.trim()), 'i');
    filter.$or = [{ company: regex }, { role: regex }, { location: regex }];
  }

  const sort = SORT_MAP[query.sort] || SORT_MAP.newest;
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(query.limit, 10) || 50));
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Application.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    Application.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

/**
 * Computes pipeline summary metrics and breakdowns using MongoDB aggregation.
 */
export async function getApplicationStats() {
  const now = new Date();

  const [summary] = await Application.aggregate([
    {
      $facet: {
        totals: [
          {
            $group: {
              _id: null,
              total: { $sum: 1 },
              activePipeline: {
                $sum: { $cond: [{ $in: ['$status', ACTIVE_STATUSES] }, 1, 0] },
              },
              interviewStageOrOffer: {
                $sum: {
                  $cond: [{ $in: ['$status', ['Interview', 'Offer']] }, 1, 0],
                },
              },
              offerCount: {
                $sum: { $cond: [{ $eq: ['$status', 'Offer'] }, 1, 0] },
              },
              overdueFollowUps: {
                $sum: {
                  $cond: [
                    {
                      $and: [
                        { $ne: ['$followUpDate', null] },
                        { $lt: ['$followUpDate', now] },
                        { $not: [{ $in: ['$status', ['Offer', 'Rejected']] }] },
                      ],
                    },
                    1,
                    0,
                  ],
                },
              },
            },
          },
        ],
        byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
        byWorkMode: [{ $group: { _id: '$workMode', count: { $sum: 1 } } }],
      },
    },
  ]);

  const totals = summary?.totals?.[0] || {
    total: 0,
    activePipeline: 0,
    interviewStageOrOffer: 0,
    offerCount: 0,
    overdueFollowUps: 0,
  };

  const byStatus = Object.fromEntries(APPLICATION_STATUSES.map((status) => [status, 0]));
  for (const row of summary?.byStatus || []) {
    if (row._id in byStatus) byStatus[row._id] = row.count;
  }

  const byWorkMode = Object.fromEntries(WORK_MODES.map((mode) => [mode, 0]));
  for (const row of summary?.byWorkMode || []) {
    if (row._id in byWorkMode) byWorkMode[row._id] = row.count;
  }

  const interviewRate =
    totals.total > 0
      ? Math.round((totals.interviewStageOrOffer / totals.total) * 100)
      : 0;

  return {
    total: totals.total,
    activePipeline: totals.activePipeline,
    interviewCount: byStatus.Interview,
    offerCount: totals.offerCount,
    overdueFollowUps: totals.overdueFollowUps,
    interviewRate,
    byStatus,
    byWorkMode,
  };
}

/**
 * Retrieves a single application document by ID or throws 404.
 */
export async function getApplicationById(id) {
  const application = await Application.findById(id);
  if (!application) {
    throw new ApiError(404, 'Application not found.');
  }
  return application;
}

/**
 * Creates a new job application and records its initial timeline event.
 */
export async function createApplication(payload) {
  validateApplicationPayload(payload, { isPartial: false });
  const data = sanitizePayload(payload);

  const initialStatus = data.status || 'Applied';
  data.timeline = [
    {
      type: 'StatusChange',
      summary: `Application created in '${initialStatus}' stage.`,
      eventDate: new Date(),
    },
  ];

  const created = await Application.create(data);
  return created;
}

/**
 * Updates an application by ID, appending a timeline entry if the status changed.
 */
export async function updateApplication(id, payload) {
  const existing = await getApplicationById(id);

  const mergedSalaries = {
    ...payload,
    salaryMin: payload.salaryMin !== undefined ? payload.salaryMin : existing.salaryMin,
    salaryMax: payload.salaryMax !== undefined ? payload.salaryMax : existing.salaryMax,
  };
  validateApplicationPayload(mergedSalaries, { isPartial: true });

  const previousStatus = existing.status;
  const clean = sanitizePayload(payload);

  for (const [key, value] of Object.entries(clean)) {
    existing.set(key, value);
  }

  if (clean.status && clean.status !== previousStatus) {
    existing.timeline.unshift({
      type: 'StatusChange',
      summary: `Stage changed from '${previousStatus}' to '${clean.status}'.`,
      eventDate: new Date(),
    });
  }

  await existing.save();
  return existing;
}

/**
 * Performs a quick stage transition and logs the transition in the timeline.
 */
export async function updateApplicationStatus(id, status) {
  if (!APPLICATION_STATUSES.includes(status)) {
    throw new ApiError(
      400,
      `Invalid status '${status}'. Allowed values: ${APPLICATION_STATUSES.join(', ')}.`
    );
  }

  const existing = await getApplicationById(id);
  if (existing.status === status) {
    return existing;
  }

  const previousStatus = existing.status;
  existing.status = status;
  existing.timeline.unshift({
    type: 'StatusChange',
    summary: `Stage changed from '${previousStatus}' to '${status}'.`,
    eventDate: new Date(),
  });

  await existing.save();
  return existing;
}

/**
 * Appends a note, follow-up, or interview event to an application's timeline.
 */
export async function addTimelineEntry(id, { type = 'Note', summary, eventDate }) {
  if (typeof summary !== 'string' || !summary.trim()) {
    throw new ApiError(400, 'Validation failed.', [
      { field: 'summary', message: 'Timeline summary is required.' },
    ]);
  }

  const existing = await getApplicationById(id);
  existing.timeline.unshift({
    type,
    summary: summary.trim(),
    eventDate: eventDate ? new Date(eventDate) : new Date(),
  });

  await existing.save();
  return existing;
}

/**
 * Deletes an application by ID.
 */
export async function deleteApplication(id) {
  const deleted = await Application.findByIdAndDelete(id);
  if (!deleted) {
    throw new ApiError(404, 'Application not found.');
  }
  return deleted;
}
