// auth.js — shared across all pages.
// This is a real app the user runs on their own machine/server, not a
// sandboxed Claude.ai artifact, so localStorage is fine here for the
// session token.

const API_BASE = "http://localhost:5000/api";
const AUTH_TOKEN_KEY = "cwf_token";
const AUTH_USER_KEY = "cwf_user";

const Auth = {
  getToken() {
    return localStorage.getItem(AUTH_TOKEN_KEY);
  },
  getUser() {
    try {
      return JSON.parse(localStorage.getItem(AUTH_USER_KEY) || "null");
    } catch {
      return null;
    }
  },
  isLoggedIn() {
    return !!Auth.getToken();
  },
  setSession(token, user) {
    localStorage.setItem(AUTH_TOKEN_KEY, token);
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
  },
  logout() {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
    window.location.href = "login.html";
  },
  requireAuth() {
    if (!Auth.isLoggedIn()) {
      const returnTo = encodeURIComponent(window.location.pathname + window.location.search);
      window.location.href = `login.html?returnTo=${returnTo}`;
      return false;
    }
    return true;
  },
  initials(name) {
    if (!name) return "?";
    return name.trim().split(/\s+/).slice(0, 2).map(p => p[0].toUpperCase()).join("");
  }
};

// Fetch wrapper that attaches the auth token and gives friendly errors.
async function apiFetch(path, options = {}) {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  const token = Auth.getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  } catch (err) {
    throw new Error("Can't reach the server. Is the backend running on localhost:5000?");
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // no JSON body
  }

  if (!response.ok) {
    if (response.status === 401) {
      Auth.logout();
    }
    throw new Error((data && data.error) || `Request failed (${response.status})`);
  }

  return data;
}

// Small toast helper — expects a <div class="toast" id="toast"> on the page.
function showToast(message, isError = false) {
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.innerHTML = `<i class="fas ${isError ? 'fa-exclamation-circle' : 'fa-check-circle'}"></i> ${message}`;
  toast.classList.toggle("error", isError);
  toast.classList.add("visible");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove("visible"), 3000);
}

// Renders the appbar's right-side auth control (avatar if logged in, "Sign in" if not).
// Expects an element with id="authSlot" in the appbar.
function renderAuthSlot() {
  const slot = document.getElementById("authSlot");
  if (!slot) return;

  const user = Auth.getUser();
  if (user) {
    slot.innerHTML = `<a href="profile.html" class="avatar-btn" title="${user.name}">${Auth.initials(user.name)}</a>`;
  } else {
    slot.innerHTML = `<a href="login.html" class="appbar-btn" title="Sign in"><i class="fas fa-user"></i></a>`;
  }
}

document.addEventListener("DOMContentLoaded", renderAuthSlot);
