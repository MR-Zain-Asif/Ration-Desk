import { createClient } from "@supabase/supabase-js";
import {
  createRationDesk,
  ITEMS,
  type DeskData,
  type FamilyInput,
  type Item,
  type Result,
  type Status,
} from "@/lib/ration-desk";

export type DbFamilyRow = {
  cnic: string;
  name: string;
  phone: string;
  area: string;
  members: number;
  income: number;
  status: Status;
  approved_by?: string | null;
  created_at?: string;
};

export type DbStockRow = {
  item: Item;
  quantity: number;
};

export type DbDistributionRow = {
  slip_number: string;
  cnic: string;
  dist_date: string;
  package_size?: string;
  package_items: Record<Item, number>;
};

export function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error(
      "Database is not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY."
    );
  }
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function rowsToDeskData(rows: {
  families: DbFamilyRow[];
  stock: DbStockRow[];
  distributions: DbDistributionRow[];
  lastSlip: number;
}): DeskData {
  const stock: Record<Item, number> = {
    flour: 0,
    rice: 0,
    sugar: 0,
    oil: 0,
    daal: 0,
  };
  for (const row of rows.stock) {
    if ((ITEMS as readonly string[]).includes(row.item)) {
      stock[row.item] = row.quantity;
    }
  }

  return {
    families: rows.families.map((row) => ({
      name: row.name,
      cnic: row.cnic,
      phone: row.phone,
      area: row.area,
      members: row.members,
      income: row.income,
      status: row.status,
      ...(row.approved_by ? { approvedBy: row.approved_by } : {}),
    })),
    stock,
    distributions: rows.distributions.map((row) => ({
      slip: row.slip_number,
      cnic: row.cnic,
      date: row.dist_date.slice(0, 10),
      package: {
        flour: row.package_items?.flour ?? 0,
        rice: row.package_items?.rice ?? 0,
        sugar: row.package_items?.sugar ?? 0,
        oil: row.package_items?.oil ?? 0,
        daal: row.package_items?.daal ?? 0,
      },
    })),
    lastSlip: rows.lastSlip,
  };
}

export async function loadDeskFromDb(): Promise<DeskData> {
  const supabase = getSupabaseAdmin();

  const [familiesRes, stockRes, distRes, metaRes] = await Promise.all([
    supabase
      .from("families")
      .select("cnic, name, phone, area, members, income, status, created_at")
      .order("created_at", { ascending: true }),
    supabase.from("stock").select("item, quantity"),
    supabase
      .from("distributions")
      .select("slip_number, cnic, dist_date, package_size, package_items")
      .order("id", { ascending: true }),
    supabase.from("meta_state").select("last_slip_number").eq("key", "ration_desk").maybeSingle(),
  ]);

  if (familiesRes.error) throw new Error(familiesRes.error.message);
  if (stockRes.error) throw new Error(stockRes.error.message);
  if (distRes.error) throw new Error(distRes.error.message);
  if (metaRes.error) throw new Error(metaRes.error.message);

  return rowsToDeskData({
    families: (familiesRes.data ?? []) as DbFamilyRow[],
    stock: (stockRes.data ?? []) as DbStockRow[],
    distributions: (distRes.data ?? []) as DbDistributionRow[],
    lastSlip: metaRes.data?.last_slip_number ?? 0,
  });
}

export async function registerFamilyInDb(input: FamilyInput): Promise<Result<{ status: Status }>> {
  const saved = await loadDeskFromDb();
  const desk = createRationDesk(saved);
  const result = desk.registerFamily(input);
  if (!result.ok) {
    return result;
  }

  const savedFamily = desk.getFamily(input.cnic);
  if (!savedFamily) {
    return { ok: false, error: "Could not save family record." };
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from("families").insert({
    cnic: savedFamily.cnic,
    name: savedFamily.name,
    phone: savedFamily.phone,
    area: savedFamily.area,
    members: savedFamily.members,
    income: savedFamily.income,
    status: savedFamily.status,
  });

  if (error) {
    return { ok: false, error: error.message };
  }
  return result;
}



export async function approveFamilyInDb(
  cnic: string,
  approvedBy: string
): Promise<Result<{ status: Status; approvedBy: string }>> {
  const saved = await loadDeskFromDb();
  const desk = createRationDesk(saved);
  if (!desk.approveFamily) {
    return { ok: false, error: "Approval is not available." };
  }

  const result = desk.approveFamily(cnic, approvedBy);
  if (!result.ok) {
    return result;
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("families")
    .update({ status: "eligible" })
    .eq("cnic", cnic);

  if (error) {
    return { ok: false, error: error.message };
  }
  return result;
}



export async function addStockInDb(item: string, quantity: number): Promise<Result> {
  const saved = await loadDeskFromDb();
  const desk = createRationDesk(saved);
  const result = desk.addStock(item, quantity);
  if (!result.ok) {
    return result;
  }

  const updatedQty = desk.getStock()[item as Item];
  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("stock")
    .upsert(
      { item, quantity: updatedQty, updated_at: new Date().toISOString() },
      { onConflict: "item" }
    );

  if (error) {
    return { ok: false, error: error.message };
  }
  return result;
}



export async function distributeInDb(
  cnic: string,
  date: string
): Promise<Result<{ slip: string; package: Record<Item, number> }>> {
  const saved = await loadDeskFromDb();
  const desk = createRationDesk(saved);
  const family = desk.getFamily(cnic);
  const result = desk.distribute(cnic, date);
  if (!result.ok) {
    return result;
  }

  const updatedStock = desk.getStock();
  const updatedData = desk.getData() as { lastSlip: number };
  const supabase = getSupabaseAdmin();
  const nowIso = new Date().toISOString();

  const stockRows = ITEMS.map((itemKey) => ({
    item: itemKey,
    quantity: updatedStock[itemKey],
    updated_at: nowIso,
  }));

  const { error: stockErr } = await supabase
    .from("stock")
    .upsert(stockRows, { onConflict: "item" });
  if (stockErr) {
    return { ok: false, error: stockErr.message };
  }

  const { error: metaErr } = await supabase
    .from("meta_state")
    .upsert({ key: "ration_desk", last_slip_number: updatedData.lastSlip }, { onConflict: "key" });
  if (metaErr) {
    return { ok: false, error: metaErr.message };
  }

  const packageSize = family && family.members <= 4 ? "Small" : "Large";
  const { error: distErr } = await supabase.from("distributions").insert({
    slip_number: result.slip,
    cnic,
    dist_date: date,
    package_size: packageSize,
    package_items: result.package,
  });
  if (distErr) {
    return { ok: false, error: distErr.message };
  }

  return result;
}

export function sanitizeDeskDataForClient(data: DeskData): DeskData {
  if (!data || typeof data !== "object") {
    return data;
  }
  const copy = { ...(data as Record<string, unknown>) };
  if (Array.isArray(copy.families)) {
    copy.families = copy.families.map((family) => {
      if (!family || typeof family !== "object") return family;
      return { ...(family as Record<string, unknown>), phone: "" };
    });
  }
  return copy;
}
