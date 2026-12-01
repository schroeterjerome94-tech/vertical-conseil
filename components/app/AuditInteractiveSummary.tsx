"use client";

import { useMemo, useState } from "react";
import { AuditRiskPastille } from "./AuditRiskPastille";
import {
  AUDIT_CONCLUSION_TEXT,
  AUDIT_ITEMS,
  AUDIT_ITEM_IDS,
  AUDIT_SEVERITY_HEX,
  AUDIT_SEVERITY_LABEL,
  auditCounts,
  auditMatchesFilter,
  auditPointSeverity,
  auditSectionKey,
  auditSeverity,
  type AuditRecord,
  type AuditSummaryFilter,
} from "@/lib/audit-checklist";

const FILTERS: { id: AuditSummaryFilter; label: string }[] = [
  { id: "all", label: "Tous" },
  { id: "ok", label: "OK" },
  { id: "non", label: "NON" },
  { id: "eleve", label: "Élevé" },
  { id: "moyen", label: "Moyen" },
  { id: "faible", label: "Faible" },
  { id: "none", label: "Gris" },
];

function jumpToPoint(id: string, href?: string) {
  const target = document.getElementById(`audit-point-${id}`);
  if (target) {
    target.scrollIntoView({ behavior: "smooth", block: "center" });
    target.classList.add("ring-2", "ring-brand");
    window.setTimeout(() => {
      target.classList.remove("ring-2", "ring-brand");
    }, 1400);
    return;
  }
  if (href) {
    window.location.assign(`${href}#audit-point-${id}`);
  }
}

function Donut({
  record,
  filter,
  onPick,
  onHover,
}: {
  record: AuditRecord;
  filter: AuditSummaryFilter;
  onPick: (id: string) => void;
  onHover: (id: string | null) => void;
}) {
  const radius = 54;
  const circ = 2 * Math.PI * radius;
  const slice = circ / AUDIT_ITEM_IDS.length;
  const counts = auditCounts(record);

  return (
    <div className="relative mx-auto h-[168px] w-[168px]">
      <svg viewBox="0 0 160 160" className="-rotate-90 h-full w-full">
        {AUDIT_ITEM_IDS.map((id, index) => {
          const level = auditPointSeverity(record, id);
          const active = auditMatchesFilter(record, id, filter);
          return (
            <circle
              key={id}
              cx="80"
              cy="80"
              r={radius}
              fill="none"
              stroke={AUDIT_SEVERITY_HEX[level]}
              strokeWidth={active ? 22 : 14}
              strokeDasharray={`${slice - 3} ${circ - slice + 3}`}
              strokeDashoffset={-index * slice}
              className="cursor-pointer transition-[stroke-width]"
              onMouseEnter={() => onHover(id)}
              onClick={() => onPick(id)}
            >
              <title>{id}</title>
            </circle>
          );
        })}
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <AuditRiskPastille level={auditSeverity(record)} size="md" />
        <p className="mt-1 text-[11px] font-semibold text-navy">
          {counts.non ? `${counts.non} NON` : "OK"}
        </p>
      </div>
    </div>
  );
}

export function AuditInteractiveSummary({
  record,
  href,
  compact = false,
  filter,
  onFilter,
}: {
  record: AuditRecord;
  href?: string;
  compact?: boolean;
  filter?: AuditSummaryFilter;
  onFilter?: (filter: AuditSummaryFilter) => void;
}) {
  const [hover, setHover] = useState<string | null>(null);
  const [hoverGroup, setHoverGroup] = useState<string | null>(null);
  const [localFilter, setLocalFilter] = useState<AuditSummaryFilter>("all");
  const activeFilter = filter ?? localFilter;
  const setFilter = onFilter ?? setLocalFilter;
  const counts = useMemo(() => auditCounts(record), [record]);
  const overall = auditSeverity(record);
  const hoveredSection = hover
    ? AUDIT_ITEMS.find((section) =>
        section.items.some((item) => item.id === hover),
      )
    : hoverGroup
      ? AUDIT_ITEMS.find(
          (section) => auditSectionKey(section.group) === hoverGroup,
        )
      : null;
  const hovered = hoveredSection?.items.find((item) => item.id === hover);
  const hoveredAction = hover ? record.checks[hover]?.action.trim() : "";
  const hoveredComment = hoveredSection
    ? record.commentaires[auditSectionKey(hoveredSection.group)]?.trim()
    : "";
  const groupMeasures = hover && !hoveredAction
    ? []
    : !hover && hoveredSection
      ? hoveredSection.items
          .map((item) => ({
            item,
            action: record.checks[item.id]?.action.trim() ?? "",
            non: record.checks[item.id]?.etat === "non",
          }))
          .filter((row) => row.action || row.non)
      : [];

  return (
    <section className="audit-summary rounded-2xl border border-line bg-white p-5 print:hidden">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-logo">
            Résumé
          </p>
          <h2 className="mt-1 text-lg font-semibold text-navy">
            Analyse de risque
          </h2>
          <p className="mt-1 text-[13px] text-muted">
            Survolez un point pour voir les mesures et les commentaires.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-full bg-soft px-3 py-2">
          <AuditRiskPastille level={overall} showLabel />
        </div>
      </div>

      <div
        className={`mt-5 grid gap-5 ${compact ? "" : "lg:grid-cols-[168px_1fr]"}`}
      >
        {compact ? null : (
          <Donut
            record={record}
            filter={activeFilter}
            onHover={(id) => {
              setHoverGroup(null);
              setHover(id);
            }}
            onPick={(id) => {
              const level = auditPointSeverity(record, id);
              setFilter(level === "ok" || level === "none" ? level : "non");
              setHover(id);
              jumpToPoint(id, href);
            }}
          />
        )}
        <div>
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((item) => {
              const count =
                item.id === "all"
                  ? counts.total
                  : item.id === "non"
                    ? counts.non
                    : counts[item.id];
              const on = activeFilter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilter(item.id)}
                  className={`inline-flex h-9 items-center gap-2 rounded-full border px-3 text-[12px] font-semibold ${
                    on
                      ? "border-navy bg-navy text-white"
                      : "border-line bg-white text-navy hover:border-logo"
                  }`}
                >
                  {item.id !== "all" && item.id !== "non" ? (
                    <span
                      className="size-2.5 rounded-full"
                      style={{ background: AUDIT_SEVERITY_HEX[item.id] }}
                    />
                  ) : null}
                  {item.label}
                  <span className={on ? "text-white/70" : "text-muted"}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {AUDIT_ITEMS.map((section) => {
              const letter = auditSectionKey(section.group);
              return (
                <div
                  key={section.group}
                  onMouseEnter={() => {
                    setHover(null);
                    setHoverGroup(letter);
                  }}
                >
                  <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-muted">
                    {letter} · {section.group.split("(")[0].replace(/^[A-D]\.\s*/, "").trim()}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {section.items.map((item) => {
                      const level = auditPointSeverity(record, item.id);
                      const active = auditMatchesFilter(
                        record,
                        item.id,
                        activeFilter,
                      );
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onMouseEnter={() => {
                            setHoverGroup(null);
                            setHover(item.id);
                          }}
                          onFocus={() => {
                            setHoverGroup(null);
                            setHover(item.id);
                          }}
                          onClick={() => jumpToPoint(item.id, href)}
                          className={`inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-[11px] font-bold text-white transition ${
                            active ? "opacity-100" : "opacity-25"
                          } ${hover === item.id ? "ring-2 ring-brand ring-offset-2" : ""}`}
                          style={{ background: AUDIT_SEVERITY_HEX[level] }}
                        >
                          {item.id}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-4 min-h-[4.5rem] rounded-xl bg-soft px-4 py-3">
        {hovered ? (
          <div className="text-[13px] leading-5 text-navy">
            <p>
              <span className="font-bold text-logo">{hovered.id}</span>
              {" — "}
              {hovered.label}
              <span className="ml-2 font-semibold">
                {AUDIT_SEVERITY_LABEL[auditPointSeverity(record, hovered.id)]}
              </span>
            </p>
            {hoveredAction ? (
              <p className="mt-2 whitespace-pre-wrap">
                <span className="font-semibold">Mesures compensatoires : </span>
                {hoveredAction}
              </p>
            ) : null}
            {hoveredComment ? (
              <p className="mt-2 whitespace-pre-wrap">
                <span className="font-semibold">Commentaire : </span>
                {hoveredComment}
              </p>
            ) : null}
            {!hoveredAction && !hoveredComment ? (
              <p className="mt-2 text-muted">
                Pas de mesure ni de commentaire pour ce point.
              </p>
            ) : null}
          </div>
        ) : hoveredSection ? (
          <div className="text-[13px] leading-5 text-navy">
            <p className="font-semibold">
              {hoveredSection.group.split("(")[0].trim()}
            </p>
            {groupMeasures.map(({ item, action }) =>
              action ? (
                <p key={item.id} className="mt-2 whitespace-pre-wrap">
                  <span className="font-bold text-logo">{item.id}</span>
                  {" — "}
                  {action}
                </p>
              ) : null,
            )}
            {hoveredComment ? (
              <p className="mt-2 whitespace-pre-wrap">
                <span className="font-semibold">Commentaire : </span>
                {hoveredComment}
              </p>
            ) : null}
            {!hoveredComment && !groupMeasures.some((row) => row.action) ? (
              <p className="mt-2 text-muted">
                Pas de mesure ni de commentaire pour cet onglet.
              </p>
            ) : null}
          </div>
        ) : (
          <p className="text-[13px] text-muted">
            Survolez un point ou un onglet pour lire le détail.
          </p>
        )}
      </div>

      {record.conclusion ? (
        <p className="mt-3 text-[13px] leading-5 text-navy">
          {AUDIT_CONCLUSION_TEXT[record.conclusion]}
          {record.conclusion === "reserve" && record.delaiMois.trim()
            ? ` Délai : ${record.delaiMois} mois.`
            : ""}
        </p>
      ) : null}
    </section>
  );
}
