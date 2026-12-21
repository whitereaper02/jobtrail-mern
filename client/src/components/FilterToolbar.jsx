import { Columns3, LayoutGrid, Search } from 'lucide-react';
import {
  APPLICATION_PRIORITIES,
  APPLICATION_STATUSES,
  SORT_OPTIONS,
  WORK_MODES,
} from '../constants/applicationOptions';

export function FilterToolbar({ filters, onFilterChange, viewMode, onViewModeChange }) {
  return (
    <div className="toolbar">
      <div className="search-box">
        <Search size={16} aria-hidden="true" />
        <input
          type="search"
          className="input"
          aria-label="Search applications"
          placeholder="Search company, role, or location…"
          value={filters.q}
          onChange={(e) => onFilterChange('q', e.target.value)}
        />
      </div>

      <select
        className="select"
        aria-label="Filter by status"
        value={filters.status}
        onChange={(e) => onFilterChange('status', e.target.value)}
      >
        <option value="All">All Statuses</option>
        {APPLICATION_STATUSES.map((status) => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </select>

      <select
        className="select"
        aria-label="Filter by priority"
        value={filters.priority}
        onChange={(e) => onFilterChange('priority', e.target.value)}
      >
        <option value="All">All Priorities</option>
        {APPLICATION_PRIORITIES.map((priority) => (
          <option key={priority} value={priority}>
            {priority} Priority
          </option>
        ))}
      </select>

      <select
        className="select"
        aria-label="Filter by work mode"
        value={filters.workMode}
        onChange={(e) => onFilterChange('workMode', e.target.value)}
      >
        <option value="All">All Work Modes</option>
        {WORK_MODES.map((mode) => (
          <option key={mode} value={mode}>
            {mode}
          </option>
        ))}
      </select>

      <select
        className="select"
        aria-label="Sort applications"
        value={filters.sort}
        onChange={(e) => onFilterChange('sort', e.target.value)}
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      <label className="checkbox-pill">
        <input
          type="checkbox"
          checked={filters.overdue}
          onChange={(e) => onFilterChange('overdue', e.target.checked)}
        />
        Overdue only
      </label>

      <div className="view-toggle" role="group" aria-label="View mode">
        <button
          type="button"
          aria-pressed={viewMode === 'grid'}
          className={viewMode === 'grid' ? 'active' : ''}
          onClick={() => onViewModeChange('grid')}
        >
          <LayoutGrid size={14} aria-hidden="true" />
          <span>Grid</span>
        </button>
        <button
          type="button"
          aria-pressed={viewMode === 'board'}
          className={viewMode === 'board' ? 'active' : ''}
          onClick={() => onViewModeChange('board')}
        >
          <Columns3 size={14} aria-hidden="true" />
          <span>Board</span>
        </button>
      </div>
    </div>
  );
}
