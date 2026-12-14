import React, { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Coins,
  Download,
  FileSpreadsheet,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { formatDateTime, getMemberWalletStats } from '../engine/skillSwapEngine';

const TYPE_STYLES = {
  Initial: 'border-cyan-400/40 bg-cyan-500/15 text-cyan-200',
  Booking: 'border-[#F000D8]/50 bg-[#F000D8]/20 text-pink-200',
  Refund: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200',
  Earning: 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200',
};

export default function WalletModule({ state, activeMember, onToast }) {
  const [sortOrder, setSortOrder] = useState('chronological'); // 'chronological' | 'newest'
  const wallet = getMemberWalletStats(state, activeMember.id);

  const displayedEntries =
    sortOrder === 'newest' ? [...wallet.entries].reverse() : wallet.entries;

  const nonInitialSum = wallet.entries
    .filter((e) => e.type !== 'Initial')
    .reduce((sum, e) => sum + e.amount, 0);

  const handleExportCsv = () => {
    const headers = [
      'Entry ID',
      'Member',
      'Transaction Type',
      'Date & Time',
      'Session / Booking ID',
      'Description',
      'Signed Credits',
    ];

    const escapeCell = (val) => {
      const str = String(val ?? '');
      return `"${str.replace(/"/g, '""')}"`;
    };

    const rows = wallet.entries.map((entry) => [
      entry.id,
      activeMember.name,
      entry.type,
      new Date(entry.createdAt).toISOString(),
      entry.sessionId || '—',
      entry.description,
      entry.amount > 0 ? `+${entry.amount}` : String(entry.amount),
    ]);

    const csvContent = [
      headers.map(escapeCell).join(','),
      ...rows.map((r) => r.map(escapeCell).join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `skillswap-ledger-${activeMember.name.toLowerCase().replace(/\s+/g, '-')}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    onToast('success', `Exported ${wallet.entries.length} ledger entries as CSV.`);
  };

  return (
    <section id="wallet" className="scroll-mt-24 border-t border-white/10 py-12">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#F000D8]">
            MODULE B // CREDIT WALLET &amp; AUDIT LEDGER
          </div>
          <h2 className="mt-1 font-display text-4xl tracking-wide text-white sm:text-5xl">
            TIME-CREDIT WALLET
          </h2>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 rounded-full border border-[#F000D8]/60 bg-[#1E0042] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#F000D8] hover:shadow-[0_0_20px_rgba(240,0,216,0.45)]"
        >
          <Download className="h-4 w-4" />
          Export Ledger as CSV
        </button>
      </div>

      {/* Wallet KPI Cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {/* Live Balance */}
        <div className="glass-card relative overflow-hidden rounded-3xl p-6">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-wider text-white/70">
              Available Balance
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F000D8]/20 text-[#F000D8]">
              <Wallet className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-5xl text-white">{wallet.balance}</span>
            <span className="font-mono text-sm font-bold text-[#F000D8]">CREDITS</span>
          </div>
          <div className="mt-2 font-mono text-[11px] text-white/65">
            Starting {wallet.startingBalance} + ({nonInitialSum >= 0 ? `+${nonInitialSum}` : nonInitialSum}{' '}
            ledger net) = {wallet.balance} Cr
          </div>
        </div>

        {/* Total Earned */}
        <div className="glass-card rounded-3xl p-6">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-wider text-white/70">
              Total Earned
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
              <TrendingUp className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-5xl text-emerald-300">
              +{wallet.totalEarned}
            </span>
            <span className="font-mono text-sm font-bold text-emerald-300/80">CR</span>
          </div>
          <div className="mt-2 text-xs text-white/65">
            Earned from completed mentor sessions
          </div>
        </div>

        {/* Total Spent */}
        <div className="glass-card rounded-3xl p-6">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-wider text-white/70">
              Total Spent (Net)
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F000D8]/20 text-[#F000D8]">
              <TrendingDown className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-5xl text-[#F000D8]">
              {wallet.totalSpent}
            </span>
            <span className="font-mono text-sm font-bold text-[#F000D8]/80">CR</span>
          </div>
          <div className="mt-2 text-xs text-white/65">
            {wallet.grossBookings} Cr booked · +{wallet.totalRefunded} Cr refunded
          </div>
        </div>
      </div>

      {/* Audit Ledger Table */}
      <div className="glass-card mt-6 overflow-hidden rounded-3xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="h-4 w-4 text-[#F000D8]" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Transaction Audit Ledger — {activeMember.name}
            </h3>
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[10px] text-white/80">
              {wallet.entries.length} entries
            </span>
          </div>

          <div className="flex items-center gap-1 rounded-full border border-white/15 bg-[#35006F]/70 p-1 text-xs">
            <button
              type="button"
              onClick={() => setSortOrder('chronological')}
              className={`rounded-full px-3 py-1 font-medium transition ${
                sortOrder === 'chronological'
                  ? 'bg-[#F000D8] text-white'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              Chronological
            </button>
            <button
              type="button"
              onClick={() => setSortOrder('newest')}
              className={`rounded-full px-3 py-1 font-medium transition ${
                sortOrder === 'newest'
                  ? 'bg-[#F000D8] text-white'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              Newest First
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-[#35006F]/45 font-mono text-[11px] uppercase tracking-wider text-white/65">
                <th className="px-5 py-3.5">Type</th>
                <th className="px-5 py-3.5">Date &amp; Time</th>
                <th className="px-5 py-3.5">Session / Booking ID</th>
                <th className="px-5 py-3.5">Details</th>
                <th className="px-5 py-3.5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {displayedEntries.map((entry) => {
                const isPositive = entry.amount >= 0;
                return (
                  <tr key={entry.id} className="transition hover:bg-white/[0.03]">
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                          TYPE_STYLES[entry.type] || 'border-white/20 text-white'
                        }`}
                      >
                        {isPositive ? (
                          <ArrowDownLeft className="h-3 w-3" />
                        ) : (
                          <ArrowUpRight className="h-3 w-3" />
                        )}
                        {entry.type}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-white/80">
                      {formatDateTime(entry.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-white">
                      {entry.sessionId ? (
                        <span className="rounded-md bg-white/10 px-2 py-0.5">
                          {entry.sessionId}
                        </span>
                      ) : (
                        <span className="text-white/40">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-white/85">{entry.description}</td>
                    <td className="px-5 py-3.5 text-right font-mono text-sm font-bold">
                      <span
                        className={
                          entry.amount > 0
                            ? 'text-emerald-300'
                            : entry.amount < 0
                            ? 'text-[#F000D8]'
                            : 'text-white/60'
                        }
                      >
                        {entry.amount > 0 ? `+${entry.amount}` : entry.amount} Cr
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-white/10 bg-[#35006F]/35 px-5 py-3 text-xs text-white/65 sm:px-6">
          <span className="flex items-center gap-1.5">
            <Coins className="h-3.5 w-3.5 text-[#F000D8]" />
            Every balance is derived live from this immutable ledger.
          </span>
          <span className="font-mono font-bold text-white">
            Net Balance: {wallet.balance} Cr
          </span>
        </div>
      </div>
    </section>
  );
}
