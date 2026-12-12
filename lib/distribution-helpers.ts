import {
  AREAS,
  createRationDesk,
  ITEMS,
  LARGE_PACKAGE,
  LOW_STOCK_THRESHOLDS,
  maskCnic,
  SMALL_PACKAGE,
  type Area,
  type DeskData,
  type Family,
  type Item,
} from "@/lib/ration-desk";

export function getUnservedEligibleFamilies(data: DeskData | undefined, month: string): Family[] {
  const desk = createRationDesk(data);
  const report = desk.getMonthlyReport(month);
  const result: Family[] = [];

  for (const cnic of report.notServed) {
    const family = desk.getFamily(cnic);
    if (family) {
      result.push(family);
    }
  }
  return result;
}

export function filterPickerFamilies(families: Family[], query: string): Family[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    return families;
  }

  return families.filter((family) => {
    const masked = maskCnic(family.cnic).toLowerCase();
    const raw = family.cnic.toLowerCase();
    return (
      family.name.toLowerCase().includes(q) ||
      family.area.toLowerCase().includes(q) ||
      masked.includes(q) ||
      raw.includes(q)
    );
  });
}

export function getPackageReadiness(
  members: number,
  stock: Record<Item, number>
): {
  size: "Small" | "Large";
  items: Array<{ item: Item; needed: number; available: number; short: boolean }>;
} {
  const size = members <= 4 ? "Small" : "Large";
  const pkg = size === "Small" ? SMALL_PACKAGE : LARGE_PACKAGE;

  return {
    size,
    items: ITEMS.map((item) => ({
      item,
      needed: pkg[item],
      available: stock[item],
      short: stock[item] < pkg[item],
    })),
  };
}

export function getReviewFamilies(
  data: DeskData | undefined
): Array<Family & { incomePerPerson: number }> {
  if (!data || typeof data !== "object" || !("families" in data)) {
    return [];
  }
  const raw = (data as { families?: unknown }).families;
  if (!Array.isArray(raw)) {
    return [];
  }

  return (raw as Family[])
    .filter((family) => family.status === "review")
    .map((family) => ({
      ...family,
      incomePerPerson: Math.round((family.income / family.members) * 100) / 100,
    }));
}

export function getPackageCapacity(stock: Record<Item, number>): {
  small: number;
  large: number;
} {
  const smallCounts = ITEMS.map((item) => Math.floor(stock[item] / SMALL_PACKAGE[item]));
  const largeCounts = ITEMS.map((item) => Math.floor(stock[item] / LARGE_PACKAGE[item]));
  return {
    small: Math.min(...smallCounts),
    large: Math.min(...largeCounts),
  };
}

export function getRestockNeeded(stock: Record<Item, number>): Record<Item, number> {
  const needed = { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };
  for (const item of ITEMS) {
    needed[item] = Math.max(0, LOW_STOCK_THRESHOLDS[item] - stock[item]);
  }
  return needed;
}

function escapeCsvCell(value: string | number): string {
  const text = String(value);
  if (/[",\n\r]/.test(text)) {
    return `"${text.replaceAll('"', '""')}"`;
  }
  return text;
}

export function buildDistributionHistoryCsv(data: DeskData | undefined): string {
  const desk = createRationDesk(data);
  const raw =
    data && typeof data === "object" && "distributions" in data
      ? (data as { distributions?: unknown }).distributions
      : [];
  const distributions = Array.isArray(raw)
    ? (raw as Array<{ slip: string; cnic: string; date: string; package: Record<Item, number> }>)
    : [];

  const header = [
    "Slip",
    "Family",
    "Masked CNIC",
    "Area",
    "Date",
    "Package",
    "Flour (kg)",
    "Rice (kg)",
    "Sugar (kg)",
    "Oil (litres)",
    "Daal (kg)",
  ].join(",");

  const rows = [...distributions].reverse().map((entry) => {
    const family = desk.getFamily(entry.cnic);
    const size = entry.package.flour >= 20 ? "Large" : "Small";
    return [
      entry.slip,
      family ? family.name : "Unknown",
      maskCnic(entry.cnic),
      family ? family.area : "Unknown",
      entry.date,
      size,
      entry.package.flour,
      entry.package.rice,
      entry.package.sugar,
      entry.package.oil,
      entry.package.daal,
    ]
      .map(escapeCsvCell)
      .join(",");
  });

  return [header, ...rows].join("\n");
}

export function getAreaCoverageSummary(
  data: DeskData | undefined,
  month: string
): Array<{ area: string; served: number; eligibleTotal: number; percent: number }> {
  const desk = createRationDesk(data);
  const report = desk.getMonthlyReport(month);
  const rawFamilies =
    data && typeof data === "object" && "families" in data
      ? (data as { families?: unknown }).families
      : [];
  const families = Array.isArray(rawFamilies) ? (rawFamilies as Family[]) : [];

  return AREAS.map((area: Area) => {
    const served = report.byArea[area];
    const eligibleTotal = families.filter(
      (family) => family.area === area && family.status === "eligible"
    ).length;
    const percent = eligibleTotal > 0 ? Math.round((served / eligibleTotal) * 100) : 0;
    return { area, served, eligibleTotal, percent };
  });
}

export function getPresetBundleQuantities(
  kind: "small" | "large",
  count: number
): Record<Item, number> {
  const base = kind === "small" ? SMALL_PACKAGE : LARGE_PACKAGE;
  return {
    flour: base.flour * count,
    rice: base.rice * count,
    sugar: base.sugar * count,
    oil: base.oil * count,
    daal: base.daal * count,
  };
}

export function getFamilyMonthSlipMap(
  data: DeskData | undefined,
  month: string
): Record<string, string> {
  const map: Record<string, string> = {};
  if (!data || typeof data !== "object" || !("distributions" in data)) {
    return map;
  }
  const raw = (data as { distributions?: unknown }).distributions;
  if (!Array.isArray(raw)) {
    return map;
  }

  for (const dist of raw as Array<{ slip: string; cnic: string; date: string }>) {
    if (typeof dist.date === "string" && dist.date.slice(0, 7) === month) {
      map[dist.cnic] = dist.slip;
    }
  }
  return map;
}

export function getTodayDistributionStats(
  data: DeskData | undefined,
  todayIso: string
): { totalToday: number; smallToday: number; largeToday: number } {
  if (!data || typeof data !== "object" || !("distributions" in data)) {
    return { totalToday: 0, smallToday: 0, largeToday: 0 };
  }
  const raw = (data as { distributions?: unknown }).distributions;
  if (!Array.isArray(raw)) {
    return { totalToday: 0, smallToday: 0, largeToday: 0 };
  }

  let totalToday = 0;
  let smallToday = 0;
  let largeToday = 0;

  for (const dist of raw as Array<{ date: string; package: Record<Item, number> }>) {
    if (dist.date === todayIso) {
      totalToday += 1;
      if ((dist.package?.flour ?? 0) >= 20) {
        largeToday += 1;
      } else {
        smallToday += 1;
      }
    }
  }

  return { totalToday, smallToday, largeToday };
}
