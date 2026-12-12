import { describe, expect, it } from "vitest";
import { createRationDesk, LARGE_PACKAGE, SMALL_PACKAGE } from "@/lib/ration-desk";

describe("Feature 2: Stock", () => {
  it("R11-a: stock starts at 0 for all 5 items on a new desk", () => {
    const desk = createRationDesk();
    expect(desk.getStock()).toEqual({
      flour: 0,
      rice: 0,
      sugar: 0,
      oil: 0,
      daal: 0,
    });
  });

  it("R12-a: adding valid whole-number stock increases only that item cumulatively", () => {
    const desk = createRationDesk();
    expect(desk.addStock("rice", 50)).toMatchObject({ ok: true });
    expect(desk.addStock("rice", 25)).toMatchObject({ ok: true });

    expect(desk.getStock()).toEqual({
      flour: 0,
      rice: 75,
      sugar: 0,
      oil: 0,
      daal: 0,
    });
  });

  it("R12-b: adding quantity 1 (at lower limit) is accepted", () => {
    const desk = createRationDesk();
    expect(desk.addStock("oil", 1)).toMatchObject({ ok: true });
    expect(desk.getStock().oil).toBe(1);
  });

  it("R12-c: adding quantity 0 (below lower limit) is refused and changes nothing", () => {
    const desk = createRationDesk();
    desk.addStock("rice", 50);

    const result = desk.addStock("rice", 0);
    expect(result.ok).toBe(false);
    expect(desk.getStock().rice).toBe(50);
  });

  it("R12-d: adding decimal quantity 2.5 is refused and changes nothing", () => {
    const desk = createRationDesk();
    desk.addStock("rice", 50);

    const result = desk.addStock("rice", 2.5);
    expect(result.ok).toBe(false);
    expect(desk.getStock().rice).toBe(50);
  });

  it("R12-e: adding stock for an unknown item is refused and changes nothing", () => {
    const desk = createRationDesk();
    desk.addStock("rice", 50);

    const result = desk.addStock("tea", 10);
    expect(result.ok).toBe(false);
    expect(desk.getStock()).toEqual({
      flour: 0,
      rice: 50,
      sugar: 0,
      oil: 0,
      daal: 0,
    });
  });

  it("R13-a: Small and Large package constants match the client brief amounts", () => {
    expect(SMALL_PACKAGE).toEqual({
      flour: 10,
      rice: 5,
      sugar: 2,
      oil: 2,
      daal: 2,
    });
    expect(LARGE_PACKAGE).toEqual({
      flour: 20,
      rice: 10,
      sugar: 4,
      oil: 4,
      daal: 4,
    });
  });

  it("R14-a: all 5 items are reported low when stock is 0", () => {
    const desk = createRationDesk();
    expect(desk.getLowStockItems()).toEqual(["flour", "rice", "sugar", "oil", "daal"]);
  });

  it("R14-b: items 1 unit below the 5-Large-package level are reported low", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 99);
    desk.addStock("rice", 49);
    desk.addStock("sugar", 19);
    desk.addStock("oil", 19);
    desk.addStock("daal", 19);

    expect(desk.getLowStockItems()).toEqual(["flour", "rice", "sugar", "oil", "daal"]);
  });

  it("R14-c: items exactly at the 5-Large-package level (100, 50, 20, 20, 20) are not low", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 100);
    desk.addStock("rice", 50);
    desk.addStock("sugar", 20);
    desk.addStock("oil", 20);
    desk.addStock("daal", 20);

    expect(desk.getLowStockItems()).toEqual([]);
  });

  it("R14-d: only the specific items below threshold appear in getLowStockItems", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 120);
    desk.addStock("rice", 50);
    desk.addStock("sugar", 20);
    desk.addStock("oil", 15);
    desk.addStock("daal", 20);

    expect(desk.getLowStockItems()).toEqual(["oil"]);
  });

  it("R15-a: negative quantities (-5, -1) are refused so stock never drops or goes below 0", () => {
    const desk = createRationDesk();
    desk.addStock("sugar", 20);

    expect(desk.addStock("sugar", -5).ok).toBe(false);
    expect(desk.addStock("daal", -1).ok).toBe(false);
    expect(desk.getStock().sugar).toBe(20);
    expect(desk.getStock().daal).toBe(0);
  });
});
