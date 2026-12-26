import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Account.css';

const Account = () => {
  const { user, isAuthenticated, isAdmin, loading, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !isAuthenticated) navigate('/login', { replace: true });
  }, [isAuthenticated, loading, navigate]);

  if (!isAuthenticated) return null;

  const isOwner = user.userType === 'business_owner';

  const signOut = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="page account">
      <h1>Your account</h1>
      <p>Signed in as {user.name} ({user.email})</p>
      <nav aria-label="Account">
        <Link to="/favorites">Saved places</Link>
        {isOwner && <Link to="/business-dashboard">Business dashboard</Link>}
        {isAdmin && <Link to="/admin">Admin</Link>}
        {!isOwner && !isAdmin && <Link to="/login?mode=business">Add your business</Link>}
        <Link to="/about">About Black Light</Link>
      </nav>
      <button className="btn btn--outline" onClick={signOut}>Sign out</button>
    </div>
  );
};

export default Account;
