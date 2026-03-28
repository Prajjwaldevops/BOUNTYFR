// ==========================================================================
// BountyVault — Shared TypeScript Types (mirrors Go backend models)
// ==========================================================================

export type UserRole = "creator" | "worker" | "admin";
export type BountyStatus = "open" | "in_progress" | "submitted" | "completed" | "disputed" | "expired" | "cancelled";
export type SubmissionStatus = "pending" | "approved" | "rejected" | "disputed";
export type DisputeStatus = "open" | "resolved_creator" | "resolved_worker" | "escalated";

export interface Profile {
  id: string;
  auth_user_id: string;
  username: string;
  display_name?: string;
  avatar_url?: string;
  wallet_address?: string;
  role: UserRole;
  bio?: string;
  reputation_score: number;
  total_bounties_created: number;
  total_bounties_completed: number;
  created_at: string;
  updated_at: string;
}

export interface Bounty {
  id: string;
  creator_id: string;
  title: string;
  description: string;
  reward_algo: number;
  terms_ipfs_cid?: string;
  terms_hash?: string;
  deadline: string;
  status: BountyStatus;
  app_id?: number;
  escrow_txn_id?: string;
  max_submissions: number;
  tags?: string[];
  created_at: string;
  updated_at: string;
  creator?: Profile;
  submissions?: Submission[];
  submission_count?: number;
}

export interface Submission {
  id: string;
  bounty_id: string;
  worker_id: string;
  work_ipfs_cid: string;
  work_hash: string;
  description?: string;
  submission_txn_id?: string;
  status: SubmissionStatus;
  feedback?: string;
  submitted_at: string;
  reviewed_at?: string;
  worker?: Profile;
  bounty?: Bounty;
}

export interface Dispute {
  id: string;
  bounty_id: string;
  submission_id: string;
  initiated_by: string;
  reason: string;
  evidence_ipfs_cid?: string;
  status: DisputeStatus;
  resolution_notes?: string;
  resolved_at?: string;
  created_at: string;
}

export interface TransactionLog {
  id: string;
  bounty_id?: string;
  actor_id?: string;
  action: string;
  txn_id?: string;
  amount_algo?: number;
  metadata?: Record<string, unknown>;
  created_at: string;
}

// API Response wrappers
export interface APIResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total_count: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface AuthResponse {
  token: string;
  user: Profile;
  message: string;
}

export interface IPFSPinResponse {
  ipfs_hash: string;
  pin_size: number;
  timestamp: string;
  gateway_url: string;
}

export interface BountyOnChainInfo {
  reward: number;
  deadline: number;
  status: number;
  submission_count: number;
  max_submissions: number;
  escrow_balance: number;
}

// Request DTOs
export interface CreateBountyRequest {
  title: string;
  description: string;
  reward_algo: number;
  deadline: string;
  max_submissions?: number;
  tags?: string[];
}

export interface RegisterRequest {
  email: string;
  password: string;
  username: string;
  display_name?: string;
  role: "creator" | "worker";
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface BountyListQuery {
  status?: string;
  page?: number;
  page_size?: number;
  search?: string;
  sort_by?: string;
  order?: "asc" | "desc";
}
