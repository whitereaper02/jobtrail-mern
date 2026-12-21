export const APPLICATION_STATUSES = [
  'Saved',
  'Applied',
  'Screening',
  'Interview',
  'Offer',
  'Rejected',
];

export const APPLICATION_PRIORITIES = ['Low', 'Medium', 'High'];

export const WORK_MODES = ['Remote', 'Hybrid', 'Onsite'];

export const APPLICATION_SOURCES = [
  'LinkedIn',
  'Company Site',
  'Referral',
  'Wellfound',
  'Indeed',
  'Other',
];

export const TIMELINE_TYPES = ['Note', 'Interview', 'FollowUp', 'StatusChange'];

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Recently Updated' },
  { value: 'followUp', label: 'Follow-up Date' },
  { value: 'company', label: 'Company (A–Z)' },
  { value: 'oldest', label: 'Oldest First' },
];

export const STATUS_COLORS = {
  Saved: { bg: 'rgba(244, 237, 224, 0.12)', text: '#F4EDE0', border: 'rgba(244, 237, 224, 0.24)' },
  Applied: { bg: 'rgba(147, 197, 253, 0.16)', text: '#DBEAFE', border: 'rgba(147, 197, 253, 0.34)' },
  Screening: { bg: 'rgba(251, 191, 36, 0.18)', text: '#FDE68A', border: 'rgba(251, 191, 36, 0.36)' },
  Interview: { bg: 'rgba(255, 107, 91, 0.22)', text: '#FFD8D3', border: 'rgba(255, 107, 91, 0.48)' },
  Offer: { bg: 'rgba(74, 222, 128, 0.18)', text: '#DCFCE7', border: 'rgba(74, 222, 128, 0.38)' },
  Rejected: { bg: 'rgba(214, 204, 188, 0.14)', text: '#DFD6C7', border: 'rgba(214, 204, 188, 0.28)' },
};

export const PRIORITY_COLORS = {
  Low: { bg: 'rgba(244, 237, 224, 0.12)', text: '#E6DDD0' },
  Medium: { bg: 'rgba(251, 191, 36, 0.2)', text: '#FEF08A' },
  High: { bg: '#FF6B5B', text: '#0B1324' },
};
