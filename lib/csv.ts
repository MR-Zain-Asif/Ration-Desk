import {
  AREAS,
  ITEM_UNITS,
  ITEMS,
  maskCnic,
  type Family,
  type MonthlyReport,
} from "@/lib/ration-desk";

function escapeCsvCell(value: string | number): string {
  const text = String(value);
  if (/[",\n\r]/.test(text)) {
    return `"${text.replaceAll('"', '""')}"`;
  }
  return text;
}

function csvRow(cells: Array<string | number>): string {
  return cells.map(escapeCsvCell).join(",");
}

export function buildMonthlyReportCsv(
  month: string,
  report: MonthlyReport,
  lookupFamily: (cnic: string) => Family | undefined
): string {
  const lines: string[] = [
    csvRow(["Month", month]),
    csvRow(["Families served", report.familiesServed]),
    "",
    csvRow(["Area", "Families served"]),
    ...AREAS.map((area) => csvRow([area, report.byArea[area]])),
    "",
    csvRow(["Item", "Used", "Unit"]),
    ...ITEMS.map((item) => csvRow([item, report.stockUsed[item], ITEM_UNITS[item]])),
    "",
    csvRow(["Unserved eligible family", "Masked CNIC"]),
    ...report.notServed.map((cnic) => {
      const family = lookupFamily(cnic);
      return csvRow([family ? family.name : "Unknown", maskCnic(cnic)]);
    }),
  ];

  return lines.join("\n");
}
