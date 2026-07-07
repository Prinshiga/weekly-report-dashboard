import Link from "next/link";
import { useRouter } from "next/router";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();

  if (!user) return null;

  const links = [{ href: "/reports", label: "My Reports" }];
  if (user.role === "manager") {
    links.push({ href: "/dashboard", label: "Team Dashboard" });
    links.push({ href: "/projects", label: "Projects" });
  }

  return (
    <nav
      style={{
        borderBottom: "1px solid var(--line)",
        background: "var(--surface)",
      }}
    >
      <div
        className="container"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: 60,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <span style={{ fontFamily: "Georgia, serif", fontWeight: 700, fontSize: 18 }}>
            Weekly<span style={{ color: "var(--brand)" }}>Report</span>
          </span>
          <div style={{ display: "flex", gap: 4 }}>
            {links.map((l) => (
              <Link key={l.href} href={l.href}>
                <span
                  style={{
                    display: "inline-block",
                    padding: "7px 12px",
                    borderRadius: 7,
                    fontSize: 14,
                    fontWeight: 600,
                    color: router.pathname.startsWith(l.href) ? "var(--brand)" : "var(--ink-soft)",
                    background: router.pathname.startsWith(l.href) ? "var(--brand-soft)" : "transparent",
                  }}
                >
                  {l.label}
                </span>
              </Link>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 13, color: "var(--ink-soft)" }}>
            {user.name} · <span style={{ textTransform: "capitalize" }}>{user.role}</span>
          </span>
          <button className="btn btn-secondary" onClick={logout}>
            Log out
          </button>
        </div>
      </div>
    </nav>
  );
}
