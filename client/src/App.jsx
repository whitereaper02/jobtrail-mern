import { useCallback, useEffect, useState } from 'react';
import {
  addTimelineEntry,
  createApplication,
  deleteApplication,
  fetchApplications,
  fetchApplicationStats,
  updateApplication,
  updateApplicationStatus,
} from './api/applicationsApi';
import { HeroShowcase } from './components/HeroShowcase';
import { StatsOverview } from './components/StatsOverview';
import { FilterToolbar } from './components/FilterToolbar';
import { ApplicationBoard } from './components/ApplicationBoard';
import { ApplicationFormModal } from './components/ApplicationFormModal';
import { ApplicationDetailDrawer } from './components/ApplicationDetailDrawer';

const DEFAULT_FILTERS = {
  q: '',
  status: 'All',
  priority: 'All',
  workMode: 'All',
  sort: 'newest',
  overdue: false,
};

export default function App() {
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [toast, setToast] = useState(null);

  const hasActiveFilters =
    filters.q.trim() !== '' ||
    filters.status !== 'All' ||
    filters.priority !== 'All' ||
    filters.workMode !== 'All' ||
    filters.overdue;

  const showToast = useCallback((message, isError = false) => {
    setToast({ message, isError });
    window.setTimeout(() => {
      setToast((current) => (current?.message === message ? null : current));
    }, 3200);
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [listRes, statsRes] = await Promise.all([
        fetchApplications({
          q: filters.q,
          status: filters.status,
          priority: filters.priority,
          workMode: filters.workMode,
          sort: filters.sort,
          overdue: filters.overdue ? 'true' : undefined,
        }),
        fetchApplicationStats(),
      ]);

      setApplications(listRes.data || []);
      setStats(statsRes.data || null);
    } catch (err) {
      setError(
        err.message || 'Unable to reach the JobTrail API. Ensure the backend server is running.'
      );
    } finally {
      setLoading(false);
      setHasLoadedOnce(true);
    }
  }, [filters]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadData();
    }, 150);
    return () => window.clearTimeout(timer);
  }, [loadData]);

  const handleFilterChange = (name, value) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleClearFilters = () => {
    setFilters(DEFAULT_FILTERS);
  };

  const handleOpenCreate = () => {
    setEditingItem(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setSelectedItem(null);
    setEditingItem(item);
    setModalOpen(true);
  };

  const handleFormSubmit = async (payload) => {
    setIsSubmitting(true);
    try {
      if (editingItem) {
        await updateApplication(editingItem._id, payload);
        showToast(`Updated ${payload.company} (${payload.role}).`);
      } else {
        await createApplication(payload);
        showToast(`Added ${payload.company} to pipeline.`);
      }
      setModalOpen(false);
      setEditingItem(null);
      await loadData();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusChange = async (id, nextStatus) => {
    try {
      const res = await updateApplicationStatus(id, nextStatus);
      if (selectedItem?._id === id) {
        setSelectedItem(res.data);
      }
      showToast(`Moved application to '${nextStatus}'.`);
      await loadData();
    } catch (err) {
      showToast(err.message || 'Failed to update stage.', true);
    }
  };

  const handleDelete = async (item) => {
    const confirmed = window.confirm(
      `Delete application for ${item.role} at ${item.company}?`
    );
    if (!confirmed) return;

    try {
      await deleteApplication(item._id);
      if (selectedItem?._id === item._id) {
        setSelectedItem(null);
      }
      showToast(`Deleted ${item.company} application.`);
      await loadData();
    } catch (err) {
      showToast(err.message || 'Failed to delete application.', true);
    }
  };

  const handleAddTimeline = async (id, entry) => {
    const res = await addTimelineEntry(id, entry);
    setSelectedItem(res.data);
    showToast('Timeline event logged.');
    await loadData();
  };

  return (
    <div className="page-canvas">
      <div className="app-shell">
        <HeroShowcase
          applications={applications}
          stats={stats}
          filters={filters}
          viewMode={viewMode}
          loading={loading}
          hasLoadedOnce={hasLoadedOnce}
          onRefresh={loadData}
          onOpenCreate={handleOpenCreate}
          onViewModeChange={setViewMode}
          onFilterChange={handleFilterChange}
          onSelectApplication={setSelectedItem}
        />

        <StatsOverview
          stats={stats}
          activeStatus={filters.status}
          onSelectStatus={(status) => handleFilterChange('status', status)}
        />

        <FilterToolbar
          filters={filters}
          onFilterChange={handleFilterChange}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />

        {error && (
          <div className="alert-error alert-with-action" role="alert">
            <span>
              <strong>Connection issue:</strong> {error}
            </span>
            <button type="button" className="btn btn-sm" onClick={loadData}>
              Retry
            </button>
          </div>
        )}

        <ApplicationBoard
          applications={applications}
          viewMode={viewMode}
          loading={loading}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={handleClearFilters}
          onSelect={setSelectedItem}
          onEdit={handleOpenEdit}
          onDelete={handleDelete}
          onStatusChange={handleStatusChange}
          onCreateNew={handleOpenCreate}
        />

        <ApplicationFormModal
          isOpen={modalOpen}
          initialData={editingItem}
          isSubmitting={isSubmitting}
          onClose={() => {
            setModalOpen(false);
            setEditingItem(null);
          }}
          onSubmit={handleFormSubmit}
        />

        <ApplicationDetailDrawer
          application={selectedItem}
          onClose={() => setSelectedItem(null)}
          onEdit={handleOpenEdit}
          onAddTimeline={handleAddTimeline}
        />

        {toast && (
          <div className={`toast ${toast.isError ? 'error' : ''}`} role="status">
            {toast.message}
          </div>
        )}
      </div>
    </div>
  );
}
