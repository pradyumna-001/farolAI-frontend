import type { ReactNode } from "react";
import Link from "next/link";
import LogoutButton from "@/components/LogoutButton";

// Sections without a screen yet render as disabled placeholders; each is
// tracked by its own issue in this repository.
const NAV = [
  { href: "/", label: "Início", ready: true },
  { href: "/aprovacoes", label: "Aprovações", ready: true },
  { href: "/comissoes", label: "Comissões", ready: false },
  { href: "/sinistros", label: "Sinistros", ready: false },
  { href: "/clientes", label: "Clientes", ready: false },
  { href: "/agente", label: "Agente", ready: false },
  { href: "/configuracoes", label: "Configurações", ready: false },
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
