import Link from "next/link";
import { AuditRiskPastille } from "./AuditRiskPastille";
import type { AuditSeverity } from "@/lib/audit-checklist";

export const INSTALLATION_DOSSIER_TABS = [
  { id: "cahier-des-charges", label: "Cahier des charges" },
  { id: "audit", label: "Audit" },
  { id: "reparation", label: "Réparation" },
  { id: "maintenance", label: "Maintenance" },
] as const;

export type DossierTabMark =
  | { type: "dot" }
  | { type: "count"; value: number }
  | { type: "etat"; level: AuditSeverity };

export type DossierTab = {
  id: string;
  label: string;
  href?: string;
  mark?: DossierTabMark;
};

export function InstallationDossierTabs({
  installationId,
  current,
  basePath,
  tabs = INSTALLATION_DOSSIER_TABS,
}: {
  installationId: string;
  current?: string;
  basePath?: string;
  tabs?: readonly DossierTab[];
}) {
  const base =
    basePath ?? `/espace/admin/installations/${installationId}`;
  const columns =
    tabs.length === 1
      ? "grid-cols-1 sm:max-w-xs"
      : tabs.length === 3
        ? "grid-cols-1 sm:grid-cols-3"
        : "grid-cols-2 sm:grid-cols-4";
  return (
    <nav className={`mt-8 grid gap-3 print:hidden ${columns}`}>
      {tabs.map((tab) => {
        const active = current === tab.id;
        return (
          <Link
            key={tab.id}
            href={tab.href ?? `${base}/${tab.id}`}
            className={`relative flex h-24 items-center justify-center rounded-2xl px-3 text-center text-[16px] font-semibold text-white ${
              active ? "bg-logo" : "bg-navy hover:bg-brand"
            }`}
          >
            {tab.label}
            <TabMark mark={tab.mark} />
          </Link>
        );
      })}
    </nav>
  );
}

function CountBubble({ value }: { value: number }) {
  if (value < 1) return null;
  return (
    <span className="absolute right-2.5 top-2.5 inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-[#cfe3f8] px-1.5 text-[12px] font-semibold text-navy">
      {value}
    </span>
  );
}

function TabMark({ mark }: { mark?: DossierTabMark }) {
  if (!mark) return null;
  if (mark.type === "count") {
    return <CountBubble value={mark.value} />;
  }
  if (mark.type === "etat") {
    return (
      <span className="absolute right-2.5 top-2.5">
        <AuditRiskPastille level={mark.level} size="sm" />
      </span>
    );
  }
  return <CountBubble value={1} />;
}
