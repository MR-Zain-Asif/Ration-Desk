import type { DeskData, FamilyInput, Item, Result, Status } from "@/lib/ration-desk";

export type DbFamilyRow = {
  id: number;
  cnic: string;
  name: string;
  phone: string;
  area: string;
  members: number;
  income: number;
  status: Status;
  approved_by?: string | null;
};

export type DbStockRow = {
  item: Item;
  quantity: number;
};

export type DbDistributionRow = {
  slip: string;
  cnic: string;
  distributed_on: string;
  flour: number;
  rice: number;
  sugar: number;
  oil: number;
  daal: number;
};

export function getSupabaseAdmin(): unknown {
  throw new Error("Not built yet");
}

export function rowsToDeskData(_rows: {
  families: DbFamilyRow[];
  stock: DbStockRow[];
  distributions: DbDistributionRow[];
  lastSlip: number;
}): DeskData {
  throw new Error("Not built yet");
}

export async function loadDeskFromDb(): Promise<DeskData> {
  throw new Error("Not built yet");
}

export async function registerFamilyInDb(_input: FamilyInput): Promise<Result<{ status: Status }>> {
  throw new Error("Not built yet");
}

export async function addStockInDb(_item: string, _quantity: number): Promise<Result> {
  throw new Error("Not built yet");
}

export async function distributeInDb(
  _cnic: string,
  _date: string
): Promise<Result<{ slip: string; package: Record<Item, number> }>> {
  throw new Error("Not built yet");
}
