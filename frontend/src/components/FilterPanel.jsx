import {
  JOB_CATEGORIES,
  EMPLOYMENT_TYPES,
  EXPERIENCE_LEVELS,
} from '../data/initialData.js';

const SALARY_OPTIONS = [
  {label: 'Any salary', value: 0},
  {label: '$80k+', value: 80000},
  {label: '$120k+', value: 120000},
  {label: '$150k+', value: 150000},
  {label: '$170k+', value: 170000},
];

export default function FilterPanel({filters, onChange, onReset}) {
  const toggleMulti = (field, item) => {
    const current = filters[field] || [];
    const next = current.includes(item)
      ? current.filter((v) => v !== item)
      : [...current, item];
    onChange({...filters, [field]: next});
  };

  return (
    <aside className="jp-filter-panel" aria-label="Job filters">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h2 style={{fontSize: '15px', fontWeight: 700, margin: 0}}>Filters</h2>
        <button
          type="button"
          onClick={onReset}
          style={{
            background: 'none',
            border: 'none',
            padding: 0,
            fontSize: '12.5px',
            fontWeight: 600,
            color: 'var(--jp-primary)',
            cursor: 'pointer',
          }}
        >
          Clear all
        </button>
      </div>

      <div className="jp-filter-group">
        <div className="jp-filter-title">Category</div>
        <select
          className="jp-select"
          value={filters.category}
          onChange={(e) => onChange({...filters, category: e.target.value})}
          aria-label="Filter by category"
        >
          <option value="All">All categories</option>
          {JOB_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div className="jp-filter-group">
        <div className="jp-filter-title">Minimum Salary</div>
        <select
          className="jp-select"
          value={filters.minSalary}
          onChange={(e) => onChange({...filters, minSalary: Number(e.target.value)})}
          aria-label="Filter by minimum salary"
        >
          {SALARY_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="jp-filter-group">
        <div className="jp-filter-title">Employment Type</div>
        {EMPLOYMENT_TYPES.map((type) => (
          <label key={type} className="jp-filter-option">
            <input
              type="checkbox"
              checked={filters.employmentTypes.includes(type)}
              onChange={() => toggleMulti('employmentTypes', type)}
            />
            <span>{type}</span>
          </label>
        ))}
      </div>

      <div className="jp-filter-group">
        <div className="jp-filter-title">Experience Level</div>
        {EXPERIENCE_LEVELS.map((level) => (
          <label key={level} className="jp-filter-option">
            <input
              type="checkbox"
              checked={filters.experienceLevels.includes(level)}
              onChange={() => toggleMulti('experienceLevels', level)}
            />
            <span>{level}</span>
          </label>
        ))}
      </div>
    </aside>
  );
}
