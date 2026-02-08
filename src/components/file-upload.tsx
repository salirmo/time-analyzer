// file-upload.tsx - Using ExcelJS (more robust than XLSX.js)
import React, { useRef, useState } from "react";
import type { RawExcelRow } from "../types";

interface Props {
  onDataLoaded: (data: RawExcelRow[]) => void;
}

export const FileUpload: React.FC<Props> = ({ onDataLoaded }) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = async (file: File) => {
    console.log("📂 Reading file:", file.name);

    try {
      // Dynamically import ExcelJS
      const ExcelJS = await import("exceljs");

      const workbook = new ExcelJS.Workbook();

      // Read file as ArrayBuffer
      const arrayBuffer = await file.arrayBuffer();

      // Load the workbook
      await workbook.xlsx.load(arrayBuffer);

      console.log("✅ Workbook loaded");

      // Get first worksheet
      const worksheet = workbook.worksheets[0];

      if (!worksheet) {
        throw new Error("فایل اکسل خالی است");
      }

      console.log("📊 Worksheet:", worksheet.name);
      console.log("📊 Row count:", worksheet.rowCount);
      console.log("📊 Column count:", worksheet.columnCount);

      // Convert to array of arrays
      const jsonData: any[][] = [];

      worksheet.eachRow((row, rowNumber) => {
        const rowData: any[] = [];

        row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
          // Get cell value as string
          let value = cell.value;

          // Handle different cell types
          if (value === null || value === undefined) {
            value = "";
          } else if (typeof value === "object") {
            // Handle date cells
            if (value instanceof Date) {
              value = value.toLocaleDateString("fa-IR");
            } else if ("text" in value) {
              // Rich text
              value = value.text;
            } else if ("result" in value) {
              // Formula
              value = value.result;
            } else {
              value = String(value);
            }
          } else {
            value = String(value);
          }

          rowData.push(value);
        });

        jsonData.push(rowData);
      });

      console.log("✅ Data converted successfully");
      console.log("📊 Total rows:", jsonData.length);
      console.log("📋 Headers:", jsonData[0]);
      console.log("📋 Header count:", jsonData[0]?.length || 0);
      console.log("📋 First data row:", jsonData[1]);

      if (!jsonData || jsonData.length === 0) {
        throw new Error("فایل خالی است");
      }

      if (jsonData[0].length < 2) {
        throw new Error(
          "فایل فقط یک ستون دارد. لطفاً فایل را بررسی کنید.\n\n" +
            "محتوای خوانده شده: " +
            JSON.stringify(jsonData[0]),
        );
      }

      onDataLoaded(jsonData as RawExcelRow[]);
    } catch (err) {
      console.error("❌ Error:", err);
      alert("خطا در پردازش فایل:\n" + (err as Error).message);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div
      className={`
        relative overflow-hidden rounded-3xl bg-white p-10 text-center shadow-2xl transition-all duration-300
        ${isDragging ? "scale-105 ring-4 ring-emerald-400" : "hover:-translate-y-1"}
      `}
    >
      <div
        className={`
          cursor-pointer border-4 border-dashed rounded-2xl p-16 transition-colors
          ${isDragging ? "border-emerald-500 bg-emerald-50" : "border-blue-400 hover:border-amber-400 hover:bg-slate-50"}
        `}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <div className="text-7xl mb-6">📊</div>
        <h3 className="text-2xl font-bold text-blue-900 mb-2">
          فایل اکسل را اینجا رها کنید
        </h3>
        <p className="text-slate-500">یا برای انتخاب فایل کلیک کنید</p>
        <p className="text-slate-400 text-xs mt-3">
          ✨ با استفاده از ExcelJS - پشتیبانی کامل از فرمت‌های مختلف
        </p>
      </div>
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept=".xlsx,.xls"
        onChange={(e) => {
          if (e.target.files?.[0]) {
            processFile(e.target.files[0]);
          }
        }}
      />
    </div>
  );
};
