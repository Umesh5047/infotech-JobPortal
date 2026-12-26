import {useState, useMemo, useEffect} from 'react';
import {useSearchParams} from 'react-router-dom';
import {SlidersHorizontal, Search} from 'lucide-react';
import {useApp} from '../context/AppContext.jsx';
import SearchBar from '../components/SearchBar.jsx';
import FilterPanel from '../components/FilterPanel.jsx';
import JobCard from '../components/JobCard.jsx';

const DEFAULT_FILTERS = {
  category: 'All',
  minSalary: 0,
  employmentTypes: [],
  experienceLevels: [],
};

export default function Jobs() {
  const {jobs} = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const [keyword, setKeyword] = useState(searchParams.get('q') || '');
  const [location, setLocation] = useState(searchParams.get('loc') || '');
  const [sortBy, setSortBy] = useState('newest');
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [filters, setFilters] = useState(() => ({
    ...DEFAULT_FILTERS,
    category: searchParams.get('cat') || 'All',
  }));

  useEffect(() => {
    const q = searchParams.get('q');
    const loc = searchParams.get('loc');
    const cat = searchParams.get('cat');
    if (q !== null) setKeyword(q);
    if (loc !== null) setLocation(loc);
    if (cat !== null) setFilters((prev) => ({...prev, category: cat || 'All'}));
  }, [searchParams]);

  const handleSearchSubmit = () => {
    const next = new URLSearchParams();
    if (keyword.trim()) next.set('q', keyword.trim());
    if (location.trim()) next.set('loc', location.trim());
    if (filters.category !== 'All') next.set('cat', filters.category);
    setSearchParams(next, {replace: true});
  };

  const resetAll = () => {
    setKeyword('');
    setLocation('');
    setFilters(DEFAULT_FILTERS);
    setSortBy('newest');
    setSearchParams({}, {replace: true});
  };

  const filteredJobs = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    const loc = location.trim().toLowerCase();

    return jobs
      .filter((job) => job.status === 'Active')
      .filter((job) => {
        if (q) {
          const haystack = `${job.title} ${job.companyName} ${job.category} ${job.skills.join(' ')}`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        if (loc) {
          const locHaystack = `${job.location} ${job.workMode}`.toLowerCase();
          if (!locHaystack.includes(loc)) return false;
        }
        if (filters.category !== 'All' && job.category !== filters.category) return false;
        if (filters.minSalary > 0 && job.salaryMax < filters.minSalary) return false;
        if (
          filters.employmentTypes.length > 0 &&
          !filters.employmentTypes.includes(job.employmentType)
        ) {
          return false;
        }
        if (
          filters.experienceLevels.length > 0 &&
          !filters.experienceLevels.includes(job.experienceLevel)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'salary-desc') return b.salaryMax - a.salaryMax;
        if (sortBy === 'salary-asc') return a.salaryMin - b.salaryMin;
        return new Date(b.postedDate) - new Date(a.postedDate);
      });
  }, [jobs, keyword, location, filters, sortBy]);

  return (
    <div>
      <section className="jp-page-header">
        <div className="jp-container">
          <div className="mb-3">
            <h1 className="jp-page-title">Explore Open Roles</h1>
            <p className="jp-page-subtitle">
              Search by job title, company, skill, or location across verified openings.
            </p>
          </div>

          <SearchBar
            keyword={keyword}
            location={location}
            onKeywordChange={setKeyword}
            onLocationChange={setLocation}
            onSubmit={handleSearchSubmit}
          />
        </div>
      </section>

      <div className="jp-container">
        <div className="jp-browse-grid">
          <div className="d-lg-block" style={{display: showMobileFilters ? 'block' : undefined}}>
            <div className="d-none d-lg-block">
              <FilterPanel filters={filters} onChange={setFilters} onReset={resetAll} />
            </div>
            {showMobileFilters && (
              <div className="d-lg-none mb-3">
                <FilterPanel filters={filters} onChange={setFilters} onReset={resetAll} />
              </div>
            )}
          </div>

          <div>
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
              <div className="d-flex align-items-center gap-3">
                <button
                  type="button"
                  className="btn-jp-secondary d-lg-none"
                  onClick={() => setShowMobileFilters((v) => !v)}
                >
                  <SlidersHorizontal size={15} /> {showMobileFilters ? 'Hide Filters' : 'Filters'}
                </button>
                <span style={{fontSize: '14px', color: 'var(--jp-text-secondary)'}}>
                  Showing <strong className="tabular-nums">{filteredJobs.length}</strong>{' '}
                  {filteredJobs.length === 1 ? 'position' : 'positions'}
                </span>
              </div>

              <div className="d-flex align-items-center gap-2">
                <label
                  htmlFor="sort-jobs"
                  style={{fontSize: '13px', color: 'var(--jp-text-muted)', whiteSpace: 'nowrap'}}
                >
                  Sort by
                </label>
                <select
                  id="sort-jobs"
                  className="jp-select"
                  style={{width: 'auto', minHeight: '38px'}}
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="newest">Newest first</option>
                  <option value="salary-desc">Highest salary</option>
                  <option value="salary-asc">Lowest salary</option>
                </select>
              </div>
            </div>

            {filteredJobs.length === 0 ? (
              <div className="jp-empty-state">
                <Search size={28} color="var(--jp-text-muted)" />
                <h3>No matching jobs found</h3>
                <p>
                  Try broadening your search keywords, changing the location, or clearing active
                  filters.
                </p>
                <button type="button" className="btn-jp-primary" onClick={resetAll}>
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="d-flex flex-column gap-3">
                {filteredJobs.map((job) => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
