import React from "react";
import type { SummaryStats } from "../types";
import { formatMinutes } from "../utils/time-utils";

export const SummaryCards: React.FC<{ summary: SummaryStats }> = ({
  summary,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
      <StatCard
        label="مجموع حضور"
        value={formatMinutes(summary.totalWork)}
        gradient="from-blue-600 to-blue-400"
      />
      <StatCard
        label="ساعات مفید (بعد از ۷)"
        value={formatMinutes(summary.totalValid)}
        gradient="from-emerald-600 to-emerald-400"
      />
      <StatCard
        label="اضافه کاری (بعد از ۸:۴۵)"
        value={formatMinutes(summary.totalOvertime)}
        gradient="from-amber-500 to-yellow-400"
      />
      <StatCard
        label="غیرمجاز (قبل از ۷)"
        value={formatMinutes(summary.totalInvalid)}
        gradient="from-rose-600 to-red-400"
      />
    </div>
  );
};

const StatCard: React.FC<{
  label: string;
  value: string;
  gradient: string;
}> = ({ label, value, gradient }) => (
  <div className="relative overflow-hidden bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow group">
    <div
      className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${gradient}`}
    />
    <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
      {label}
    </div>
    <div
      className={`text-4xl font-black bg-clip-text text-transparent bg-gradient-to-br ${gradient}`}
    >
      {value}
    </div>
  </div>
);
