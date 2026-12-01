import Link from "next/link";
import { notFound } from "next/navigation";
import { AuditSheet } from "@/components/app/AuditSheet";
import { InstallationCaption } from "@/components/app/InstallationCaption";
import { PrintSheetButton } from "@/components/app/PrintSheetButton";
import { getInstallationById } from "@/lib/installations";
import { displayAddress, displayReference } from "@/lib/installation-display";
import { parseExtraFields } from "@/lib/norms";
import { requireAdmin } from "@/lib/session";

export default async function InstallationAuditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const item = await getInstallationById(id);
  if (!item) notFound();
  const extra = parseExtraFields(item.extraFields);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-brand">
            Audit
          </p>
          <InstallationCaption
            as="h1"
            address={item.buildingAddress}
            reference={item.internalRef}
          />
          <p className="mt-2 max-w-xl text-[14px] text-muted">
            Check-list SIA 370.080 / EN 81-80. Le résumé en haut se met à jour
            dès que vous cochez un point. Enregistrez pour garder.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={`/espace/admin/installations/${id}`}
            className="text-[14px] font-semibold text-logo"
          >
            Retour à la fiche
          </Link>
          <Link
            href={`/espace/admin/installations/${id}/audit/papier`}
            className="inline-flex h-10 items-center rounded-full border border-logo px-5 text-[13px] font-semibold text-logo"
          >
            Check-list sur place
          </Link>
          <Link
            href={`/espace/admin/installations/${id}/audit/rapport`}
            className="inline-flex h-10 items-center rounded-full bg-logo px-5 text-[13px] font-semibold text-white"
          >
            Rapport pour la gérance
          </Link>
          <PrintSheetButton bodyClass="print-audit" pageMargin="12mm" />
        </div>
      </div>
      <AuditSheet
        installationId={id}
        address={displayAddress(item)}
        reference={displayReference(item)}
        owner={item.ownerName ?? ""}
        gerance={item.propertyManagerName ?? ""}
        installationNumber={item.installationNumber ?? ""}
        initial={extra.audit}
      />
    </div>
  );
}
