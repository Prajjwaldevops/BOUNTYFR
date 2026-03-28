import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/lib/providers";

export const metadata: Metadata = {
  title: "BountyVault — Decentralized Bounty Escrow on Algorand",
  description:
    "Trustless bounty escrow system on Algorand. Lock funds, verify work via IPFS, and get automatic payouts through on-chain smart contracts.",
  keywords: [
    "bounty",
    "escrow",
    "algorand",
    "blockchain",
    "decentralized",
    "IPFS",
    "smart contract",
    "freelance",
    "web3",
  ],
  openGraph: {
    title: "BountyVault — Decentralized Bounty Escrow",
    description: "Trustless Work. Verified Payouts. Built on Algorand.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Space+Grotesk:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen antialiased overflow-x-hidden">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
