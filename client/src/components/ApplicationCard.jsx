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
        <div>
          <div className="card-company">{application.company}</div>
          <h3 className="card-role">
            <button
              type="button"
              onClick={() => onSelect(application)}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                textAlign: 'left',
                font: 'inherit',
                color: 'inherit',
                cursor: 'pointer',
              }}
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
            <MapPin size={13} />
            {application.location || application.workMode} ({application.workMode})
          </span>

          {followUpLabel && (
            <span className={`card-meta-item ${overdue ? 'overdue-tag' : ''}`}>
              <Calendar size={13} />
              {overdue ? `Overdue (${followUpLabel})` : `Follow-up ${followUpLabel}`}
            </span>
          )}
        </div>
      )}

      {compact && followUpLabel && (
        <div className="card-meta">
          <span className={`card-meta-item ${overdue ? 'overdue-tag' : ''}`}>
            <Calendar size={13} />
            {overdue ? `Overdue (${followUpLabel})` : `Follow-up ${followUpLabel}`}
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
              className="btn btn-sm"
              href={application.jobUrl}
              target="_blank"
              rel="noreferrer"
              title="Open job posting"
            >
              <ExternalLink size={14} />
            </a>
          )}
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => onEdit(application)}
            aria-label={`Edit ${application.company}`}
            title="Edit application"
          >
            <Pencil size={14} />
          </button>
          <button
            type="button"
            className="btn btn-sm btn-danger"
            onClick={() => onDelete(application)}
            aria-label={`Delete ${application.company}`}
            title="Delete application"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </article>
  );
}
