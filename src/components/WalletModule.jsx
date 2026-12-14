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
  Initial:
    'border-sky-200 bg-sky-50 text-sky-800 dark:border-indigo-500/25 dark:bg-indigo-500/15 dark:text-indigo-300',
  Booking:
    'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/15 dark:text-rose-300',
  Refund:
    'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/25 dark:bg-amber-500/15 dark:text-amber-300',
  Earning:
    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-300',
};

export default function WalletModule({ state, activeMember, onToast }) {
  const [sortOrder, setSortOrder] = useState('chronological');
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
    <section
      id="wallet"
      className="scroll-mt-20 border-t border-[#E7E5E4] py-12 dark:border-white/[0.08]"
    >
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#0D9488] dark:text-indigo-400">
            MODULE B // CREDIT WALLET &amp; AUDIT LEDGER
          </div>
          <h2 className="mt-1 font-display text-4xl tracking-wide text-[#1C1917] dark:text-white sm:text-5xl">
            TIME-CREDIT WALLET
          </h2>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 rounded-full border border-[#E7E5E4] bg-white px-5 py-2.5 text-xs font-semibold text-[#1C1917] shadow-sm transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-[#0D9488] hover:text-[#0D9488] active:scale-95 dark:border-white/[0.08] dark:bg-[#131A2A] dark:text-white dark:hover:border-indigo-400/50 dark:hover:bg-[#172033] dark:hover:text-indigo-300"
        >
          <Download className="h-4 w-4" />
          Export Ledger as CSV
        </button>
      </div>

      {/* Wallet KPI Cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {/* Live Balance */}
        <div className="surface-card p-6">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#94A3B8]">
              Available Balance
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-[#0D9488] dark:border dark:border-amber-500/25 dark:bg-amber-500/15 dark:text-[#FBBF24]">
              <Wallet className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-5xl text-[#1C1917] dark:text-white">
              {wallet.balance}
            </span>
            <span className="font-mono text-sm font-bold text-[#0D9488] dark:text-[#FBBF24]">
              CREDITS
            </span>
          </div>
          <div className="mt-2 font-mono text-[11px] text-[#57534E] dark:text-[#94A3B8]">
            Starting {wallet.startingBalance} + (
            {nonInitialSum >= 0 ? `+${nonInitialSum}` : nonInitialSum} ledger net) ={' '}
            {wallet.balance} Cr
          </div>
        </div>

        {/* Total Earned */}
        <div className="surface-card p-6">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#94A3B8]">
              Total Earned
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:border dark:border-emerald-500/25 dark:bg-emerald-500/15 dark:text-[#34D399]">
              <TrendingUp className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-5xl text-emerald-700 dark:text-[#34D399]">
              +{wallet.totalEarned}
            </span>
            <span className="font-mono text-sm font-bold text-emerald-600/80 dark:text-[#34D399]">
              CR
            </span>
          </div>
          <div className="mt-2 text-xs text-[#57534E] dark:text-[#CBD5E1]">
            Earned from completed mentor sessions
          </div>
        </div>

        {/* Total Spent */}
        <div className="surface-card p-6">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#57534E] dark:text-[#94A3B8]">
              Total Spent (Net)
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-700 dark:border dark:border-rose-500/25 dark:bg-rose-500/15 dark:text-rose-300">
              <TrendingDown className="h-5 w-5" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-5xl text-rose-700 dark:text-rose-300">
              {wallet.totalSpent}
            </span>
            <span className="font-mono text-sm font-bold text-rose-600/80 dark:text-rose-300">
              CR
            </span>
          </div>
          <div className="mt-2 text-xs text-[#57534E] dark:text-[#CBD5E1]">
            {wallet.grossBookings} Cr booked · +{wallet.totalRefunded} Cr refunded
          </div>
        </div>
      </div>

      {/* Audit Ledger Table */}
      <div className="surface-card mt-6 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E5E4] px-5 py-4 dark:border-white/[0.08] sm:px-6">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="h-4 w-4 text-[#0D9488] dark:text-indigo-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#1C1917] dark:text-white">
              Transaction Audit Ledger — {activeMember.name}
            </h3>
            <span className="rounded-full border border-[#E7E5E4] bg-[#FAF8F5] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#57534E] dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-[#94A3B8]">
              {wallet.entries.length} entries
            </span>
          </div>

          <div className="flex items-center gap-1 rounded-full border border-[#E7E5E4] bg-[#FAF8F5] p-1 text-xs dark:border-white/[0.08] dark:bg-[#0B0F19]">
            <button
              type="button"
              onClick={() => setSortOrder('chronological')}
              className={`rounded-full px-3 py-1 font-medium transition-all duration-200 ease-out ${
                sortOrder === 'chronological'
                  ? 'bg-[#0D9488] text-white dark:bg-[#6366F1] dark:text-white'
                  : 'text-[#57534E] hover:bg-black/[0.04] hover:text-[#1C1917] dark:text-[#94A3B8] dark:hover:bg-white/[0.05] dark:hover:text-white'
              }`}
            >
              Chronological
            </button>
            <button
              type="button"
              onClick={() => setSortOrder('newest')}
              className={`rounded-full px-3 py-1 font-medium transition-all duration-200 ease-out ${
                sortOrder === 'newest'
                  ? 'bg-[#0D9488] text-white dark:bg-[#6366F1] dark:text-white'
                  : 'text-[#57534E] hover:bg-black/[0.04] hover:text-[#1C1917] dark:text-[#94A3B8] dark:hover:bg-white/[0.05] dark:hover:text-white'
              }`}
            >
              Newest First
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#E7E5E4] bg-[#FAF8F5] font-mono text-[11px] font-semibold uppercase tracking-wider text-[#57534E] dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-[#94A3B8]">
                <th className="px-5 py-3.5">Type</th>
                <th className="px-5 py-3.5">Date &amp; Time</th>
                <th className="px-5 py-3.5">Session / Booking ID</th>
                <th className="px-5 py-3.5">Details</th>
                <th className="px-5 py-3.5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E5E4] dark:divide-white/[0.06]">
              {displayedEntries.map((entry) => {
                const isPositive = entry.amount >= 0;
                return (
                  <tr
                    key={entry.id}
                    className="odd:bg-white even:bg-[#FAF8F5]/75 transition-all duration-200 ease-out hover:bg-black/[0.03] dark:odd:bg-[#131A2A] dark:even:bg-[#0F1523] dark:hover:bg-white/[0.04]"
                  >
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                          TYPE_STYLES[entry.type] || 'border-stone-200 text-stone-700'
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
                    <td className="px-5 py-3.5 font-mono text-xs text-[#57534E] dark:text-[#94A3B8]">
                      {formatDateTime(entry.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#1C1917] dark:text-white">
                      {entry.sessionId ? (
                        <span className="rounded-md border border-[#E7E5E4] bg-[#FAF8F5] px-2 py-0.5 dark:border-white/[0.08] dark:bg-[#0B0F19]">
                          {entry.sessionId}
                        </span>
                      ) : (
                        <span className="text-[#78716C] dark:text-[#94A3B8]">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#1C1917] dark:text-[#CBD5E1]">
                      {entry.description}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono text-sm font-bold tabular-nums">
                      <span
                        className={
                          entry.amount > 0
                            ? 'text-emerald-700 dark:text-[#34D399]'
                            : entry.amount < 0
                            ? 'text-rose-700 dark:text-rose-300'
                            : 'text-[#57534E] dark:text-[#94A3B8]'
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

        <div className="flex items-center justify-between border-t border-[#E7E5E4] bg-[#FAF8F5] px-5 py-3 text-xs text-[#57534E] dark:border-white/[0.08] dark:bg-[#0B0F19] dark:text-[#94A3B8] sm:px-6">
          <span className="flex items-center gap-1.5">
            <Coins className="h-3.5 w-3.5 text-[#0D9488] dark:text-[#FBBF24]" />
            Every balance is derived live from this immutable ledger.
          </span>
          <span className="font-mono font-bold text-[#1C1917] dark:text-white">
            Net Balance: {wallet.balance} Cr
          </span>
        </div>
      </div>
    </section>
  );
}
