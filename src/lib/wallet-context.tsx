"use client";

// ==========================================================================
// BountyVault — Wallet Context
// Manages Algorand wallet connection (Pera Wallet) and transaction signing.
// ==========================================================================

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from "react";
import { PeraWalletConnect } from "@perawallet/connect";
import algosdk from "algosdk";

interface WalletContextType {
  address: string | null;
  isConnected: boolean;
  isConnecting: boolean;
  connect: () => Promise<string>;
  disconnect: () => void;
  signTransactions: (txns: string[]) => Promise<Uint8Array[]>;
  algodClient: algosdk.Algodv2;
}

const WalletContext = createContext<WalletContextType | null>(null);

const ALGO_NODE_URL =
  process.env.NEXT_PUBLIC_ALGO_NODE_URL ||
  "https://testnet-api.4160.nodely.dev";
const ALGO_NODE_TOKEN = process.env.NEXT_PUBLIC_ALGO_NODE_TOKEN || "";

// Singleton Pera Wallet instance
let peraWallet: PeraWalletConnect | null = null;

function getPeraWallet() {
  if (!peraWallet) {
    peraWallet = new PeraWalletConnect({
      chainId: 416002, // Algorand Testnet
    });
  }
  return peraWallet;
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);

  const algodClient = new algosdk.Algodv2(ALGO_NODE_TOKEN, ALGO_NODE_URL, "");

  // Try to reconnect on mount
  useEffect(() => {
    const pera = getPeraWallet();
    pera
      .reconnectSession()
      .then((accounts) => {
        if (accounts.length > 0) {
          setAddress(accounts[0]);
          pera.connector?.on("disconnect", () => setAddress(null));
        }
      })
      .catch(() => {
        // No existing session
      });
  }, []);

  const connect = useCallback(async () => {
    setIsConnecting(true);
    try {
      const pera = getPeraWallet();
      const accounts = await pera.connect();
      const addr = accounts[0];
      setAddress(addr);

      pera.connector?.on("disconnect", () => setAddress(null));

      return addr;
    } finally {
      setIsConnecting(false);
    }
  }, []);

  const disconnect = useCallback(() => {
    const pera = getPeraWallet();
    pera.disconnect();
    setAddress(null);
  }, []);

  const signTransactions = useCallback(
    async (base64Txns: string[]): Promise<Uint8Array[]> => {
      const pera = getPeraWallet();

      // Decode base64 unsigned transactions
      const txnGroups = base64Txns.map((b64) => {
        const rawTxn = Buffer.from(b64, "base64");
        const txn = algosdk.decodeUnsignedTransaction(rawTxn);
        return [{ txn, signers: [address!] }];
      });

      // Flatten for signing
      const flatTxns = txnGroups.flat();
      const signedTxns = await pera.signTransaction([flatTxns]);

      return signedTxns;
    },
    [address]
  );

  return (
    <WalletContext.Provider
      value={{
        address,
        isConnected: !!address,
        isConnecting,
        connect,
        disconnect,
        signTransactions,
        algodClient,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) {
    throw new Error("useWallet must be used within WalletProvider");
  }
  return ctx;
}
