import { describe, expect, it } from "vitest";
import {
  filterPickerFamilies,
  getPackageReadiness,
  getUnservedEligibleFamilies,
} from "@/lib/distribution-helpers";
import { createRationDesk, ITEMS } from "@/lib/ration-desk";

describe("Feature 8: Distribution Picker & Desk Enhancements", () => {
  it("U4-a: getUnservedEligibleFamilies excludes served, review, and not_eligible families for selected month", () => {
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
    desk.registerFamily({
      name: "Sana",
      cnic: "42101-2222222-1",
      phone: "03001234562",
      area: "Malir",
      members: 4,
      income: 20000,
    });
    desk.registerFamily({
      name: "Kamran",
      cnic: "42101-3333333-1",
      phone: "03001234563",
      area: "Lyari",
      members: 4,
      income: 40000, // review
    });

    desk.distribute("42101-2222222-1", "2026-12-10");

    const decUnserved = getUnservedEligibleFamilies(desk.getData(), "2026-12");
    expect(decUnserved.map((f) => f.name)).toEqual(["Rashid"]);

    const janUnserved = getUnservedEligibleFamilies(desk.getData(), "2027-01");
    expect(janUnserved.map((f) => f.name)).toEqual(["Rashid", "Sana"]);
  });

  it("U4-b: filterPickerFamilies matches by name, area, or masked CNIC", () => {
    const families = [
      {
        name: "Rashid",
        cnic: "42101-1111111-1",
        phone: "03001234561",
        area: "Orangi",
        members: 4,
        income: 20000,
        status: "eligible" as const,
      },
      {
        name: "Bilal",
        cnic: "42201-2222222-1",
        phone: "03001234562",
        area: "Malir",
        members: 5,
        income: 25000,
        status: "eligible" as const,
      },
    ];

    expect(filterPickerFamilies(families, "orangi").map((f) => f.name)).toEqual(["Rashid"]);
    expect(filterPickerFamilies(families, "Rashid").map((f) => f.name)).toEqual(["Rashid"]);
    expect(filterPickerFamilies(families, "42201").map((f) => f.name)).toEqual(["Bilal"]);
  });

  it("U5-a: getPackageReadiness flags items where stock is below package requirement", () => {
    const readiness = getPackageReadiness(4, {
      flour: 5,
      rice: 10,
      sugar: 2,
      oil: 2,
      daal: 2,
    });

    expect(readiness.size).toBe("Small");
    const flourRow = readiness.items.find((entry) => entry.item === "flour");
    const riceRow = readiness.items.find((entry) => entry.item === "rice");
    expect(flourRow).toEqual({ item: "flour", needed: 10, available: 5, short: true });
    expect(riceRow).toEqual({ item: "rice", needed: 5, available: 10, short: false });
  });
});
