import type { ReactNode } from "react";
import { DemandeSheet } from "@/components/app/DemandeSheet";
import { PrintSheetButton } from "@/components/app/PrintSheetButton";
import { formatPhotoDate } from "@/lib/photos";
import {
  accountCompanyName,
  displayRequestMessage,
  requestDetailsFromMessage,
  REQUEST_KIND_LABEL,
  type RequestKind,
} from "@/lib/requests-ui";

export function DemandeDocument({
  request,
  account,
  actions,
  admin,
  addressFallback,
}: {
  request: {
    id: string;
    kind: string;
    status: string;
    createdAt: Date | string;
    message: string;
    purchaseOrderStored?: boolean | null;
    purchaseOrderName?: string | null;
    installationId?: string | null;
  };
  account?: {
    email?: string | null;
    organizationName?: string | null;
    name?: string | null;
    phone?: string | null;
  };
  actions?: ReactNode;
  admin?: boolean;
  addressFallback?: string;
}) {
  const kindLabel =
    REQUEST_KIND_LABEL[request.kind as RequestKind] ?? request.kind;
  const details = requestDetailsFromMessage(request.message);
  const organization =
    details.organization || (account ? accountCompanyName(account) : "");
  const email = details.email || account?.email || "";
  const address = details.address || addressFallback || "";
  const statusLabel = admin
    ? request.installationId
      ? "Fiche créée"
      : request.status === "open"
        ? "En cours"
        : "Traitée"
    : request.status === "open"
      ? "En cours"
      : "Traitée";

  return (
    <article className="rounded-2xl border border-line bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          {admin ? (
            <>
              <p className="text-[12px] font-semibold uppercase tracking-wide text-muted">
                {kindLabel} · {statusLabel}
              </p>
              {organization ? (
                <h2 className="mt-1 text-lg font-semibold text-navy">
                  {organization}
                </h2>
              ) : null}
              {email ? (
                <p className="mt-1 text-[14px] text-muted">{email}</p>
              ) : null}
            </>
          ) : (
            <p className="text-[15px] font-semibold text-navy">{kindLabel}</p>
          )}
          <p className="mt-1 text-[13px] text-muted">
            {formatPhotoDate(request.createdAt)}
            {address ? ` · ${address}` : ""}
          </p>
        </div>
        {admin ? null : (
          <p className="text-[13px] font-semibold text-muted">{statusLabel}</p>
        )}
      </div>
      <p className="mt-3 whitespace-pre-wrap text-[15px] leading-7 text-navy">
        {displayRequestMessage(request.message)}
      </p>
      {request.purchaseOrderStored ? (
        <a
          href={`/espace/demandes/bon/${request.id}`}
          className="mt-3 inline-flex text-[14px] font-semibold text-logo"
        >
          Voir le bon de commande
          {request.purchaseOrderName ? ` (${request.purchaseOrderName})` : ""}
        </a>
      ) : null}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <PrintSheetButton
          bodyClass="print-demande"
          pageMargin="0"
          label="Imprimer"
          sheetId={`demande-print-${request.id}`}
        />
        {actions}
      </div>
      <DemandeSheet
        id={`demande-print-${request.id}`}
        printOnly
        request={request}
        account={account}
      />
    </article>
  );
}
