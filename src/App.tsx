// Complete-App-With-Export.tsx - مثال کامل با دکمه Export

import React, { useState } from "react";
import { processData } from "./utils/excel-processor";
import ExportOvertimeButton from "./components/export-over-time-btn";
import type { AnalysisResult } from "./types";

export default function CompleteApp() {
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const ExcelJS = await import("exceljs");
      const workbook = new ExcelJS.Workbook();
      const arrayBuffer = await file.arrayBuffer();
      await workbook.xlsx.load(arrayBuffer);

      const worksheet = workbook.worksheets[0];
      const jsonData: any[][] = [];

      worksheet.eachRow((row) => {
        const rowData: any[] = [];
        row.eachCell({ includeEmpty: true }, (cell) => {
          rowData.push(cell.value);
        });
        jsonData.push(rowData);
      });

      const processed = processData(jsonData);
      setResult(processed);
    } catch (err) {
      console.error("❌ خطا:", err);
      alert("خطا در پردازش فایل");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 p-8">
      <div className="max-w-7xl mx-auto">
        {/* عنوان */}
        <h1 className="text-5xl font-bold text-white text-center mb-12 drop-shadow-lg">
          📊 تحلیلگر زمان کاری
        </h1>

        {/* آپلود فایل */}
        {!result && (
          <div className="bg-white rounded-3xl p-12 shadow-2xl">
            <div className="text-center mb-6">
              <div className="text-6xl mb-4">📂</div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">
                فایل اکسل را انتخاب کنید
              </h2>
              <p className="text-gray-600">
                فایل حاوی ستون‌های "اولین رویداد" و "آخرین رویداد"
              </p>
            </div>
            <input
              type="file"
              accept=".xlsx"
              onChange={handleFileUpload}
              className="w-full p-6 border-4 border-dashed border-blue-400 rounded-2xl cursor-pointer hover:border-blue-600 hover:bg-blue-50 transition text-center"
            />
          </div>
        )}

        {/* نتایج */}
        {result && (
          <div className="space-y-8">
            {/* کارت‌های خلاصه */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard
                icon="💼"
                label="مجموع کار"
                value={formatMinutes(result.summary.totalWork)}
                color="blue"
              />
              <StatCard
                icon="✅"
                label="ساعات معتبر"
                value={formatMinutes(result.summary.totalValid)}
                color="green"
              />
              <StatCard
                icon="⏰"
                label="قبل از ۷ صبح"
                value={formatMinutes(result.summary.totalInvalid)}
                color="red"
              />
              <StatCard
                icon="🔥"
                label="اضافه کاری"
                value={formatMinutes(result.summary.totalOvertime)}
                color="amber"
              />
            </div>

            {/* دکمه Export - قبل از جدول */}
            <div className="flex justify-end">
              <ExportOvertimeButton rows={result.rows} />
            </div>

            {/* جدول نتایج */}
            <div className="bg-white rounded-3xl p-8 shadow-2xl">
              <h2 className="text-3xl font-bold text-gray-800 mb-6">
                📋 جزئیات روزانه
              </h2>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gradient-to-r from-blue-600 to-blue-800 text-white">
                      <th className="p-3 text-right rounded-tr-xl">تاریخ</th>
                      <th className="p-3 text-right">روز</th>
                      <th className="p-3 text-right">ورود</th>
                      <th className="p-3 text-right">خروج</th>
                      <th className="p-3 text-right">مجموع</th>
                      <th className="p-3 text-right">قبل از ۷</th>
                      <th className="p-3 text-right">بعد از ۷</th>
                      <th className="p-3 text-right">مدت اضافه کاری</th>
                      <th className="p-3 text-right bg-amber-600">
                        شروع اضافه کاری
                      </th>
                      <th className="p-3 text-right bg-amber-600 rounded-tl-xl">
                        پایان اضافه کاری
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.rows.map((row, index) => {
                      const hasOvertime = row.overtimeMinutes > 0;

                      return (
                        <tr
                          key={row.id}
                          className={`border-b transition-colors ${
                            index % 2 === 0 ? "bg-white" : "bg-gray-50"
                          } hover:bg-blue-50`}
                        >
                          <td className="p-3">{row.date}</td>
                          <td className="p-3 text-gray-600">{row.day}</td>
                          <td className="p-3 font-mono font-semibold text-blue-700">
                            {row.arrival}
                          </td>
                          <td className="p-3 font-mono font-semibold text-blue-700">
                            {row.departure}
                          </td>
                          <td className="p-3 font-mono text-gray-700">
                            {formatMinutes(row.totalWorkMinutes)}
                          </td>
                          <td
                            className={`p-3 font-mono ${
                              row.invalidMinutes > 0
                                ? "text-red-600 font-bold"
                                : "text-gray-400"
                            }`}
                          >
                            {formatMinutes(row.invalidMinutes)}
                          </td>
                          <td className="p-3 font-mono text-green-600 font-semibold">
                            {formatMinutes(row.validWorkMinutes)}
                          </td>
                          <td
                            className={`p-3 font-mono font-bold ${
                              hasOvertime ? "text-amber-600" : "text-gray-400"
                            }`}
                          >
                            {formatMinutes(row.overtimeMinutes)}
                          </td>
                          <td
                            className={`p-3 font-mono font-bold ${
                              hasOvertime
                                ? "text-amber-700 bg-amber-50"
                                : "text-gray-300"
                            }`}
                          >
                            {row.overtimeStartTime || "-"}
                          </td>
                          <td
                            className={`p-3 font-mono font-bold ${
                              hasOvertime
                                ? "text-amber-700 bg-amber-50"
                                : "text-gray-300"
                            }`}
                          >
                            {row.overtimeEndTime || "-"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* راهنما */}
              <div className="mt-6 p-4 bg-blue-50 rounded-xl">
                <p className="text-sm text-blue-900">
                  <span className="font-bold">💡 راهنما:</span> برای دانلود فقط
                  ردیف‌های اضافه کاری، از دکمه بالای جدول استفاده کنید.
                </p>
              </div>
            </div>

            {/* دکمه بارگذاری مجدد */}
            <button
              onClick={() => setResult(null)}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-4 rounded-2xl font-bold text-lg hover:from-purple-700 hover:to-pink-700 shadow-lg hover:shadow-xl transition-all"
            >
              📂 بارگذاری فایل جدید
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// کامپوننت کارت آمار
function StatCard({ icon, label, value, color }: any) {
  const colors = {
    blue: "bg-gradient-to-br from-blue-100 to-blue-200 text-blue-900 border-blue-300",
    green:
      "bg-gradient-to-br from-green-100 to-green-200 text-green-900 border-green-300",
    red: "bg-gradient-to-br from-red-100 to-red-200 text-red-900 border-red-300",
    amber:
      "bg-gradient-to-br from-amber-100 to-amber-200 text-amber-900 border-amber-300",
  };

  return (
    <div
      className={`${colors[color]} rounded-2xl p-6 border-2 shadow-lg hover:shadow-xl transition-shadow`}
    >
      <div className="flex items-center gap-3 mb-3">
        <div className="text-4xl">{icon}</div>
        <div className="text-sm font-semibold opacity-75">{label}</div>
      </div>
      <div className="text-4xl font-bold">{value}</div>
    </div>
  );
}

// تابع کمکی
function formatMinutes(minutes: number): string {
  if (!minutes) return "0:00";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}:${m.toString().padStart(2, "0")}`;
}
