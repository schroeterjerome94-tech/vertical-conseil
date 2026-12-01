import { AUDIT_ITEMS } from "@/lib/audit-checklist";

function Tick({ label }: { label: string }) {
  return (
    <span className="inline-flex w-[11mm] flex-col items-center gap-0.5">
      <span className="text-[8px] font-bold uppercase leading-none">{label}</span>
      <span className="size-[4.8mm] rounded-[1px] border border-solid border-navy" />
    </span>
  );
}

function Ruled({
  lines,
  height = "7.5mm",
}: {
  lines: number;
  height?: string;
}) {
  return (
    <div className="flex w-full flex-col">
      {Array.from({ length: lines }, (_, i) => (
        <span
          key={i}
          className="block w-full border-b border-solid border-[#7d8aa3]"
          style={{ height }}
        />
      ))}
    </div>
  );
}

function Field({
  label,
  value,
}: {
  label: string;
  value?: string;
}) {
  return (
    <p>
      <span className="text-[8px] font-bold uppercase tracking-[0.12em] text-logo">
        {label}
      </span>
      {value ? (
        <span className="mt-0.5 block text-[12px] font-semibold leading-4">
          {value}
        </span>
      ) : (
        <span className="mt-2 block h-[12px] border-b border-solid border-[#8a96ad]" />
      )}
    </p>
  );
}

export function AuditBlankSheet({
  address,
  reference,
  owner,
  gerance,
  installationNumber,
}: {
  address: string;
  reference: string;
  owner?: string;
  gerance?: string;
  installationNumber?: string;
}) {
  return (
    <article
      id="audit-blank"
      className="demande-sheet mx-auto w-[210mm] max-w-full bg-white p-[8mm] text-navy shadow-[0_12px_40px_rgba(7,29,68,0.08)] print:shadow-none"
    >
      <header className="flex items-center justify-between gap-6 border-b-2 border-navy pb-2.5">
        <img
          src="/brand/logo-transparent.png"
          alt="Vertical Conseil"
          className="h-[16mm] w-auto max-w-[80mm] object-contain object-left"
        />
        <div className="min-w-[52mm] text-right">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-logo">
            Sur place
          </p>
          <h1 className="mt-0.5 text-[18px] font-semibold leading-tight">
            Check-list manuscrite
          </h1>
          <p className="mt-0.5 text-[11px] text-muted">SIA 370.080 / EN 81-80</p>
        </div>
      </header>

      <section className="mt-3 grid grid-cols-4 gap-x-3 gap-y-2 text-[12px]">
        <div className="col-span-2">
          <Field label="Installation" value={address || "—"} />
        </div>
        <Field
          label="Référence"
          value={
            [reference, installationNumber].filter(Boolean).join(" · ") || "—"
          }
        />
        <Field label="Date" />
        <div className="col-span-2">
          <Field
            label="Gérance / propriétaire"
            value={[gerance, owner].filter(Boolean).join(" · ") || "—"}
          />
        </div>
        <Field label="Inspecteur" />
        <Field label="Heure" />
      </section>

      <p className="mt-3 rounded-sm bg-[#eef2f8] px-2 py-1.5 text-[11px] leading-4">
        Cochez OK ou NON au stylo. Si NON, cochez le risque et écrivez les
        mesures / observations sur les lignes.
      </p>

      <div className="mt-3">
        {AUDIT_ITEMS.map((section) => (
          <section key={section.group} className="mt-3">
            <h2 className="flex items-center justify-between gap-3 rounded-sm bg-navy px-2 py-1 text-[11px] font-semibold text-white">
              <span>{section.group}</span>
              <span className="text-[8px] font-normal uppercase tracking-[0.08em] text-white/80">
                Risque É élevé · M moyen · F faible
              </span>
            </h2>
            {section.items.map((item) => (
              <div
                key={item.id}
                className="break-inside-avoid border-b border-solid border-[#d5deeb] py-1.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] leading-[13px]">
                      <span className="font-bold text-logo">{item.id}</span>
                      {" — "}
                      {item.label}
                    </p>
                    <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.1em] text-logo">
                      Commentaire
                    </p>
                    <Ruled lines={1} height="8mm" />
                  </div>
                  <div className="flex shrink-0 items-start">
                    <Tick label="OK" />
                    <Tick label="NON" />
                    <Tick label="É" />
                    <Tick label="M" />
                    <Tick label="F" />
                  </div>
                </div>
              </div>
            ))}
            <div className="break-inside-avoid pb-1 pt-2">
              <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-logo">
                Commentaire {section.group.slice(0, 1)}
              </p>
              <Ruled lines={6} height="8mm" />
            </div>
          </section>
        ))}
      </div>

      <section className="mt-4 break-inside-avoid">
        <h2 className="text-[10px] font-bold uppercase tracking-[0.16em] text-logo">
          Conclusion
        </h2>
        <div className="mt-2 grid gap-2 text-[12px] leading-4">
          <p className="flex items-center gap-2">
            <span className="inline-block size-[4.8mm] shrink-0 rounded-[1px] border border-solid border-navy" />
            Installation conforme
          </p>
          <p className="flex items-center gap-2">
            <span className="inline-block size-[4.8mm] shrink-0 rounded-[1px] border border-solid border-navy" />
            Conforme sous réserve — délai : ________ mois
          </p>
          <p className="flex items-center gap-2">
            <span className="inline-block size-[4.8mm] shrink-0 rounded-[1px] border border-solid border-navy" />
            Danger immédiat — mise à l’arrêt
          </p>
        </div>
        <p className="mt-3 text-[9px] font-bold uppercase tracking-[0.12em] text-logo">
          Notes
        </p>
        <Ruled lines={6} height="8mm" />
      </section>
    </article>
  );
}
