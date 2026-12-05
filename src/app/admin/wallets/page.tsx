"use client";

import React, { useEffect, useState } from "react";
import {
  Check,
  X,
  RefreshCw,
  Copy,
  ExternalLink,
  Coins,
  Building2,
  AlertCircle,
  CheckCircle2,
  Clock,
  Search,
} from "lucide-react";

interface WalletItem {
  _id: string;
  userId: string;
  userPhone?: string;
  userNickname?: string;
  realName: string;
  bankType: "bKash" | "Nagad" | "USDT-BEP20";
  accountNumber: string;
  usdtAddress?: string;
  status: "pending" | "approved" | "rejected";
  rejectionReason?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
}

export default function AdminWalletsPage() {
  const [wallets, setWallets] = useState<WalletItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [searchInput, setSearchInput] = useState<string>("");
  const [appliedSearch, setAppliedSearch] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Reject modal state
  const [rejectModalWallet, setRejectModalWallet] = useState<WalletItem | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const fetchWallets = (searchOverride?: string) => {
    const querySearch = searchOverride !== undefined ? searchOverride : appliedSearch;
    setLoading(true);
    const params = new URLSearchParams({
      status: statusFilter,
      type: typeFilter,
    });
    if (querySearch.trim()) {
      params.set("search", querySearch.trim());
    }
    fetch(`/api/admin/wallets?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.wallets) setWallets(data.wallets);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchWallets();
  }, [statusFilter, typeFilter, appliedSearch]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchInput.trim();
    if (trimmed === appliedSearch) {
      fetchWallets(trimmed);
    } else {
      setAppliedSearch(trimmed);
    }
  };

  const handleClearSearch = () => {
    setSearchInput("");
    if (appliedSearch !== "") {
      setAppliedSearch("");
    }
  };

  const handleApprove = async (walletId: string) => {
    if (!confirm("Approve and verify this wallet address?")) return;
    setActionLoading(walletId);

    try {
      const res = await fetch("/api/admin/wallets", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ walletId, action: "approve" }),
      });

      if (res.ok) {
        fetchWallets();
      } else {
        const data = await res.json();
        alert(data.error || "Approval failed.");
      }
    } catch {
      alert("Network error.");
    } finally {
      setActionLoading(null);
    }
  };

  const handleUnlock = async (walletId: string, bankType: string) => {
    if (
      !confirm(
        `Unlock and reset this ${bankType} account? The user will be permitted to bind a new account.`
      )
    )
      return;
    setActionLoading(walletId);

    try {
      const res = await fetch("/api/admin/wallets", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ walletId, action: "unlock" }),
      });

      if (res.ok) {
        fetchWallets();
      } else {
        const data = await res.json();
        alert(data.error || "Unlock failed.");
      }
    } catch {
      alert("Network error.");
    } finally {
      setActionLoading(null);
    }
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectModalWallet) return;

    setActionLoading(rejectModalWallet._id);
    try {
      const res = await fetch("/api/admin/wallets", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          walletId: rejectModalWallet._id,
          action: "reject",
          rejectionReason,
        }),
      });

      if (res.ok) {
        setRejectModalWallet(null);
        setRejectionReason("");
        fetchWallets();
      } else {
        const data = await res.json();
        alert(data.error || "Rejection failed.");
      }
    } catch {
      alert("Network error.");
    } finally {
      setActionLoading(null);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert("Copied to clipboard!");
  };

  const pendingCount = wallets.filter((w) => w.status === "pending").length;
  const searchLower = searchInput.trim().toLowerCase();
  const filteredWallets = searchLower
    ? wallets.filter((w) =>
        [
          w.userPhone,
          w.userNickname,
          w.realName,
          w.accountNumber,
          w.usdtAddress,
          w.userId,
        ]
          .filter(Boolean)
          .some((field) => String(field).toLowerCase().includes(searchLower))
      )
    : wallets;

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight flex flex-wrap items-center gap-2">
            <span>Bank & Wallets Verification Queue</span>
            {pendingCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-bold">
                {pendingCount} Pending
              </span>
            )}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Review user bound bKash, Nagad, and USDT (BEP-20) addresses. Rejecting will automatically notify the user.
          </p>
        </div>

        <button
          onClick={() => fetchWallets()}
          disabled={loading}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 transition-all self-start sm:self-auto"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Search Bar */}
      <form
        onSubmit={handleSearchSubmit}
        className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
      >
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by user name, phone number, account or USDT address..."
            className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-[#1E293B] border border-slate-700/80 text-xs sm:text-sm text-white placeholder:text-slate-400 outline-none focus:border-blue-500 transition-colors"
          />
          {searchInput && (
            <button
              type="button"
              onClick={handleClearSearch}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/60"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 shadow-md transition-all disabled:opacity-50 shrink-0"
        >
          <Search size={15} />
          <span>Search</span>
        </button>
      </form>

      {/* Filter Tabs */}
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {["all", "pending", "approved", "rejected"].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all ${
                statusFilter === st
                  ? "bg-blue-600 text-white shadow-md"
                  : "bg-slate-800 text-slate-400 hover:text-white"
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {["all", "USDT-BEP20", "bKash", "Nagad"].map((tp) => (
            <button
              key={tp}
              onClick={() => setTypeFilter(tp)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                typeFilter === tp
                  ? "bg-cyan-600 text-white shadow-md"
                  : "bg-slate-800/80 text-slate-400 hover:text-white"
              }`}
            >
              {tp}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile Cards View */}
      <div className="md:hidden space-y-3">
        {loading ? (
          <div className="bg-[#1E293B] border border-slate-800 rounded-2xl p-8 text-center text-slate-400 text-sm">
            <RefreshCw className="animate-spin inline mr-2" size={18} />
            Loading wallets...
          </div>
        ) : filteredWallets.length === 0 ? (
          <div className="bg-[#1E293B] border border-slate-800 rounded-2xl p-8 text-center text-slate-400 text-sm">
            No wallet bindings found for this filter.
          </div>
        ) : (
          filteredWallets.map((w) => {
            const isBep20 = w.bankType === "USDT-BEP20";
            const address = isBep20 ? w.usdtAddress : w.accountNumber;

            return (
              <div
                key={w._id}
                className="bg-[#1E293B] border border-slate-800 rounded-2xl p-4 shadow-lg space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-bold text-white text-sm truncate">
                      {w.userPhone || "User"}
                    </div>
                    <div className="text-xs text-slate-400 font-mono truncate">
                      {w.userNickname || w.userId.slice(-6)}
                    </div>
                  </div>
                  {w.status === "approved" ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-bold shrink-0">
                      <CheckCircle2 size={12} /> Verified
                    </span>
                  ) : w.status === "rejected" ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/30 text-xs font-bold shrink-0">
                      <AlertCircle size={12} /> Rejected
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 text-xs font-bold animate-pulse shrink-0">
                      <Clock size={12} /> Pending
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  {isBep20 ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 font-black">
                      <Coins size={12} className="shrink-0" />
                      <span>USDT (BEP-20)</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-pink-500/10 text-pink-400 border border-pink-500/30 font-bold">
                      <Building2 size={12} className="shrink-0" />
                      <span>{w.bankType}</span>
                    </span>
                  )}
                  <span className="text-slate-400">
                    {new Date(w.createdAt).toLocaleString(undefined, {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>

                <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3 space-y-1.5">
                  <div className="text-xs text-slate-400">
                    Real Name: <span className="font-bold text-white">{w.realName}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-slate-200 break-all select-all">
                      {address}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      {address && (
                        <button
                          onClick={() => copyToClipboard(address)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                          title="Copy"
                        >
                          <Copy size={13} />
                        </button>
                      )}
                      {isBep20 && address && (
                        <a
                          href={`https://bscscan.com/address/${address}`}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-400"
                          title="View on BscScan"
                        >
                          <ExternalLink size={13} />
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                {w.rejectionReason && (
                  <div className="text-[11px] text-rose-400 bg-rose-500/10 p-2 rounded-xl border border-rose-500/20">
                    <strong>Reason:</strong> {w.rejectionReason}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {w.status !== "approved" && (
                    <button
                      onClick={() => handleApprove(w._id)}
                      disabled={actionLoading === w._id}
                      className="flex-1 min-w-[90px] px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1 transition-all disabled:opacity-50"
                    >
                      <Check size={13} />
                      <span>Verify</span>
                    </button>
                  )}

                  {w.status !== "rejected" && (
                    <button
                      onClick={() => {
                        setRejectModalWallet(w);
                        setRejectionReason(
                          w.bankType === "USDT-BEP20"
                            ? "Invalid BEP-20 address format. Please re-check your Binance Smart Chain wallet address."
                            : "Account number could not be verified."
                        );
                      }}
                      disabled={actionLoading === w._id}
                      className="flex-1 min-w-[90px] px-3 py-2 rounded-xl bg-rose-600/80 hover:bg-rose-600 text-white text-xs font-bold flex items-center justify-center gap-1 transition-all disabled:opacity-50"
                    >
                      <X size={13} />
                      <span>Reject</span>
                    </button>
                  )}

                  <button
                    onClick={() => handleUnlock(w._id, w.bankType)}
                    disabled={actionLoading === w._id}
                    className="flex-1 min-w-[90px] px-3 py-2 rounded-xl bg-amber-600/80 hover:bg-amber-600 text-white text-xs font-bold flex items-center justify-center gap-1 transition-all disabled:opacity-50"
                  >
                    <span>Unlock</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Wallets Table */}
      <div className="hidden md:block bg-[#1E293B] border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] text-left text-sm">
            <thead className="bg-slate-900/60 text-slate-400 text-xs uppercase font-extrabold border-b border-slate-800 whitespace-nowrap">
              <tr>
                <th className="p-4">User</th>
                <th className="p-4">Type</th>
                <th className="p-4">Account / Address</th>
                <th className="p-4">Real Name</th>
                <th className="p-4">Status</th>
                <th className="p-4">Submitted</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">
                    <RefreshCw className="animate-spin inline mr-2" size={18} />
                    Loading wallets...
                  </td>
                </tr>
              ) : filteredWallets.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">
                    No wallet bindings found for this filter.
                  </td>
                </tr>
              ) : (
                filteredWallets.map((w) => {
                  const isBep20 = w.bankType === "USDT-BEP20";
                  const address = isBep20 ? w.usdtAddress : w.accountNumber;

                  return (
                    <tr key={w._id} className="hover:bg-slate-800/40 transition-colors">
                      {/* User Column */}
                      <td className="p-4">
                        <div className="font-bold text-white">
                          {w.userPhone || "User"}
                        </div>
                        <div className="text-xs text-slate-400 font-mono">
                          {w.userNickname || w.userId.slice(-6)}
                        </div>
                      </td>

                      {/* Type Column */}
                      <td className="p-4 whitespace-nowrap">
                        {isBep20 ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 text-xs font-black whitespace-nowrap">
                            <Coins size={12} className="shrink-0" />
                            <span>USDT (BEP-20)</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-pink-500/10 text-pink-400 border border-pink-500/30 text-xs font-bold whitespace-nowrap">
                            <Building2 size={12} className="shrink-0" />
                            <span>{w.bankType}</span>
                          </span>
                        )}
                      </td>

                      {/* Address Column */}
                      <td className="p-4 min-w-[260px] max-w-xs">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-slate-200 break-all select-all leading-relaxed">
                            {address}
                          </span>
                          {address && (
                            <button
                              onClick={() => copyToClipboard(address)}
                              className="p-1.5 rounded hover:bg-slate-700 text-slate-400 hover:text-white shrink-0"
                              title="Copy"
                            >
                              <Copy size={13} />
                            </button>
                          )}
                          {isBep20 && address && (
                            <a
                              href={`https://bscscan.com/address/${address}`}
                              target="_blank"
                              rel="noreferrer"
                              className="p-1.5 rounded hover:bg-slate-700 text-cyan-400 hover:text-cyan-300 shrink-0"
                              title="View on BscScan"
                            >
                              <ExternalLink size={13} />
                            </a>
                          )}
                        </div>
                        {w.rejectionReason && (
                          <div className="mt-1 text-[11px] text-rose-400 bg-rose-500/10 p-1.5 rounded border border-rose-500/20">
                            <strong>Reason:</strong> {w.rejectionReason}
                          </div>
                        )}
                      </td>

                      {/* Real Name */}
                      <td className="p-4 font-semibold text-white whitespace-nowrap">
                        {w.realName}
                      </td>

                      {/* Status */}
                      <td className="p-4 whitespace-nowrap">
                        {w.status === "approved" ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-bold">
                            <CheckCircle2 size={12} /> Verified
                          </span>
                        ) : w.status === "rejected" ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/30 text-xs font-bold">
                            <AlertCircle size={12} /> Rejected
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 text-xs font-bold animate-pulse">
                            <Clock size={12} /> Pending
                          </span>
                        )}
                      </td>

                      {/* Submitted Date */}
                      <td className="p-4 text-xs text-slate-400">
                        {new Date(w.createdAt).toLocaleString(undefined, {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>

                      {/* Actions */}
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {w.status !== "approved" && (
                            <button
                              onClick={() => handleApprove(w._id)}
                              disabled={actionLoading === w._id}
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 transition-all disabled:opacity-50"
                              title="Approve & Verify"
                            >
                              <Check size={13} />
                              <span>Verify</span>
                            </button>
                          )}

                          {w.status !== "rejected" && (
                            <button
                              onClick={() => {
                                setRejectModalWallet(w);
                                setRejectionReason(
                                  w.bankType === "USDT-BEP20"
                                    ? "Invalid BEP-20 address format. Please re-check your Binance Smart Chain wallet address."
                                    : "Account number could not be verified."
                                );
                              }}
                              disabled={actionLoading === w._id}
                              className="px-2.5 py-1 rounded-lg bg-rose-600/80 hover:bg-rose-600 text-white text-xs font-bold flex items-center gap-1 transition-all disabled:opacity-50"
                              title="Reject with Notice"
                            >
                              <X size={13} />
                              <span>Reject</span>
                            </button>
                          )}

                          <button
                            onClick={() => handleUnlock(w._id, w.bankType)}
                            disabled={actionLoading === w._id}
                            className="px-2.5 py-1 rounded-lg bg-amber-600/80 hover:bg-amber-600 text-white text-xs font-bold flex items-center gap-1 transition-all disabled:opacity-50"
                            title="Unlock and permit user to re-bind"
                          >
                            <span>Unlock</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Rejection Modal */}
      {rejectModalWallet && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="admin-modal bg-[#1E293B] border border-slate-700 rounded-2xl w-full max-w-md p-5 shadow-2xl text-white space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-700">
              <h3 className="font-black text-base text-rose-400 flex items-center gap-1.5">
                <AlertCircle size={18} />
                <span>Reject {rejectModalWallet.bankType} Wallet</span>
              </h3>
              <button
                onClick={() => setRejectModalWallet(null)}
                className="text-slate-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleRejectSubmit} className="space-y-3">
              <div className="text-xs text-slate-300">
                User: <strong>{rejectModalWallet.userPhone}</strong> ({rejectModalWallet.realName})
              </div>
              <div className="text-xs text-slate-400 font-mono break-all bg-slate-900/60 p-2 rounded border border-slate-800">
                {rejectModalWallet.bankType === "USDT-BEP20"
                  ? rejectModalWallet.usdtAddress
                  : rejectModalWallet.accountNumber}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Rejection Reason (will be shown in user Notices/Notifications)
                </label>
                <textarea
                  rows={3}
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white outline-none focus:border-rose-500"
                  placeholder="Explain why this wallet/address was rejected..."
                  required
                />
              </div>

              <div className="text-[11px] text-amber-400/90 leading-tight">
                ⚠️ When rejected, a notification will automatically appear on the user's <strong>Notice</strong> page with instructions to re-apply.
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRejectModalWallet(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold text-slate-300 hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading === rejectModalWallet._id}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-black text-white shadow-md disabled:opacity-50"
                >
                  Confirm Rejection & Send Notice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
