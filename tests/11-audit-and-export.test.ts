import { describe, expect, it } from "vitest";
import {
  buildDistributionHistoryCsv,
  getAreaCoverageSummary,
  getRestockNeeded,
} from "@/lib/distribution-helpers";
import { createRationDesk, ITEMS } from "@/lib/ration-desk";

describe("Feature 11: Restock & Audit Export", () => {
  it("U14-a: getRestockNeeded returns target minus current or 0 when sufficient", () => {
    expect(
      getRestockNeeded({
        flour: 30,
        rice: 50,
        sugar: 25,
        oil: 0,
        daal: 19,
      })
    ).toEqual({
      flour: 70,
      rice: 0,
      sugar: 0,
      oil: 20,
      daal: 1,
    });
  });

  it("U15-a: buildDistributionHistoryCsv exports slip details with masked CNICs only", () => {
    const desk = createRationDesk();
    for (const item of ITEMS) {
      desk.addStock(item, 100);
    }
    desk.registerFamily({
      name: "Rashid",
      cnic: "42101-1111111-1",
      phone: "03001234561",
      area: "Orangi",
      members: 4,
      income: 20000,
    });
    desk.distribute("42101-1111111-1", "2026-12-14");

    const csv = buildDistributionHistoryCsv(desk.getData());
    expect(csv).toContain("SLIP-0001");
    expect(csv).toContain("Rashid");
    expect(csv).toContain("42101-*******-1");
    expect(csv).not.toContain("42101-1111111-1");
  });

  it("U16-a: getAreaCoverageSummary computes served vs eligibleTotal and handles 0 safely", () => {
    const desk = createRationDesk();
    for (const item of ITEMS) {
      desk.addStock(item, 100);
    }
    desk.registerFamily({
      name: "F1",
      cnic: "42101-1111111-1",
      phone: "03001234561",
      area: "Orangi",
      members: 4,
      income: 20000,
    });
    desk.registerFamily({
      name: "F2",
      cnic: "42101-2222222-1",
      phone: "03001234562",
      area: "Orangi",
      members: 4,
      income: 20000,
    });
    desk.distribute("42101-1111111-1", "2026-12-14");

    const summary = getAreaCoverageSummary(desk.getData(), "2026-12");
    const orangi = summary.find((row) => row.area === "Orangi");
    const malir = summary.find((row) => row.area === "Malir");

    expect(orangi).toEqual({ area: "Orangi", served: 1, eligibleTotal: 2, percent: 50 });
    expect(malir).toEqual({ area: "Malir", served: 0, eligibleTotal: 0, percent: 0 });
  });
});
