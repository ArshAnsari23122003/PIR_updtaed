import React from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react';

/**
 * Interactive 14-day Sales Graph + Period-over-Period Comparison
 * Shows clearly how much sales are up or LESS than the previous 30-day period.
 */
export default function SalesChart({
  dailySales = [],
  currentPeriodRevenueInPaise = 0,
  previousPeriodRevenueInPaise = 0,
  revenueDiffInPaise = 0,
  revenueDeltaPercent = 0,
}) {
  const maxVal = Math.max(100, ...dailySales.map((d) => d.amountInRupees || 0));
  const isLess = revenueDiffInPaise < 0;
  const diffRupees = Math.abs(revenueDiffInPaise / 100).toLocaleString('en-IN', {
    maximumFractionDigits: 0,
  });

  return (
    <div className="bg-white rounded-2xl border border-neutral-200 p-5 space-y-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">
            Sales Trend (Last 14 Days)
          </p>
          <h3 className="text-xl font-black text-black mt-0.5">
            ₹{Math.round(currentPeriodRevenueInPaise / 100).toLocaleString('en-IN')}
            <span className="text-xs font-medium text-neutral-400 ml-2">last 30d</span>
          </h3>
        </div>

        <div
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${
            isLess
              ? 'bg-red-50 text-[#D4020B] border border-red-200'
              : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
          }`}
        >
          {isLess ? <TrendingDown className="w-3.5 h-3.5" /> : <TrendingUp className="w-3.5 h-3.5" />}
          <span>
            {isLess ? `₹${diffRupees} less` : `+₹${diffRupees} more`} ({revenueDeltaPercent > 0 ? `+${revenueDeltaPercent}` : revenueDeltaPercent}% vs prev 30d)
          </span>
        </div>
      </div>

      {/* Bar + Line Graph */}
      <div className="h-44 flex items-end gap-1.5 pt-4 border-b border-neutral-100 pb-2">
        {dailySales.length === 0 ? (
          <div className="w-full h-full flex items-center justify-center text-xs text-neutral-400">
            No sales recorded yet
          </div>
        ) : (
          dailySales.map((day) => {
            const pct = Math.max(6, Math.round(((day.amountInRupees || 0) / maxVal) * 100));
            return (
              <div key={day.date} className="flex-1 flex flex-col items-center gap-1.5 group">
                <div className="relative w-full flex items-end justify-center h-32">
                  <div
                    className="w-full max-w-[22px] rounded-t-lg bg-[#D4020B]/85 group-hover:bg-black transition-all relative"
                    style={{ height: `${pct}%` }}
                  >
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-7 left-1/2 -translate-x-1/2 bg-black text-white text-[9px] font-mono px-1.5 py-0.5 rounded whitespace-nowrap pointer-events-none">
                      ₹{day.amountInRupees}
                    </span>
                  </div>
                </div>
                <span className="text-[9px] text-neutral-400 font-mono truncate max-w-full">
                  {day.label}
                </span>
              </div>
            );
          })
        )}
      </div>

      <div className="flex items-center justify-between text-[11px] text-neutral-500">
        <span>
          Previous 30d: <strong className="text-black">₹{Math.round(previousPeriodRevenueInPaise / 100).toLocaleString('en-IN')}</strong>
        </span>
        <span>
          Current 30d: <strong className="text-black">₹{Math.round(currentPeriodRevenueInPaise / 100).toLocaleString('en-IN')}</strong>
        </span>
      </div>
    </div>
  );
}
