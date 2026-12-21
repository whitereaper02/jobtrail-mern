import { Calendar, ExternalLink, MapPin, Pencil, Trash2 } from 'lucide-react';
import {
  APPLICATION_STATUSES,
  PRIORITY_COLORS,
  STATUS_COLORS,
} from '../constants/applicationOptions';

function formatShortDate(value) {
  if (!value) return null;
  return new Date(value).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

function isOverdue(application) {
  if (!application.followUpDate) return false;
  if (application.status === 'Offer' || application.status === 'Rejected') return false;
  return new Date(application.followUpDate) < new Date();
}

export function ApplicationCard({
  application,
  onSelect,
  onEdit,
  onDelete,
  onStatusChange,
  compact = false,
}) {
  const statusStyle = STATUS_COLORS[application.status] || STATUS_COLORS.Applied;
  const priorityStyle =
    PRIORITY_COLORS[application.priority] || PRIORITY_COLORS.Medium;
  const overdue = isOverdue(application);
  const followUpLabel = formatShortDate(application.followUpDate);

  return (
    <article className="app-card">
      <div className="card-top">
        <div className="card-heading">
          <div className="card-company">{application.company}</div>
          <h3 className="card-role">
            <button
              type="button"
              className="card-role-btn"
              onClick={() => onSelect(application)}
            >
              {application.role}
            </button>
          </h3>
        </div>

        <span
          className="badge"
          style={{
            backgroundColor: priorityStyle.bg,
            color: priorityStyle.text,
          }}
        >
          {application.priority}
        </span>
      </div>

      {!compact && (
        <div className="card-meta">
          <span
            className="badge"
            style={{
              backgroundColor: statusStyle.bg,
              color: statusStyle.text,
              border: `1px solid ${statusStyle.border}`,
            }}
          >
            {application.status}
          </span>

          <span className="card-meta-item">
            <MapPin size={13} aria-hidden="true" />
            <span>
              {application.location || application.workMode} ({application.workMode})
            </span>
          </span>

          {followUpLabel && (
            <span className={`card-meta-item ${overdue ? 'overdue-tag' : ''}`}>
              <Calendar size={13} aria-hidden="true" />
              <span>
                {overdue ? `Overdue (${followUpLabel})` : `Follow-up ${followUpLabel}`}
              </span>
            </span>
          )}
        </div>
      )}

      {compact && followUpLabel && (
        <div className="card-meta">
          <span className={`card-meta-item ${overdue ? 'overdue-tag' : ''}`}>
            <Calendar size={13} aria-hidden="true" />
            <span>
              {overdue ? `Overdue (${followUpLabel})` : `Follow-up ${followUpLabel}`}
            </span>
          </span>
        </div>
      )}

      <div className="card-actions">
        <select
          className="select"
          aria-label={`Change stage for ${application.company}`}
          value={application.status}
          onChange={(e) => onStatusChange(application._id, e.target.value)}
        >
          {APPLICATION_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        <div className="icon-actions">
          {application.jobUrl && (
            <a
              className="btn btn-sm btn-icon"
              href={application.jobUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={`Open job posting for ${application.company}`}
              title="Open job posting"
            >
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          )}
          <button
            type="button"
            className="btn btn-sm btn-icon"
            onClick={() => onEdit(application)}
            aria-label={`Edit ${application.company}`}
            title="Edit application"
          >
            <Pencil size={14} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="btn btn-sm btn-icon btn-danger"
            onClick={() => onDelete(application)}
            aria-label={`Delete ${application.company}`}
            title="Delete application"
          >
            <Trash2 size={14} aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
