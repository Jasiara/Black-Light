import { Link } from 'react-router-dom';
import { Navigation } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../context/FavoritesContext';
import { categoryStyle } from '../constants/categoryStyle';
import { directionsUrl } from '../utils/business';
import { todayText } from '../utils/hours';
import BusinessArt from '../components/BusinessArt';
import SkeletonCard from '../components/SkeletonCard';
import './Favorites.css';

const Favorites = () => {
  const { isAuthenticated, loading: checkingUser } = useAuth();
  const { favorites, loading, toggleFavorite } = useFavorites();

  return (
    <div className="page saved">
      <h1>Saved</h1>

      {checkingUser || loading ? (
        <div className="biz-list"><SkeletonCard count={4} variant="row" /></div>
      ) : favorites.length === 0 ? (
        <div className="empty-state">
          <h2>No saved places yet</h2>
          <p>
            {isAuthenticated
              ? 'Tap the heart on any business to keep it here.'
              : 'Tap the heart on any business to keep it here. Already saved some? Sign in to see them.'}
          </p>
          <div className="saved-empty-actions">
            <Link to="/search" className="btn btn--gold">Explore businesses</Link>
            {!isAuthenticated && <Link to="/login" className="btn btn--outline">Sign in</Link>}
          </div>
        </div>
      ) : (
        <div className="biz-list">
          {favorites.map((business) => (
            <article key={business.id} className="saved-card">
              <Link to={`/business/${business.id}`} className="saved-link">
                <BusinessArt business={business} iconSize={26} className="saved-art" />
                <span>
                  <span className="biz-name">{business.name}</span>
                  <span className="biz-category">{categoryStyle(business.category).label}</span>
                  <span className="biz-meta">{todayText(business.hours) || business.address}</span>
                </span>
              </Link>
              <div className="saved-actions">
                <a href={directionsUrl(business)} target="_blank" rel="noopener noreferrer">
                  <Navigation size={18} aria-hidden="true" /> Directions
                </a>
                <button onClick={() => toggleFavorite(business)} aria-label={`Remove ${business.name}`}>
                  Remove
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default Favorites;
