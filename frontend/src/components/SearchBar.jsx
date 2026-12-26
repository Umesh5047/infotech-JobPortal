import {Search, MapPin} from 'lucide-react';

export default function SearchBar({
  keyword,
  location,
  onKeywordChange,
  onLocationChange,
  onSubmit,
  buttonLabel = 'Search Jobs',
}) {
  const handleFormSubmit = (event) => {
    event.preventDefault();
    if (onSubmit) onSubmit();
  };

  return (
    <form className="jp-search-bar" onSubmit={handleFormSubmit} role="search">
      <label className="jp-search-field m-0">
        <Search size={18} color="var(--jp-text-muted)" style={{flexShrink: 0}} />
        <input
          type="text"
          value={keyword}
          onChange={(e) => onKeywordChange(e.target.value)}
          placeholder="Job title, skill, or company"
          aria-label="Search by job title, skill, or company"
        />
      </label>

      <label className="jp-search-field m-0">
        <MapPin size={18} color="var(--jp-text-muted)" style={{flexShrink: 0}} />
        <input
          type="text"
          value={location}
          onChange={(e) => onLocationChange(e.target.value)}
          placeholder="City, state, or Remote"
          aria-label="Search by location"
        />
      </label>

      <button type="submit" className="btn-jp-primary" style={{minHeight: '44px'}}>
        {buttonLabel}
      </button>
    </form>
  );
}
