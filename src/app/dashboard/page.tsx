"use client";

import DashboardLayout from "@/components/layout/DashboardLayout";
import { motion } from "framer-motion";
import {
  Wallet,
  TrendingUp,
  FileText,
  Upload,
  Clock,
  ArrowUpRight,
  Loader2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";
import { useWallet } from "@/lib/wallet-context";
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

export default function DashboardPage() {
  const { user } = useAuth();
  const { address, isConnected } = useWallet();

  const { data: bountyData, isLoading } = useQuery({
    queryKey: ["bounties", "recent"],
    queryFn: () => api.listBounties({ page: 1, page_size: 5, sort_by: "created_at", order: "desc" }),
  });

  const recentBounties = bountyData?.items || [];
  const totalCount = bountyData?.total_count || 0;

  const statsCards = [
    {
      label: "Total Bounties",
      value: String(totalCount),
      icon: FileText,
      trend: `${recentBounties.filter((b) => b.status === "open").length} open`,
      color: "from-purple-500 to-purple-700",
    },
    {
      label: "Active Submissions",
      value: String(recentBounties.filter((b) => b.status === "submitted" || b.status === "in_progress").length),
      icon: Upload,
      trend: "pending review",
      color: "from-cyan-500 to-cyan-700",
    },
    {
      label: "Wallet",
      value: isConnected ? `${address?.slice(0, 6)}...` : "Not linked",
      icon: Wallet,
      trend: isConnected ? "Connected" : "Connect wallet",
      color: "from-amber-500 to-amber-700",
    },
    {
      label: "Reputation",
      value: String(user?.reputation_score || 0),
      icon: TrendingUp,
      trend: user?.role === "creator" ? "Creator" : "Worker",
      color: "from-emerald-500 to-emerald-700",
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-3xl font-bold mb-1" style={{ fontFamily: "var(--font-heading)" }}>
            Welcome back{user ? `, ${user.display_name || user.username}` : ""} 👋
          </h1>
          <p className="text-muted-foreground">Here&apos;s your bounty activity overview</p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statsCards.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className="glass-card rounded-2xl p-5"
            >
              <div className="flex items-start justify-between mb-3">
                <div
                  className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}
                >
                  <stat.icon className="w-5 h-5 text-white" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-emerald-400" />
              </div>
              <p className="text-2xl font-bold" style={{ fontFamily: "var(--font-heading)" }}>
                {stat.value}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
              <p className="text-xs text-emerald-400 mt-2">{stat.trend}</p>
            </motion.div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap gap-3">
          <Link href="/bounties/create">
            <Button className="bg-gradient-to-r from-purple-600 to-cyan-600 text-white border-0 shadow-lg shadow-purple-500/20">
              <FileText className="w-4 h-4 mr-2" />
              Create Bounty
            </Button>
          </Link>
          <Link href="/bounties">
            <Button variant="outline" className="border-purple-500/20 hover:border-purple-500/40">
              Browse Bounties
            </Button>
          </Link>
        </div>

        {/* Recent Bounties */}
        <div>
          <h2 className="text-xl font-semibold mb-4" style={{ fontFamily: "var(--font-heading)" }}>
            Recent Bounties
          </h2>

          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
            </div>
          ) : recentBounties.length === 0 ? (
            <div className="text-center py-16 glass-card rounded-2xl">
              <FileText className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground">No bounties yet. Create your first one!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentBounties.map((bounty, i) => (
                <motion.div
                  key={bounty.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="glass-card rounded-xl p-4 flex flex-col sm:flex-row sm:items-center gap-3"
                >
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/bounties/${bounty.id}`}
                      className="font-medium hover:text-purple-300 transition-colors truncate block"
                    >
                      {bounty.title}
                    </Link>
                    <div className="flex items-center gap-2 mt-1">
                      {bounty.tags?.map((tag) => (
                        <Badge key={tag} variant="outline" className="text-xs border-white/10 text-muted-foreground">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <div className="text-right">
                      <p className="font-semibold text-amber-400 text-sm">{bounty.reward_algo} ALGO</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1 justify-end">
                        <Clock className="w-3 h-3" />
                        {new Date(bounty.deadline).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge className={`${statusColors[bounty.status] || statusColors.open} text-xs px-2 border`}>
                      {bounty.status.replace("_", " ")}
                    </Badge>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
