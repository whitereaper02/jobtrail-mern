import { ArrowUpRight, RefreshCw, Sparkles } from 'lucide-react';

function formatMonthDay(value) {
  if (!value) return 'TBD';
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
  onRefresh,
  onOpenCreate,
  onViewModeChange,
  onFilterChange,
  onSelectApplication,
}) {
  const spotlight = getSpotlightApplications(applications);
  const overdueCount = stats?.overdueFollowUps ?? 0;

  return (
    <section className="hero-panel" aria-label="JobTrail Workspace Header">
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

          <nav className="nav-pill" aria-label="Workspace views">
            <button
              type="button"
              className={`nav-pill-item ${
                viewMode === 'grid' && !filters.overdue && filters.status === 'All'
                  ? 'active'
                  : ''
              }`}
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
              className={`nav-pill-item ${viewMode === 'board' ? 'active' : ''}`}
              onClick={() => onViewModeChange('board')}
            >
              <span className="nav-dot" aria-hidden="true" />
              Board
            </button>
            <button
              type="button"
              className={`nav-pill-item ${filters.overdue ? 'active' : ''}`}
              onClick={() => onFilterChange('overdue', !filters.overdue)}
            >
              <span className="nav-dot" aria-hidden="true" />
              Follow-ups
            </button>
            <button
              type="button"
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
              className="circle-cream-btn"
              onClick={onRefresh}
              disabled={loading}
              aria-label="Refresh applications"
              title="Refresh"
            >
              <RefreshCw size={16} />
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
                Add Application <ArrowUpRight size={16} />
              </button>
              <button
                type="button"
                className="btn-ghost-link"
                onClick={() =>
                  onViewModeChange(viewMode === 'grid' ? 'board' : 'grid')
                }
              >
                {viewMode === 'grid' ? 'See Kanban board' : 'See grid view'}{' '}
                <ArrowUpRight size={15} />
              </button>
            </div>
          </div>

          <aside className="spotlight-card" aria-label="Upcoming Pipeline Highlights">
            <div className="spotlight-handle" aria-hidden="true" />
            <div className="spotlight-caption">
              <Sparkles size={13} />
              <span>Active Pipeline • Next Check-ins</span>
            </div>

            {spotlight.length === 0 ? (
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
              onClick={() => onFilterChange('overdue', !filters.overdue)}
            >
              {overdueCount > 0
                ? `${overdueCount} overdue follow-up${overdueCount > 1 ? 's' : ''} ready`
                : `${stats?.activePipeline ?? 0} active applications in progress`}
            </button>
          </aside>
        </div>
      </div>
    </section>
  );
}
