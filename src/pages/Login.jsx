import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import { takeReturnTo } from '../utils/pendingAction';
import RecoveryPinModal from '../components/RecoveryPinModal';
import SelectInterests from '../components/SelectInterests';
import TwoFactorStep from '../components/TwoFactorStep';
import BusinessDetailsForm from '../components/BusinessDetailsForm';
import './Login.css';

// /login signs in, /login?mode=register makes an account, /login?mode=business adds a business
const Login = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const mode = searchParams.get('mode');
  const isBusinessMode = mode === 'business';
  const isLogin = !isBusinessMode && mode !== 'register';
  const [showInterestsSelection, setShowInterestsSelection] = useState(false);
  const [showBusinessDetailsForm, setShowBusinessDetailsForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    businessName: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [recoveryPin, setRecoveryPin] = useState('');
  const [twoFactor, setTwoFactor] = useState(null);
  const { login, register, signInWithToken } = useAuth();
  const navigate = useNavigate();

  const switchMode = (nextMode) => {
    setSearchParams(nextMode ? { mode: nextMode } : {}, { replace: true });
    setError('');
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Client-side validation
    if (!isLogin) {
      if (formData.password.length < 8) {
        setError('Password must be at least 8 characters long');
        return;
      }
      if (!/\d/.test(formData.password)) {
        setError('Password must include at least one number');
        return;
      }
      if (isBusinessMode && !formData.businessName) {
        setError('Business name is required');
        return;
      }
    }

    setLoading(true);

    try {
      let result;
      if (isLogin) {
        result = await login(formData.email, formData.password);
      } else {
        if (!formData.name) {
          setError('Name is required');
          setLoading(false);
          return;
        }
        
        // Business registration
        if (isBusinessMode) {
          const response = await authAPI.registerBusiness({
            name: formData.name,
            email: formData.email,
            password: formData.password,
            businessName: formData.businessName,
          });
          
          if (response.data && response.data.token) {
            signInWithToken(response.data.token);
            setRecoveryPin(response.data.recoveryPin);
            setShowPinModal(true);
            setLoading(false);
            return;
          } else {
            setError(response.data?.error || 'Registration failed');
            setLoading(false);
            return;
          }
        }
        
        // Regular customer registration
        result = await register(formData.name, formData.email, formData.password);
      }

      if (result.twoFactor) {
        setTwoFactor(result.twoFactor);
        setFormData({ ...formData, password: '' });
        return;
      }

      if (result.success) {
        // Show interests selection for new registrations
        if (!isLogin) {
          // Store recovery PIN temporarily to show after interests selection
          if (result.recoveryPin) {
            localStorage.setItem('tempRecoveryPin', result.recoveryPin);
          }
          setShowInterestsSelection(true);
          return;
        }
        
        // Redirect based on user type
        const user = JSON.parse(atob(localStorage.getItem('token').split('.')[1]));
        const returnTo = takeReturnTo();
        if (returnTo) {
          navigate(returnTo, { replace: true });
        } else if (user.isAdmin) {
          navigate('/admin');
        } else if (user.userType === 'business_owner') {
          navigate('/business-dashboard');
        } else {
          navigate('/');
        }
      } else {
        setError(result.error);
      }
    } catch {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handlePinModalClose = () => {
    setShowPinModal(false);
    try {
      const user = JSON.parse(atob(localStorage.getItem('token').split('.')[1]));
      if (user.userType === 'business_owner') {
        // Show business details form instead of navigating to dashboard
        setShowBusinessDetailsForm(true);
      } else {
        navigate(takeReturnTo() || '/', { replace: true });
      }
    } catch {
      navigate('/');
    }
  };

  const handleInterestsSelected = async (interests) => {
    setLoading(true);
    try {
      // Update user interests via API
      const response = await authAPI.updateInterests({ interests });
      
      if (response.data && response.data.user) {
        // Show recovery PIN modal (there should be one stored from registration)
        const storedPin = localStorage.getItem('tempRecoveryPin');
        if (storedPin) {
          setRecoveryPin(storedPin);
          localStorage.removeItem('tempRecoveryPin');
          setShowPinModal(true);
          setShowInterestsSelection(false);
          return;
        }
        
        // If no PIN stored, go back to where they were
        navigate(takeReturnTo() || '/', { replace: true });
        setShowInterestsSelection(false);
      }
    } catch {
      setError('Failed to save interests. Please try again.');
      setShowInterestsSelection(false);
    } finally {
      setLoading(false);
    }
  };

  const handleBusinessDetailsSubmit = (business) => {
    // Business created successfully
    console.log('Business created:', business);
    setShowBusinessDetailsForm(false);
    // Navigate to business dashboard
    navigate('/business-dashboard');
  };

  if (twoFactor) {
    return (
      <div className="login-page">
        <div className="login-container">
          <div className="login-box">
            <TwoFactorStep
              step={twoFactor}
              onDone={({ token, user }) => {
                signInWithToken(token, user);
                navigate(takeReturnTo() || '/admin', { replace: true });
              }}
              onCancel={(message) => {
                setTwoFactor(null);
                setError(message || '');
              }}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="login-page">
      {showInterestsSelection && (
        <SelectInterests 
          onSubmit={handleInterestsSelected}
          loading={loading}
        />
      )}
      
      {showBusinessDetailsForm && (
        <BusinessDetailsForm
          onSuccess={handleBusinessDetailsSubmit}
          loading={loading}
          prefill={{ name: formData.businessName, email: formData.email }}
        />
      )}
      
      {!showInterestsSelection && !showBusinessDetailsForm && (
        <>
          {showPinModal && (
            <RecoveryPinModal 
              pin={recoveryPin} 
              onClose={handlePinModalClose}
            />
          )}
      
      <div className="login-container">
        <div className="login-box">
          <h1>{isLogin ? 'Sign in' : isBusinessMode ? 'Add your business' : 'Create an account'}</h1>
          <p className="login-subtitle">
            {isLogin
              ? 'You only need an account to save places or write reviews.'
              : isBusinessMode
              ? 'Make a business account, then fill in your listing.'
              : 'Save places and write reviews.'}
          </p>

          {error && <div className="error-message">{error}</div>}

          <form onSubmit={handleSubmit}>
            {!isLogin && (
              <div className="form-group">
                <label htmlFor="name">{isBusinessMode ? 'Owner Name' : 'Name'}</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required={!isLogin}
                  placeholder="Enter your name"
                />
              </div>
            )}

            {!isLogin && isBusinessMode && (
              <div className="form-group">
                <label htmlFor="businessName">Business Name</label>
                <input
                  type="text"
                  id="businessName"
                  name="businessName"
                  value={formData.businessName}
                  onChange={handleChange}
                  required={isBusinessMode && !isLogin}
                  placeholder="Enter your business name"
                />
              </div>
            )}

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="Enter your email"
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                placeholder="Enter your password"
                minLength={8}
              />
              {!isLogin && (
                <small className="field-hint">
                  Must be at least 8 characters and include at least one number
                </small>
              )}
            </div>

            {!isLogin && (
              <p className="terms-notice">
                By creating an account, you agree to our{' '}
                <a href="/terms" target="_blank" rel="noopener">Terms of Service</a>. Our{' '}
                <a href="/privacy" target="_blank" rel="noopener">Privacy Policy</a> explains how we
                handle your information.
              </p>
            )}

            <button type="submit" className="btn btn--gold submit-button" disabled={loading}>
              {loading ? 'Please wait...' : isLogin ? 'Sign in' : isBusinessMode ? 'Create business account' : 'Create account'}
            </button>
          </form>

          {isLogin && (
            <div className="forgot-password-link">
              <Link to="/forgot-password">Forgot your password?</Link>
            </div>
          )}

          <div className="toggle-form">
            <p>{isLogin ? 'New here?' : 'Already have an account?'}</p>
            <button
              type="button"
              className="btn btn--outline"
              onClick={() => switchMode(isLogin ? 'register' : null)}
            >
              {isLogin ? 'Create an account' : 'Sign in'}
            </button>
            {!isBusinessMode ? (
              <button type="button" className="btn btn--plain" onClick={() => switchMode('business')}>
                Add your business
              </button>
            ) : (
              <button type="button" className="btn btn--plain" onClick={() => switchMode('register')}>
                Create a customer account instead
              </button>
            )}
          </div>
        </div>
      </div>
        </>
      )}
    </div>
  );
};

export default Login;
