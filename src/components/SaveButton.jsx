import { Heart } from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';

const SaveButton = ({ business, className, showLabel = false }) => {
  const { isSaved, toggleFavorite } = useFavorites();
  const saved = isSaved(business.id);

  return (
    <button
      type="button"
      className={className}
      aria-pressed={saved}
      aria-label={showLabel ? undefined : `Save ${business.name}`}
      onClick={() => toggleFavorite(business)}
    >
      <Heart size={20} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
      {showLabel && (saved ? 'Saved' : 'Save')}
    </button>
  );
};

export default SaveButton;
