import type { Family, MonthlyReport } from "@/lib/ration-desk";

export function buildMonthlyReportCsv(
  month: string,
  report: MonthlyReport,
  lookupFamily: (cnic: string) => Family | undefined
): string {
  throw new Error("Not built yet");
}
