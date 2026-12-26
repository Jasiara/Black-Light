import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LayoutGrid } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useBusinesses } from '../hooks/useBusinesses';
import { categoryStyle } from '../constants/categoryStyle';
import { BusinessCard } from '../components/BusinessCard';
import RecommendedForYou from '../components/RecommendedForYou';
import SkeletonCard from '../components/SkeletonCard';
import { BUSINESS_CATEGORIES } from '../constants/categories';
import './Home.css';

const FEATURED_COUNT = 8;
const CATEGORY_BUTTONS = 5;

const Home = () => {
  const { businesses, loading, failed, reload } = useBusinesses();
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth();
  const isOwner = user?.userType === 'business_owner';

  // The categories with the most listings
  const topCategories = useMemo(() => {
    const count = (category) => businesses.filter((b) => b.category === category).length;
    return [...BUSINESS_CATEGORIES].sort((a, b) => count(b) - count(a)).slice(0, CATEGORY_BUTTONS);
  }, [businesses]);

  const handleSearch = (e) => {
    e.preventDefault();
    const query = searchQuery.trim();
    navigate(query ? `/search?${new URLSearchParams({ search: query })}` : '/search');
  };

  return (
    <div className="home">
      <section className="beam">
        <div className="hero">
          <h1>Discover and support <span className="nowrap">Black-owned</span> businesses</h1>
          <p>{businesses.length > 0 ? `${businesses.length} places` : 'Places'} to eat, shop and book in Greensboro.</p>
          <form onSubmit={handleSearch} className="hero-search" role="search">
            <input
              type="search"
              aria-label="Search businesses"
              placeholder="Soul food, braids, yoga"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="submit" className="btn btn--gold">Search</button>
          </form>
        </div>
      </section>

      <div className="page home-sections">
        {isOwner && (
          <section className="owner-strip">
            <div>
              <h2>Welcome back, {user.name}</h2>
              <p>Manage your listing, photos and reviews.</p>
            </div>
            <Link to="/business-dashboard" className="btn btn--gold">Go to dashboard</Link>
          </section>
        )}

        <section>
          <h2>What are you looking for?</h2>
          <div className="category-grid">
            {topCategories.map((category) => {
              const { label, Icon } = categoryStyle(category);
              return (
                <Link key={category} to={`/search?${new URLSearchParams({ category })}`} className="category-button">
                  <Icon size={26} aria-hidden="true" />
                  {label}
                </Link>
              );
            })}
            <Link to="/search" className="category-button">
              <LayoutGrid size={26} aria-hidden="true" />
              All types
            </Link>
          </div>
        </section>

        <RecommendedForYou />

        <section>
          <h2>Featured businesses</h2>
          {failed ? (
            <div className="empty-state">
              <h2>We couldn&apos;t load the businesses</h2>
              <p>Check your connection, then try again.</p>
              <button className="btn btn--gold" onClick={reload}>Try again</button>
            </div>
          ) : (
            <>
              <div className="biz-grid">
                {loading
                  ? <SkeletonCard count={FEATURED_COUNT} />
                  : businesses.slice(0, FEATURED_COUNT).map((business) => (
                    <BusinessCard key={business.id} business={business} />
                  ))}
              </div>
              {businesses.length > FEATURED_COUNT && (
                <Link to="/search" className="btn btn--gold see-all">
                  See all {businesses.length} businesses
                </Link>
              )}
            </>
          )}
        </section>

        {!isOwner && (
          <section className="owner-strip">
            <div>
              <h2>Own a business?</h2>
              <p>Get found by people who want to support you.</p>
            </div>
            <Link to="/login?mode=business" className="btn btn--gold-outline">Add your business</Link>
          </section>
        )}
      </div>
    </div>
  );
};

export default Home;
