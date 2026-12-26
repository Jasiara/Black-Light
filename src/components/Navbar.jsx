import { Link, useLocation } from 'react-router-dom';
import { Heart, House, LayoutDashboard, Search, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { forgetSignInReason } from '../utils/pendingAction';
import './Navbar.css';

const TabLink = ({ tab, active, className }) => (
  <Link
    to={tab.to}
    className={className}
    aria-current={active ? 'page' : undefined}
    onClick={tab.onClick}
  >
    <tab.Icon size={20} aria-hidden="true" />
    {tab.label}
  </Link>
);

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, loading } = useAuth();
  const { pathname } = useLocation();
  const isOwner = user?.userType === 'business_owner';

  const tabs = [
    { to: '/', label: 'Home', Icon: House },
    { to: '/search', label: 'Explore', Icon: Search },
    { to: '/favorites', label: 'Saved', Icon: Heart },
    isAuthenticated
      ? { to: '/account', label: 'Account', Icon: User }
      : { to: '/login', label: 'Sign in', Icon: User, onClick: forgetSignInReason },
  ];

  // Extra links that only fit in the wide header; phones reach them from Account.
  const extras = [
    isOwner && { to: '/business-dashboard', label: 'Dashboard', Icon: LayoutDashboard },
    isAdmin && { to: '/admin', label: 'Admin', Icon: ShieldCheck },
  ].filter(Boolean);

  return (
    <>
      <header className="navbar">
        <div className="nav-container">
          <Link to="/" className="nav-logo">
            <svg className="nav-logo-stars" viewBox="4 1 40 34" fill="currentColor" aria-hidden="true">
              <polygon points="24,7 26.12,15.88 35,18 26.12,20.12 24,29 21.88,20.12 13,18 21.88,15.88" />
              <polygon points="11,22 12.27,26.73 17,28 12.27,29.27 11,34 9.73,29.27 5,28 9.73,26.73" />
              <polygon points="37,2 38.27,6.73 43,8 38.27,9.27 37,14 35.73,9.27 31,8 35.73,6.73" />
            </svg>
            Black Light
          </Link>
          <nav className="nav-wide" aria-label="Main">
            {[...tabs.slice(0, 3), ...extras, tabs[3]].map((tab) => (
              <TabLink key={tab.to} tab={tab} active={pathname === tab.to} className="nav-link" />
            ))}
          </nav>
          {!isAuthenticated && !loading && pathname !== '/login' && (
            <Link to="/login" className="nav-signin" onClick={forgetSignInReason}>Sign in</Link>
          )}
        </div>
      </header>
      <nav className="tabbar" aria-label="Main">
        {tabs.map((tab) => (
          <TabLink key={tab.to} tab={tab} active={pathname === tab.to} className="tabbar-link" />
        ))}
      </nav>
    </>
  );
};

export default Navbar;
