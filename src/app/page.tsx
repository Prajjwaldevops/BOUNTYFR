"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { motion, useScroll, useTransform, type Variants } from "framer-motion";
import { useRef } from "react";
import {
  Shield,
  Zap,
  Lock,
  FileCheck,
  CreditCard,
  ArrowRight,
  CheckCircle2,
  Globe,
  Code2,
  Database,
  Box,
  Layers,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/layout/Navbar";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 bg-gradient-to-b from-[#0a0e27] via-[#0f1340] to-[#0a0e27]" />
  ),
});

/* ===== Animation Variants ===== */
const fadeUp: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.7, ease: "easeOut" },
  }),
};

const stagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

/* ===== FEATURES DATA ===== */
const features = [
  {
    icon: Lock,
    title: "Escrow Locking",
    desc: "ALGO funds locked in smart contract — not a third party. Fully trustless.",
    color: "from-purple-500 to-purple-700",
  },
  {
    icon: FileCheck,
    title: "IPFS Verification",
    desc: "Work submissions pinned to IPFS with SHA-256 hash stored on-chain.",
    color: "from-cyan-500 to-cyan-700",
  },
  {
    icon: Zap,
    title: "Instant Payouts",
    desc: "InnerTransactions auto-pay workers the moment work is approved.",
    color: "from-amber-500 to-amber-700",
  },
  {
    icon: Shield,
    title: "Dispute Resolution",
    desc: "On-chain evidence trail with transparent resolution process.",
    color: "from-emerald-500 to-emerald-700",
  },
  {
    icon: CreditCard,
    title: "Micro-Cent Fees",
    desc: "Algorand txn fees under $0.001 — viable for any bounty size.",
    color: "from-pink-500 to-pink-700",
  },
  {
    icon: Globe,
    title: "Global Access",
    desc: "No middlemen, no borders. Anyone can post or claim bounties.",
    color: "from-indigo-500 to-indigo-700",
  },
];

/* ===== STEPS DATA ===== */
const steps = [
  {
    num: "01",
    title: "Post a Bounty",
    desc: "Define your task, set the reward, upload terms to IPFS, and lock ALGO in escrow.",
    icon: Box,
  },
  {
    num: "02",
    title: "Complete the Work",
    desc: "Workers browse bounties, claim tasks, complete work, and upload proof to IPFS.",
    icon: Code2,
  },
  {
    num: "03",
    title: "Verify On-Chain",
    desc: "SHA-256 hash of work CID is submitted on-chain as tamper-proof evidence.",
    icon: Database,
  },
  {
    num: "04",
    title: "Get Paid Instantly",
    desc: "Creator approves → Smart contract auto-pays via InnerTransaction. Done.",
    icon: Zap,
  },
];

/* ===== TECH STACK DATA ===== */
const techStack = [
  { category: "Frontend", items: ["Next.js 15", "ShadCN UI", "Three.js", "Framer Motion"] },
  { category: "Backend", items: ["Go (Gin)", "JWT Auth", "REST API", "Better Auth"] },
  { category: "Blockchain", items: ["Algorand", "AlgoKit", "ARC4 ABI", "InnerTxns"] },
  { category: "Storage", items: ["Pinata IPFS", "Supabase", "Cloudflare R2", "SHA-256"] },
];

/* ===== STATS DATA ===== */
const stats = [
  { value: "3.3s", label: "Block Finality" },
  { value: "<$0.001", label: "Transaction Fee" },
  { value: "32 bytes", label: "On-Chain Proof" },
  { value: "100%", label: "Trustless" },
];

export default function LandingPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: containerRef });
  const bgY = useTransform(scrollYProgress, [0, 1], [0, -200]);

  return (
    <div ref={containerRef} className="relative">
      <Navbar />

      {/* ===== HERO SECTION ===== */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* 3D Background */}
        <HeroScene />

        {/* Ambient Orbs */}
        <div className="orb orb-purple w-[600px] h-[600px] -top-40 -left-40" />
        <div className="orb orb-cyan w-[400px] h-[400px] -bottom-20 -right-20" />

        {/* Hero Content */}
        <div className="relative z-10 text-center px-4 max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: "easeOut" }}
          >
            <Badge
              variant="outline"
              className="mb-6 px-4 py-1.5 text-xs font-medium border-purple-500/30 text-purple-300 bg-purple-500/10 backdrop-blur"
            >
              🏆 Hackatron 3.0 × BIT Sindri × Algorand Track 4
            </Badge>

            <h1
              className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-extrabold tracking-tight leading-[1.05] mb-6"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              <span className="gradient-text">Bounty</span>
              <span className="text-foreground">Vault</span>
            </h1>

            <p className="text-lg sm:text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto mb-4 leading-relaxed">
              Decentralized Bounty Escrow on{" "}
              <span className="text-cyan-400 font-semibold">Algorand</span>
            </p>

            <p className="text-sm sm:text-base text-muted-foreground/70 max-w-xl mx-auto mb-10">
              Lock funds. Verify work via IPFS. Get automatic payouts through on-chain smart contracts.
              No middlemen. No disputes. Just code.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/auth/register">
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white border-0 shadow-xl shadow-purple-500/25 hover:shadow-purple-500/40 transition-all text-base px-8 py-6 rounded-xl group"
                >
                  Start Building
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link href="/bounties">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-purple-500/30 hover:border-purple-500/60 hover:bg-purple-500/5 text-base px-8 py-6 rounded-xl"
                >
                  Browse Bounties
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Stats Bar */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto"
          >
            {stats.map((stat, i) => (
              <div key={i} className="glass-card rounded-xl p-4 text-center">
                <div className="text-2xl font-bold gradient-text" style={{ fontFamily: "var(--font-heading)" }}>
                  {stat.value}
                </div>
                <div className="text-xs text-muted-foreground mt-1">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <span className="text-xs text-muted-foreground/50">Scroll to explore</span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="w-5 h-8 rounded-full border border-purple-500/30 flex justify-center pt-1.5"
          >
            <div className="w-1 h-2 rounded-full bg-purple-400" />
          </motion.div>
        </motion.div>
      </section>

      {/* ===== FEATURES SECTION ===== */}
      <section className="relative py-32 px-4 overflow-hidden" id="features">
        <div className="orb orb-purple w-[500px] h-[500px] top-20 right-0" />
        <div className="max-w-6xl mx-auto relative z-10">
          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="text-center mb-16"
          >
            <motion.div variants={fadeUp} custom={0}>
              <Badge variant="outline" className="mb-4 border-cyan-500/30 text-cyan-300 bg-cyan-500/10">
                Why BountyVault
              </Badge>
            </motion.div>
            <motion.h2
              variants={fadeUp}
              custom={1}
              className="text-4xl md:text-5xl font-bold mb-4"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Trustless by <span className="gradient-text">Design</span>
            </motion.h2>
            <motion.p variants={fadeUp} custom={2} className="text-muted-foreground max-w-xl mx-auto">
              Every feature is built to eliminate trust dependencies between creators and workers
            </motion.p>
          </motion.div>

          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {features.map((f, i) => (
              <motion.div key={i} variants={fadeUp} custom={i}>
                <div className="glass-card rounded-2xl p-6 h-full group cursor-default">
                  <div
                    className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
                  >
                    <f.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2" style={{ fontFamily: "var(--font-heading)" }}>
                    {f.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ===== HOW IT WORKS SECTION ===== */}
      <section className="relative py-32 px-4 overflow-hidden" id="how-it-works">
        <div className="orb orb-cyan w-[400px] h-[400px] bottom-0 left-0" />
        <div className="max-w-5xl mx-auto relative z-10">
          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="text-center mb-16"
          >
            <motion.div variants={fadeUp} custom={0}>
              <Badge variant="outline" className="mb-4 border-amber-500/30 text-amber-300 bg-amber-500/10">
                How It Works
              </Badge>
            </motion.div>
            <motion.h2
              variants={fadeUp}
              custom={1}
              className="text-4xl md:text-5xl font-bold mb-4"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Four Steps to <span className="gradient-text">Trustless Work</span>
            </motion.h2>
          </motion.div>

          <div className="space-y-6">
            {steps.map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: i % 2 === 0 ? -60 : 60 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: i * 0.15 }}
                className="glass-card rounded-2xl p-6 md:p-8 flex items-start gap-6 group"
              >
                <div className="flex-shrink-0">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-purple-500/20 to-cyan-500/20 border border-purple-500/20 flex items-center justify-center group-hover:border-purple-500/50 transition-colors">
                    <span className="text-xl font-bold gradient-text" style={{ fontFamily: "var(--font-heading)" }}>
                      {step.num}
                    </span>
                  </div>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <step.icon className="w-5 h-5 text-purple-400" />
                    <h3 className="text-xl font-semibold" style={{ fontFamily: "var(--font-heading)" }}>
                      {step.title}
                    </h3>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">{step.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== TECH STACK SECTION ===== */}
      <section className="relative py-32 px-4 overflow-hidden" id="tech-stack">
        <div className="orb orb-gold w-[300px] h-[300px] top-20 left-1/4" />
        <div className="max-w-5xl mx-auto relative z-10">
          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <motion.div variants={fadeUp} custom={0}>
              <Badge variant="outline" className="mb-4 border-green-500/30 text-green-300 bg-green-500/10">
                Tech Stack
              </Badge>
            </motion.div>
            <motion.h2
              variants={fadeUp}
              custom={1}
              className="text-4xl md:text-5xl font-bold mb-4"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Production-Grade <span className="gradient-text">Architecture</span>
            </motion.h2>
          </motion.div>

          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid md:grid-cols-2 lg:grid-cols-4 gap-5"
          >
            {techStack.map((stack, i) => (
              <motion.div key={i} variants={fadeUp} custom={i}>
                <div className="glass-card rounded-2xl p-6 h-full">
                  <div className="flex items-center gap-2 mb-4">
                    <Layers className="w-5 h-5 text-purple-400" />
                    <h3 className="font-semibold" style={{ fontFamily: "var(--font-heading)" }}>
                      {stack.category}
                    </h3>
                  </div>
                  <ul className="space-y-2">
                    {stack.items.map((item, j) => (
                      <li key={j} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ===== CTA SECTION ===== */}
      <section className="relative py-32 px-4 overflow-hidden">
        <div className="orb orb-purple w-[500px] h-[500px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        <div className="max-w-3xl mx-auto relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2
              className="text-4xl md:text-6xl font-bold mb-6"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Ready to Build{" "}
              <span className="gradient-text">Trustless</span>?
            </h2>
            <p className="text-lg text-muted-foreground mb-10 max-w-lg mx-auto">
              Join BountyVault and experience the future of decentralized work.
              No middlemen. No disputes. Just code and payouts.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/auth/register">
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white border-0 shadow-xl shadow-purple-500/25 hover:shadow-purple-500/40 text-base px-10 py-6 rounded-xl group"
                >
                  Create Your First Bounty
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link href="/bounties">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-purple-500/30 hover:border-purple-500/60 hover:bg-purple-500/5 text-base px-10 py-6 rounded-xl"
                >
                  Explore Bounties
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="relative border-t border-white/5 py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center text-white font-bold text-xs">
                  BV
                </div>
                <span className="font-bold" style={{ fontFamily: "var(--font-heading)" }}>
                  BountyVault
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                Trustless bounty escrow on Algorand. Built for Hackatron 3.0.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-3 text-sm">Product</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="/bounties" className="hover:text-foreground transition-colors">Bounties</Link></li>
                <li><Link href="/dashboard" className="hover:text-foreground transition-colors">Dashboard</Link></li>
                <li><Link href="#how-it-works" className="hover:text-foreground transition-colors">How It Works</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3 text-sm">Resources</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="https://algobharat.in/devportal/" target="_blank" className="hover:text-foreground transition-colors">AlgoBharat Dev Portal</a></li>
                <li><a href="https://algorand.co/algokit" target="_blank" className="hover:text-foreground transition-colors">AlgoKit</a></li>
                <li><a href="https://lora.algokit.io/testnet" target="_blank" className="hover:text-foreground transition-colors">Lora Explorer</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3 text-sm">Legal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="#" className="hover:text-foreground transition-colors">Privacy Policy</Link></li>
                <li><Link href="#" className="hover:text-foreground transition-colors">Terms of Service</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/5 pt-6 text-center text-sm text-muted-foreground/60">
            © 2026 BountyVault. Built with ❤️ on Algorand for Hackatron 3.0 × BIT Sindri
          </div>
        </div>
      </footer>
    </div>
  );
}
