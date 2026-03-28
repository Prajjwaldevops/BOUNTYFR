// ==========================================================================
// BountyVault — API Client
// Typed HTTP client for all Go backend endpoints with JWT auth.
// ==========================================================================

import type {
  APIResponse,
  AuthResponse,
  Bounty,
  BountyListQuery,
  BountyOnChainInfo,
  CreateBountyRequest,
  LoginRequest,
  PaginatedResponse,
  Profile,
  RegisterRequest,
  Submission,
} from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

// ---------- Token Management ----------

let accessToken: string | null = null;

export function setToken(token: string | null) {
  accessToken = token;
  if (token) {
    localStorage.setItem("bv_token", token);
  } else {
    localStorage.removeItem("bv_token");
  }
}

export function getToken(): string | null {
  if (accessToken) return accessToken;
  if (typeof window !== "undefined") {
    accessToken = localStorage.getItem("bv_token");
  }
  return accessToken;
}

export function clearToken() {
  accessToken = null;
  localStorage.removeItem("bv_token");
}

// ---------- Base Fetch Wrapper ----------

async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<APIResponse<T>> {
  const token = getToken();
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  // Only set Content-Type for non-FormData requests
  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const json: APIResponse<T> = await res.json();

  if (!res.ok || !json.success) {
    throw new Error(json.error || `API error: ${res.status}`);
  }

  return json;
}

// ==========================================================================
// AUTH ENDPOINTS
// ==========================================================================

export async function register(data: RegisterRequest): Promise<AuthResponse> {
  const res = await apiFetch<AuthResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(data),
  });
  if (res.data) {
    setToken(res.data.token);
  }
  return res.data!;
}

export async function login(data: LoginRequest): Promise<AuthResponse> {
  const res = await apiFetch<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(data),
  });
  if (res.data) {
    setToken(res.data.token);
  }
  return res.data!;
}

export async function getMe(): Promise<Profile> {
  const res = await apiFetch<Profile>("/api/auth/me");
  return res.data!;
}

export async function updateProfile(
  data: Partial<Profile>
): Promise<Profile> {
  const res = await apiFetch<Profile>("/api/auth/profile", {
    method: "PUT",
    body: JSON.stringify(data),
  });
  return res.data!;
}

export async function refreshToken(
  refreshTokenStr: string
): Promise<AuthResponse> {
  const res = await apiFetch<AuthResponse>("/api/auth/refresh", {
    method: "POST",
    body: JSON.stringify({ refresh_token: refreshTokenStr }),
  });
  if (res.data) {
    setToken(res.data.token);
  }
  return res.data!;
}

// ==========================================================================
// BOUNTY ENDPOINTS
// ==========================================================================

export async function listBounties(
  query?: BountyListQuery
): Promise<PaginatedResponse<Bounty>> {
  const params = new URLSearchParams();
  if (query?.status) params.set("status", query.status);
  if (query?.page) params.set("page", String(query.page));
  if (query?.page_size) params.set("page_size", String(query.page_size));
  if (query?.search) params.set("search", query.search);
  if (query?.sort_by) params.set("sort_by", query.sort_by);
  if (query?.order) params.set("order", query.order);

  const qs = params.toString();
  const res = await apiFetch<PaginatedResponse<Bounty>>(
    `/api/bounties${qs ? `?${qs}` : ""}`
  );
  return res.data!;
}

export async function getBounty(
  id: string
): Promise<{ bounty: Bounty; on_chain?: BountyOnChainInfo }> {
  const res = await apiFetch<{ bounty: Bounty; on_chain?: BountyOnChainInfo }>(
    `/api/bounties/${id}`
  );
  return res.data!;
}

export async function createBounty(data: CreateBountyRequest) {
  const res = await apiFetch<{
    bounty: Bounty;
    ipfs: { ipfs_hash: string };
    terms_hash: string;
  }>("/api/bounties", {
    method: "POST",
    body: JSON.stringify(data),
  });
  return res.data!;
}

export async function lockFunds(bountyId: string) {
  const res = await apiFetch<{
    unsigned_txns: string[];
    bounty_id: string;
  }>(`/api/bounties/${bountyId}/lock`, { method: "POST" });
  return res.data!;
}

export async function confirmLock(
  bountyId: string,
  txnId: string,
  appId: number
) {
  const res = await apiFetch(`/api/bounties/${bountyId}/confirm-lock`, {
    method: "POST",
    body: JSON.stringify({ txn_id: txnId, app_id: appId }),
  });
  return res;
}

export async function submitWork(bountyId: string, file: File, description: string) {
  const formData = new FormData();
  formData.append("work_file", file);
  formData.append("description", description);

  const res = await apiFetch<{
    submission: Submission;
    ipfs: { ipfs_hash: string };
    work_hash: string;
    unsigned_txn: string;
  }>(`/api/bounties/${bountyId}/submit`, {
    method: "POST",
    body: formData,
  });
  return res.data!;
}

export async function approveSubmission(bountyId: string, submissionId: string) {
  const res = await apiFetch<{
    unsigned_txn: string;
    bounty_id: string;
    submission_id: string;
    worker: string;
    reward_algo: number;
  }>(`/api/bounties/${bountyId}/approve`, {
    method: "PUT",
    body: JSON.stringify({ submission_id: submissionId }),
  });
  return res.data!;
}

export async function rejectSubmission(
  bountyId: string,
  submissionId: string,
  feedback: string
) {
  const res = await apiFetch(`/api/bounties/${bountyId}/reject`, {
    method: "PUT",
    body: JSON.stringify({
      action: "reject",
      feedback,
    }),
  });
  return res;
}

export async function initiateDispute(
  bountyId: string,
  submissionId: string,
  reason: string
) {
  const res = await apiFetch<{
    dispute: unknown;
    unsigned_txn: string;
  }>(`/api/bounties/${bountyId}/dispute`, {
    method: "POST",
    body: JSON.stringify({ submission_id: submissionId, reason }),
  });
  return res.data!;
}

export async function listSubmissions(bountyId: string): Promise<Submission[]> {
  const res = await apiFetch<Submission[]>(
    `/api/bounties/${bountyId}/submissions`
  );
  return res.data!;
}

// ==========================================================================
// IPFS ENDPOINTS
// ==========================================================================

export async function pinToIPFS(file: File) {
  const formData = new FormData();
  formData.append("file", file);

  const res = await apiFetch<{
    ipfs_hash: string;
    gateway_url: string;
  }>("/api/ipfs/pin", {
    method: "POST",
    body: formData,
  });
  return res.data!;
}

// ==========================================================================
// HEALTH CHECK
// ==========================================================================

export async function healthCheck() {
  const res = await fetch(`${API_BASE}/health`);
  return res.json();
}
