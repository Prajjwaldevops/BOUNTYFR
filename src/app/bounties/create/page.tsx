"use client";

import DashboardLayout from "@/components/layout/DashboardLayout";
import { motion } from "framer-motion";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  FileText,
  Wallet,
  Calendar,
  Tag,
  Info,
  Upload,
  ArrowRight,
  Shield,
  Loader2,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/lib/auth-context";
import * as api from "@/lib/api";

export default function CreateBountyPage() {
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [reward, setReward] = useState("");
  const [deadline, setDeadline] = useState("");
  const [maxSubmissions, setMaxSubmissions] = useState("5");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successData, setSuccessData] = useState<{ bountyId: string; ipfsHash: string } | null>(null);
  const { user } = useAuth();
  const router = useRouter();

  const addTag = () => {
    if (tagInput.trim() && tags.length < 10 && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput("");
    }
  };

  const removeTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      if (!user) {
        router.push("/auth/login");
        return;
      }

      const deadlineISO = new Date(deadline).toISOString();

      const result = await api.createBounty({
        title,
        description,
        reward_algo: parseFloat(reward),
        deadline: deadlineISO,
        max_submissions: parseInt(maxSubmissions),
        tags,
      });

      setSuccessData({
        bountyId: result.bounty.id,
        ipfsHash: result.ipfs.ipfs_hash,
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create bounty");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (successData) {
    return (
      <DashboardLayout>
        <div className="max-w-3xl mx-auto text-center py-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card rounded-2xl p-10"
          >
            <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center">
              <FileText className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold mb-2" style={{ fontFamily: "var(--font-heading)" }}>
              Bounty Created! 🎉
            </h2>
            <p className="text-muted-foreground mb-4">
              Your bounty terms have been pinned to IPFS and stored in the database.
            </p>
            <div className="glass rounded-lg p-4 text-sm text-left space-y-2 mb-6">
              <p><span className="text-purple-300">IPFS CID:</span> {successData.ipfsHash}</p>
              <p><span className="text-purple-300">Bounty ID:</span> {successData.bountyId}</p>
            </div>
            <p className="text-sm text-amber-300 mb-6">
              ⚡ Next step: Lock funds on-chain to activate the escrow.
            </p>
            <div className="flex gap-3 justify-center">
              <Button
                onClick={() => router.push(`/bounties/${successData.bountyId}`)}
                className="bg-gradient-to-r from-purple-600 to-cyan-600 text-white border-0"
              >
                View Bounty & Lock Funds
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setSuccessData(null);
                  setTitle("");
                  setDescription("");
                  setReward("");
                  setDeadline("");
                  setTags([]);
                }}
                className="border-white/10"
              >
                Create Another
              </Button>
            </div>
          </motion.div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold mb-1" style={{ fontFamily: "var(--font-heading)" }}>
            Create a <span className="gradient-text">Bounty</span>
          </h1>
          <p className="text-muted-foreground">
            Define your task and lock ALGO funds in escrow
          </p>
        </motion.div>

        {/* Security Notice */}
        <div className="glass-card rounded-xl p-4 flex items-start gap-3 border-purple-500/20">
          <Shield className="w-5 h-5 text-purple-400 flex-shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-medium text-purple-300 mb-1">Trustless Escrow</p>
            <p className="text-muted-foreground">
              Your bounty terms will be stored on IPFS and their SHA-256 hash recorded on-chain.
              Funds are locked in the smart contract — not BountyVault.
            </p>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-300 text-sm">
            {error}
          </div>
        )}

        {/* Form */}
        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-6"
          onSubmit={handleSubmit}
        >
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title" className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-purple-400" />
              Bounty Title
            </Label>
            <Input
              id="title"
              placeholder="e.g., Build a Token Vesting Dashboard"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-white/5 border-white/10 focus:border-purple-500/50 h-12"
              maxLength={300}
              minLength={5}
              required
            />
            <p className="text-xs text-muted-foreground">Be specific and descriptive (5-300 characters)</p>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description" className="flex items-center gap-2">
              <Info className="w-4 h-4 text-cyan-400" />
              Description & Requirements
            </Label>
            <Textarea
              id="description"
              placeholder="Describe in detail what needs to be built, acceptance criteria, tech requirements..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="bg-white/5 border-white/10 focus:border-purple-500/50 min-h-[160px] resize-y"
              minLength={20}
              required
            />
          </div>

          {/* Reward & Deadline Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="reward" className="flex items-center gap-2">
                <Wallet className="w-4 h-4 text-amber-400" />
                Reward (ALGO)
              </Label>
              <Input
                id="reward"
                type="number"
                min="1"
                step="0.1"
                placeholder="e.g., 25"
                value={reward}
                onChange={(e) => setReward(e.target.value)}
                className="bg-white/5 border-white/10 focus:border-purple-500/50 h-12"
                required
              />
              <p className="text-xs text-muted-foreground">Minimum: 1 ALGO</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="deadline" className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-400" />
                Deadline
              </Label>
              <Input
                id="deadline"
                type="datetime-local"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="bg-white/5 border-white/10 focus:border-purple-500/50 h-12"
                required
              />
              <p className="text-xs text-muted-foreground">Must be at least 1 hour from now</p>
            </div>
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Tag className="w-4 h-4 text-pink-400" />
              Tags ({tags.length}/10)
            </Label>
            <div className="flex gap-2">
              <Input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                placeholder="Add a tag (e.g., React, Algorand)"
                className="bg-white/5 border-white/10 focus:border-purple-500/50"
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag())}
              />
              <Button type="button" variant="outline" onClick={addTag} className="border-white/10">
                Add
              </Button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="outline"
                    className="border-purple-500/20 text-purple-300 cursor-pointer hover:border-red-500/30 hover:text-red-300 transition-colors"
                    onClick={() => removeTag(tag)}
                  >
                    {tag} ×
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Max Submissions */}
          <div className="space-y-2">
            <Label htmlFor="maxSubmissions" className="flex items-center gap-2">
              <Upload className="w-4 h-4 text-blue-400" />
              Max Submissions
            </Label>
            <Input
              id="maxSubmissions"
              type="number"
              min="1"
              max="50"
              value={maxSubmissions}
              onChange={(e) => setMaxSubmissions(e.target.value)}
              className="bg-white/5 border-white/10 focus:border-purple-500/50 h-12 max-w-[200px]"
            />
          </div>

          {/* Submit */}
          <div className="pt-4 flex flex-col sm:flex-row gap-3">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white border-0 shadow-xl shadow-purple-500/20 py-6 text-base rounded-xl group flex-1"
            >
              {isSubmitting ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  Create Bounty & Pin to IPFS
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </Button>
          </div>

          <p className="text-xs text-muted-foreground text-center">
            After creating, you will need to sign a transaction to lock funds in the smart contract escrow.
          </p>
        </motion.form>
      </div>
    </DashboardLayout>
  );
}
