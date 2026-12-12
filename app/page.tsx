import Link from "next/link";
import Nav from "@/app/components/Nav";

export default function Home() {
  return (
    <main>
      <Nav />
      <h1>Ration Desk</h1>
      <p>
        Karachi welfare desk app for registering families, managing ration stock,
        distributing monthly packages, and viewing monthly reports.
      </p>
      <ul>
        <li>
          <Link href="/families">Families</Link> — register families and check eligibility
        </li>
        <li>
          <Link href="/stock">Stock</Link> — add stock and monitor low-stock warnings
        </li>
        <li>
          <Link href="/distribution">Distribution</Link> — give monthly ration and issue slips
        </li>
        <li>
          <Link href="/report">Monthly Report</Link> — view monthly totals and download CSV
        </li>
      </ul>
    </main>
  );
}
