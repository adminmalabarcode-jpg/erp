"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

/**
 * Client for the FastAPI backend (apps/api).
 *
 * The API is used only when NEXT_PUBLIC_API_URL is set at build time and the user has signed in.
 * Otherwise every screen keeps showing its built-in sample data. That is how the GitHub Pages demo works.
 */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");
export const apiConfigured = API_URL !== "";

export type Session = {
  token: string;
  tenant: { slug: string; name: string };
  user: { id: string; name: string; email: string; role: string | null; permissions: string[] };
};

const KEY = "erp.session";
const listeners = new Set<() => void>();
let cached: Session | null | undefined;

function read(): Session | null {
  if (cached !== undefined) return cached;
  try {
    cached = JSON.parse(window.localStorage.getItem(KEY) ?? "null");
  } catch {
    cached = null;
  }
  return cached ?? null;
}

function write(s: Session | null) {
  cached = s;
  try {
    if (s) window.localStorage.setItem(KEY, JSON.stringify(s));
    else window.localStorage.removeItem(KEY);
  } catch {
    /* storage unavailable: keep the session in memory only */
  }
  listeners.forEach((l) => l());
}

export function useSession(): Session | null {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => (apiConfigured ? read() : null),
    () => null,
  );
}

/** True when screens should load real data. */
export function useLive(): boolean {
  return useSession() !== null;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public fieldErrors: Record<string, string> = {},
  ) {
    super(message);
  }
}

export async function api<T = unknown>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  if (!apiConfigured) throw new ApiError(0, "NOT_CONFIGURED", "The API address is not set");
  const session = read();
  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/v1${path}`, {
      method: init.method ?? (init.body === undefined ? "GET" : "POST"),
      headers: {
        ...(init.body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(session ? { Authorization: `Bearer ${session.token}` } : {}),
      },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
    });
  } catch {
    throw new ApiError(0, "OFFLINE", "Can't reach the server. Check your connection and try again.");
  }
  if (res.status === 401 && session) write(null); // token expired → back to sign-in
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    const e = data?.error ?? {};
    throw new ApiError(res.status, e.code ?? "ERROR", e.message ?? `Request failed (${res.status})`, e.field_errors ?? {});
  }
  return data as T;
}

export async function signIn(tenant: string, email: string, password: string): Promise<Session> {
  const r = await api<{ access_token: string; tenant: Session["tenant"]; user: Session["user"] }>("/auth/login", { body: { tenant, email, password } });
  const s = { token: r.access_token, tenant: r.tenant, user: r.user };
  write(s);
  return s;
}

export function signOut() {
  write(null);
}

/** Loads data from the API when signed in. Returns null while loading or when showing sample data. */
export function useApi<T>(path: string | null): { data: T | null; error: ApiError | null; reload: () => void } {
  const live = useLive();
  const [state, setState] = useState<{ data: T | null; error: ApiError | null }>({ data: null, error: null });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!live || !path) {
      setState({ data: null, error: null });
      return;
    }
    let gone = false;
    api<T>(path).then(
      (data) => !gone && setState({ data, error: null }),
      (error: ApiError) => !gone && setState({ data: null, error }),
    );
    return () => {
      gone = true;
    };
  }, [live, path, tick]);
  return { ...state, reload: () => setTick((t) => t + 1) };
}

export const num = (v: string | number | null | undefined) => Number(v ?? 0);

// ---- API shapes used by the screens ----------------------------------------------------
export type ApiVariant = { id: string; sku: string; size: string | null; colour: string | null; barcode: string | null };
export type ApiItem = { id: string; code: string; name: string; category: string | null; mrp: string; tax_rate: string; status: string; variants: ApiVariant[] };
export type ApiPage<T> = { total: number; items: T[] };
export type ApiBalance = { item: string; sku: string; size: string | null; colour: string | null; barcode: string | null; warehouse: string; on_hand: string; available: string; avg_cost: string; value: string };
export type ApiWarehouse = { id: string; code: string; name: string; branch_id: string | null };
export type ApiBranch = { id: string; code: string; name: string };
