import * as applicationService from '../services/applicationService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getApplications = asyncHandler(async (req, res) => {
  const result = await applicationService.listApplications(req.query);
  res.json({
    success: true,
    data: result.items,
    pagination: result.pagination,
  });
});

export const getStats = asyncHandler(async (req, res) => {
  const stats = await applicationService.getApplicationStats();
  res.json({
    success: true,
    data: stats,
  });
});

export const getApplication = asyncHandler(async (req, res) => {
  const application = await applicationService.getApplicationById(req.params.id);
  res.json({
    success: true,
    data: application,
  });
});

export const createApplication = asyncHandler(async (req, res) => {
  const created = await applicationService.createApplication(req.body);
  res.status(201).json({
    success: true,
    message: 'Application created successfully.',
    data: created,
  });
});

export const updateApplication = asyncHandler(async (req, res) => {
  const updated = await applicationService.updateApplication(req.params.id, req.body);
  res.json({
    success: true,
    message: 'Application updated successfully.',
    data: updated,
  });
});

export const patchApplicationStatus = asyncHandler(async (req, res) => {
  const updated = await applicationService.updateApplicationStatus(
    req.params.id,
    req.body?.status
  );
  res.json({
    success: true,
    message: 'Application stage updated.',
    data: updated,
  });
});

export const postTimelineEntry = asyncHandler(async (req, res) => {
  const updated = await applicationService.addTimelineEntry(req.params.id, req.body || {});
  res.status(201).json({
    success: true,
    message: 'Timeline event added.',
    data: updated,
  });
});

export const deleteApplication = asyncHandler(async (req, res) => {
  await applicationService.deleteApplication(req.params.id);
  res.json({
    success: true,
    message: 'Application deleted successfully.',
  });
});
