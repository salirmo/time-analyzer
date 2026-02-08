import React from "react";
import type { ProcessedRow } from "../types";

interface Props {
  rows: ProcessedRow[];
}

export const ExportOvertimeButtonEnhanced: React.FC<Props> = ({ rows }) => {
  const handleExport = async () => {
    try {
      const overtimeRows = rows.filter((row) => row.overtimeMinutes > 0);

      if (overtimeRows.length === 0) {
        alert("هیچ ردیفی با اضافه کاری وجود ندارد!");
        return;
      }

      const ExcelJS = await import("exceljs");
      const workbook = new ExcelJS.Workbook();

      // تنظیمات فایل
      workbook.creator = "سیستم تحلیل زمان کاری";
      workbook.created = new Date();

      const worksheet = workbook.addWorksheet("اضافه کاری‌ها", {
        views: [{ rightToLeft: true }], // راست به چپ برای فارسی
      });

      // تعریف ستون‌ها
      worksheet.columns = [
        { header: "تاریخ", key: "date", width: 15 },
        { header: "روز", key: "day", width: 12 },
        { header: "شروع اضافه کاری از", key: "overtimeStart", width: 22 },
        { header: "پایان اضافه کاری", key: "overtimeEnd", width: 20 },
        { header: "مدت اضافه کاری", key: "overtimeDuration", width: 18 },
      ];

      // استایل سرتیتر (ردیف 1)
      const headerRow = worksheet.getRow(1);
      headerRow.font = {
        bold: true,
        size: 13,
        name: "B Nazanin", // فونت فارسی زیبا
        color: { argb: "FFFFFFFF" }, // سفید
      };
      headerRow.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FF1E40AF" }, // آبی تیره
      };
      headerRow.alignment = {
        horizontal: "center",
        vertical: "middle",
        readingOrder: "rtl", // راست به چپ
      };
      headerRow.height = 30;

      // حاشیه برای سرتیتر
      headerRow.eachCell((cell) => {
        cell.border = {
          top: { style: "medium", color: { argb: "FF1E40AF" } },
          left: { style: "thin", color: { argb: "FFFFFFFF" } },
          bottom: { style: "medium", color: { argb: "FF1E40AF" } },
          right: { style: "thin", color: { argb: "FFFFFFFF" } },
        };
      });

      // اضافه کردن داده‌ها
      overtimeRows.forEach((row, index) => {
        const newRow = worksheet.addRow({
          date: row.date,
          day: row.day,
          overtimeStart: row.overtimeStartTime || "-",
          overtimeEnd: row.overtimeEndTime || "-",
          overtimeDuration: formatMinutes(row.overtimeMinutes),
        });

        // استایل ردیف
        newRow.font = { name: "Tahoma", size: 11 };
        newRow.alignment = {
          horizontal: "center",
          vertical: "middle",
          readingOrder: "rtl",
        };
        newRow.height = 22;

        // رنگ متناوب
        const isEven = index % 2 === 0;
        newRow.eachCell((cell) => {
          cell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: isEven ? "FFFFFFFF" : "FFF3F4F6" },
          };

          cell.border = {
            top: { style: "thin", color: { argb: "FFD1D5DB" } },
            left: { style: "thin", color: { argb: "FFD1D5DB" } },
            bottom: { style: "thin", color: { argb: "FFD1D5DB" } },
            right: { style: "thin", color: { argb: "FFD1D5DB" } },
          };
        });
      });

      // برجسته‌سازی ستون مدت اضافه کاری
      worksheet.getColumn(5).eachCell((cell, rowNumber) => {
        if (rowNumber > 1) {
          cell.font = {
            bold: true,
            color: { argb: "FFF59E0B" },
            size: 12,
            name: "Tahoma",
          };
          cell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: "FFFFFBEB" }, // زمینه زرد روشن
          };
        }
      });

      // اضافه کردن یک ردیف خلاصه در انتها
      const summaryRow = worksheet.addRow({
        date: "",
        day: "",
        overtimeStart: "",
        overtimeEnd: "مجموع:",
        overtimeDuration: formatMinutes(
          overtimeRows.reduce((sum, row) => sum + row.overtimeMinutes, 0),
        ),
      });

      summaryRow.font = { bold: true, size: 12, name: "B Nazanin" };
      summaryRow.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFFEF3C7" }, // زرد روشن
      };
      summaryRow.alignment = { horizontal: "center", vertical: "middle" };
      summaryRow.height = 28;
      summaryRow.eachCell((cell) => {
        cell.border = {
          top: { style: "medium", color: { argb: "FFF59E0B" } },
          left: { style: "thin", color: { argb: "FFF59E0B" } },
          bottom: { style: "medium", color: { argb: "FFF59E0B" } },
          right: { style: "thin", color: { argb: "FFF59E0B" } },
        };
      });

      // تولید فایل
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });

      // دانلود
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;

      const today = new Date();
      const persianDate = new Intl.DateTimeFormat("fa-IR").format(today);
      link.download = `گزارش-اضافه-کاری-${persianDate.replace(/\//g, "-")}.xlsx`;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      console.log(`✅ ${overtimeRows.length} ردیف اضافه کاری Export شد!`);
    } catch (error) {
      console.error("❌ خطا:", error);
      alert("خطا در ایجاد فایل Excel");
    }
  };

  const overtimeCount = rows.filter((row) => row.overtimeMinutes > 0).length;
  const totalOvertimeMinutes = rows
    .filter((row) => row.overtimeMinutes > 0)
    .reduce((sum, row) => sum + row.overtimeMinutes, 0);

  return (
    <div className="flex items-center gap-4">
      {/* اطلاعات */}
      {overtimeCount > 0 && (
        <div className="text-sm text-gray-600">
          <span className="font-bold text-amber-600">{overtimeCount}</span> روز
          با اضافه کاری |{" "}
          <span className="font-bold text-amber-600">
            {formatMinutes(totalOvertimeMinutes)}
          </span>{" "}
          مجموع
        </div>
      )}

      {/* دکمه */}
      <button
        onClick={handleExport}
        disabled={overtimeCount === 0}
        className={`
          flex items-center gap-3 px-6 py-3 rounded-xl font-bold text-white
          transition-all duration-300 shadow-lg
          ${
            overtimeCount > 0
              ? "bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 hover:shadow-2xl hover:-translate-y-1 cursor-pointer"
              : "bg-gray-400 cursor-not-allowed opacity-50"
          }
        `}
      >
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
        <div className="text-right">
          <div className="text-base">دانلود Excel اضافه کاری‌ها</div>
          {overtimeCount > 0 && (
            <div className="text-xs opacity-90">{overtimeCount} ردیف</div>
          )}
        </div>
      </button>
    </div>
  );
};

function formatMinutes(minutes: number): string {
  if (!minutes || minutes === 0) return "0:00";
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}:${mins.toString().padStart(2, "0")}`;
}

export default ExportOvertimeButtonEnhanced;
