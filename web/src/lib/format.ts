const dtf = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("tr-TR", opts);

export const fmtDate = (v: string | Date) =>
  dtf({ day: "2-digit", month: "short", year: "numeric" }).format(new Date(v));

export const fmtDateShort = (v: string | Date) =>
  dtf({ day: "2-digit", month: "short" }).format(new Date(v));

export const fmtDateTime = (v: string | Date) =>
  dtf({ day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(v));

export const fmtTime = (v: string | Date) =>
  dtf({ hour: "2-digit", minute: "2-digit" }).format(new Date(v));

export const fmtWeekday = (v: string | Date) => dtf({ weekday: "long" }).format(new Date(v));

export const fmtWeekdayShort = (v: string | Date) => dtf({ weekday: "short" }).format(new Date(v));

export const fmtMonthYear = (v: string | Date) =>
  dtf({ month: "long", year: "numeric" }).format(new Date(v));

export function fmtMoney(value: number | null | undefined, compact = false) {
  if (value == null) return "—";
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    maximumFractionDigits: 0,
    notation: compact ? "compact" : "standard",
  }).format(value);
}

export function fmtNumber(value: number, opts?: Intl.NumberFormatOptions) {
  return new Intl.NumberFormat("tr-TR", opts).format(value);
}

export function fmtPercent(value: number, digits = 0) {
  return `%${value.toFixed(digits).replace(".", ",")}`;
}

export function fmtDuration(minutes: number) {
  if (minutes < 60) return `${minutes} dk`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} sa ${m} dk` : `${h} sa`;
}

/** "3 gün sonra", "dün", "az önce" */
export function fmtRelative(value: string | Date) {
  const target = new Date(value).getTime();
  const diffMs = target - Date.now();
  const abs = Math.abs(diffMs);
  const rtf = new Intl.RelativeTimeFormat("tr-TR", { numeric: "auto" });

  const minute = 60_000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (abs < minute) return "az önce";
  if (abs < hour) return rtf.format(Math.round(diffMs / minute), "minute");
  if (abs < day) return rtf.format(Math.round(diffMs / hour), "hour");
  if (abs < 30 * day) return rtf.format(Math.round(diffMs / day), "day");
  if (abs < 365 * day) return rtf.format(Math.round(diffMs / (30 * day)), "month");
  return rtf.format(Math.round(diffMs / (365 * day)), "year");
}

/** "09:30" + 45dk -> "10:15" */
export function addMinutesToTime(time: string, minutes: number) {
  const [h, m] = time.split(":").map(Number);
  const total = h * 60 + m + minutes;
  const hh = Math.floor((total % 1440) / 60);
  const mm = total % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

export function timeToMinutes(time: string) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}
