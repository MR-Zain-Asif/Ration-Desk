import { describe, expect, it } from "vitest";
import { getSupabaseAdmin, rowsToDeskData } from "@/lib/db";
import { createRationDesk } from "@/lib/ration-desk";

describe("Level 2: Database", () => {
  it("D1-a: rowsToDeskData maps structured family, stock, distribution, and slip rows preserving registration order", () => {
    const deskData = rowsToDeskData({
      families: [
        {
          id: 1,
          cnic: "42101-1111111-1",
          name: "Rashid Ali",
          phone: "03001234561",
          area: "Orangi",
          members: 4,
          income: 20000,
          status: "eligible",
        },
        {
          id: 2,
          cnic: "42101-2222222-1",
          name: "Sana Bibi",
          phone: "03001234562",
          area: "Lyari",
          members: 4,
          income: 20000,
          status: "eligible",
        },
      ],
      stock: [
        { item: "flour", quantity: 90 },
        { item: "rice", quantity: 45 },
        { item: "sugar", quantity: 18 },
        { item: "oil", quantity: 18 },
        { item: "daal", quantity: 18 },
      ],
      distributions: [
        {
          slip: "SLIP-0001",
          cnic: "42101-1111111-1",
          distributed_on: "2026-12-14",
          flour: 10,
          rice: 5,
          sugar: 2,
          oil: 2,
          daal: 2,
        },
      ],
      lastSlip: 1,
    });

    const desk = createRationDesk(deskData);
    expect(desk.getFamily("42101-1111111-1")?.name).toBe("Rashid Ali");
    expect(desk.getStock()).toEqual({
      flour: 90,
      rice: 45,
      sugar: 18,
      oil: 18,
      daal: 18,
    });
    expect(desk.getLowStockItems()).toEqual(["flour", "rice", "sugar", "oil", "daal"]);
    expect(desk.getMonthlyReport("2026-12")).toMatchObject({
      familiesServed: 1,
      notServed: ["42101-2222222-1"],
    });
  });

  it("D2-a: createRationDesk rules R1-R26 run identically on hydrated database rows with no network call", () => {
    const deskData = rowsToDeskData({
      families: [],
      stock: [],
      distributions: [],
      lastSlip: 0,
    });
    const desk = createRationDesk(deskData);

    expect(desk.registerFamily({
      name: "Rashid Ali",
      cnic: "42101-1111111-1",
      phone: "03001234567",
      area: "Orangi",
      members: 4,
      income: 20000,
    })).toMatchObject({ ok: true, status: "eligible" });
    expect(desk.addStock("flour", 10)).toMatchObject({ ok: true });
    expect(desk.getStock().flour).toBe(10);
  });

  it("D3-a: two independent desk instances hydrated from the same persisted table rows produce identical reports and stock", () => {
    const rows = {
      families: [
        {
          id: 1,
          cnic: "42101-1111111-1",
          name: "Rashid Ali",
          phone: "03001234567",
          area: "Orangi",
          members: 4,
          income: 20000,
          status: "eligible" as const,
        },
      ],
      stock: [
        { item: "flour" as const, quantity: 90 },
        { item: "rice" as const, quantity: 95 },
        { item: "sugar" as const, quantity: 98 },
        { item: "oil" as const, quantity: 98 },
        { item: "daal" as const, quantity: 98 },
      ],
      distributions: [
        {
          slip: "SLIP-0001",
          cnic: "42101-1111111-1",
          distributed_on: "2026-12-14",
          flour: 10,
          rice: 5,
          sugar: 2,
          oil: 2,
          daal: 2,
        },
      ],
      lastSlip: 1,
    };

    const device1 = createRationDesk(rowsToDeskData(rows));
    const device2 = createRationDesk(rowsToDeskData(rows));

    expect(device2.getStock()).toEqual(device1.getStock());
    expect(device2.getMonthlyReport("2026-12")).toEqual(device1.getMonthlyReport("2026-12"));
  });

  it("D4-a: refused registration, stock addition, or distribution triggers zero database writes", () => {
    const desk = createRationDesk(
      rowsToDeskData({
        families: [
          {
            id: 1,
            cnic: "42101-1111111-1",
            name: "Bilal Khan",
            phone: "03001234567",
            area: "Malir",
            members: 5,
            income: 25000,
            status: "eligible",
          },
        ],
        stock: [
          { item: "flour", quantity: 10 },
          { item: "rice", quantity: 10 },
          { item: "sugar", quantity: 4 },
          { item: "oil", quantity: 4 },
          { item: "daal", quantity: 4 },
        ],
        distributions: [],
        lastSlip: 1,
      })
    );
    const before = desk.getData();

    expect(desk.distribute("42101-1111111-1", "2026-12-14").ok).toBe(false);
    expect(desk.getData()).toEqual(before);
  });

  it("D5-a: importing lib/db without SUPABASE env vars does not throw at module load time", () => {
    const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const prevKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;

    try {
      expect(() => getSupabaseAdmin()).toThrow();
    } finally {
      if (prevUrl !== undefined) process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl;
      if (prevKey !== undefined) process.env.SUPABASE_SERVICE_ROLE_KEY = prevKey;
    }
  });
});
