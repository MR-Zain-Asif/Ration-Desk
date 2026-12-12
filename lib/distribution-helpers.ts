import type { DeskData, Family, Item } from "@/lib/ration-desk";

export function getUnservedEligibleFamilies(_data: DeskData | undefined, _month: string): Family[] {
  throw new Error("Not built yet");
}

export function filterPickerFamilies(_families: Family[], _query: string): Family[] {
  throw new Error("Not built yet");
}

export function getPackageReadiness(
  _members: number,
  _stock: Record<Item, number>
): {
  size: "Small" | "Large";
  items: Array<{ item: Item; needed: number; available: number; short: boolean }>;
} {
  throw new Error("Not built yet");
}
