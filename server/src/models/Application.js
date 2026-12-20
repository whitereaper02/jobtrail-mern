import mongoose from 'mongoose';
import {
  APPLICATION_PRIORITIES,
  APPLICATION_SOURCES,
  APPLICATION_STATUSES,
  TIMELINE_TYPES,
  WORK_MODES,
} from '../constants/application.js';

const timelineEntrySchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: TIMELINE_TYPES,
      default: 'Note',
    },
    summary: {
      type: String,
      required: [true, 'Timeline summary is required.'],
      trim: true,
      maxlength: [300, 'Timeline summary cannot exceed 300 characters.'],
    },
    eventDate: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const applicationSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, 'Company name is required.'],
      trim: true,
      maxlength: [100, 'Company name cannot exceed 100 characters.'],
    },
    role: {
      type: String,
      required: [true, 'Job role is required.'],
      trim: true,
      maxlength: [120, 'Job role cannot exceed 120 characters.'],
    },
    location: {
      type: String,
      trim: true,
      maxlength: [100, 'Location cannot exceed 100 characters.'],
      default: '',
    },
    workMode: {
      type: String,
      enum: {
        values: WORK_MODES,
        message: `Work mode must be one of: ${WORK_MODES.join(', ')}.`,
      },
      default: 'Remote',
    },
    status: {
      type: String,
      enum: {
        values: APPLICATION_STATUSES,
        message: `Status must be one of: ${APPLICATION_STATUSES.join(', ')}.`,
      },
      default: 'Applied',
    },
    priority: {
      type: String,
      enum: {
        values: APPLICATION_PRIORITIES,
        message: `Priority must be one of: ${APPLICATION_PRIORITIES.join(', ')}.`,
      },
      default: 'Medium',
    },
    source: {
      type: String,
      enum: {
        values: APPLICATION_SOURCES,
        message: `Source must be one of: ${APPLICATION_SOURCES.join(', ')}.`,
      },
      default: 'LinkedIn',
    },
    salaryMin: {
      type: Number,
      min: [0, 'Minimum salary cannot be negative.'],
    },
    salaryMax: {
      type: Number,
      min: [0, 'Maximum salary cannot be negative.'],
    },
    jobUrl: {
      type: String,
      trim: true,
      maxlength: [500, 'Job URL cannot exceed 500 characters.'],
      default: '',
    },
    appliedDate: {
      type: Date,
      default: Date.now,
    },
    followUpDate: {
      type: Date,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [2000, 'Notes cannot exceed 2000 characters.'],
      default: '',
    },
    timeline: {
      type: [timelineEntrySchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

applicationSchema.index({ status: 1, updatedAt: -1 });
applicationSchema.index({ company: 1, role: 1 });
applicationSchema.index({ followUpDate: 1 });

export const Application = mongoose.model('Application', applicationSchema);
