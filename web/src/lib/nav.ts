import {
  Activity,
  BarChart3,
  Building2,
  CalendarDays,
  CheckSquare,
  ClipboardList,
  KanbanSquare,
  LayoutDashboard,
  Route,
  StickyNote,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** typed after `g` — Linear-style go-to shortcuts */
  shortcut: string;
  description: string;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAV: NavGroup[] = [
  {
    label: "Genel",
    items: [
      {
        href: "/",
        label: "Panel",
        icon: LayoutDashboard,
        shortcut: "d",
        description: "Bugünün ziyaretleri ve haftalık durum",
      },
      {
        href: "/analytics",
        label: "Analiz",
        icon: BarChart3,
        shortcut: "a",
        description: "Dönüşüm, ziyaret verimi, sektör kırılımı",
      },
    ],
  },
  {
    label: "Satış",
    items: [
      {
        href: "/companies",
        label: "Firmalar",
        icon: Building2,
        shortcut: "f",
        description: "Tüm firmalar, filtreler ve firma kartları",
      },
      {
        href: "/pipeline",
        label: "Pipeline",
        icon: KanbanSquare,
        shortcut: "p",
        description: "Satış hunisi — sürükle bırak",
      },
    ],
  },
  {
    label: "Saha",
    items: [
      {
        href: "/planner",
        label: "Günlük Plan",
        icon: Route,
        shortcut: "g",
        description: "Günün ziyaret rotası",
      },
      {
        href: "/calendar",
        label: "Takvim",
        icon: CalendarDays,
        shortcut: "t",
        description: "Haftalık / aylık ziyaret takvimi",
      },
      {
        href: "/visits",
        label: "Ziyaret Raporları",
        icon: ClipboardList,
        shortcut: "z",
        description: "Ziyaret sonrası raporlar",
      },
    ],
  },
  {
    label: "Kişisel",
    items: [
      {
        href: "/tasks",
        label: "Görevler",
        icon: CheckSquare,
        shortcut: "v",
        description: "Yapılacaklar ve takipler",
      },
      {
        href: "/notes",
        label: "Notlar",
        icon: StickyNote,
        shortcut: "n",
        description: "Satış notları ve şablonlar",
      },
      {
        href: "/timeline",
        label: "Akış",
        icon: Activity,
        shortcut: "k",
        description: "Tüm hareketlerin kronolojik akışı",
      },
    ],
  },
];

export const ALL_NAV_ITEMS = NAV.flatMap((g) => g.items);

export function navItemFor(pathname: string): NavItem | undefined {
  if (pathname === "/") return ALL_NAV_ITEMS[0];
  return ALL_NAV_ITEMS.filter((i) => i.href !== "/").find((i) => pathname.startsWith(i.href));
}
