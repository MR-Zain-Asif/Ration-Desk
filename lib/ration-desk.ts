/**
 * Ration Desk: the business rules.
 *
 * This file is the "contract". The lead's hidden tests call these exact names,
 * so keep every name, input and output below. You build the insides.
 *
 * Rules for this file:
 * - Only rules and data here. No React, no page code, no localStorage, no database.
 * - Every function returns a result. It never shows anything on the screen.
 */

export const AREAS = ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"] as const;
export const ITEMS = ["flour", "rice", "sugar", "oil", "daal"] as const;

export type Area = (typeof AREAS)[number];
export type Item = (typeof ITEMS)[number];
export type Status = "eligible" | "review" | "not_eligible";

/** What the volunteer types when registering a family. */
export type FamilyInput = {
  name: string;
  cnic: string; // like "42101-1234567-1"
  phone: string; // like "03001234567"
  area: string;
  members: number;
  income: number; // monthly income of the whole family, in rupees
};

export type Family = FamilyInput & { status: Status };

/** Every action returns { ok: true, ... } or { ok: false, error: "clear message" }. */
export type Fail = { ok: false; error: string };
export type Result<T = object> = ({ ok: true } & T) | Fail;

export type MonthlyReport = {
  familiesServed: number;
  byArea: Record<Area, number>; // every area, 0 if nobody was served there
  stockUsed: Record<Item, number>; // every item, 0 if none was used
  notServed: string[]; // CNICs of eligible families not served in this month, in the order they were registered
};

/** All saved data. The page saves this (for example in localStorage) and gives it back next time. */
export type DeskData = unknown;

export type RationDesk = {
  registerFamily(input: FamilyInput): Result<{ status: Status }>;
  getFamily(cnic: string): Family | undefined;
  addStock(item: string, quantity: number): Result;
  getStock(): Record<Item, number>;
  getLowStockItems(): Item[];
  distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }>; // date like "2026-12-14"
  getMonthlyReport(month: string): MonthlyReport; // month like "2026-12"
  getData(): DeskData;
};

/** Hides the middle of a CNIC: "42101-1234567-1" becomes "42101-*******-1". */
export function maskCnic(cnic: string): string {
  const match = /^(\d{5})-\d{7}-(\d)$/.exec(cnic);
  if (match) {
    return `${match[1]}-*******-${match[2]}`;
  }

  const parts = cnic.split("-");
  if (parts.length === 3) {
    return `${parts[0]}-${"*".repeat(parts[1].length)}-${parts[2]}`;
  }

  return cnic;
}

const CNIC_PATTERN = /^\d{5}-\d{7}-\d$/;
const PHONE_PATTERN = /^03\d{9}$/;

type StoredDistribution = {
  slip: string;
  cnic: string;
  date: string;
  package: Record<Item, number>;
};

type StoredDeskData = {
  families: Family[];
  stock: Record<Item, number>;
  distributions: StoredDistribution[];
  lastSlip: number;
};

function createEmptyStock(): Record<Item, number> {
  return { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };
}

function cloneDeskData(saved?: DeskData): StoredDeskData {
  const raw = (saved && typeof saved === "object" ? saved : {}) as Partial<StoredDeskData>;
  const families = Array.isArray(raw.families)
    ? raw.families.map((family) => ({ ...family }))
    : [];
  const stock = createEmptyStock();
  if (raw.stock && typeof raw.stock === "object") {
    for (const item of ITEMS) {
      const qty = raw.stock[item];
      if (typeof qty === "number" && Number.isFinite(qty)) {
        stock[item] = qty;
      }
    }
  }
  const distributions = Array.isArray(raw.distributions)
    ? raw.distributions.map((dist) => ({ ...dist, package: { ...dist.package } }))
    : [];
  const lastSlip =
    typeof raw.lastSlip === "number" && Number.isInteger(raw.lastSlip) && raw.lastSlip >= 0
      ? raw.lastSlip
      : 0;

  return { families, stock, distributions, lastSlip };
}

function validateFamilyInput(input: FamilyInput): { ok: true; name: string } | Fail {
  const name = typeof input.name === "string" ? input.name.trim() : "";
  if (!name) {
    return { ok: false, error: "Head of family name is required." };
  }
  if (typeof input.cnic !== "string" || !CNIC_PATTERN.test(input.cnic)) {
    return { ok: false, error: "CNIC must match 42101-1234567-1 format." };
  }
  if (typeof input.phone !== "string" || !PHONE_PATTERN.test(input.phone)) {
    return { ok: false, error: "Phone must be 11 digits starting with 03." };
  }
  if (typeof input.area !== "string" || !(AREAS as readonly string[]).includes(input.area)) {
    return { ok: false, error: "Area must be one of the 5 allowed Karachi areas." };
  }
  if (!Number.isInteger(input.members) || input.members < 1 || input.members > 20) {
    return { ok: false, error: "Family members must be a whole number from 1 to 20." };
  }
  if (!Number.isInteger(input.income) || input.income < 0) {
    return { ok: false, error: "Monthly income must be a whole number of 0 or more." };
  }
  return { ok: true, name };
}

function computeEligibilityStatus(income: number, members: number): Status {
  if (income <= 8000 * members) {
    return "eligible";
  }
  if (income <= 12000 * members) {
    return "review";
  }
  return "not_eligible";
}

/**
 * Makes a desk. With saved data (from getData), it continues from that data.
 * Each desk keeps its own data: two desks never share families, stock or slips.
 */
export function createRationDesk(saved?: DeskData): RationDesk {
  const state = cloneDeskData(saved);

  return {
    registerFamily(input: FamilyInput): Result<{ status: Status }> {
      const check = validateFamilyInput(input);
      if (!check.ok) {
        return check;
      }

      if (state.families.some((family) => family.cnic === input.cnic)) {
        return { ok: false, error: "A family with this CNIC is already registered." };
      }

      const status = computeEligibilityStatus(input.income, input.members);
      state.families.push({
        name: check.name,
        cnic: input.cnic,
        phone: input.phone,
        area: input.area,
        members: input.members,
        income: input.income,
        status,
      });

      return { ok: true, status };
    },

    getFamily(cnic: string): Family | undefined {
      const found = state.families.find((family) => family.cnic === cnic);
      return found ? { ...found } : undefined;
    },

    addStock(): Result {
      throw new Error("Not built yet");
    },

    getStock(): Record<Item, number> {
      throw new Error("Not built yet");
    },

    getLowStockItems(): Item[] {
      throw new Error("Not built yet");
    },

    distribute(): Result<{ slip: string; package: Record<Item, number> }> {
      throw new Error("Not built yet");
    },

    getMonthlyReport(): MonthlyReport {
      throw new Error("Not built yet");
    },

    getData(): DeskData {
      return cloneDeskData(state);
    },
  };
}
