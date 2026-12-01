import {
  AUDIT_SEVERITY_LABEL,
  type AuditSeverity,
} from "@/lib/audit-checklist";

const LEVEL_COLOR: Record<AuditSeverity, string> = {
  none: "bg-[#c5cdd8]",
  ok: "bg-green",
  faible: "bg-green",
  moyen: "bg-orange",
  eleve: "bg-red-600",
};

export function AuditRiskPastille({
  level,
  showLabel = false,
  size = "md",
}: {
  level: AuditSeverity;
  showLabel?: boolean;
  size?: "sm" | "md";
}) {
  const label = AUDIT_SEVERITY_LABEL[level];
  const dim = size === "sm" ? "h-3 w-3" : "h-4 w-4";
  return (
    <span
      className="inline-flex items-center gap-2"
      title={label}
    >
      <span
        className={`inline-block shrink-0 rounded-full ${dim} ${LEVEL_COLOR[level]}`}
        aria-hidden
      />
      {showLabel ? (
        <span className={size === "sm" ? "text-[11px] text-navy" : "text-[14px] text-navy"}>
          {label}
        </span>
      ) : (
        <span className="sr-only">{label}</span>
      )}
    </span>
  );
}
