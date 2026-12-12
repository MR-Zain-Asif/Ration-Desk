import Link from "next/link";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/families", label: "Families" },
  { href: "/stock", label: "Stock" },
  { href: "/distribution", label: "Distribution" },
  { href: "/report", label: "Monthly Report" },
];

export default function Nav() {
  return (
    <nav
      aria-label="Main navigation"
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "12px",
        padding: "12px 0",
        marginBottom: "20px",
        borderBottom: "1px solid #d7dce3",
      }}
    >
      {NAV_LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          style={{
            textDecoration: "none",
            color: "#124e78",
            fontWeight: 600,
            padding: "4px 8px",
            borderRadius: "4px",
          }}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
