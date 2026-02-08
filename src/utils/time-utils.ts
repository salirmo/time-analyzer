// time-utils.ts - نسخه کامل و بهبود یافته

/**
 * تبدیل اعداد فارسی و عربی به انگلیسی
 */
const normalizeDigits = (str: string): string => {
  return (
    str
      // تبدیل اعداد فارسی (۰-۹)
      .replace(/[۰-۹]/g, (d) => {
        const code = d.charCodeAt(0);
        return String.fromCharCode(code - 1728); // 1776 - 48 = 1728
      })
      // تبدیل اعداد عربی (٠-٩)
      .replace(/[٠-٩]/g, (d) => {
        const code = d.charCodeAt(0);
        return String.fromCharCode(code - 1584); // 1632 - 48 = 1584
      })
  );
};

/**
 * پارس کردن زمان از فرمت‌های مختلف
 */
export const parseTimeStr = (timeInput: any): number | null => {
  // چک کردن ورودی خالی
  if (timeInput === null || timeInput === undefined || timeInput === "") {
    return null;
  }

  // ۱. اعداد اکسل (مثلاً 0.28 برای 06:43)
  if (typeof timeInput === "number") {
    // زمان در اکسل به صورت کسری از روز ذخیره می‌شود
    // 0.25 = 6 ساعت (6/24)، 0.5 = 12 ساعت
    const totalMinutes = Math.round(timeInput * 24 * 60);
    return totalMinutes;
  }

  // ۲. تبدیل به رشته و نرمال‌سازی
  let str = String(timeInput).trim();

  // حذف فاصله‌های اضافی
  str = str.replace(/\s+/g, "");

  // تبدیل اعداد فارسی/عربی به انگلیسی
  str = normalizeDigits(str);

  // ۳. پارس فرمت HH:MM یا HH:MM:SS
  const parts = str.split(":");

  if (parts.length >= 2) {
    const hours = parseInt(parts[0], 10);
    const minutes = parseInt(parts[1], 10);

    // اعتبارسنجی
    if (
      !isNaN(hours) &&
      !isNaN(minutes) &&
      hours >= 0 &&
      hours < 24 &&
      minutes >= 0 &&
      minutes < 60
    ) {
      return hours * 60 + minutes;
    }
  }

  // ۴. فرمت HHMM بدون دونقطه (مثلاً "0730")
  if (str.length === 4 && /^\d{4}$/.test(str)) {
    const hours = parseInt(str.substring(0, 2), 10);
    const minutes = parseInt(str.substring(2, 4), 10);

    if (hours >= 0 && hours < 24 && minutes >= 0 && minutes < 60) {
      return hours * 60 + minutes;
    }
  }

  console.warn("⚠️ نمی‌توان زمان را پارس کرد:", timeInput);
  return null;
};

/**
 * تبدیل دقیقه به فرمت HH:MM
 */
export const formatMinutes = (totalMinutes: number | null): string => {
  if (
    totalMinutes === null ||
    totalMinutes === undefined ||
    isNaN(totalMinutes)
  ) {
    return "0:00";
  }

  const sign = totalMinutes < 0 ? "-" : "";
  const absMinutes = Math.abs(totalMinutes);
  const hours = Math.floor(absMinutes / 60);
  const minutes = absMinutes % 60;

  return `${sign}${hours}:${minutes.toString().padStart(2, "0")}`;
};

/**
 * تبدیل دقیقه به فرمت فارسی
 */
export const formatMinutesPersian = (totalMinutes: number | null): string => {
  const time = formatMinutes(totalMinutes);

  // تبدیل اعداد انگلیسی به فارسی
  return time.replace(/[0-9]/g, (d) => {
    const digit = parseInt(d, 10);
    return String.fromCharCode(1776 + digit); // 0 → ۰، 1 → ۱، ...
  });
};

/**
 * تبدیل دقیقه به ساعت اعشاری (برای نمودارها)
 */
export const minutesToHours = (minutes: number): number => {
  return minutes / 60;
};

/**
 * تبدیل ساعت:دقیقه به دقیقه (برای مقایسه)
 */
export const timeStrToMinutes = (timeStr: string): number => {
  const result = parseTimeStr(timeStr);
  return result !== null ? result : 0;
};
