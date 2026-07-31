import type { ActivityType, CompanyStatus, Priority, VisitPurpose } from "./types";

type Tone = {
  label: string;
  /** tailwind classes for a filled pill */
  pill: string;
  /** solid color for dots, bars and charts */
  dot: string;
  /** CSS color for charts — a token so it follows the active theme */
  color: string;
};

export const STATUS_META: Record<CompanyStatus, Tone & { hint: string }> = {
  lead: {
    label: "Aday",
    hint: "Henüz temas kurulmadı",
    pill: "bg-bg-inset text-fg-muted border-border",
    dot: "bg-fg-subtle",
    color: "#9a9aa6",
  },
  contacted: {
    label: "Temas Kuruldu",
    hint: "Arandı veya ilk ziyaret yapıldı",
    pill: "bg-info-subtle text-info border-transparent",
    dot: "bg-info",
    color: "#2563eb",
  },
  interested: {
    label: "İlgileniyor",
    hint: "Sıcak — takipte kal",
    pill: "bg-warning-subtle text-warning border-transparent",
    dot: "bg-warning",
    color: "#d97706",
  },
  proposal: {
    label: "Teklif",
    hint: "Teklif iletildi, karar bekleniyor",
    pill: "bg-accent-subtle text-accent border-transparent",
    dot: "bg-accent",
    color: "#5b5bd6",
  },
  customer: {
    label: "Müşteri",
    hint: "Kazanıldı 🎉",
    pill: "bg-success-subtle text-success border-transparent",
    dot: "bg-success",
    color: "#16a34a",
  },
  lost: {
    label: "Kaybedildi",
    hint: "Şimdilik kapandı",
    pill: "bg-danger-subtle text-danger border-transparent",
    dot: "bg-danger",
    color: "#dc2626",
  },
};

/** Left-to-right order of the sales pipeline. "lost" lives outside the board. */
export const PIPELINE_STAGES: CompanyStatus[] = [
  "lead",
  "contacted",
  "interested",
  "proposal",
  "customer",
];

export const PURPOSE_META: Record<VisitPurpose, { label: string; short: string }> = {
  first: { label: "İlk Tanışma", short: "Tanışma" },
  discovery: { label: "İhtiyaç Analizi", short: "Analiz" },
  demo: { label: "Demo / Sunum", short: "Demo" },
  proposal: { label: "Teklif Sunumu", short: "Teklif" },
  negotiation: { label: "Pazarlık", short: "Pazarlık" },
  followup: { label: "Takip Ziyareti", short: "Takip" },
  support: { label: "Destek / Servis", short: "Destek" },
};

export const PRIORITY_META: Record<Priority, Tone> = {
  low: { label: "Düşük", pill: "bg-bg-inset text-fg-muted border-border", dot: "bg-fg-subtle", color: "#9a9aa6" },
  medium: { label: "Orta", pill: "bg-info-subtle text-info border-transparent", dot: "bg-info", color: "#2563eb" },
  high: { label: "Yüksek", pill: "bg-warning-subtle text-warning border-transparent", dot: "bg-warning", color: "#d97706" },
  urgent: { label: "Acil", pill: "bg-danger-subtle text-danger border-transparent", dot: "bg-danger", color: "#dc2626" },
};

export const ACTIVITY_META: Record<ActivityType, { label: string; icon: string; tone: string }> = {
  company_created: { label: "Firma eklendi", icon: "building", tone: "text-fg-muted" },
  status_changed: { label: "Durum değişti", icon: "arrow-right", tone: "text-accent" },
  visit_planned: { label: "Ziyaret planlandı", icon: "calendar-plus", tone: "text-info" },
  visit_completed: { label: "Ziyaret tamamlandı", icon: "check", tone: "text-success" },
  visit_cancelled: { label: "Ziyaret iptal", icon: "x", tone: "text-danger" },
  note_added: { label: "Not eklendi", icon: "note", tone: "text-fg-muted" },
  task_created: { label: "Görev açıldı", icon: "circle", tone: "text-fg-muted" },
  task_completed: { label: "Görev bitti", icon: "check", tone: "text-success" },
  call: { label: "Telefon görüşmesi", icon: "phone", tone: "text-info" },
  email: { label: "E-posta", icon: "mail", tone: "text-info" },
};

export const SECTORS = [
  "Üretim",
  "Sağlık",
  "Lojistik",
  "İnşaat",
  "Hukuk",
  "Muhasebe",
  "Perakende",
  "Otelcilik",
  "Eğitim",
  "Otomotiv",
  "Gıda",
  "Tekstil",
  "Yazılım",
  "Enerji",
  "Diğer",
];

/** The whole product exists to get from 0 to here. */
export const CUSTOMER_GOAL = 100;
