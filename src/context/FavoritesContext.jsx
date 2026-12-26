import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { favoriteAPI } from '../services/api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import SignInSheet from '../components/SignInSheet';
import { clearPending, readPending, storePending } from '../utils/pendingAction';

const FavoritesContext = createContext(null);

export const FavoritesProvider = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [favorites, setFavorites] = useState([]);
  const [loadedFor, setLoadedFor] = useState(null);
  const [sheet, setSheet] = useState(null);
  const userId = user?.id;

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    let current = true;

    const load = async () => {
      // Finish the save that made this visitor sign in.
      const pending = readPending();
      if (pending?.action === 'save') {
        clearPending();
        try {
          await favoriteAPI.add(pending.business.id);
          showToast(`Saved ${pending.business.name}`);
        } catch (error) {
          // 400 means it was already on their list
          if (error.response?.status !== 400) showToast('Could not save that business', 'error');
        }
      }
      try {
        const response = await favoriteAPI.getAll();
        if (current) setFavorites(response.data.favorites || []);
      } catch {
        if (current) showToast('Could not load your saved places', 'error');
      } finally {
        if (current) setLoadedFor(userId);
      }
    };

    load();
    return () => { current = false; };
  }, [isAuthenticated, userId, showToast]);

  const askToSignIn = useCallback((action, business) => {
    setSheet({ action, business: { id: business.id, name: business.name } });
  }, []);

  const toggleFavorite = useCallback(async (business) => {
    if (!isAuthenticated) {
      askToSignIn('save', business);
      return;
    }
    const wasSaved = favorites.some((favorite) => favorite.id === business.id);
    const without = (list) => list.filter((favorite) => favorite.id !== business.id);
    setFavorites((list) => (wasSaved ? without(list) : [business, ...without(list)]));
    try {
      if (wasSaved) await favoriteAPI.remove(business.id);
      else await favoriteAPI.add(business.id);
      showToast(wasSaved ? 'Removed from Saved' : 'Saved');
    } catch {
      setFavorites((list) => (wasSaved ? [business, ...without(list)] : without(list)));
      showToast('Could not update your saved places', 'error');
    }
  }, [askToSignIn, favorites, isAuthenticated, showToast]);

  const goToSignIn = (mode) => {
    storePending({ ...sheet, from: location.pathname + location.search });
    setSheet(null);
    navigate(mode === 'register' ? '/login?mode=register' : '/login');
  };

  const value = useMemo(() => {
    const mine = isAuthenticated ? favorites : [];
    const ids = new Set(mine.map((favorite) => favorite.id));
    return {
      favorites: mine,
      loading: isAuthenticated && loadedFor !== userId,
      isSaved: (id) => ids.has(id),
      toggleFavorite,
      askToSignIn,
    };
  }, [askToSignIn, favorites, isAuthenticated, loadedFor, toggleFavorite, userId]);

  return (
    <FavoritesContext.Provider value={value}>
      {children}
      {sheet && (
        <SignInSheet
          title={`${sheet.action === 'review' ? 'Review' : 'Save'} ${sheet.business.name}`}
          onSignIn={() => goToSignIn('login')}
          onRegister={() => goToSignIn('register')}
          onClose={() => setSheet(null)}
        />
      )}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error('useFavorites must be used within FavoritesProvider');
  return context;
};
