import { describe, expect, it } from "vitest";
import {
  getFamilyMonthSlipMap,
  getPresetBundleQuantities,
  getTodayDistributionStats,
} from "@/lib/distribution-helpers";
import { createRationDesk, ITEMS } from "@/lib/ration-desk";

describe("Feature 12: Bulk Stock & Volunteer Tools", () => {
  it("U17-a: bulk stock entry skips blank items and validates positive integers", () => {
    const desk = createRationDesk();
    const draft: Record<(typeof ITEMS)[number], string> = {
      flour: "50",
      rice: "25",
      sugar: "",
      oil: "",
      daal: "",
    };

    for (const item of ITEMS) {
      const raw = draft[item].trim();
      if (raw !== "") {
        expect(desk.addStock(item, Number(raw)).ok).toBe(true);
      }
    }

    expect(desk.getStock()).toEqual({
      flour: 50,
      rice: 25,
      sugar: 0,
      oil: 0,
      daal: 0,
    });
  });

  it("U18-a: getPresetBundleQuantities returns exact 10 Small and 10 Large totals", () => {
    expect(getPresetBundleQuantities("small", 10)).toEqual({
      flour: 100,
      rice: 50,
      sugar: 20,
      oil: 20,
      daal: 20,
    });
    expect(getPresetBundleQuantities("large", 10)).toEqual({
      flour: 200,
      rice: 100,
      sugar: 40,
      oil: 40,
      daal: 40,
    });
  });

  it("U20-a: getFamilyMonthSlipMap maps served CNICs to slip numbers for the month", () => {
    const desk = createRationDesk();
    for (const item of ITEMS) {
      desk.addStock(item, 200);
    }
    desk.registerFamily({
      name: "Rashid",
      cnic: "42101-1111111-1",
      phone: "03001234561",
      area: "Orangi",
      members: 4,
      income: 20000,
    });
    desk.registerFamily({
      name: "Sana",
      cnic: "42101-2222222-1",
      phone: "03001234562",
      area: "Malir",
      members: 5,
      income: 25000,
    });

    desk.distribute("42101-1111111-1", "2026-12-14");
    const map = getFamilyMonthSlipMap(desk.getData(), "2026-12");

    expect(map["42101-1111111-1"]).toBe("SLIP-0001");
    expect(map["42101-2222222-1"]).toBeUndefined();
  });

  it("U21-a: getTodayDistributionStats counts today's total, Small, and Large slips", () => {
    const desk = createRationDesk();
    for (const item of ITEMS) {
      desk.addStock(item, 300);
    }
    desk.registerFamily({
      name: "Small1",
      cnic: "42101-1111111-1",
      phone: "03001234561",
      area: "Orangi",
      members: 4,
      income: 20000,
    });
    desk.registerFamily({
      name: "Large1",
      cnic: "42101-2222222-1",
      phone: "03001234562",
      area: "Malir",
      members: 5,
      income: 25000,
    });
    desk.registerFamily({
      name: "SmallPrev",
      cnic: "42101-3333333-1",
      phone: "03001234563",
      area: "Lyari",
      members: 3,
      income: 15000,
    });

    desk.distribute("42101-3333333-1", "2026-12-13");
    desk.distribute("42101-1111111-1", "2026-12-14");
    desk.distribute("42101-2222222-1", "2026-12-14");

    expect(getTodayDistributionStats(desk.getData(), "2026-12-14")).toEqual({
      totalToday: 2,
      smallToday: 1,
      largeToday: 1,
    });
  });
});
