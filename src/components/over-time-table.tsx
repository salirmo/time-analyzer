// OvertimeTable.tsx - Shows only rows with overtime
import React from "react";
import type { ProcessedRow } from "../types";
import { formatMinutes } from "../utils/time-utils";

export const OvertimeTable: React.FC<{ rows: ProcessedRow[] }> = ({ rows }) => {
  // Filter only rows with overtime
  const overtimeRows = rows.filter((row) => row.overtimeMinutes > 0);

  if (overtimeRows.length === 0) {
    return (
      <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-3xl shadow-xl p-12 text-center">
        <div className="text-6xl mb-4">🎉</div>
        <h2 className="text-2xl font-bold text-amber-900 mb-2">
          اضافه کاری ثبت نشده است
        </h2>
        <p className="text-amber-700">
          هیچ روزی با اضافه کاری بیش از ۸:۴۵ ساعت یافت نشد
        </p>
      </div>
    );
  }

  // Calculate total overtime
  const totalOvertimeMinutes = overtimeRows.reduce(
    (sum, row) => sum + row.overtimeMinutes,
    0,
  );

  return (
    <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
      <div className="p-6 border-b border-amber-100 bg-gradient-to-r from-amber-50 to-orange-50">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-amber-900">
              🔥 جزئیات اضافه کاری
            </h2>
            <p className="text-amber-700 text-sm mt-1">
              روزهایی که بیش از ۸:۴۵ ساعت کار کرده‌اید
            </p>
          </div>
          <div className="text-left">
            <div className="text-sm text-amber-700">مجموع اضافه کاری</div>
            <div className="text-3xl font-bold text-amber-600" dir="ltr">
              {formatMinutes(totalOvertimeMinutes)}
            </div>
            <div className="text-xs text-amber-600">
              {overtimeRows.length} روز
            </div>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-right">
          <thead className="bg-amber-100 text-amber-900 text-sm uppercase">
            <tr>
              <th className="py-4 px-6">تاریخ</th>
              <th className="py-4 px-6">روز</th>
              <th className="py-4 px-6 text-center">ورود</th>
              <th className="py-4 px-6 text-center">خروج</th>
              <th className="py-4 px-6 text-center bg-amber-200/50">
                شروع اضافه کاری
              </th>
              <th className="py-4 px-6 text-center bg-amber-200/50">
                پایان اضافه کاری
              </th>
              <th className="py-4 px-6 text-center bg-amber-300/50 font-bold">
                مدت اضافه کاری
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-amber-100">
            {overtimeRows.map((row) => (
              <tr
                key={row.id}
                className="hover:bg-amber-50/50 transition-colors"
              >
                <td className="py-4 px-6 font-medium text-slate-700">
                  {row.date}
                </td>
                <td className="py-4 px-6 text-slate-600">{row.day}</td>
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
                  className="py-4 px-6 text-center font-mono font-bold text-amber-700 bg-amber-50"
                  dir="ltr"
                >
                  {row.overtimeStartMins !== null
                    ? formatMinutes(row.overtimeStartMins)
                    : "-"}
                </td>
                <td
                  className="py-4 px-6 text-center font-mono font-bold text-amber-700 bg-amber-50"
                  dir="ltr"
                >
                  {row.overtimeEndMins !== null
                    ? formatMinutes(row.overtimeEndMins)
                    : "-"}
                </td>
                <td
                  className="py-4 px-6 text-center font-bold text-amber-600 text-lg bg-amber-100/50"
                  dir="ltr"
                >
                  {formatMinutes(row.overtimeMinutes)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-gradient-to-r from-amber-100 to-orange-100">
            <tr>
              <td
                colSpan={6}
                className="py-4 px-6 text-left font-bold text-amber-900"
              >
                جمع کل اضافه کاری:
              </td>
              <td
                className="py-4 px-6 text-center font-bold text-amber-600 text-xl"
                dir="ltr"
              >
                {formatMinutes(totalOvertimeMinutes)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="p-4 bg-gradient-to-r from-amber-50 to-orange-50 border-t border-amber-100">
        <div className="flex items-start gap-3 text-sm text-amber-800">
          <div className="text-2xl">💡</div>
          <div>
            <p className="font-medium mb-1">نکته:</p>
            <p className="text-amber-700">
              اضافه کاری از ساعت{" "}
              <span className="font-bold" dir="ltr">
                15:45
              </span>{" "}
              (۳:۴۵ بعدازظهر) شروع می‌شود. این زمان برابر با ۷ صبح + ۸ ساعت و ۴۵
              دقیقه کار استاندارد است.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
