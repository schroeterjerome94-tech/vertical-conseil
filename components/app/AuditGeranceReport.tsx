import {
  AUDIT_CONCLUSION_TEXT,
  AUDIT_ITEMS,
  AUDIT_RISQUE_LABEL,
  AUDIT_SEVERITY_HEX,
  auditCounts,
  auditPointSeverity,
  auditSectionKey,
  parseAuditRecord,
  type AuditRecord,
} from "@/lib/audit-checklist";

export type AuditReportPhoto = {
  id: string;
  originalName: string;
};

function formatDate(value: string) {
  if (!value.trim()) return "—";
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (iso) return `${iso[3]}.${iso[2]}.${iso[1]}`;
  return value;
}

function RiskMark({ color }: { color: string }) {
  return (
    <span
      className="mt-[3px] inline-block size-[8px] shrink-0 rounded-full"
      style={{ background: color }}
    />
  );
}

export function AuditGeranceReport({
  address,
  reference,
  owner,
  gerance,
  installationNumber,
  elevatorType,
  manufacturer,
  audit,
  photos,
}: {
  address: string;
  reference: string;
  owner?: string;
  gerance?: string;
  installationNumber?: string;
  elevatorType?: string;
  manufacturer?: string;
  audit: unknown;
  photos: AuditReportPhoto[];
}) {
  const record: AuditRecord = parseAuditRecord(audit);
  const counts = auditCounts(record);
  const conclusion = record.conclusion
    ? AUDIT_CONCLUSION_TEXT[record.conclusion]
    : "L’analyse de risque n’est pas encore conclue.";
  const conclusionColor =
    record.conclusion === "arret"
      ? AUDIT_SEVERITY_HEX.eleve
      : record.conclusion === "reserve"
        ? AUDIT_SEVERITY_HEX.moyen
        : record.conclusion === "conforme"
          ? AUDIT_SEVERITY_HEX.ok
          : AUDIT_SEVERITY_HEX.none;

  return (
    <article
      id="audit-gerance"
      className="audit-gerance-sheet demande-sheet mx-auto w-[210mm] max-w-full bg-white p-[10mm] text-navy shadow-[0_12px_40px_rgba(7,29,68,0.08)] print:shadow-none"
    >
      <header className="flex items-center justify-between gap-6 border-b-2 border-navy pb-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/logo-transparent.png"
          alt="Vertical Conseil"
          className="h-[16mm] w-auto max-w-[80mm] object-contain object-left"
        />
        <div className="min-w-[58mm] text-right">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-logo">
            Destiné à la gérance
          </p>
          <h1 className="mt-0.5 text-[20px] font-semibold leading-tight">
            Rapport d’analyse de risque
          </h1>
          <p className="mt-0.5 text-[11px] text-muted">SIA 370.080 / EN 81-80</p>
        </div>
      </header>

      <section className="mt-4 grid grid-cols-2 gap-x-5 gap-y-2 text-[12px] leading-4">
        <p className="col-span-2">
          <span className="text-[8px] font-bold uppercase tracking-[0.12em] text-logo">
            Installation
          </span>
          <span className="mt-0.5 block text-[14px] font-semibold">{address || "—"}</span>
        </p>
        <p>
          <span className="text-[8px] font-bold uppercase tracking-[0.12em] text-logo">
            Référence
          </span>
          <span className="mt-0.5 block font-semibold">
            {[reference, installationNumber].filter(Boolean).join(" · ") || "—"}
          </span>
        </p>
        <p>
          <span className="text-[8px] font-bold uppercase tracking-[0.12em] text-logo">
            Date de l’audit
          </span>
          <span className="mt-0.5 block font-semibold">{formatDate(record.date)}</span>
        </p>
        <p>
          <span className="text-[8px] font-bold uppercase tracking-[0.12em] text-logo">
            Gérance
          </span>
          <span className="mt-0.5 block font-semibold">{gerance || "—"}</span>
        </p>
        <p>
          <span className="text-[8px] font-bold uppercase tracking-[0.12em] text-logo">
            Propriétaire
          </span>
          <span className="mt-0.5 block font-semibold">{owner || "—"}</span>
        </p>
        {elevatorType || manufacturer ? (
          <p className="col-span-2 text-muted">
            {[manufacturer, elevatorType].filter(Boolean).join(" · ")}
          </p>
        ) : null}
      </section>

      <section
        className="mt-4 rounded-sm border-l-4 bg-[#eef2f8] px-3 py-2.5"
        style={{ borderLeftColor: conclusionColor }}
      >
        <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-logo">
          Conclusion
        </p>
        <p className="mt-1 text-[13px] font-semibold leading-5">{conclusion}</p>
        {record.conclusion === "reserve" && record.delaiMois.trim() ? (
          <p className="mt-1 text-[12px]">
            Délai des travaux : <strong>{record.delaiMois.trim()} mois</strong>
          </p>
        ) : null}
      </section>

      <p className="mt-3 text-[12px] leading-5 text-navy">
        {[
          `${counts.ok} ${counts.ok > 1 ? "points conformes" : "point conforme"}`,
          counts.non
            ? `${counts.non} ${counts.non > 1 ? "points" : "point"} à traiter`
            : "",
          counts.eleve
            ? `${counts.eleve} risque${counts.eleve > 1 ? "s" : ""} élevé${counts.eleve > 1 ? "s" : ""}`
            : "",
          counts.moyen
            ? `${counts.moyen} risque${counts.moyen > 1 ? "s" : ""} moyen${counts.moyen > 1 ? "s" : ""}`
            : "",
          counts.faible
            ? `${counts.faible} risque${counts.faible > 1 ? "s" : ""} faible${counts.faible > 1 ? "s" : ""}`
            : "",
        ]
          .filter(Boolean)
          .join(" · ")}
        .
      </p>

      {AUDIT_ITEMS.map((section) => {
        const key = auditSectionKey(section.group);
        const comment = record.commentaires[key]?.trim() ?? "";
        return (
          <section key={section.group} className="mt-5">
            <h2 className="rounded-sm bg-navy px-2.5 py-1 text-[11px] font-semibold text-white">
              {section.group}
            </h2>
            <ul>
              {section.items.map((item) => {
                const row = record.checks[item.id];
                const level = auditPointSeverity(record, item.id);
                const etat = row?.etat;
                const status =
                  etat === "ok"
                    ? "Conforme"
                    : etat === "non"
                      ? "À traiter"
                      : "Non évalué";
                const risque =
                  etat === "non" &&
                  row?.risque &&
                  row.risque in AUDIT_RISQUE_LABEL
                    ? AUDIT_RISQUE_LABEL[row.risque]
                    : "";
                const action = row?.action?.trim() ?? "";
                return (
                  <li
                    key={item.id}
                    id={`audit-point-${item.id}`}
                    className="break-inside-avoid border-b border-solid border-[#d5deeb] py-2.5"
                  >
                    <p className="flex items-start gap-2 text-[12px] leading-5">
                      <RiskMark color={AUDIT_SEVERITY_HEX[level]} />
                      <span>
                        <span className="font-bold text-logo">{item.id}</span>
                        {" — "}
                        {item.label}
                      </span>
                    </p>
                    <p className="mt-1 pl-[16px] text-[11px] font-semibold text-muted">
                      {status}
                      {risque ? ` · risque ${risque.toLowerCase()}` : ""}
                    </p>
                    {action ? (
                      <p className="mt-1 pl-[16px] text-[12px] leading-5">
                        <span className="font-bold text-logo">Mesures : </span>
                        {action}
                      </p>
                    ) : null}
                  </li>
                );
              })}
            </ul>
            {comment ? (
              <p className="break-inside-avoid px-1 pt-2 text-[12px] leading-5">
                <span className="font-bold text-logo">Commentaire {key} : </span>
                <span className="whitespace-pre-wrap">{comment}</span>
              </p>
            ) : null}
          </section>
        );
      })}

      {record.notes.trim() ? (
        <section className="mt-5 break-inside-avoid">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.16em] text-logo">
            Observations
          </h2>
          <p className="mt-1.5 whitespace-pre-wrap text-[12px] leading-5">
            {record.notes}
          </p>
        </section>
      ) : null}

      {photos.length ? (
        <section className="mt-6">
          <h2 className="rounded-sm bg-navy px-2.5 py-1 text-[11px] font-semibold text-white">
            Photos de l’installation
          </h2>
          <ul className="mt-3 grid grid-cols-2 gap-3">
            {photos.map((photo) => (
              <li
                key={photo.id}
                className="audit-gerance-photo break-inside-avoid overflow-hidden rounded-sm border border-solid border-[#d5deeb] bg-white"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/espace/fichiers/${photo.id}`}
                  alt={photo.originalName}
                  className="h-[72mm] w-full object-contain bg-[#f4f6fa]"
                />
                <p className="truncate px-2 py-1.5 text-[10px] text-muted">
                  {photo.originalName}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <p className="mt-6 text-[12px] text-muted">
          Aucune photo n’est encore déposée sur la fiche.
        </p>
      )}

      <p className="mt-8 text-center text-[9px] text-muted">
        Vertical Conseil Sàrl · Rue du Molage 10b, 1860 Aigle ·
        info@vertical-conseil.ch
      </p>
    </article>
  );
}
