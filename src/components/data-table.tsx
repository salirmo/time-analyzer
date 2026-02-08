import React from "react";
import type { ProcessedRow } from "../types";
import { formatMinutes } from "../utils/time-utils";

export const DataTable: React.FC<{ rows: ProcessedRow[] }> = ({ rows }) => {
  return (
    <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
      <div className="p-6 border-b border-slate-100 bg-slate-50/50">
        <h2 className="text-2xl font-bold text-blue-900">جزئیات روزانه</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-right">
          <thead className="bg-slate-100 text-slate-600 text-sm uppercase">
            <tr>
              <th className="py-4 px-6">تاریخ</th>
              <th className="py-4 px-6">روز</th>
              <th className="py-4 px-6 text-center">ورود</th>
              <th className="py-4 px-6 text-center">خروج</th>
              <th className="py-4 px-6 text-center">کل حضور</th>
              <th className="py-4 px-6 text-center text-rose-600">
                غیرمجاز (قبل ۷)
              </th>
              <th className="py-4 px-6 text-center text-emerald-600">
                مفید (بعد ۷)
              </th>
              <th className="py-4 px-6 text-center text-amber-600">
                اضافه کاری
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row) => (
              <tr
                key={row.id}
                className="hover:bg-blue-50/50 transition-colors"
              >
                <td className="py-4 px-6 font-medium text-slate-700">
                  {row.date}
                </td>
                <td className="py-4 px-6 text-slate-500">{row.day}</td>
                <td
                  className="py-4 px-6 text-center font-mono text-slate-600"
                  dir="ltr"
                >
                  {row.arrival}
                </td>
                <td
                  className="py-4 px-6 text-center font-mono text-slate-600"
                  dir="ltr"
                >
                  {row.departure}
                </td>
                <td
                  className="py-4 px-6 text-center font-bold text-slate-800"
                  dir="ltr"
                >
                  {formatMinutes(row.totalWorkMinutes)}
                </td>
                <td
                  className={`py-4 px-6 text-center font-bold dir-ltr ${row.invalidMinutes > 0 ? "text-rose-500" : "text-slate-300"}`}
                >
                  {formatMinutes(row.invalidMinutes)}
                </td>
                <td className="py-4 px-6 text-center font-bold text-emerald-600 dir-ltr">
                  {formatMinutes(row.validWorkMinutes)}
                </td>
                <td
                  className={`py-4 px-6 text-center font-bold dir-ltr ${row.overtimeMinutes > 0 ? "text-amber-500" : "text-slate-300"}`}
                >
                  {formatMinutes(row.overtimeMinutes)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
