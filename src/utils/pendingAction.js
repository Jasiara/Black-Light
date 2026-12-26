// What a signed-out visitor was doing when we asked them to sign in:
// { action: 'save' | 'review', business: { id, name }, from: '/page' }.
// Session storage keeps it through the sign-up steps and drops it with the tab.
const KEY = 'pendingAction';
const RETURN_KEY = 'returnTo';

export const storePending = (pending) => {
  sessionStorage.setItem(KEY, JSON.stringify(pending));
  sessionStorage.setItem(RETURN_KEY, pending.from);
};

export const readPending = () => {
  try {
    return JSON.parse(sessionStorage.getItem(KEY));
  } catch {
    return null;
  }
};

export const clearPending = () => sessionStorage.removeItem(KEY);

// The page to go back to after signing in. Reading it clears it.
export const takeReturnTo = () => {
  const from = sessionStorage.getItem(RETURN_KEY);
  sessionStorage.removeItem(RETURN_KEY);
  return from;
};

export const forgetSignInReason = () => {
  clearPending();
  sessionStorage.removeItem(RETURN_KEY);
};
