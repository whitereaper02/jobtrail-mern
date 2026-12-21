import { ArrowUpRight, RefreshCw, Sparkles } from 'lucide-react';

function formatMonthDay(value) {
  if (!value) return 'No date';
  return new Date(value).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

function getSpotlightApplications(applications) {
  if (!Array.isArray(applications) || applications.length === 0) return [];
  const active = applications.filter(
    (app) => app.status !== 'Rejected' && app.status !== 'Offer'
  );
  const pool = active.length > 0 ? active : applications;
  return [...pool]
    .sort((a, b) => {
      const aTime = a.followUpDate ? new Date(a.followUpDate).getTime() : Infinity;
      const bTime = b.followUpDate ? new Date(b.followUpDate).getTime() : Infinity;
      return aTime - bTime;
    })
    .slice(0, 2);
}

export function HeroShowcase({
  applications,
  stats,
  filters,
  viewMode,
  loading,
  hasLoadedOnce,
  onRefresh,
  onOpenCreate,
  onViewModeChange,
  onFilterChange,
  onSelectApplication,
}) {
  const spotlight = getSpotlightApplications(applications);
  const overdueCount = stats?.overdueFollowUps ?? 0;
  const isPipelineView =
    viewMode === 'grid' && !filters.overdue && filters.status === 'All';

  return (
    <section className="hero-panel" aria-label="JobTrail workspace header">
      <div className="hero-fluting" aria-hidden="true" />
      <div className="hero-glow" aria-hidden="true" />

      <div className="hero-inner">
        <header className="hero-topbar">
          <div className="hero-brand">
            <span className="hero-wave" aria-hidden="true">
              <svg width="24" height="16" viewBox="0 0 24 16" fill="none">
                <path
                  d="M2 10C5.5 4 8.5 4 12 8C15.5 12 18.5 12 22 6"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span className="hero-brand-name">JobTrail</span>
          </div>

          <nav className="nav-pill" aria-label="Filter and view mode controls">
            <button
              type="button"
              aria-pressed={isPipelineView}
              className={`nav-pill-item ${isPipelineView ? 'active' : ''}`}
              onClick={() => {
                onViewModeChange('grid');
                onFilterChange('overdue', false);
                onFilterChange('status', 'All');
              }}
            >
              <span className="nav-dot" aria-hidden="true" />
              Pipeline
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'board'}
              className={`nav-pill-item ${viewMode === 'board' ? 'active' : ''}`}
              onClick={() => onViewModeChange('board')}
            >
              <span className="nav-dot" aria-hidden="true" />
              Board
            </button>
            <button
              type="button"
              aria-pressed={filters.overdue}
              className={`nav-pill-item ${filters.overdue ? 'active' : ''}`}
              onClick={() => onFilterChange('overdue', !filters.overdue)}
            >
              <span className="nav-dot" aria-hidden="true" />
              Follow-ups
            </button>
            <button
              type="button"
              aria-pressed={filters.status === 'Interview'}
              className={`nav-pill-item ${filters.status === 'Interview' ? 'active' : ''}`}
              onClick={() =>
                onFilterChange(
                  'status',
                  filters.status === 'Interview' ? 'All' : 'Interview'
                )
              }
            >
              <span className="nav-dot" aria-hidden="true" />
              Interviews
            </button>
          </nav>

          <div className="hero-top-actions">
            <button
              type="button"
              className={`circle-cream-btn ${loading ? 'is-loading' : ''}`}
              onClick={onRefresh}
              disabled={loading}
              aria-label={loading ? 'Refreshing applications' : 'Refresh applications'}
              title="Refresh"
            >
              <RefreshCw size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="pill-glass-btn"
              onClick={onOpenCreate}
            >
              + New Role
            </button>
          </div>
        </header>

        <div className="hero-grid">
          <div className="hero-copy">
            <h1>
              Applications that move
              <br />
              like clockwork.
            </h1>
            <p className="hero-subtitle">
              Track every role from saved to offer. Clear stages, timely follow-ups,
              and interview notes in one calm pipeline.
            </p>
            <div className="hero-cta-row">
              <button
                type="button"
                className="btn-coral-pill"
                onClick={onOpenCreate}
              >
                <span>Add Application</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="btn-ghost-link"
                onClick={() =>
                  onViewModeChange(viewMode === 'grid' ? 'board' : 'grid')
                }
              >
                <span>{viewMode === 'grid' ? 'See Kanban board' : 'See grid view'}</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </button>
            </div>
          </div>

          <aside className="spotlight-card" aria-label="Upcoming pipeline highlights">
            <div className="spotlight-handle" aria-hidden="true" />
            <div className="spotlight-caption">
              <Sparkles size={13} aria-hidden="true" />
              <span>Active Pipeline · Next Check-ins</span>
            </div>

            {!hasLoadedOnce && loading ? (
              <div className="spotlight-rows" aria-busy="true" aria-label="Loading highlights">
                <div className="skeleton-spotlight-row shimmer" />
                <div className="skeleton-spotlight-row shimmer" />
              </div>
            ) : spotlight.length === 0 ? (
              <div className="spotlight-empty">
                Add your first application to preview upcoming follow-ups here.
              </div>
            ) : (
              <div className="spotlight-rows">
                {spotlight.map((item) => (
                  <div
                    key={item._id}
                    className="spotlight-item"
                    role="button"
                    tabIndex={0}
                    aria-label={`View ${item.company} (${item.status}) details`}
                    onClick={() => onSelectApplication(item)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectApplication(item);
                      }
                    }}
                  >
                    <div className="spotlight-item-top">
                      <strong>{item.company}</strong>
                      <span>{item.priority} priority</span>
                    </div>
                    <div className="spotlight-item-bottom">
                      <div>
                        <small>Applied</small>
                        <div className="spotlight-date">
                          {formatMonthDay(item.appliedDate)}
                        </div>
                      </div>
                      <span className="spotlight-stage-pill">{item.status}</span>
                      <div style={{ textAlign: 'right' }}>
                        <small>Follow-up</small>
                        <div className="spotlight-date">
                          {formatMonthDay(item.followUpDate)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              className="spotlight-footer-pill"
              aria-live="polite"
              aria-pressed={filters.overdue}
              onClick={() => onFilterChange('overdue', !filters.overdue)}
            >
              {overdueCount > 0
                ? `${overdueCount} overdue follow-up${overdueCount > 1 ? 's' : ''} ready`
                : `${stats?.activePipeline ?? 0} active application${(stats?.activePipeline ?? 0) === 1 ? '' : 's'} in progress`}
            </button>
          </aside>
        </div>
      </div>
    </section>
  );
}
