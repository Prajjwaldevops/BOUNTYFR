"use client";

import DashboardLayout from "@/components/layout/DashboardLayout";
import { motion } from "framer-motion";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Wallet,
  Clock,
  User,
  FileText,
  Upload,
  Shield,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ExternalLink,
  Loader2,
  Lock,
  Tag,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/auth-context";
import { useWallet } from "@/lib/wallet-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as api from "@/lib/api";

const statusColors: Record<string, string> = {
  open: "bg-emerald-500/15 text-emerald-300 border-emerald-500/20",
  in_progress: "bg-cyan-500/15 text-cyan-300 border-cyan-500/20",
  completed: "bg-purple-500/15 text-purple-300 border-purple-500/20",
  disputed: "bg-red-500/15 text-red-300 border-red-500/20",
  submitted: "bg-amber-500/15 text-amber-300 border-amber-500/20",
  expired: "bg-gray-500/15 text-gray-300 border-gray-500/20",
  cancelled: "bg-gray-500/15 text-gray-300 border-gray-500/20",
  pending: "bg-amber-500/15 text-amber-300 border-amber-500/20",
  approved: "bg-emerald-500/15 text-emerald-300 border-emerald-500/20",
  rejected: "bg-red-500/15 text-red-300 border-red-500/20",
};

export default function BountyDetailPage() {
  const params = useParams();
  const bountyId = params.id as string;
  const { user } = useAuth();
  const { address, isConnected, signTransactions, algodClient } = useWallet();
  const queryClient = useQueryClient();
  const router = useRouter();

  const [showSubmitForm, setShowSubmitForm] = useState(false);
  const [submitDescription, setSubmitDescription] = useState("");
  const [submitFile, setSubmitFile] = useState<File | null>(null);
  const [actionError, setActionError] = useState("");

  // Fetch bounty details
  const { data, isLoading, error } = useQuery({
    queryKey: ["bounty", bountyId],
    queryFn: () => api.getBounty(bountyId),
  });

  // Fetch submissions
  const { data: submissions } = useQuery({
    queryKey: ["submissions", bountyId],
    queryFn: () => api.listSubmissions(bountyId),
  });

  // Lock funds mutation
  const lockMutation = useMutation({
    mutationFn: async () => {
      setActionError("");
      if (!isConnected) throw new Error("Connect your wallet first");

      const { unsigned_txns } = await api.lockFunds(bountyId);
      const signedTxns = await signTransactions(unsigned_txns);

      // Submit to network
      const response = await algodClient.sendRawTransaction(signedTxns).do();
      const txId = (response as unknown as Record<string, string>).txid || "";

      // Confirm with backend
      await api.confirmLock(bountyId, txId, data?.bounty.app_id || 0);
      return txId;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bounty", bountyId] });
    },
    onError: (err: Error) => setActionError(err.message),
  });

  // Submit work mutation
  const submitMutation = useMutation({
    mutationFn: async () => {
      setActionError("");
      if (!submitFile) throw new Error("Please select a file");

      const result = await api.submitWork(bountyId, submitFile, submitDescription);

      // If there's an unsigned txn, sign and submit on-chain
      if (result.unsigned_txn && isConnected) {
        const signedTxns = await signTransactions([result.unsigned_txn]);
        await algodClient.sendRawTransaction(signedTxns).do();
      }

      return result;
    },
    onSuccess: () => {
      setShowSubmitForm(false);
      setSubmitFile(null);
      setSubmitDescription("");
      queryClient.invalidateQueries({ queryKey: ["bounty", bountyId] });
      queryClient.invalidateQueries({ queryKey: ["submissions", bountyId] });
    },
    onError: (err: Error) => setActionError(err.message),
  });

  // Approve submission mutation
  const approveMutation = useMutation({
    mutationFn: async (submissionId: string) => {
      setActionError("");
      const res = await api.approveSubmission(bountyId, submissionId);

      if (res.unsigned_txn && isConnected) {
        const signedTxns = await signTransactions([res.unsigned_txn]);
        await algodClient.sendRawTransaction(signedTxns).do();
      }

      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bounty", bountyId] });
      queryClient.invalidateQueries({ queryKey: ["submissions", bountyId] });
    },
    onError: (err: Error) => setActionError(err.message),
  });

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-32">
          <Loader2 className="w-10 h-10 animate-spin text-purple-400" />
        </div>
      </DashboardLayout>
    );
  }

  if (error || !data) {
    return (
      <DashboardLayout>
        <div className="text-center py-32">
          <AlertTriangle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <p className="text-xl font-semibold mb-2">Bounty Not Found</p>
          <p className="text-muted-foreground mb-6">
            {error instanceof Error ? error.message : "This bounty doesn't exist or has been removed."}
          </p>
          <Button variant="outline" onClick={() => router.push("/bounties")} className="border-white/10">
            Browse Bounties
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  const bounty = data.bounty;
  const onChain = data.on_chain;
  const isCreator = user?.id === bounty.creator_id;
  const isDeadlinePassed = new Date(bounty.deadline) < new Date();
  const daysLeft = Math.max(0, Math.ceil((new Date(bounty.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24)));

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-2">
                <Badge className={`${statusColors[bounty.status]} border text-sm`}>
                  {bounty.status.replace("_", " ")}
                </Badge>
                {bounty.app_id && (
                  <Badge variant="outline" className="border-cyan-500/20 text-cyan-300">
                    <Shield className="w-3 h-3 mr-1" /> On-Chain
                  </Badge>
                )}
              </div>
              <h1 className="text-3xl font-bold" style={{ fontFamily: "var(--font-heading)" }}>
                {bounty.title}
              </h1>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-amber-400" style={{ fontFamily: "var(--font-heading)" }}>
                {bounty.reward_algo} ALGO
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                {isDeadlinePassed ? "Deadline passed" : `${daysLeft}d left`}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Info Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { icon: User, label: "Creator", value: bounty.creator?.username || "Unknown" },
            { icon: Clock, label: "Deadline", value: new Date(bounty.deadline).toLocaleDateString() },
            { icon: Upload, label: "Max Subs", value: String(bounty.max_submissions) },
            { icon: Wallet, label: "Escrow", value: onChain ? `${(onChain.escrow_balance / 1_000_000).toFixed(2)} ALGO` : "Not locked" },
          ].map((item) => (
            <div key={item.label} className="glass-card rounded-xl p-3 text-center">
              <item.icon className="w-4 h-4 mx-auto mb-1 text-purple-400" />
              <p className="text-xs text-muted-foreground">{item.label}</p>
              <p className="text-sm font-medium mt-0.5">{item.value}</p>
            </div>
          ))}
        </div>

        {/* Error */}
        {actionError && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-300 text-sm">
            {actionError}
          </div>
        )}

        {/* IPFS Links */}
        {bounty.terms_ipfs_cid && (
          <div className="glass-card rounded-xl p-4 flex items-center gap-3">
            <Shield className="w-5 h-5 text-purple-400 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-purple-300">Bounty Terms on IPFS</p>
              <p className="text-xs text-muted-foreground truncate">CID: {bounty.terms_ipfs_cid}</p>
            </div>
            <a
              href={`https://gateway.pinata.cloud/ipfs/${bounty.terms_ipfs_cid}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button size="sm" variant="outline" className="border-white/10">
                <ExternalLink className="w-3 h-3 mr-1" /> View
              </Button>
            </a>
          </div>
        )}

        {/* Description */}
        <div className="glass-card rounded-2xl p-6">
          <h2 className="text-lg font-semibold mb-3" style={{ fontFamily: "var(--font-heading)" }}>
            Description
          </h2>
          <p className="text-muted-foreground whitespace-pre-wrap leading-relaxed">{bounty.description}</p>
          {bounty.tags && bounty.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {bounty.tags.map((tag) => (
                <Badge key={tag} variant="outline" className="border-white/10 text-muted-foreground">
                  <Tag className="w-3 h-3 mr-1" />
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </div>

        {/* Creator Actions */}
        {isCreator && bounty.status === "open" && !bounty.app_id && (
          <div className="glass-card rounded-2xl p-6 border-amber-500/20">
            <h3 className="text-lg font-semibold flex items-center gap-2 mb-3">
              <Lock className="w-5 h-5 text-amber-400" />
              Lock Funds on Chain
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              Lock {bounty.reward_algo} ALGO in the smart contract escrow to activate this bounty.
            </p>
            <Button
              onClick={() => lockMutation.mutate()}
              disabled={lockMutation.isPending || !isConnected}
              className="bg-gradient-to-r from-amber-500 to-orange-600 text-white border-0"
            >
              {lockMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Lock className="w-4 h-4 mr-2" />
              )}
              {isConnected ? "Lock Funds & Activate" : "Connect Wallet First"}
            </Button>
          </div>
        )}

        {/* Worker Submit */}
        {!isCreator && (bounty.status === "open" || bounty.status === "in_progress") && !isDeadlinePassed && (
          <div className="glass-card rounded-2xl p-6 border-cyan-500/20">
            {!showSubmitForm ? (
              <Button
                onClick={() => setShowSubmitForm(true)}
                className="bg-gradient-to-r from-cyan-500 to-emerald-600 text-white border-0 w-full py-5"
              >
                <Upload className="w-4 h-4 mr-2" />
                Submit Your Work
              </Button>
            ) : (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Upload className="w-5 h-5 text-cyan-400" />
                  Submit Work
                </h3>
                <div className="space-y-2">
                  <Label>Work File (max 10MB)</Label>
                  <Input
                    type="file"
                    onChange={(e) => setSubmitFile(e.target.files?.[0] || null)}
                    className="bg-white/5 border-white/10"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    value={submitDescription}
                    onChange={(e) => setSubmitDescription(e.target.value)}
                    placeholder="Describe your completed work..."
                    className="bg-white/5 border-white/10"
                  />
                </div>
                <div className="flex gap-3">
                  <Button
                    onClick={() => submitMutation.mutate()}
                    disabled={submitMutation.isPending || !submitFile}
                    className="bg-gradient-to-r from-cyan-500 to-emerald-600 text-white border-0"
                  >
                    {submitMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Upload className="w-4 h-4 mr-2" />}
                    Submit & Pin to IPFS
                  </Button>
                  <Button variant="outline" onClick={() => setShowSubmitForm(false)} className="border-white/10">
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Submissions List */}
        {submissions && submissions.length > 0 && (
          <div>
            <h2 className="text-xl font-semibold mb-4" style={{ fontFamily: "var(--font-heading)" }}>
              Submissions ({submissions.length})
            </h2>
            <div className="space-y-3">
              {submissions.map((sub) => (
                <div key={sub.id} className="glass-card rounded-xl p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium">{sub.worker?.username || sub.worker_id.slice(0, 8)}</p>
                        <Badge className={`${statusColors[sub.status]} text-xs border`}>
                          {sub.status}
                        </Badge>
                      </div>
                      {sub.description && (
                        <p className="text-sm text-muted-foreground mt-1">{sub.description}</p>
                      )}
                      <a
                        href={`https://gateway.pinata.cloud/ipfs/${sub.work_ipfs_cid}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-cyan-400 hover:text-cyan-300 mt-2 inline-flex items-center gap-1"
                      >
                        <ExternalLink className="w-3 h-3" /> View on IPFS
                      </a>
                    </div>
                    {isCreator && sub.status === "pending" && (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => approveMutation.mutate(sub.id)}
                          disabled={approveMutation.isPending}
                          className="border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/10"
                        >
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => api.rejectSubmission(bountyId, sub.id, "Needs revision")}
                          className="border-red-500/30 text-red-300 hover:bg-red-500/10"
                        >
                          <XCircle className="w-3 h-3 mr-1" />
                          Reject
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
