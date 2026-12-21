import { APPLICATION_STATUSES, STATUS_COLORS } from '../constants/applicationOptions';
import { ApplicationCard } from './ApplicationCard';

export function ApplicationBoard({
  applications,
  viewMode,
  loading,
  hasActiveFilters,
  onClearFilters,
  onSelect,
  onEdit,
  onDelete,
  onStatusChange,
  onCreateNew,
}) {
  if (loading && applications.length === 0) {
    return (
      <div className="cards-grid" aria-busy="true" aria-label="Loading applications">
        {[0, 1, 2, 3, 4, 5].map((index) => (
          <div key={index} className="app-card skeleton-card" aria-hidden="true">
            <div className="skeleton-line skeleton-xs shimmer" />
            <div className="skeleton-line skeleton-lg shimmer" />
            <div className="skeleton-row">
              <div className="skeleton-pill shimmer" />
              <div className="skeleton-line skeleton-md shimmer" />
            </div>
            <div className="skeleton-footer">
              <div className="skeleton-pill shimmer" />
              <div className="skeleton-actions shimmer" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (applications.length === 0) {
    return (
      <div className="empty-state">
        <h3>
          {hasActiveFilters
            ? 'No applications match these filters'
            : 'No applications tracked yet'}
        </h3>
        <p>
          {hasActiveFilters
            ? 'Clear your active search or filters to see your full pipeline again.'
            : 'Every role you save will appear here with stage tracking, follow-up dates, and an activity timeline.'}
        </p>
        <div className="empty-state-actions">
          {hasActiveFilters && (
            <button type="button" className="btn" onClick={onClearFilters}>
              Clear filters
            </button>
          )}
          <button type="button" className="btn btn-primary" onClick={onCreateNew}>
            {hasActiveFilters ? 'Add Application' : 'Add First Application'}
          </button>
        </div>
      </div>
    );
  }

  if (viewMode === 'board') {
    return (
      <div className="kanban-board">
        {APPLICATION_STATUSES.map((status) => {
          const columnItems = applications.filter((item) => item.status === status);
          const colors = STATUS_COLORS[status];
          return (
            <div key={status} className="kanban-column">
              <div className="kanban-column-header">
                <span style={{ color: colors.text }}>{status}</span>
                <span className="badge" style={{ backgroundColor: colors.bg, color: colors.text }}>
                  {columnItems.length}
                </span>
              </div>
              <div className="kanban-stack">
                {columnItems.map((item) => (
                  <ApplicationCard
                    key={item._id}
                    application={item}
                    compact
                    onSelect={onSelect}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onStatusChange={onStatusChange}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="cards-grid">
      {applications.map((item) => (
        <ApplicationCard
          key={item._id}
          application={item}
          onSelect={onSelect}
          onEdit={onEdit}
          onDelete={onDelete}
          onStatusChange={onStatusChange}
        />
      ))}
    </div>
  );
}
