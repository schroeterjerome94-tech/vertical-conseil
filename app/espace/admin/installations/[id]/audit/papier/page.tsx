import Link from "next/link";
import { notFound } from "next/navigation";
import { AuditBlankSheet } from "@/components/app/AuditBlankSheet";
import { InstallationCaption } from "@/components/app/InstallationCaption";
import { PrintSheetButton } from "@/components/app/PrintSheetButton";
import { getInstallationById } from "@/lib/installations";
import { displayAddress, displayReference } from "@/lib/installation-display";
import { requireAdmin } from "@/lib/session";

export default async function AuditPapierPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const item = await getInstallationById(id);
  if (!item) notFound();

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-brand">
            Check-list sur place
          </p>
          <InstallationCaption
            as="h1"
            address={item.buildingAddress}
            reference={item.internalRef}
          />
          <p className="mt-2 max-w-xl text-[14px] text-muted">
            Feuille vierge à imprimer. Cochez et écrivez à la main sur place,
            puis reportez le résultat dans l’audit à l’écran.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={`/espace/admin/installations/${id}/audit`}
            className="text-[14px] font-semibold text-logo"
          >
            Retour à l’audit
          </Link>
          <PrintSheetButton
            bodyClass="print-audit-blank"
            pageMargin="8mm"
            sheetId="audit-blank"
            label="Imprimer"
          />
        </div>
      </div>
      <AuditBlankSheet
        address={displayAddress(item)}
        reference={displayReference(item)}
        owner={item.ownerName ?? ""}
        gerance={item.propertyManagerName ?? ""}
        installationNumber={item.installationNumber ?? ""}
      />
    </div>
  );
}
