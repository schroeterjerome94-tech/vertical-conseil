import { formatPhotoDate } from "@/lib/photos";
import {
  accountCompanyName,
  requestDetailsFromMessage,
  REQUEST_KIND_LABEL,
  type RequestKind,
} from "@/lib/requests-ui";

function Row({
  label,
  value,
}: {
  label: string;
  value?: string | null;
}) {
  if (!value) return null;
  return (
    <div className="grid grid-cols-[42mm_1fr] items-start gap-x-4 border-b border-solid border-[#d5deeb] py-2.5 last:border-0">
      <p className="pt-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-logo">
        {label}
      </p>
      <p className="whitespace-pre-wrap text-[14px] font-semibold leading-5 text-navy">
        {value}
      </p>
    </div>
  );
}

export function DemandeSheet({
  id,
  printOnly,
  request,
  account,
}: {
  id?: string;
  printOnly?: boolean;
  request: {
    kind: string;
    createdAt: Date | string;
    message: string;
    purchaseOrderStored?: boolean | null;
    purchaseOrderName?: string | null;
  };
  account?: {
    email?: string | null;
    organizationName?: string | null;
    name?: string | null;
    phone?: string | null;
  };
}) {
  const kindLabel =
    REQUEST_KIND_LABEL[request.kind as RequestKind] ?? request.kind;
  const details = requestDetailsFromMessage(request.message);
  const organization =
    details.organization || (account ? accountCompanyName(account) : "");
  const email = details.email || account?.email || "";

  return (
    <article
      id={id}
      className={`demande-sheet mx-auto flex min-h-[297mm] w-[210mm] max-w-full flex-col bg-white p-[12mm] text-navy shadow-[0_12px_40px_rgba(7,29,68,0.08)] print:shadow-none${printOnly ? " demande-sheet-print" : ""}`}
    >
      <header className="flex shrink-0 items-center justify-between gap-8 border-b-2 border-navy pb-4">
        <img
          src="/brand/logo-transparent.png"
          alt="Vertical Conseil"
          className="h-[32mm] w-auto max-w-[118mm] object-contain object-left"
        />
        <div className="min-w-[48mm] text-right">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-logo">
            Demande
          </p>
          <h1 className="mt-1 text-[26px] font-semibold leading-none">
            {kindLabel}
          </h1>
          <p className="mt-2 text-[13px] text-muted">
            {formatPhotoDate(request.createdAt)}
          </p>
        </div>
      </header>

      <section className="mt-5 rounded-xl bg-navy px-6 py-5 text-white">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/60">
          Gérance
        </p>
        <p className="mt-1.5 text-[28px] font-semibold leading-tight tracking-tight">
          {organization || "—"}
        </p>
        <div className="mt-3 flex flex-wrap gap-x-8 gap-y-1 text-[13px] leading-5 text-white/85">
          {email ? <p>{email}</p> : null}
          {account?.phone ? <p>{account.phone}</p> : null}
        </div>
      </section>

      <section className="mt-5">
        <Row label="Demandeur" value={details.requester} />
        <Row label="Propriétaire" value={details.owner} />
        <Row label="Immeuble" value={details.address} />
        <Row label="Accès" value={details.access} />
        <Row label="Message" value={details.note} />
        {request.purchaseOrderStored ? (
          <Row
            label="Pièce jointe"
            value={
              request.purchaseOrderName
                ? `Bon de commande (${request.purchaseOrderName})`
                : "Bon de commande"
            }
          />
        ) : null}
      </section>

      <section className="mt-6 flex min-h-0 flex-1 flex-col rounded-lg border border-solid border-[#c5cedd] px-3.5 py-2.5">
        <h2 className="mb-2 border-b border-solid border-[#c5cedd] pb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-logo">
          Notes
        </h2>
        <div className="min-h-[48mm] flex-1 overflow-hidden">
          {Array.from({ length: 16 }, (_, index) => (
            <div
              key={index}
              className="h-[8mm] border-b border-solid border-[#8a96ad]"
            />
          ))}
        </div>
      </section>

      <footer className="mt-4 border-t border-[#d5deeb] pt-3 text-[10px] leading-4 text-muted">
        Vertical Conseil — demande transmise depuis l’espace gérance
      </footer>
    </article>
  );
}
