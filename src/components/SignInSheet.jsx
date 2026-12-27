import Sheet from './Sheet';

const SignInSheet = ({ title, onSignIn, onRegister, onClose }) => (
  <Sheet title={title} onClose={onClose}>
    <p>Sign in and we&apos;ll bring you right back here.</p>
    <button className="btn btn--gold" onClick={onSignIn}>Sign in</button>
    <button className="btn btn--outline" onClick={onRegister}>Create an account</button>
    <button className="btn btn--plain" onClick={onClose}>Not now</button>
  </Sheet>
);

export default SignInSheet;
