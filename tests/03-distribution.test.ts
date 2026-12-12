import { describe, expect, it } from "vitest";
import { createRationDesk, ITEMS, type RationDesk } from "@/lib/ration-desk";

function addUniformStock(desk: RationDesk, amount: number) {
  for (const item of ITEMS) {
    desk.addStock(item, amount);
  }
}

describe("Feature 3: Distribution day", () => {
  it("R16-a: family with review status is refused and changes nothing", () => {
    const desk = createRationDesk();
    addUniformStock(desk, 100);
    desk.registerFamily({
      name: "Kamran Ahmed",
      cnic: "42101-1000001-1",
      phone: "03001234567",
      area: "Orangi",
      members: 4,
      income: 40000,
    });

    const result = desk.distribute("42101-1000001-1", "2026-12-14");
    expect(result.ok).toBe(false);
    expect(desk.getStock()).toEqual({
      flour: 100,
      rice: 100,
      sugar: 100,
      oil: 100,
      daal: 100,
    });
  });

  it("R16-b: family with not_eligible status is refused and changes nothing", () => {
    const desk = createRationDesk();
    addUniformStock(desk, 100);
    desk.registerFamily({
      name: "Tariq Mehmood",
      cnic: "42101-1000002-1",
      phone: "03001234567",
      area: "Orangi",
      members: 4,
      income: 60000,
    });

    const result = desk.distribute("42101-1000002-1", "2026-12-14");
    expect(result.ok).toBe(false);
    expect(desk.getStock()).toEqual({
      flour: 100,
      rice: 100,
      sugar: 100,
      oil: 100,
      daal: 100,
    });
  });

  it("R17-a: unregistered CNIC is refused and changes nothing", () => {
    const desk = createRationDesk();
    addUniformStock(desk, 100);

    const result = desk.distribute("42101-9999999-1", "2026-12-14");
    expect(result.ok).toBe(false);
    expect(desk.getStock()).toEqual({
      flour: 100,
      rice: 100,
      sugar: 100,
      oil: 100,
      daal: 100,
    });
  });

  it("R18-a: second ration in the same calendar month is refused", () => {
    const desk = createRationDesk();
    addUniformStock(desk, 100);
    desk.registerFamily({
      name: "Rashid Ali",
      cnic: "42101-2000001-1",
      phone: "03001234567",
      area: "Lyari",
      members: 4,
      income: 20000,
    });

    const first = desk.distribute("42101-2000001-1", "2026-12-02");
    expect(first.ok).toBe(true);
    const stockAfterFirst = desk.getStock();

    const second = desk.distribute("42101-2000001-1", "2026-12-28");
    expect(second.ok).toBe(false);
    expect(desk.getStock()).toEqual(stockAfterFirst);
  });

  it("R18-b: ration on 2026-12-31 followed by 2027-01-01 is accepted", () => {
    const desk = createRationDesk();
    addUniformStock(desk, 100);
    desk.registerFamily({
      name: "Rashid Ali",
      cnic: "42101-2000001-1",
      phone: "03001234567",
      area: "Lyari",
      members: 4,
      income: 20000,
    });

    expect(desk.distribute("42101-2000001-1", "2026-12-31")).toMatchObject({
      ok: true,
      slip: "SLIP-0001",
    });
    expect(desk.distribute("42101-2000001-1", "2027-01-01")).toMatchObject({
      ok: true,
      slip: "SLIP-0002",
    });
  });

  it("R19-a: eligible family of 4 members receives Small package (10, 5, 2, 2, 2)", () => {
    const desk = createRationDesk();
    addUniformStock(desk, 100);
    desk.registerFamily({
      name: "Sana Bibi",
      cnic: "42101-3000001-1",
      phone: "03001234567",
      area: "Korangi",
      members: 4,
      income: 20000,
    });

    const result = desk.distribute("42101-3000001-1", "2026-12-14");
    expect(result).toMatchObject({
      ok: true,
      package: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 },
    });
  });

  it("R19-b: eligible family of 5 members receives Large package (20, 10, 4, 4, 4)", () => {
    const desk = createRationDesk();
    addUniformStock(desk, 100);
    desk.registerFamily({
      name: "Bilal Khan",
      cnic: "42101-3000002-1",
      phone: "03001234567",
      area: "Malir",
      members: 5,
      income: 30000,
    });

    const result = desk.distribute("42101-3000002-1", "2026-12-14");
    expect(result).toMatchObject({
      ok: true,
      package: { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 },
    });
  });

  it("R19-c: distribution is refused when any single item is 1 unit short and leaves all stock unchanged", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 20);
    desk.addStock("rice", 10);
    desk.addStock("sugar", 4);
    desk.addStock("oil", 3);
    desk.addStock("daal", 4);

    desk.registerFamily({
      name: "Bilal Khan",
      cnic: "42101-3000003-1",
      phone: "03001234567",
      area: "Malir",
      members: 5,
      income: 30000,
    });

    const result = desk.distribute("42101-3000003-1", "2026-12-14");
    expect(result.ok).toBe(false);
    expect(desk.getStock()).toEqual({
      flour: 20,
      rice: 10,
      sugar: 4,
      oil: 3,
      daal: 4,
    });
  });

  it("R19-d: distribution succeeds when stock equals the exact package and reduces stock to 0", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 10);
    desk.addStock("rice", 5);
    desk.addStock("sugar", 2);
    desk.addStock("oil", 2);
    desk.addStock("daal", 2);

    desk.registerFamily({
      name: "Sana Bibi",
      cnic: "42101-3000004-1",
      phone: "03001234567",
      area: "Naya Nazimabad",
      members: 4,
      income: 16000,
    });

    const result = desk.distribute("42101-3000004-1", "2026-12-14");
    expect(result.ok).toBe(true);
    expect(desk.getStock()).toEqual({
      flour: 0,
      rice: 0,
      sugar: 0,
      oil: 0,
      daal: 0,
    });
  });

  it("R20-a: giving ration deducts the exact package quantities from all 5 stock items", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 50);
    desk.addStock("rice", 30);
    desk.addStock("sugar", 10);
    desk.addStock("oil", 10);
    desk.addStock("daal", 10);

    desk.registerFamily({
      name: "Bilal Khan",
      cnic: "42101-3000005-1",
      phone: "03001234567",
      area: "Orangi",
      members: 5,
      income: 25000,
    });

    const result = desk.distribute("42101-3000005-1", "2026-12-14");
    expect(result.ok).toBe(true);
    expect(desk.getStock()).toEqual({
      flour: 30,
      rice: 20,
      sugar: 6,
      oil: 6,
      daal: 6,
    });
  });

  it("R21-a: approved rations receive sequential slip numbers SLIP-0001 and SLIP-0002", () => {
    const desk = createRationDesk();
    addUniformStock(desk, 100);
    desk.registerFamily({
      name: "Family One",
      cnic: "42101-4000001-1",
      phone: "03001234567",
      area: "Orangi",
      members: 4,
      income: 20000,
    });
    desk.registerFamily({
      name: "Family Two",
      cnic: "42101-4000002-1",
      phone: "03007654321",
      area: "Malir",
      members: 5,
      income: 25000,
    });

    expect(desk.distribute("42101-4000001-1", "2026-12-14")).toMatchObject({
      ok: true,
      slip: "SLIP-0001",
    });
    expect(desk.distribute("42101-4000002-1", "2026-12-14")).toMatchObject({
      ok: true,
      slip: "SLIP-0002",
    });
  });

  it("R21-b: refused distribution attempts do not increment or skip slip numbers", () => {
    const desk = createRationDesk();
    addUniformStock(desk, 100);
    desk.registerFamily({
      name: "Family One",
      cnic: "42101-4000001-1",
      phone: "03001234567",
      area: "Orangi",
      members: 4,
      income: 20000,
    });
    desk.registerFamily({
      name: "Family Two",
      cnic: "42101-4000002-1",
      phone: "03007654321",
      area: "Malir",
      members: 4,
      income: 20000,
    });

    expect(desk.distribute("42101-4000001-1", "2026-12-14")).toMatchObject({
      ok: true,
      slip: "SLIP-0001",
    });

    // Refused attempts (unregistered and duplicate month)
    expect(desk.distribute("42101-9999999-1", "2026-12-14").ok).toBe(false);
    expect(desk.distribute("42101-4000001-1", "2026-12-15").ok).toBe(false);

    // Next valid distribution gets SLIP-0002 (no gap)
    expect(desk.distribute("42101-4000002-1", "2026-12-15")).toMatchObject({
      ok: true,
      slip: "SLIP-0002",
    });
  });
});
