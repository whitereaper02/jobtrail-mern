import { useState } from 'react';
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
    <div className="drawer-backdrop" role="dialog" aria-modal="true" aria-label="Application details">
      <div className="drawer">
        <div className="modal-header">
          <div>
            <div className="card-company">{application.company}</div>
            <h2>{application.role}</h2>
          </div>
          <button type="button" className="btn btn-sm" onClick={onClose} aria-label="Close details">
            <X size={16} />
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
          <span className="badge" style={{ background: 'rgba(244, 237, 224, 0.12)', color: '#F4EDE0' }}>
            {application.priority} Priority
          </span>
          <span className="badge" style={{ background: 'rgba(244, 237, 224, 0.12)', color: '#F4EDE0' }}>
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
            <strong style={{ fontSize: '0.85rem', color: '#F4EDE0' }}>Notes</strong>
            <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: 'rgba(244, 237, 224, 0.82)' }}>
              {application.notes}
            </p>
          </div>
        )}

        <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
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
              <ExternalLink size={14} /> Open Posting
            </a>
          )}
        </div>

        <hr style={{ border: 'none', borderTop: '1px solid rgba(244, 237, 224, 0.14)', margin: '16px 0' }} />

        <h3 style={{ margin: '0 0 10px', fontSize: '0.96rem' }}>Activity Timeline</h3>

        <form onSubmit={handleAddEvent} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <select
              className="select"
              style={{ width: 140 }}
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
              placeholder="Add interview or follow-up note..."
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
            />
            <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
              <Plus size={14} /> Log
            </button>
          </div>
          {error && <span className="field-error">{error}</span>}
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
