import {
  createRationDesk,
  ITEMS,
  LARGE_PACKAGE,
  maskCnic,
  SMALL_PACKAGE,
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

export function getRestockNeeded(_stock: Record<Item, number>): Record<Item, number> {
  throw new Error("Not built yet");
}

export function buildDistributionHistoryCsv(_data: DeskData | undefined): string {
  throw new Error("Not built yet");
}

export function getAreaCoverageSummary(
  _data: DeskData | undefined,
  _month: string
): Array<{ area: string; served: number; eligibleTotal: number; percent: number }> {
  throw new Error("Not built yet");
}
