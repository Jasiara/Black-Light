import { useEffect, useRef } from 'react';
import './SignInSheet.css';

const SignInSheet = ({ title, onSignIn, onRegister, onClose }) => {
  const dialog = useRef(null);

  useEffect(() => {
    // showModal keeps keyboard focus inside and closes on Escape
    dialog.current.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      className="sheet"
      aria-labelledby="sheet-title"
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && onClose()}
    >
      <div className="sheet-body">
        <h2 id="sheet-title">{title}</h2>
        <p>Sign in and we&apos;ll bring you right back here.</p>
        <button className="btn btn--gold" onClick={onSignIn}>Sign in</button>
        <button className="btn btn--outline" onClick={onRegister}>Create an account</button>
        <button className="btn btn--plain" onClick={onClose}>Not now</button>
      </div>
    </dialog>
  );
};

export default SignInSheet;
