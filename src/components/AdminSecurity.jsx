import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { adminAPI } from '../services/api';
import TwoFactorStep from './TwoFactorStep';
import './TwoFactorStep.css';
import '../pages/Login.css';

const AdminSecurity = () => {
  const { signInWithToken } = useAuth();
  const [codesLeft, setCodesLeft] = useState(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [setup, setSetup] = useState(null);

  const loadCodesLeft = () =>
    adminAPI
      .getTwoFactor()
      .then(({ data }) => setCodesLeft(data.backupCodesLeft))
      .catch(() => setError('Could not load your security settings.'));

  useEffect(() => {
    loadCodesLeft();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const { data } = await adminAPI.changeTwoFactor(code);
      setSetup(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not reach the server. Please try again.');
    } finally {
      setCode('');
      setLoading(false);
    }
  };

  if (setup) {
    return (
      <TwoFactorStep
        step={setup}
        onDone={({ token, user }) => {
          signInWithToken(token, user);
          setSetup(null);
          setMessage('Done. Your new phone and backup codes are ready, and the old ones no longer work.');
          loadCodesLeft();
        }}
        onCancel={(reason) => {
          setSetup(null);
          setError(reason || '');
          loadCodesLeft();
        }}
      />
    );
  }

  return (
    <div className="two-factor">
      <h2>Two-factor sign in is on</h2>
      {codesLeft !== null && (
        <p>You have {codesLeft} backup {codesLeft === 1 ? 'code' : 'codes'} left.</p>
      )}
      <h3>New phone or new backup codes</h3>
      <p>Enter a code from your authenticator app, or a backup code, to set it up again.</p>
      {error && <div className="error-message" role="alert">{error}</div>}
      {message && <p role="status">{message}</p>}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="security-code">Code</label>
          <input
            id="security-code"
            type="text"
            autoComplete="one-time-code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            maxLength={16}
            required
          />
        </div>
        <button type="submit" className="btn btn--gold submit-button" disabled={loading}>
          {loading ? 'Please wait...' : 'Set up again'}
        </button>
      </form>
    </div>
  );
};

export default AdminSecurity;
