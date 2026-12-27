import { useMemo, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { List, LocateFixed, Map as MapIcon, Search as SearchIcon } from 'lucide-react';
import { useBusinesses } from '../hooks/useBusinesses';
import { categoryStyle } from '../constants/categoryStyle';
import { BUSINESS_CATEGORIES } from '../constants/categories';
import { useNearMe } from '../context/NearMeContext';
import { byName, matchesSearch } from '../utils/business';
import { byDistanceFrom, isRough } from '../utils/distance';
import { BusinessRow } from '../components/BusinessCard';
import BusinessMap from '../components/Map';
import SkeletonCard from '../components/SkeletonCard';
import './Search.css';

const Search = () => {
  const { businesses, loading, failed, reload } = useBusinesses();
  // Kept in the address so Back and shared links bring back the same results
  const [searchParams, setSearchParams] = useSearchParams();
  const { isOn: nearMeOn, position, problem, toggle: toggleNearMe } = useNearMe();
  const [selectedId, setSelectedId] = useState(null);

  // The box keeps its own copy because the address updates a moment behind the typing
  const location = useLocation();
  const [query, setQuery] = useState(searchParams.get('search') || '');
  const [seenKey, setSeenKey] = useState(location.key);
  if (location.key !== seenKey) {
    setSeenKey(location.key);
    if (!location.state?.fromFilters) setQuery(searchParams.get('search') || '');
  }

  const category = searchParams.get('category') || '';
  const showMap = searchParams.get('view') === 'map';

  const setParam = (name, value) => {
    const next = new URLSearchParams(searchParams);
    if (query) next.set('search', query);
    else next.delete('search');
    if (value) next.set(name, value);
    else next.delete(name);
    setSearchParams(next, { replace: true, state: { fromFilters: true } });
  };

  // Only categories that have listings, busiest first
  const categories = useMemo(() => {
    const count = (name) => businesses.filter((b) => b.category === name).length;
    return BUSINESS_CATEGORIES.filter((name) => count(name) > 0).sort((a, b) => count(b) - count(a));
  }, [businesses]);

  const results = useMemo(
    () => businesses
      .filter((b) => (!category || b.category === category) && matchesSearch(b, query))
      .sort(byName)
      .sort(position ? byDistanceFrom(position) : () => 0),
    [businesses, category, query, position]
  );

  const selected = results.find((b) => b.id === selectedId);
  const countText = results.length === 1 ? '1 business' : `${results.length} businesses`;

  return (
    <div className="page explore">
      <h1>Explore</h1>

      <div className="explore-search" role="search">
        <SearchIcon size={20} aria-hidden="true" />
        <input
          type="search"
          aria-label="Search businesses"
          placeholder="Search by name or type"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setParam('search', e.target.value);
          }}
        />
      </div>

      <div className="chips" role="group" aria-label="Category">
        {['', ...categories].map((name) => (
          <button
            key={name || 'all'}
            type="button"
            className="chip"
            aria-pressed={category === name}
            onClick={() => setParam('category', name)}
          >
            {name ? categoryStyle(name).label : 'All'}
          </button>
        ))}
      </div>

      <div className="explore-bar">
        <button type="button" className="near-me" aria-pressed={nearMeOn} onClick={toggleNearMe}>
          <LocateFixed size={18} aria-hidden="true" /> Near me
        </button>
        <div className="view-switch" role="group" aria-label="View">
          <button type="button" aria-pressed={!showMap} onClick={() => setParam('view', '')}>
            <List size={18} aria-hidden="true" /> List
          </button>
          <button type="button" aria-pressed={showMap} onClick={() => setParam('view', 'map')}>
            <MapIcon size={18} aria-hidden="true" /> Map
          </button>
        </div>
      </div>

      <div className="explore-status" aria-live="polite">
        <p className="explore-count">
          {loading ? 'Loading…' : failed ? '' : countText}
          {!loading && !failed && position && results.length > 1 && ', closest first'}
        </p>
        {nearMeOn && !position && <p>Finding where you are…</p>}
        {position && isRough(position) && (
          <p>Your device is sharing a rough area, so distances are estimates.</p>
        )}
        {problem && <p>{problem}</p>}
      </div>

      {failed && (
        <div className="empty-state">
          <h2>We couldn&apos;t load the businesses</h2>
          <p>Check your connection, then try again.</p>
          <button className="btn btn--gold" onClick={reload}>Try again</button>
        </div>
      )}

      {loading && <div className="biz-list"><SkeletonCard count={6} variant="row" /></div>}

      {!loading && !failed && results.length === 0 && (
        <div className="empty-state">
          <h2>Nothing matches that search</h2>
          <p>Try a shorter word, or look through everything.</p>
          <button className="btn btn--gold" onClick={() => setSearchParams({}, { replace: true })}>
            Show all {businesses.length}
          </button>
        </div>
      )}

      {results.length > 0 && showMap && (
        <>
          <BusinessMap businesses={results} selectedId={selectedId} onSelect={setSelectedId} you={position} />
          {selected
            ? <div className="map-pick"><BusinessRow business={selected} /></div>
            : <p className="map-hint">Tap a pin to see the business.</p>}
        </>
      )}

      {results.length > 0 && !showMap && (
        <div className="biz-list">
          {results.map((business) => <BusinessRow key={business.id} business={business} />)}
        </div>
      )}
    </div>
  );
};

export default Search;
