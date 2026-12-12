import { describe, expect, it } from "vitest";
import { buildMonthlyReportCsv } from "@/lib/csv";
import { createRationDesk, ITEMS, type RationDesk } from "@/lib/ration-desk";

function addUniformStock(desk: RationDesk, amount: number) {
  for (const item of ITEMS) {
    desk.addStock(item, amount);
  }
}

describe("Feature 4: Monthly report", () => {
  it("R22-a: familiesServed counts only rations in the selected YYYY-MM month", () => {
    const desk = createRationDesk();
    addUniformStock(desk, 200);
    desk.registerFamily({
      name: "Rashid Ali",
      cnic: "42101-1111111-1",
      phone: "03001234567",
      area: "Orangi",
      members: 4,
      income: 20000,
    });
    desk.registerFamily({
      name: "Sana Bibi",
      cnic: "42101-2222222-1",
      phone: "03001234568",
      area: "Lyari",
      members: 5,
      income: 25000,
    });

    desk.distribute("42101-1111111-1", "2026-11-28");
    desk.distribute("42101-1111111-1", "2026-12-05");
    desk.distribute("42101-2222222-1", "2026-12-20");

    expect(desk.getMonthlyReport("2026-12").familiesServed).toBe(2);
  });

  it("R22-b: familiesServed is 0 for a month with no distributions", () => {
    const desk = createRationDesk();
    addUniformStock(desk, 100);
    desk.registerFamily({
      name: "Rashid Ali",
      cnic: "42101-1111111-1",
      phone: "03001234567",
      area: "Orangi",
      members: 4,
      income: 20000,
    });
    desk.distribute("42101-1111111-1", "2026-12-05");

    expect(desk.getMonthlyReport("2027-01").familiesServed).toBe(0);
  });

  it("R23-a: byArea counts served families per area and shows 0 for unserved areas", () => {
    const desk = createRationDesk();
    addUniformStock(desk, 200);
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
    desk.registerFamily({
      name: "F3",
      cnic: "42101-3333333-1",
      phone: "03001234563",
      area: "Lyari",
      members: 4,
      income: 20000,
    });

    desk.distribute("42101-1111111-1", "2026-12-05");
    desk.distribute("42101-2222222-1", "2026-12-06");
    desk.distribute("42101-3333333-1", "2026-12-07");

    expect(desk.getMonthlyReport("2026-12").byArea).toEqual({
      "Naya Nazimabad": 0,
      Orangi: 2,
      Korangi: 0,
      Lyari: 1,
      Malir: 0,
    });
  });

  it("R24-a: stockUsed sums delivered packages for the selected month only", () => {
    const desk = createRationDesk();
    addUniformStock(desk, 200);
    desk.registerFamily({
      name: "Small Family",
      cnic: "42101-1111111-1",
      phone: "03001234561",
      area: "Orangi",
      members: 4,
      income: 20000,
    });
    desk.registerFamily({
      name: "Large Family",
      cnic: "42101-2222222-1",
      phone: "03001234562",
      area: "Malir",
      members: 5,
      income: 25000,
    });

    // Previous month should not count in 2026-12
    desk.distribute("42101-2222222-1", "2026-11-28");
    // Target month 2026-12: 1 Small + 1 Large
    desk.distribute("42101-1111111-1", "2026-12-05");
    desk.distribute("42101-2222222-1", "2026-12-06");

    expect(desk.getMonthlyReport("2026-12").stockUsed).toEqual({
      flour: 30,
      rice: 15,
      sugar: 6,
      oil: 6,
      daal: 6,
    });
  });

  it("R24-b: empty month returns 0 across all 5 stock items and all 5 areas", () => {
    const desk = createRationDesk();
    const report = desk.getMonthlyReport("2027-02");

    expect(report.stockUsed).toEqual({
      flour: 0,
      rice: 0,
      sugar: 0,
      oil: 0,
      daal: 0,
    });
    expect(report.byArea).toEqual({
      "Naya Nazimabad": 0,
      Orangi: 0,
      Korangi: 0,
      Lyari: 0,
      Malir: 0,
    });
  });

  it("R25-a: notServed lists only unserved eligible families in registration order", () => {
    const desk = createRationDesk();
    addUniformStock(desk, 200);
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
      area: "Lyari",
      members: 4,
      income: 20000,
    });
    desk.registerFamily({
      name: "Bilal",
      cnic: "42101-3333333-1",
      phone: "03001234563",
      area: "Malir",
      members: 4,
      income: 20000,
    });
    desk.registerFamily({
      name: "Kamran",
      cnic: "42101-4444444-1",
      phone: "03001234564",
      area: "Korangi",
      members: 4,
      income: 40000, // review
    });
    desk.registerFamily({
      name: "Tariq",
      cnic: "42101-5555555-1",
      phone: "03001234565",
      area: "Naya Nazimabad",
      members: 4,
      income: 60000, // not_eligible
    });

    desk.distribute("42101-2222222-1", "2026-12-10");

    expect(desk.getMonthlyReport("2026-12").notServed).toEqual([
      "42101-1111111-1",
      "42101-3333333-1",
    ]);
  });

  it("R26-a: CSV export contains matching numbers and masked CNICs without raw CNICs", () => {
    const desk = createRationDesk();
    addUniformStock(desk, 200);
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
      area: "Lyari",
      members: 4,
      income: 20000,
    });
    desk.registerFamily({
      name: "Bilal",
      cnic: "42101-3333333-1",
      phone: "03001234563",
      area: "Malir",
      members: 5,
      income: 25000,
    });

    desk.distribute("42101-2222222-1", "2026-12-10");
    desk.distribute("42101-3333333-1", "2026-12-11");

    const report = desk.getMonthlyReport("2026-12");
    const csv = buildMonthlyReportCsv("2026-12", report, (cnic) => desk.getFamily(cnic));

    expect(csv).toContain("2026-12");
    expect(csv).toContain("2");
    expect(csv).toContain("Lyari");
    expect(csv).toContain("Malir");
    expect(csv).toContain("flour");
    expect(csv).toContain("30");
    expect(csv).toContain("Rashid");
    expect(csv).toContain("42101-*******-1");
    expect(csv).not.toContain("42101-1111111-1");
    expect(csv).not.toContain("42101-2222222-1");
    expect(csv).not.toContain("42101-3333333-1");
  });
});
