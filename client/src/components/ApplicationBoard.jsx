import { APPLICATION_STATUSES, STATUS_COLORS } from '../constants/applicationOptions';
import { ApplicationCard } from './ApplicationCard';

export function ApplicationBoard({
  applications,
  viewMode,
  onSelect,
  onEdit,
  onDelete,
  onStatusChange,
  onCreateNew,
}) {
  if (applications.length === 0) {
    return (
      <div className="empty-state">
        <h3>No matching applications found</h3>
        <p>Try adjusting your search/filters or add a new job application to your pipeline.</p>
        <button type="button" className="btn btn-primary" onClick={onCreateNew}>
          Add First Application
        </button>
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
