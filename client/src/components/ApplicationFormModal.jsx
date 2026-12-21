import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import {
  APPLICATION_PRIORITIES,
  APPLICATION_SOURCES,
  APPLICATION_STATUSES,
  WORK_MODES,
} from '../constants/applicationOptions';

const INITIAL_FORM = {
  company: '',
  role: '',
  location: '',
  workMode: 'Remote',
  status: 'Applied',
  priority: 'Medium',
  source: 'LinkedIn',
  salaryMin: '',
  salaryMax: '',
  jobUrl: '',
  appliedDate: new Date().toISOString().slice(0, 10),
  followUpDate: '',
  notes: '',
};

function toDateInput(value) {
  if (!value) return '';
  return new Date(value).toISOString().slice(0, 10);
}

export function ApplicationFormModal({
  isOpen,
  initialData,
  isSubmitting,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const companyInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    setFieldErrors({});
    setSubmitError('');

    if (initialData) {
      setForm({
        company: initialData.company || '',
        role: initialData.role || '',
        location: initialData.location || '',
        workMode: initialData.workMode || 'Remote',
        status: initialData.status || 'Applied',
        priority: initialData.priority || 'Medium',
        source: initialData.source || 'LinkedIn',
        salaryMin: initialData.salaryMin ?? '',
        salaryMax: initialData.salaryMax ?? '',
        jobUrl: initialData.jobUrl || '',
        appliedDate: toDateInput(initialData.appliedDate),
        followUpDate: toDateInput(initialData.followUpDate),
        notes: initialData.notes || '',
      });
    } else {
      setForm({
        ...INITIAL_FORM,
        appliedDate: new Date().toISOString().slice(0, 10),
      });
    }

    const focusTimer = window.setTimeout(() => {
      companyInputRef.current?.focus();
    }, 0);

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, initialData, onClose]);

  if (!isOpen) return null;

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const validateClientSide = () => {
    const errors = {};
    if (!form.company.trim()) errors.company = 'Company name is required.';
    if (!form.role.trim()) errors.role = 'Job role is required.';

    if (form.jobUrl.trim()) {
      try {
        const parsed = new URL(form.jobUrl.trim());
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          errors.jobUrl = 'URL must start with http:// or https://.';
        }
      } catch {
        errors.jobUrl = 'Please enter a valid URL (including https://).';
      }
    }

    const min = form.salaryMin === '' ? null : Number(form.salaryMin);
    const max = form.salaryMax === '' ? null : Number(form.salaryMax);
    if (min !== null && min < 0) errors.salaryMin = 'Minimum salary cannot be negative.';
    if (max !== null && max < 0) errors.salaryMax = 'Maximum salary cannot be negative.';
    if (min !== null && max !== null && min > max) {
      errors.salaryMax = 'Maximum salary must be >= minimum salary.';
    }

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    const errors = validateClientSide();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    try {
      await onSubmit({
        ...form,
        company: form.company.trim(),
        role: form.role.trim(),
        location: form.location.trim(),
        jobUrl: form.jobUrl.trim(),
        notes: form.notes.trim(),
        salaryMin: form.salaryMin === '' ? undefined : Number(form.salaryMin),
        salaryMax: form.salaryMax === '' ? undefined : Number(form.salaryMax),
        appliedDate: form.appliedDate || undefined,
        followUpDate: form.followUpDate || undefined,
      });
    } catch (error) {
      setSubmitError(error.message || 'Unable to save application.');
      if (Array.isArray(error.errors) && error.errors.length > 0) {
        const serverMap = {};
        error.errors.forEach((item) => {
          if (item.field) serverMap[item.field] = item.message;
        });
        setFieldErrors(serverMap);
      }
    }
  };

  return (
    <div
      className="backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <div className="modal-header">
          <h2 id="modal-title">
            {initialData ? 'Edit Job Application' : 'Add Job Application'}
          </h2>
          <button
            type="button"
            className="btn btn-sm btn-icon"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        {submitError && (
          <div className="alert-error" role="alert">
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="company">Company *</label>
              <input
                ref={companyInputRef}
                id="company"
                autoComplete="organization"
                className="input"
                aria-invalid={Boolean(fieldErrors.company)}
                value={form.company}
                onChange={(e) => updateField('company', e.target.value)}
                placeholder="e.g. Stripe"
              />
              {fieldErrors.company && (
                <span className="field-error" role="alert">
                  {fieldErrors.company}
                </span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="role">Role *</label>
              <input
                id="role"
                autoComplete="organization-title"
                className="input"
                aria-invalid={Boolean(fieldErrors.role)}
                value={form.role}
                onChange={(e) => updateField('role', e.target.value)}
                placeholder="e.g. Full-Stack Engineer"
              />
              {fieldErrors.role && (
                <span className="field-error" role="alert">
                  {fieldErrors.role}
                </span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="status">Stage</label>
              <select
                id="status"
                className="select"
                value={form.status}
                onChange={(e) => updateField('status', e.target.value)}
              >
                {APPLICATION_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="priority">Priority</label>
              <select
                id="priority"
                className="select"
                value={form.priority}
                onChange={(e) => updateField('priority', e.target.value)}
              >
                {APPLICATION_PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="workMode">Work Mode</label>
              <select
                id="workMode"
                className="select"
                value={form.workMode}
                onChange={(e) => updateField('workMode', e.target.value)}
              >
                {WORK_MODES.map((mode) => (
                  <option key={mode} value={mode}>
                    {mode}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="source">Source</label>
              <select
                id="source"
                className="select"
                value={form.source}
                onChange={(e) => updateField('source', e.target.value)}
              >
                {APPLICATION_SOURCES.map((source) => (
                  <option key={source} value={source}>
                    {source}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="location">Location</label>
              <input
                id="location"
                autoComplete="address-level2"
                className="input"
                value={form.location}
                onChange={(e) => updateField('location', e.target.value)}
                placeholder="e.g. Bengaluru, IN"
              />
            </div>

            <div className="form-field">
              <label htmlFor="jobUrl">Job Posting URL</label>
              <input
                id="jobUrl"
                type="url"
                autoComplete="url"
                className="input"
                aria-invalid={Boolean(fieldErrors.jobUrl)}
                value={form.jobUrl}
                onChange={(e) => updateField('jobUrl', e.target.value)}
                placeholder="https://…"
              />
              {fieldErrors.jobUrl && (
                <span className="field-error" role="alert">
                  {fieldErrors.jobUrl}
                </span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="salaryMin">Min Compensation</label>
              <input
                id="salaryMin"
                type="number"
                inputMode="numeric"
                min="0"
                className="input"
                aria-invalid={Boolean(fieldErrors.salaryMin)}
                value={form.salaryMin}
                onChange={(e) => updateField('salaryMin', e.target.value)}
                placeholder="e.g. 24"
              />
              {fieldErrors.salaryMin && (
                <span className="field-error" role="alert">
                  {fieldErrors.salaryMin}
                </span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="salaryMax">Max Compensation</label>
              <input
                id="salaryMax"
                type="number"
                inputMode="numeric"
                min="0"
                className="input"
                aria-invalid={Boolean(fieldErrors.salaryMax)}
                value={form.salaryMax}
                onChange={(e) => updateField('salaryMax', e.target.value)}
                placeholder="e.g. 34"
              />
              {fieldErrors.salaryMax && (
                <span className="field-error" role="alert">
                  {fieldErrors.salaryMax}
                </span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="appliedDate">Applied Date</label>
              <input
                id="appliedDate"
                type="date"
                className="input"
                value={form.appliedDate}
                onChange={(e) => updateField('appliedDate', e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="followUpDate">Follow-up Date</label>
              <input
                id="followUpDate"
                type="date"
                className="input"
                value={form.followUpDate}
                onChange={(e) => updateField('followUpDate', e.target.value)}
              />
            </div>

            <div className="form-field full">
              <label htmlFor="notes">Notes</label>
              <textarea
                id="notes"
                rows="3"
                className="textarea"
                value={form.notes}
                onChange={(e) => updateField('notes', e.target.value)}
                placeholder="Interview prep topics, recruiter name, key skills…"
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting
                ? 'Saving…'
                : initialData
                ? 'Save Changes'
                : 'Create Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
