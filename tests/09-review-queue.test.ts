import { describe, expect, it } from "vitest";
import {
  getPackageCapacity,
  getReviewFamilies,
  getUnservedEligibleFamilies,
} from "@/lib/distribution-helpers";
import { createRationDesk } from "@/lib/ration-desk";

describe("Feature 9: Review Queue & Desk Workflow", () => {
  it("U8-a: getReviewFamilies returns only review families with exact incomePerPerson", () => {
    const desk = createRationDesk();
    desk.registerFamily({
      name: "Rashid",
      cnic: "42101-1111111-1",
      phone: "03001234561",
      area: "Orangi",
      members: 4,
      income: 20000, // 5,000 -> eligible
    });
    desk.registerFamily({
      name: "Kamran",
      cnic: "42101-7777777-1",
      phone: "03001234562",
      area: "Korangi",
      members: 4,
      income: 40000, // 10,000 -> review
    });
    desk.registerFamily({
      name: "Tariq",
      cnic: "42101-8888888-1",
      phone: "03001234563",
      area: "Malir",
      members: 4,
      income: 60000, // 15,000 -> not_eligible
    });

    const queue = getReviewFamilies(desk.getData());
    expect(queue).toHaveLength(1);
    expect(queue[0]).toMatchObject({
      name: "Kamran",
      cnic: "42101-7777777-1",
      incomePerPerson: 10000,
    });
  });

  it("U9-a: approving a review family makes it appear in getUnservedEligibleFamilies", () => {
    const desk = createRationDesk();
    desk.registerFamily({
      name: "Kamran",
      cnic: "42101-7777777-1",
      phone: "03001234562",
      area: "Korangi",
      members: 4,
      income: 40000,
    });

    expect(getUnservedEligibleFamilies(desk.getData(), "2026-12")).toHaveLength(0);
    expect(desk.approveFamily?.("42101-7777777-1", "lead@rationdesk.test").ok).toBe(true);
    expect(getReviewFamilies(desk.getData())).toHaveLength(0);
    expect(getUnservedEligibleFamilies(desk.getData(), "2026-12").map((f) => f.name)).toEqual([
      "Kamran",
    ]);
  });

  it("U11-a: getPackageCapacity returns min whole Small and Large packages across all 5 items", () => {
    expect(
      getPackageCapacity({
        flour: 25,
        rice: 15,
        sugar: 6,
        oil: 4,
        daal: 10,
      })
    ).toEqual({ small: 2, large: 1 });

    expect(
      getPackageCapacity({
        flour: 200,
        rice: 100,
        sugar: 40,
        oil: 0,
        daal: 40,
      })
    ).toEqual({ small: 0, large: 0 });
  });
});
