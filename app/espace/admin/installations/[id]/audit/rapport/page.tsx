import Link from "next/link";
import { notFound } from "next/navigation";
import { AuditGeranceReport } from "@/components/app/AuditGeranceReport";
import { InstallationCaption } from "@/components/app/InstallationCaption";
import { PrintSheetButton } from "@/components/app/PrintSheetButton";
import { listDocuments } from "@/lib/documents";
import { getInstallationById } from "@/lib/installations";
import { displayAddress, displayReference } from "@/lib/installation-display";
import { parseExtraFields } from "@/lib/norms";
import { requireAdmin } from "@/lib/session";

export default async function AuditRapportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const item = await getInstallationById(id);
  if (!item) notFound();
  const extra = parseExtraFields(item.extraFields);
  const photos = (await listDocuments(id)).filter(
    (doc) =>
      (doc.kind === "photo" || doc.kind === "reception") &&
      doc.mimeType.startsWith("image/"),
  );

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-brand">
            Rapport gérance
          </p>
          <InstallationCaption
            as="h1"
            address={item.buildingAddress}
            reference={item.internalRef}
          />
          <p className="mt-2 max-w-xl text-[14px] text-muted">
            Document lisible pour la gérance : conclusion, points à traiter,
            commentaires et photos. Imprimez ou enregistrez en PDF.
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
            bodyClass="print-audit-rapport"
            pageMargin="10mm"
            sheetId="audit-gerance"
            label="Imprimer le rapport"
          />
        </div>
      </div>
      <AuditGeranceReport
        address={displayAddress(item)}
        reference={displayReference(item)}
        owner={item.ownerName ?? ""}
        gerance={item.propertyManagerName ?? ""}
        installationNumber={item.installationNumber ?? ""}
        elevatorType={item.elevatorType ?? ""}
        manufacturer={item.manufacturer ?? ""}
        audit={extra.audit}
        photos={photos.map((photo) => ({
          id: photo.id,
          originalName: photo.originalName,
        }))}
      />
    </div>
  );
}
