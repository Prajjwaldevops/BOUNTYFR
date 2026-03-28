"use client";

import DashboardLayout from "@/components/layout/DashboardLayout";
import { motion } from "framer-motion";
import { useState } from "react";
import {
  Search,
  Clock,
  Wallet,
  Tag,
  Loader2,
  FileText,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import * as api from "@/lib/api";

const statusColors: Record<string, string> = {
  open: "bg-emerald-500/15 text-emerald-300 border-emerald-500/20",
  in_progress: "bg-cyan-500/15 text-cyan-300 border-cyan-500/20",
  completed: "bg-purple-500/15 text-purple-300 border-purple-500/20",
  disputed: "bg-red-500/15 text-red-300 border-red-500/20",
  submitted: "bg-amber-500/15 text-amber-300 border-amber-500/20",
  expired: "bg-gray-500/15 text-gray-300 border-gray-500/20",
  cancelled: "bg-gray-500/15 text-gray-300 border-gray-500/20",
};

export default function BountiesPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["bounties", statusFilter, search, page],
    queryFn: () =>
      api.listBounties({
        status: statusFilter !== "all" ? statusFilter : undefined,
        search: search || undefined,
        page,
        page_size: 12,
        sort_by: "created_at",
        order: "desc",
      }),
  });

  const bounties = data?.items || [];
  const totalPages = data?.total_pages || 1;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold mb-1" style={{ fontFamily: "var(--font-heading)" }}>
            Browse <span className="gradient-text">Bounties</span>
          </h1>
          <p className="text-muted-foreground">Find work that matches your skills and earn ALGO</p>
        </motion.div>

        {/* Search & Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search bounties by title, description, or tags..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-10 bg-white/5 border-white/10 focus:border-purple-500/50"
            />
          </div>
          <div className="flex gap-2">
            {["all", "open", "in_progress"].map((s) => (
              <Button
                key={s}
                variant={statusFilter === s ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  setStatusFilter(s);
                  setPage(1);
                }}
                className={
                  statusFilter === s
                    ? "bg-purple-600 text-white"
                    : "border-white/10 hover:border-purple-500/30"
                }
              >
                {s === "all" ? "All" : s.replace("_", " ")}
              </Button>
            ))}
          </div>
        </div>

        {/* Results Count */}
        <p className="text-sm text-muted-foreground">
          {isLoading ? "Loading..." : `Showing ${bounties.length} of ${data?.total_count || 0} bounties`}
        </p>

        {/* Loading State */}
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
          </div>
        ) : bounties.length === 0 ? (
          <div className="text-center py-16">
            <Search className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-muted-foreground">No bounties match your search</p>
          </div>
        ) : (
          <>
            {/* Bounty Cards */}
            <div className="grid gap-4">
              {bounties.map((bounty, i) => (
                <motion.div
                  key={bounty.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link href={`/bounties/${bounty.id}`}>
                    <div className="glass-card rounded-2xl p-5 cursor-pointer group">
                      <div className="flex flex-col md:flex-row md:items-start gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="text-lg font-semibold group-hover:text-purple-300 transition-colors truncate" style={{ fontFamily: "var(--font-heading)" }}>
                              {bounty.title}
                            </h3>
                            <Badge className={`${statusColors[bounty.status] || statusColors.open} text-xs border flex-shrink-0`}>
                              {bounty.status.replace("_", " ")}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                            {bounty.description}
                          </p>
                          <div className="flex items-center gap-2 flex-wrap">
                            {bounty.tags?.map((tag) => (
                              <Badge key={tag} variant="outline" className="text-xs border-white/10 text-muted-foreground">
                                <Tag className="w-3 h-3 mr-1" />
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div className="flex md:flex-col items-center md:items-end gap-3 flex-shrink-0">
                          <div className="flex items-center gap-1.5 text-lg font-bold text-amber-400" style={{ fontFamily: "var(--font-heading)" }}>
                            <Wallet className="w-4 h-4" />
                            {bounty.reward_algo} ALGO
                          </div>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="w-3 h-3" />
                            {new Date(bounty.deadline).toLocaleDateString()}
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {bounty.creator?.username || "Unknown"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-4">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                  className="border-white/10"
                >
                  Previous
                </Button>
                <span className="text-sm text-muted-foreground px-3">
                  Page {page} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage(page + 1)}
                  className="border-white/10"
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
