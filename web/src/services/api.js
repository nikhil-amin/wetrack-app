// Talks to the WeTrack API. In development, Vite passes /api to the API on localhost:3000
// (see vite.config.js). A production build has the API's address built in as VITE_API_URL.
const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
const TOKEN_KEY = "wetrack.token";

// How often open screens check for changes your partner made.
const REFRESH_MS = 10000;

const unauthorizedListeners = new Set();
const changeListeners = new Set();

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Private browsing can refuse storage; the sign-in then lasts until the tab closes.
  }
}

export function onUnauthorized(listener) {
  unauthorizedListeners.add(listener);
  return () => unauthorizedListeners.delete(listener);
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

function messageFrom(body, status) {
  if (Array.isArray(body) && body.length) {
    return body.join(" ");
  }
  if (body && typeof body.message === "string") {
    return body.message;
  }
  return status >= 500 ? "Something went wrong. Please try again." : "That didn't work. Please try again.";
}

export async function apiRequest(path, { method = "GET", body } = {}) {
  const headers = {};
  const token = getToken();

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Can't reach WeTrack right now. Check your connection and try again.", 0);
  }

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401 && token && !path.startsWith("/api/auth/")) {
      unauthorizedListeners.forEach((listener) => listener());
    }
    throw new ApiError(messageFrom(data, response.status), response.status);
  }

  return data;
}

// Runs after a change you made, so every open screen shows it straight away.
export function notifyChange() {
  changeListeners.forEach((reload) => reload());
}

export async function mutate(path, options) {
  const result = await apiRequest(path, options);
  notifyChange();
  return result;
}

// Keeps a screen up to date: loads now, again every few seconds while the page is in view,
// when you come back to the tab, and after any change you make. Returns a function that stops it.
// load() returns the data; a 404 (no household yet) gives whenMissing instead of an error.
export function subscribe(load, onData, onError, { whenMissing } = {}) {
  let stopped = false;
  let lastJson = null;

  const run = async () => {
    try {
      const data = await load();
      const json = JSON.stringify(data);
      if (!stopped && json !== lastJson) {
        lastJson = json;
        onData(data);
      }
    } catch (error) {
      if (stopped) {
        return;
      }
      if (error?.status === 404 && whenMissing !== undefined) {
        const json = JSON.stringify(whenMissing);
        if (json !== lastJson) {
          lastJson = json;
          onData(whenMissing);
        }
        return;
      }
      onError?.(error);
    }
  };

  const onVisible = () => {
    if (document.visibilityState === "visible") {
      run();
    }
  };

  run();
  const timer = setInterval(onVisible, REFRESH_MS);
  document.addEventListener("visibilitychange", onVisible);
  changeListeners.add(run);

  return () => {
    stopped = true;
    clearInterval(timer);
    document.removeEventListener("visibilitychange", onVisible);
    changeListeners.delete(run);
  };
}

export const get = (path) => () => apiRequest(path);
