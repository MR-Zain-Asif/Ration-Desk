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
      slip: row.slip,
      cnic: row.cnic,
      date: row.distributed_on.slice(0, 10),
      package: {
        flour: row.flour,
        rice: row.rice,
        sugar: row.sugar,
        oil: row.oil,
        daal: row.daal,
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
      .select("id, cnic, name, phone, area, members, income, status, approved_by")
      .order("id", { ascending: true }),
    supabase.from("stock").select("item, quantity"),
    supabase
      .from("distributions")
      .select("slip, cnic, distributed_on, flour, rice, sugar, oil, daal")
      .order("id", { ascending: true }),
    supabase.from("desk_meta").select("last_slip_number").eq("key", "default").maybeSingle(),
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
    .upsert({ item, quantity: updatedQty }, { onConflict: "item" });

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
  const result = desk.distribute(cnic, date);
  if (!result.ok) {
    return result;
  }

  const updatedStock = desk.getStock();
  const updatedData = desk.getData() as { lastSlip: number };
  const supabase = getSupabaseAdmin();

  const stockRows = ITEMS.map((itemKey) => ({
    item: itemKey,
    quantity: updatedStock[itemKey],
  }));

  const { error: stockErr } = await supabase
    .from("stock")
    .upsert(stockRows, { onConflict: "item" });
  if (stockErr) {
    return { ok: false, error: stockErr.message };
  }

  const { error: metaErr } = await supabase
    .from("desk_meta")
    .upsert({ key: "default", last_slip_number: updatedData.lastSlip }, { onConflict: "key" });
  if (metaErr) {
    return { ok: false, error: metaErr.message };
  }

  const { error: distErr } = await supabase.from("distributions").insert({
    slip: result.slip,
    cnic,
    distributed_on: date,
    flour: result.package.flour,
    rice: result.package.rice,
    sugar: result.package.sugar,
    oil: result.package.oil,
    daal: result.package.daal,
  });
  if (distErr) {
    return { ok: false, error: distErr.message };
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
    .update({ status: "eligible", approved_by: result.approvedBy })
    .eq("cnic", cnic);

  if (error) {
    return { ok: false, error: error.message };
  }
  return result;
}
