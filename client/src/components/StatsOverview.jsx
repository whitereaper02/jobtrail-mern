import { Briefcase, CheckCircle2, Clock, Sparkles, TrendingUp } from 'lucide-react';
import {
  APPLICATION_STATUSES,
  STATUS_COLORS,
} from '../constants/applicationOptions';

export function StatsOverview({ stats, activeStatus, onSelectStatus }) {
  const safeStats = stats || {
    total: 0,
    activePipeline: 0,
    interviewCount: 0,
    offerCount: 0,
    overdueFollowUps: 0,
    interviewRate: 0,
    byStatus: {},
  };

  return (
    <section aria-label="Pipeline Summary" className="stats-wrapper">
      <div className="kpi-strip">
        <div className="kpi-item kpi-item-accent">
          <div className="kpi-icon-line">
            <Briefcase size={15} aria-hidden="true" />
            <span>Total Tracked</span>
          </div>
          <div className="kpi-value">{safeStats.total}</div>
          <div className="kpi-sub">{safeStats.activePipeline} active roles</div>
        </div>

        <div className="kpi-item">
          <div className="kpi-icon-line">
            <Sparkles size={15} aria-hidden="true" />
            <span>Interviews</span>
          </div>
          <div className="kpi-value">{safeStats.interviewCount}</div>
          <div className="kpi-sub">Active interview loops</div>
        </div>

        <div className="kpi-item">
          <div className="kpi-icon-line">
            <CheckCircle2 size={15} aria-hidden="true" />
            <span>Offers</span>
          </div>
          <div className="kpi-value">{safeStats.offerCount}</div>
          <div className="kpi-sub">Offers received</div>
        </div>

        <div className="kpi-item">
          <div className="kpi-icon-line">
            <TrendingUp size={15} aria-hidden="true" />
            <span>Conversion</span>
          </div>
          <div className="kpi-value">{safeStats.interviewRate}%</div>
          <div className="kpi-sub">Interview or offer rate</div>
        </div>

        <div className="kpi-item">
          <div className="kpi-icon-line">
            <Clock size={15} aria-hidden="true" />
            <span>Overdue</span>
          </div>
          <div className="kpi-value">{safeStats.overdueFollowUps}</div>
          <div className="kpi-sub">Roles needing follow-up</div>
        </div>
      </div>

      <div className="stage-strip" role="tablist" aria-label="Filter by stage">
        <button
          type="button"
          role="tab"
          aria-selected={activeStatus === 'All'}
          className={`stage-pill ${activeStatus === 'All' ? 'active' : ''}`}
          onClick={() => onSelectStatus('All')}
        >
          All Stages ({safeStats.total})
        </button>
        {APPLICATION_STATUSES.map((status) => {
          const colors = STATUS_COLORS[status];
          const count = safeStats.byStatus?.[status] || 0;
          const selected = activeStatus === status;
          return (
            <button
              key={status}
              type="button"
              role="tab"
              aria-selected={selected}
              className={`stage-pill ${selected ? 'active' : ''}`}
              style={{
                backgroundColor: colors.bg,
                color: colors.text,
                borderColor: colors.border,
              }}
              onClick={() => onSelectStatus(status)}
            >
              {status} ({count})
            </button>
          );
        })}
      </div>
    </section>
  );
}
