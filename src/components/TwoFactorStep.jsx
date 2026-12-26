import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { authAPI } from '../services/api';
import './TwoFactorStep.css';

// The admin's second step: set up an authenticator app, or enter its code.
// step is the server's answer: { twoFactor: 'setup' | 'verify', challenge, secret, otpauthUri }
const TwoFactorStep = ({ step, onDone, onCancel }) => {
  const isSetup = step.twoFactor === 'setup';
  const [code, setCode] = useState('');
  const [useBackup, setUseBackup] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState('');
  const [signedIn, setSignedIn] = useState(null);

  const copy = async (what, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
    } catch {
      setError('Copying did not work. Press and hold the text to copy it.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await authAPI.verifyAdmin({ challenge: step.challenge, code });
      if (data.backupCodes) setSignedIn(data);
      else onDone(data);
    } catch (err) {
      const answer = err.response?.data;
      if (answer?.restart) {
        onCancel(answer.error);
        return;
      }
      setError(answer?.error || 'Could not reach the server. Please try again.');
      setCode('');
    } finally {
      setLoading(false);
    }
  };

  if (signedIn) {
    return (
      <div className="two-factor">
        <h1>Save your backup codes</h1>
        <p>
          These are your spare keys. If you lose your phone, each one signs you in once.
          They are only shown now, so keep them somewhere that is not only on your phone.
        </p>
        {error && <div className="error-message" role="alert">{error}</div>}
        <ul className="backup-codes">
          {signedIn.backupCodes.map((backupCode) => <li key={backupCode}>{backupCode}</li>)}
        </ul>
        <button
          type="button"
          className="btn btn--outline"
          onClick={() => copy('codes', signedIn.backupCodes.join('\n'))}
        >
          {copied === 'codes' ? 'Copied' : 'Copy codes'}
        </button>
        <button type="button" className="btn btn--gold" onClick={() => onDone(signedIn)}>
          I saved them
        </button>
      </div>
    );
  }

  return (
    <div className="two-factor">
      <h1>{isSetup ? 'Set up your phone' : 'Enter your code'}</h1>

      {isSetup ? (
        <>
          <p>
            Scan this with your phone's camera or an authenticator app. On iPhone, the built-in
            Passwords app works.
          </p>
          <div className="two-factor-qr">
            <QRCodeSVG value={step.otpauthUri} size={184} title="Setup code for your authenticator app" />
          </div>
          <p>On your phone right now? Open it directly, or copy the setup key into your app.</p>
          <a className="btn btn--outline" href={step.otpauthUri}>Open in authenticator app</a>
          <code className="two-factor-key">{step.secret.match(/.{4}/g).join(' ')}</code>
          <button type="button" className="btn btn--plain" onClick={() => copy('key', step.secret)}>
            {copied === 'key' ? 'Copied' : 'Copy setup key'}
          </button>
        </>
      ) : (
        <p>
          {useBackup
            ? 'Enter one of the backup codes you saved. Each one works once.'
            : 'Open your authenticator app and enter the 6-digit code for Black Light.'}
        </p>
      )}

      {error && <div className="error-message" role="alert">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="code">{useBackup ? 'Backup code' : '6-digit code'}</label>
          <input
            key={useBackup ? 'backup' : 'app'}
            id="code"
            type="text"
            inputMode={useBackup ? 'text' : 'numeric'}
            autoComplete={useBackup ? 'off' : 'one-time-code'}
            autoCapitalize="characters"
            autoFocus={!isSetup}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            maxLength={useBackup ? 16 : 7}
            required
          />
        </div>
        <button type="submit" className="btn btn--gold submit-button" disabled={loading}>
          {loading ? 'Please wait...' : isSetup ? 'Turn on two-factor' : 'Sign in'}
        </button>
      </form>

      {!isSetup && (
        <button
          type="button"
          className="btn btn--outline"
          onClick={() => {
            setUseBackup(!useBackup);
            setCode('');
            setError('');
          }}
        >
          {useBackup ? 'Use my authenticator app' : 'Use a backup code'}
        </button>
      )}
      <button type="button" className="btn btn--plain" onClick={() => onCancel()}>Cancel</button>
    </div>
  );
};

export default TwoFactorStep;
