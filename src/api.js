/**
 * api.js — one place for the backend URL, tokens and every request.
 *
 * Local dev  : REACT_APP_API_URL from .env.development  (http://localhost:5000)
 * Production : REACT_APP_API_URL from .env.production
 */
/**
 * Backend base URL — never hardcoded to a demo host.
 *   dev        : .env.development  REACT_APP_API_URL=http://localhost:5000
 *   production : REACT_APP_API_URL (e.g. https://oshas.us)
 *                empty  -> same origin as the site (API served under /api)
 */
const ENV_API = (process.env.REACT_APP_API_URL || "").trim().replace(/\/+$/, "");
export const API_BASE = ENV_API || (
  process.env.NODE_ENV === "production" && typeof window !== "undefined"
    ? window.location.origin
    : "http://localhost:5000"
);

export const apiUrl = (p) => `${API_BASE}${p.startsWith("/") ? p : "/" + p}`;

const TOKEN_KEY = "osheq_student_token";

export const studentInfo = {
  get: () => { try { return JSON.parse(localStorage.getItem("osheq_student_info") || "null"); } catch { return null; } },
  set: (u) => localStorage.setItem("osheq_student_info", JSON.stringify(u || {})),
  clear: () => localStorage.removeItem("osheq_student_info"),
};

export const studentToken = {
  get: () => localStorage.getItem(TOKEN_KEY) || "",
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

async function request(path, { method = "GET", body, auth = true } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth && studentToken.get()) headers.Authorization = `Bearer ${studentToken.get()}`;

  const res = await fetch(apiUrl(path), {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  let data = null;
  try { data = await res.json(); } catch { data = null; }

  if (!res.ok) {
    const err = new Error((data && data.error) || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    if (res.status === 401) studentToken.clear();
    throw err;
  }
  return data;
}

export const api = {
  health: () => request("/api/health", { auth: false }),
  courses: (group) => request(`/api/courses${group ? `?group=${encodeURIComponent(group)}` : ""}`, { auth: false }),

  /* public */
  register: (payload) => request("/api/register", { method: "POST", body: payload, auth: false }),
  /* Login ab 200 + ok:false deta hai (pending / rejected / galat password),
     is liye yahan error bana kar phenkte hain — UI ko wohi purana shape milta hai. */
  login: async (email, password, type) => {
    const data = await request("/api/login", {
      method: "POST", body: { email, password, type: type || "student" }, auth: false,
    });
    if (!data || data.ok === false) {
      const err = new Error((data && data.error) || "Sign in failed.");
      err.status = data && data.status;
      err.code = data && data.code;
      err.data = data;
      throw err;
    }
    return data;
  },
  verify: (certNo) => request(`/api/verify?certNo=${encodeURIComponent(certNo)}`, { auth: false }),
  registrationStatus: (email) => request("/api/registration-status", { method: "POST", body: { email }, auth: false }),

  /* student session */
  me: () => request("/api/me"),
  academyStudents: () => request("/api/academy/students"),
  academyAddStudent: (body) => request("/api/academy/students", { method: "POST", body }),
  /* Academy apne hi students ko accept / reject karti hai. */
  academyApproveStudent: (id) => request(`/api/academy/students/${id}/approve`, { method: "POST", body: {} }),
  academyRejectStudent: (id, reason) => request(`/api/academy/students/${id}/reject`, { method: "POST", body: { reason: reason || "" } }),
  changePassword: (currentPassword, newPassword) =>
    request("/api/me/change-password", { method: "POST", body: { currentPassword, newPassword } }),

  /* certificates */
  requestCertificate: (payload) => request("/api/certificates/request", { method: "POST", body: payload }),
  myCertificates: () => request("/api/my-certificates"),

  /* absolute download helper (browser handles the file itself) */
  downloadHref: (id) => apiUrl(`/api/certificates/${id}/download`),
};
