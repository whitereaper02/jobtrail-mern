import { useEffect, useState } from 'react';
import { ExternalLink, Plus, X } from 'lucide-react';
import { STATUS_COLORS, TIMELINE_TYPES } from '../constants/applicationOptions';

function formatDateTime(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function ApplicationDetailDrawer({
  application,
  onClose,
  onEdit,
  onAddTimeline,
}) {
  const [entryType, setEntryType] = useState('Note');
  const [summary, setSummary] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!application) return;
    setError('');
    setSummary('');

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [application, onClose]);

  if (!application) return null;

  const statusColors = STATUS_COLORS[application.status] || STATUS_COLORS.Applied;

  const handleAddEvent = async (e) => {
    e.preventDefault();
    if (!summary.trim()) {
      setError('Please enter a short summary before adding.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await onAddTimeline(application._id, {
        type: entryType,
        summary: summary.trim(),
      });
      setSummary('');
    } catch (err) {
      setError(err.message || 'Could not add timeline event.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Application details"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="drawer">
        <div className="modal-header">
          <div>
            <div className="card-company">{application.company}</div>
            <h2>{application.role}</h2>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-icon"
            onClick={onClose}
            aria-label="Close details"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="card-meta" style={{ marginBottom: 14 }}>
          <span
            className="badge"
            style={{
              backgroundColor: statusColors.bg,
              color: statusColors.text,
              border: `1px solid ${statusColors.border}`,
            }}
          >
            {application.status}
          </span>
          <span className="badge badge-neutral">
            {application.priority} Priority
          </span>
          <span className="badge badge-neutral">
            {application.workMode}
          </span>
        </div>

        <div className="drawer-meta-box">
          <div>
            <strong>Location:</strong> {application.location || 'Not specified'}
          </div>
          <div>
            <strong>Source:</strong> {application.source}
          </div>
          <div>
            <strong>Applied:</strong> {formatDateTime(application.appliedDate)}
          </div>
          <div>
            <strong>Follow-up:</strong> {formatDateTime(application.followUpDate)}
          </div>
          {(application.salaryMin !== undefined || application.salaryMax !== undefined) && (
            <div style={{ gridColumn: '1 / -1' }}>
              <strong>Compensation:</strong> {application.salaryMin ?? '?'} –{' '}
              {application.salaryMax ?? '?'}
            </div>
          )}
        </div>

        {application.notes && (
          <div style={{ marginBottom: 16 }}>
            <strong className="drawer-section-label">Notes</strong>
            <p className="drawer-notes">{application.notes}</p>
          </div>
        )}

        <div className="drawer-actions">
          <button type="button" className="btn btn-sm" onClick={() => onEdit(application)}>
            Edit Application
          </button>
          {application.jobUrl && (
            <a
              className="btn btn-sm"
              href={application.jobUrl}
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLink size={14} aria-hidden="true" />
              <span>Open Posting</span>
            </a>
          )}
        </div>

        <hr className="drawer-divider" />

        <h3 className="drawer-timeline-heading">Activity Timeline</h3>

        <form onSubmit={handleAddEvent} className="timeline-form">
          <div className="timeline-form-row">
            <select
              className="select timeline-type-select"
              aria-label="Timeline event type"
              value={entryType}
              onChange={(e) => setEntryType(e.target.value)}
            >
              {TIMELINE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            <input
              className="input"
              aria-label="Timeline event summary"
              placeholder="Add follow-up note…"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
            />
            <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
              <Plus size={14} aria-hidden="true" />
              <span>{submitting ? 'Adding…' : 'Log'}</span>
            </button>
          </div>
          {error && (
            <span className="field-error" role="alert">
              {error}
            </span>
          )}
        </form>

        <ul className="timeline-list">
          {(application.timeline || []).map((entry, idx) => (
            <li key={entry._id || idx} className="timeline-item">
              <div className="timeline-item-header">
                <strong>{entry.type}</strong>
                <span>{formatDateTime(entry.eventDate)}</span>
              </div>
              <p>{entry.summary}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
