export function formatSalary(min, max) {
  if (!min && !max) return 'Competitive';
  const fmt = (val) => {
    const num = Number(val) || 0;
    if (num >= 1000) return `$${Math.round(num / 1000)}k`;
    return `$${num}`;
  };
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  return fmt(min || max);
}

export function formatSalaryExact(val) {
  const num = Number(val) || 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatDate(isoDate) {
  if (!isoDate) return '—';
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatRelativeDate(isoDate) {
  if (!isoDate) return 'Recently';
  const now = new Date('2026-12-25T22:00:00');
  const date = new Date(`${isoDate}T00:00:00`);
  const diffDays = Math.max(0, Math.floor((now - date) / (1000 * 60 * 60 * 24)));
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
  return formatDate(isoDate);
}

export function getStatusClass(status) {
  const map = {
    Applied: 'jp-status-applied',
    'Under Review': 'jp-status-under-review',
    Shortlisted: 'jp-status-shortlisted',
    Interview: 'jp-status-interview',
    Accepted: 'jp-status-accepted',
    Rejected: 'jp-status-rejected',
  };
  return map[status] || 'jp-status-applied';
}

export function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'JP';
}

export function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
}

export function validatePhone(phone) {
  const digits = String(phone).replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

export function generateId(prefix = 'id') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function getTodayIso() {
  return new Date().toISOString().slice(0, 10);
}
