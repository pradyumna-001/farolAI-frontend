import type { ReactNode } from "react";
import Link from "next/link";
import LogoutButton from "@/components/LogoutButton";

// All nine broker panel screens are implemented; a section without a screen
// would render as a disabled placeholder tracked by its own issue.
const NAV = [
  { href: "/", label: "Início", ready: true },
  { href: "/aprovacoes", label: "Aprovações", ready: true },
  { href: "/comissoes", label: "Comissões", ready: true },
  { href: "/sinistros", label: "Sinistros", ready: true },
  { href: "/clientes", label: "Clientes", ready: true },
  { href: "/agente", label: "Agente", ready: true },
  { href: "/configuracoes", label: "Configurações", ready: true },
  { href: "/auditoria", label: "Auditoria", ready: true },
];

export default function PanelLayout({ children }: { children: ReactNode }) {
  return (
    <div className="shell">
      <aside className="sidebar">
        <p className="brand">Farol AI</p>
        <nav aria-label="Seções do painel">
          {NAV.map((item) =>
            item.ready ? (
              <Link key={item.href} href={item.href} className="nav-item">
                {item.label}
              </Link>
            ) : (
              <span key={item.href} className="nav-item nav-disabled" aria-disabled="true">
                {item.label}
                <small>em breve</small>
              </span>
            ),
          )}
        </nav>
        <LogoutButton />
      </aside>
      <main className="content">{children}</main>
    </div>
  );
}
