"use client";

import { useEffect, useMemo, useState } from "react";
import { saveInstallationAudit } from "@/app/espace/admin/installations/actions";
import { AuditInteractiveSummary } from "./AuditInteractiveSummary";
import {
  AUDIT_CONCLUSION_TEXT,
  AUDIT_ITEMS,
  auditMatchesFilter,
  auditSectionKey,
  parseAuditRecord,
  type AuditCheck,
  type AuditConclusion,
  type AuditRecord,
  type AuditRisque,
  type AuditSummaryFilter,
} from "@/lib/audit-checklist";

const fieldClass =
  "h-11 w-full rounded-xl border border-line bg-white px-3 text-[14px] outline-none focus:border-brand";
const areaClass =
  "min-h-16 w-full rounded-xl border border-line bg-white px-3 py-2 text-[14px] outline-none focus:border-brand";

function Choice({
  label,
  on,
  onClick,
  tone,
}: {
  label: string;
  on: boolean;
  onClick: () => void;
  tone?: "ok" | "non" | "eleve" | "moyen" | "faible";
}) {
  const active =
    tone === "ok"
      ? "border-green bg-green-soft text-green"
      : tone === "non" || tone === "eleve"
        ? "border-red-600 bg-red-50 text-red-700"
        : tone === "moyen"
          ? "border-orange bg-orange-50 text-orange"
          : tone === "faible"
            ? "border-green bg-green-soft text-green"
            : "border-logo bg-soft text-logo";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`inline-flex h-8 items-center rounded-full border px-3 text-[12px] font-semibold print:pointer-events-none ${
        on ? active : "border-line bg-white text-muted"
      }`}
    >
      {label}
    </button>
  );
}

export function AuditSheet({
  installationId,
  address,
  reference,
  owner,
  gerance,
  installationNumber,
  initial,
}: {
  installationId: string;
  address: string;
  reference: string;
  owner?: string;
  gerance?: string;
  installationNumber?: string;
  initial: unknown;
}) {
  const seeded = useMemo(() => parseAuditRecord(initial), [initial]);
  const [form, setForm] = useState<AuditRecord>(seeded);
  const [filter, setFilter] = useState<AuditSummaryFilter>("all");
  const save = saveInstallationAudit.bind(null, installationId);

  useEffect(() => {
    const id = window.location.hash.replace(/^#/, "");
    if (!id) return;
    document.getElementById(id)?.scrollIntoView({ block: "center" });
  }, []);

  function patch(partial: Partial<AuditRecord>) {
    setForm((current) => ({ ...current, ...partial }));
  }

  function setCheck(id: string, partial: Partial<AuditCheck>) {
    setForm((current) => {
      const previous = current.checks[id] ?? {
        etat: "",
        risque: "",
        action: "",
      };
      const next = { ...previous, ...partial };
      const item = AUDIT_ITEMS.flatMap((section) => section.items).find(
        (row) => row.id === id,
      );
      if (partial.etat === "non" && !next.risque && item) {
        next.risque = item.risqueSiNon;
      }
      if (partial.etat === "ok") {
        next.risque = "";
      }
      return { ...current, checks: { ...current.checks, [id]: next } };
    });
  }

  return (
    <form action={save} className="audit-sheet mx-auto grid max-w-4xl gap-6">
      <input type="hidden" name="auditJson" value={JSON.stringify(form)} />
      <AuditInteractiveSummary
        record={form}
        filter={filter}
        onFilter={setFilter}
      />
      <article className="rounded-2xl border border-line bg-white p-6 shadow-[0_12px_40px_rgba(7,29,68,0.06)] print:border-0 print:p-0 print:shadow-none">
        <header className="flex items-start justify-between gap-6 border-b-2 border-navy pb-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-logo">
              Analyse de risque
            </p>
            <h2 className="mt-1 text-xl font-semibold text-navy">
              Check-list de conformité
            </h2>
            <p className="mt-1 text-[13px] text-muted">
              SIA 370.080 / EN 81-80
            </p>
            {address ? (
              <p className="mt-2 text-[14px] font-semibold text-navy">
                {address}
              </p>
            ) : null}
            {reference ? (
              <p className="text-[13px] text-muted">{reference}</p>
            ) : null}
          </div>
          <label className="grid w-[11rem] gap-1 text-[12px] font-semibold text-navy">
            Date de l’audit
            <input
              type="date"
              value={form.date}
              onChange={(event) => patch({ date: event.target.value })}
              className={fieldClass}
            />
          </label>
        </header>

        <p className="mt-4 text-[13px] leading-6 text-muted">
          Pour chaque point : OK ou NON. Si NON, indiquer le niveau de risque et
          les mesures compensatoires proposées.
        </p>

        {AUDIT_ITEMS.map((section) => {
          const sectionKey = auditSectionKey(section.group);
          return (
          <section
            key={section.group}
            id={`audit-section-${sectionKey}`}
            className="mt-5"
          >
            <h3 className="rounded-lg bg-navy px-3 py-2 text-[13px] font-semibold text-white">
              {section.group}
            </h3>
            <div className="mt-2 grid gap-3">
              {section.items.map((item) => {
                const row = form.checks[item.id] ?? {
                  etat: "",
                  risque: "",
                  action: "",
                };
                const dimmed = !auditMatchesFilter(form, item.id, filter);
                return (
                  <div
                    key={item.id}
                    id={`audit-point-${item.id}`}
                    className={`rounded-xl border border-line px-4 py-3 scroll-mt-24 ${
                      dimmed ? "opacity-40" : ""
                    }`}
                  >
                    <p className="text-[14px] font-semibold leading-6 text-navy">
                      {item.id} — {item.label}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wide text-muted">
                        État
                      </span>
                      <Choice
                        label="OK"
                        tone="ok"
                        on={row.etat === "ok"}
                        onClick={() =>
                          setCheck(item.id, {
                            etat: row.etat === "ok" ? "" : "ok",
                          })
                        }
                      />
                      <Choice
                        label="NON"
                        tone="non"
                        on={row.etat === "non"}
                        onClick={() =>
                          setCheck(item.id, {
                            etat: row.etat === "non" ? "" : "non",
                          })
                        }
                      />
                      {row.etat === "non" ? (
                        <>
                          <span className="ml-2 text-[11px] font-bold uppercase tracking-wide text-muted">
                            Risque
                          </span>
                          {(
                            [
                              ["eleve", "Élevé"],
                              ["moyen", "Moyen"],
                              ["faible", "Faible"],
                            ] as [AuditRisque, string][]
                          ).map(([id, label]) => (
                            <Choice
                              key={id}
                              label={label}
                              tone={id}
                              on={row.risque === id}
                              onClick={() =>
                                setCheck(item.id, {
                                  risque: row.risque === id ? "" : id,
                                })
                              }
                            />
                          ))}
                        </>
                      ) : null}
                    </div>
                    {row.etat === "non" ? (
                      <label className="mt-3 grid gap-1 text-[12px] font-semibold text-navy">
                        Mesures compensatoires / actions
                        <textarea
                          value={row.action}
                          onChange={(event) =>
                            setCheck(item.id, { action: event.target.value })
                          }
                          className={areaClass}
                          rows={2}
                        />
                      </label>
                    ) : null}
                  </div>
                );
              })}
            </div>
            <label className="mt-3 grid gap-1 text-[12px] font-semibold text-navy">
              Commentaire
              <textarea
                value={form.commentaires[sectionKey]}
                onChange={(event) =>
                  patch({
                    commentaires: {
                      ...form.commentaires,
                      [sectionKey]: event.target.value,
                    },
                  })
                }
                className={areaClass}
                rows={2}
                placeholder="Remarques pour cet onglet…"
              />
            </label>
          </section>
          );
        })}

        <label className="mt-6 grid gap-1 rounded-xl border border-line p-4 text-[12px] font-semibold text-navy">
          Commentaire général
          <textarea
            value={form.notes}
            onChange={(event) => patch({ notes: event.target.value })}
            className={areaClass}
            rows={3}
            placeholder="Observations générales, contexte, échanges avec la gérance…"
          />
        </label>

        <section className="mt-6 rounded-xl border border-line p-4">
          <h3 className="text-[16px] font-semibold text-navy">
            Conclusion de l’expert Vertical
          </h3>
          <div className="mt-3 grid gap-2">
            {(
              Object.entries(AUDIT_CONCLUSION_TEXT) as [
                AuditConclusion,
                string,
              ][]
            ).map(([id, label]) => (
              <label
                key={id}
                className="flex cursor-pointer items-start gap-3 rounded-xl border border-line px-4 py-3 text-[14px] leading-6 text-navy"
              >
                <input
                  type="radio"
                  name="conclusion"
                  checked={form.conclusion === id}
                  onChange={() => patch({ conclusion: id })}
                  className="mt-1 size-4"
                />
                {label}
              </label>
            ))}
          </div>
          {form.conclusion === "reserve" ? (
            <label className="mt-3 grid max-w-xs gap-1 text-[12px] font-semibold text-navy">
              Délai des travaux (mois)
              <input
                value={form.delaiMois}
                onChange={(event) => patch({ delaiMois: event.target.value })}
                className={fieldClass}
              />
            </label>
          ) : null}
        </section>
      </article>

      <div className="mt-6 print:hidden">
        <button
          type="submit"
          className="inline-flex h-12 items-center rounded-full bg-logo px-7 text-[14px] font-semibold text-white"
        >
          Enregistrer l’audit
        </button>
      </div>

    </form>
  );
}
