const TOKEN_KEY = "token";
const STAY_LOGGED_IN_KEY = "crossmedia-stay-logged-in";

export function beginAppSession() {
  if (localStorage.getItem(STAY_LOGGED_IN_KEY) !== "true") {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export function persistAuthToken(token, stayLoggedIn) {
  if (stayLoggedIn) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(STAY_LOGGED_IN_KEY, "true");
    sessionStorage.removeItem(TOKEN_KEY);
  } else {
    sessionStorage.setItem(TOKEN_KEY, token);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(STAY_LOGGED_IN_KEY);
  }
}

export function readAuthToken() {
  return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
}

export function clearAuthSession() {
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(STAY_LOGGED_IN_KEY);
}

// Reads the numeric user ID from the JWT payload for display decisions only
// (for example, showing Edit/Delete on the user's own posts). The backend
// still verifies the signature and enforces ownership on every request.
export function readAuthUserId() {
  const token = readAuthToken();

  if (!token) return null;

  try {
    const payloadPart = token.split(".")[1];
    const base64 = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const payload = JSON.parse(atob(padded));
    const userId = Number(payload.userId);

    return Number.isSafeInteger(userId) && userId > 0 ? userId : null;
  } catch {
    return null;
  }
}