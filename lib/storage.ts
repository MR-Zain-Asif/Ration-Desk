import type { DeskData, Family } from "@/lib/ration-desk";

const STORAGE_KEY = "ration-desk-data-v1";

export function loadDeskData(): DeskData | undefined {
  if (typeof window === "undefined") {
    return undefined;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return undefined;
    }
    return JSON.parse(raw) as DeskData;
  } catch {
    return undefined;
  }
}

export function saveDeskData(data: DeskData): void {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function getStoredFamilies(data: DeskData): Family[] {
  if (!data || typeof data !== "object" || !("families" in data)) {
    return [];
  }
  const maybeFamilies = (data as { families?: unknown }).families;
  return Array.isArray(maybeFamilies) ? (maybeFamilies as Family[]) : [];
}
