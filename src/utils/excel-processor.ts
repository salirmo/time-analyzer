// excel-processor.ts - با نمایش ساعت شروع و پایان اضافه کاری
import type { AnalysisResult, ProcessedRow, SummaryStats } from "../types";
import { parseTimeStr, formatMinutes } from "./time-utils";

const CONSTANTS = {
  VALID_START_TIME: 7 * 60, // 07:00 صبح
  STANDARD_WORK_DURATION: 8 * 60 + 45, // 8 ساعت و 45 دقیقه
};

const normalizeText = (s: any): string => {
  return String(s || "")
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/\s+/g, " ")
    .replace(/ی|ي/g, "ی")
    .replace(/ک|ك/g, "ک")
    .trim()
    .toLowerCase();
};

export const processData = (rawData: any[]): AnalysisResult => {
  if (!rawData || rawData.length === 0) {
    console.error("❌ داده‌ای وجود ندارد");
    return { rows: [], summary: createEmptySummary() };
  }

  const headers = rawData[0].map((h: any) => String(h || ""));
  const dataRows = rawData.slice(1);

  console.log("📋 سرتیترها:", headers);
  console.log("📊 تعداد ردیف‌ها:", dataRows.length);

  const findColumnIndex = (keywords: string[]): number => {
    const normalizedHeaders = headers.map((h) => normalizeText(h));

    for (let i = 0; i < keywords.length; i++) {
      const keyword = normalizeText(keywords[i]);
      const index = normalizedHeaders.findIndex((header) =>
        header.includes(keyword),
      );

      if (index !== -1) {
        console.log(`✅ ستون '${keywords[i]}' در موقعیت ${index} یافت شد`);
        return index;
      }
    }

    console.warn(`⚠️ یافت نشد: ${keywords.join(", ")}`);
    return -1;
  };

  const columnIndices = {
    date: findColumnIndex(["تاریخ", "date"]),
    day: findColumnIndex(["روز", "day"]),
    arrival: findColumnIndex(["اولین رویداد", "اولین", "ورود"]),
    departure: findColumnIndex(["آخرین رویداد", "آخرین", "خروج"]),
  };

  if (columnIndices.arrival === -1 || columnIndices.departure === -1) {
    console.error("❌ ستون‌های ورود و خروج یافت نشد!");
    alert("خطا: ستون‌های 'اولین رویداد' و 'آخرین رویداد' یافت نشد!");
    return { rows: [], summary: createEmptySummary() };
  }

  const rows: ProcessedRow[] = [];
  const summary: SummaryStats = createEmptySummary();

  dataRows.forEach((row, rowIndex) => {
    if (!Array.isArray(row) || row.length === 0) return;

    const arrivalValue = row[columnIndices.arrival];
    const departureValue = row[columnIndices.departure];

    const arrivalMins = parseTimeStr(arrivalValue);
    const departureMins = parseTimeStr(departureValue);

    if (arrivalMins === null || departureMins === null) {
      return;
    }

    const totalWork = departureMins - arrivalMins;
    if (totalWork <= 0) return;

    // محاسبه زمان شروع مؤثر (حداکثر ورود یا 7 صبح)
    const effectiveStartMins = Math.max(
      arrivalMins,
      CONSTANTS.VALID_START_TIME,
    );

    // محاسبه زمان نامعتبر (قبل از 7 صبح)
    const invalidMinutes = Math.max(
      0,
      CONSTANTS.VALID_START_TIME - arrivalMins,
    );

    // محاسبه ساعات کاری معتبر
    const validWorkMinutes = departureMins - effectiveStartMins;

    // محاسبه ساعت شروع اضافه کاری (شروع مؤثر + 8:45)
    const overtimeThresholdMins =
      effectiveStartMins + CONSTANTS.STANDARD_WORK_DURATION;

    // محاسبه مدت اضافه کاری
    const overtimeMinutes = Math.max(0, departureMins - overtimeThresholdMins);

    // تعیین ساعت شروع و پایان اضافه کاری
    let overtimeStartTime: string | null = null;
    let overtimeEndTime: string | null = null;

    if (overtimeMinutes > 0) {
      overtimeStartTime = formatMinutes(overtimeThresholdMins);
      overtimeEndTime = formatMinutes(departureMins);
    }

    // نمایش اطلاعات 3 ردیف اول برای اشکال‌زدایی
    if (rowIndex < 3) {
      console.log(`\n📊 ردیف ${rowIndex + 1}:`);
      console.log(`  ورود: ${formatMinutes(arrivalMins)}`);
      console.log(`  خروج: ${formatMinutes(departureMins)}`);
      console.log(`  شروع مؤثر: ${formatMinutes(effectiveStartMins)}`);
      console.log(
        `  آستانه اضافه کاری: ${formatMinutes(overtimeThresholdMins)}`,
      );
      console.log(`  مدت اضافه کاری: ${formatMinutes(overtimeMinutes)}`);
      if (overtimeMinutes > 0) {
        console.log(`  🔥 شروع اضافه کاری: ${overtimeStartTime}`);
        console.log(`  🔥 پایان اضافه کاری: ${overtimeEndTime}`);
      }
    }

    summary.totalWork += totalWork;
    summary.totalInvalid += invalidMinutes;
    summary.totalValid += validWorkMinutes;
    summary.totalOvertime += overtimeMinutes;

    rows.push({
      id: `row-${rowIndex}`,
      date:
        columnIndices.date >= 0 ? String(row[columnIndices.date] || "") : "",
      day: columnIndices.day >= 0 ? String(row[columnIndices.day] || "") : "",
      arrival: formatMinutes(arrivalMins),
      departure: formatMinutes(departureMins),
      totalWorkMinutes: totalWork,
      invalidMinutes,
      validWorkMinutes,
      overtimeMinutes,
      overtimeStartTime,
      overtimeEndTime,
    });
  });

  console.log("✅ پردازش با موفقیت انجام شد:", rows.length, "ردیف");
  console.log("📊 خلاصه:", {
    totalWork: formatMinutes(summary.totalWork),
    totalValid: formatMinutes(summary.totalValid),
    totalInvalid: formatMinutes(summary.totalInvalid),
    totalOvertime: formatMinutes(summary.totalOvertime),
  });

  return { rows, summary };
};

const createEmptySummary = (): SummaryStats => ({
  totalWork: 0,
  totalValid: 0,
  totalInvalid: 0,
  totalOvertime: 0,
});
