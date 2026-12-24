const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3003";

const ACCESS_KEY = "glowbe_access_token";
const REFRESH_KEY = "glowbe_refresh_token";
const RESET_CODE_KEY = "glowbe_reset_code";
const DEV_OTP_KEY = "glowbe_dev_otp";

export const USER_UPDATED_EVENT = "glowbe:user-updated";

export type AuthResponse<T = unknown> = {
  success: boolean;
  message?: string;
  field?: string;
  data?: T;
};

export type CurrentUser = {
  user_id: string;
  name: string;
  email: string;
  phone_number: string | null;
  profile_picture: string | null;
  email_verified: boolean;
  totp_enabled?: boolean;
  identity_country?: string | null;
  bvn_last4?: string | null;
  identity_submitted_at?: string | null;
  display_currency?: "NGN" | "USD" | null;
};

export type TwoFaStatus = {
  enabled: boolean;
  enabledAt: string | null;
  backupCodesRemaining: number;
};

export type TwoFaSetup = {
  otpauthUrl: string;
  qrDataUrl: string;
  manualKey: string;
};

const USER_CACHE_KEY = "glowbe_cached_user";

let cachedUser: CurrentUser | null = null;
let inflightUser: Promise<CurrentUser | null> | null = null;

function readStoredUser() {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(USER_CACHE_KEY);
    return raw ? (JSON.parse(raw) as CurrentUser) : null;
  } catch {
    return null;
  }
}

function writeStoredUser(user: CurrentUser | null) {
  if (typeof window === "undefined") return;
  if (user) sessionStorage.setItem(USER_CACHE_KEY, JSON.stringify(user));
  else sessionStorage.removeItem(USER_CACHE_KEY);
}

export function getCachedUser() {
  if (cachedUser) return cachedUser;
  cachedUser = readStoredUser();
  return cachedUser;
}

export class AuthApiError extends Error {
  status: number;
  payload: AuthResponse;

  constructor(status: number, payload: AuthResponse) {
    super(payload.message || "Request failed");
    this.status = status;
    this.payload = payload;
  }
}

async function parse<T>(response: Response) {
  const payload = (await response.json().catch(() => ({ success: false, message: "Unexpected server response" }))) as AuthResponse<T>;
  if (!response.ok || payload.success === false) throw new AuthApiError(response.status, payload);
  return payload;
}

export async function authRequest<T>(path: string, body?: unknown) {
  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body ?? {}),
  });
  return parse<T>(response);
}

export function saveSession(accessToken: string, refreshToken: string) {
  localStorage.setItem(ACCESS_KEY, accessToken);
  localStorage.setItem(REFRESH_KEY, refreshToken);
}

export function saveResetCode(code: string) {
  sessionStorage.setItem(RESET_CODE_KEY, code);
}

export function readResetCode() {
  if (typeof window === "undefined") return "";
  return sessionStorage.getItem(RESET_CODE_KEY) || "";
}

export function clearResetCode() {
  sessionStorage.removeItem(RESET_CODE_KEY);
}

/** Dev-only fallback when inbox delivery is offline (never set in production). */
export function saveDevOtp(code?: string | null) {
  if (typeof window === "undefined") return;
  if (code) sessionStorage.setItem(DEV_OTP_KEY, code);
  else sessionStorage.removeItem(DEV_OTP_KEY);
}

export function readDevOtp() {
  if (typeof window === "undefined") return "";
  return sessionStorage.getItem(DEV_OTP_KEY) || "";
}

export function clearDevOtp() {
  sessionStorage.removeItem(DEV_OTP_KEY);
}

export function readAccessToken() {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(ACCESS_KEY) || "";
}

export function clearSession() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
  cachedUser = null;
  inflightUser = null;
  writeStoredUser(null);
}

let refreshing: Promise<string | null> | null = null;

/** Swaps the refresh token for a new access token. Concurrent callers share one request. */
function refreshAccessToken() {
  refreshing ??= (async () => {
    const refreshToken = localStorage.getItem(REFRESH_KEY);
    if (!refreshToken) return null;
    try {
      const payload = await authRequest<{ accessToken: string }>("/api/auth/refresh", { refreshToken });
      const token = payload.data?.accessToken ?? null;
      if (token) localStorage.setItem(ACCESS_KEY, token);
      return token;
    } catch {
      clearSession();
      return null;
    } finally {
      refreshing = null;
    }
  })();
  return refreshing;
}

/** Authenticated request. Sends JSON, or FormData as-is, and retries once after refreshing an expired token. */
export async function apiFetch<T>(path: string, init: { method?: string; body?: unknown } = {}) {
  const isForm = typeof FormData !== "undefined" && init.body instanceof FormData;

  const send = (token: string) =>
    fetch(`${API_URL}${path}`, {
      method: init.method ?? "GET",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(init.body !== undefined && !isForm ? { "Content-Type": "application/json" } : {}),
      },
      body: init.body === undefined ? undefined : isForm ? (init.body as FormData) : JSON.stringify(init.body),
    });

  let response = await send(readAccessToken());
  if (response.status === 401) {
    const token = await refreshAccessToken();
    if (token) response = await send(token);
  }
  return parse<T>(response);
}

export function notifyUserUpdated(user: CurrentUser) {
  cachedUser = user;
  writeStoredUser(user);
  window.dispatchEvent(new CustomEvent<CurrentUser>(USER_UPDATED_EVENT, { detail: user }));
}

export async function fetchCurrentUser(options?: { refresh?: boolean }) {
  if (!readAccessToken()) {
    cachedUser = null;
    inflightUser = null;
    writeStoredUser(null);
    return null;
  }
  const existing = getCachedUser();
  if (!options?.refresh && existing) return existing;
  if (inflightUser) return inflightUser;

  inflightUser = (async () => {
    try {
      const payload = await apiFetch<{ user?: CurrentUser }>("/api/auth/me");
      cachedUser = payload.data?.user ?? null;
      writeStoredUser(cachedUser);
      return cachedUser;
    } catch {
      return cachedUser;
    } finally {
      inflightUser = null;
    }
  })();

  return inflightUser;
}

export async function uploadAvatar(file: File) {
  const body = new FormData();
  body.append("avatar", file);
  const payload = await apiFetch<{ user: CurrentUser }>("/api/users/me/avatar", { method: "POST", body });
  if (payload.data?.user) notifyUserUpdated(payload.data.user);
  return payload.data?.user ?? null;
}

export async function removeAvatar() {
  const payload = await apiFetch<{ user: CurrentUser }>("/api/users/me/avatar", { method: "DELETE" });
  if (payload.data?.user) notifyUserUpdated(payload.data.user);
  return payload.data?.user ?? null;
}

export async function changePassword(currentPassword: string, newPassword: string) {
  const payload = await apiFetch<{ accessToken: string; refreshToken: string }>("/api/auth/change-password", {
    method: "POST",
    body: { currentPassword, newPassword },
  });
  if (payload.data?.accessToken && payload.data.refreshToken) {
    saveSession(payload.data.accessToken, payload.data.refreshToken);
  }
  return payload;
}

export type AuthSession = {
  id: string;
  device: string;
  ip: string;
  seen: string;
  current: boolean;
  phone: boolean;
  createdAt: string;
};

export async function fetchSessions() {
  const payload = await apiFetch<{ sessions: AuthSession[] }>("/api/auth/sessions");
  return payload.data?.sessions ?? [];
}

export async function revokeSession(sessionId: string) {
  return apiFetch<undefined>(`/api/auth/sessions/${encodeURIComponent(sessionId)}`, { method: "DELETE" });
}

export async function revokeOtherSessions() {
  return apiFetch<undefined>("/api/auth/sessions/revoke-others", { method: "POST", body: {} });
}

export async function fetchTwoFaStatus() {
  const payload = await apiFetch<TwoFaStatus>("/api/auth/2fa/status");
  return payload.data ?? { enabled: false, enabledAt: null, backupCodesRemaining: 0 };
}

/** Dedupes Strict Mode double-mounts so both callers share one /setup response. */
let inflightTwoFaSetup: Promise<TwoFaSetup> | null = null;

export async function startTwoFaSetup() {
  if (inflightTwoFaSetup) return inflightTwoFaSetup;
  inflightTwoFaSetup = (async () => {
    const payload = await apiFetch<TwoFaSetup>("/api/auth/2fa/setup", { method: "POST", body: {} });
    if (!payload.data?.qrDataUrl || !payload.data.manualKey) {
      throw new AuthApiError(500, { success: false, message: "Could not start 2FA setup" });
    }
    return payload.data;
  })().finally(() => {
    inflightTwoFaSetup = null;
  });
  return inflightTwoFaSetup;
}

export async function confirmTwoFaSetup(code: string) {
  const payload = await apiFetch<{ enabled: boolean; backupCodes: string[]; backupCodesRemaining: number }>(
    "/api/auth/2fa/confirm",
    { method: "POST", body: { code } },
  );
  return payload;
}

export async function verifyTwoFaCode(code: string) {
  const payload = await apiFetch<{ verified: boolean; backupCodesRemaining: number }>("/api/auth/2fa/verify", {
    method: "POST",
    body: { code },
  });
  return payload;
}

export async function disableTwoFa(code: string) {
  return apiFetch<undefined>("/api/auth/2fa/disable", { method: "POST", body: { code } });
}

export async function regenerateBackupCodes(code: string) {
  const payload = await apiFetch<{ backupCodes: string[]; backupCodesRemaining: number }>(
    "/api/auth/2fa/backup-codes/regenerate",
    { method: "POST", body: { code } },
  );
  return payload;
}

/** Finish login after password when TOTP is required. Uses the short-lived pre2fa token. */
export async function verifyTwoFaLogin(pre2faToken: string, code: string) {
  const response = await fetch(`${API_URL}/api/auth/2fa/verify-login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${pre2faToken}`,
    },
    body: JSON.stringify({ code }),
  });
  return parse<{ accessToken: string; refreshToken: string; user?: CurrentUser }>(response);
}
