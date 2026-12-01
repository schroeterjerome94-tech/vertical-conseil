import Link from "next/link";
import { notFound } from "next/navigation";
import { AuditGeranceReport } from "@/components/app/AuditGeranceReport";
import { AuditInteractiveSummary } from "@/components/app/AuditInteractiveSummary";
import { InstallationCaption } from "@/components/app/InstallationCaption";
import { PrintSheetButton } from "@/components/app/PrintSheetButton";
import { filterDocumentsForRole, listDocuments } from "@/lib/documents";
import {
  getInstallationById,
  userCanViewInstallation,
} from "@/lib/installations";
import { displayAddress, displayReference } from "@/lib/installation-display";
import { parseAuditRecord } from "@/lib/audit-checklist";
import { parseExtraFields } from "@/lib/norms";
import { getAccountPlan, isPro } from "@/lib/plans";
import { requireGerance } from "@/lib/session";

export default async function GeranceAuditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { user } = await requireGerance();
  const { id } = await params;
  const allowed = await userCanViewInstallation(user.role, user.id, id);
  if (!allowed) notFound();
  const item = await getInstallationById(id);
  if (!item) notFound();
  const extra = parseExtraFields(item.extraFields);
  const [{ plan }, allDocuments] = await Promise.all([
    getAccountPlan(user.id),
    listDocuments(id),
  ]);
  const photos = filterDocumentsForRole(
    user.role,
    isPro(user.role, plan),
    allDocuments,
  ).filter(
    (doc) =>
      (doc.kind === "photo" || doc.kind === "reception") &&
      doc.mimeType.startsWith("image/"),
  );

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
            Rapport d’analyse de risque. Consultation uniquement.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={`/espace/installations/${id}`}
            className="text-[14px] font-semibold text-logo"
          >
            Retour à la fiche
          </Link>
          <PrintSheetButton
            bodyClass="print-audit-rapport"
            pageMargin="10mm"
            sheetId="audit-gerance"
            label="Imprimer le rapport"
          />
        </div>
      </div>
      <div className="mx-auto mb-6 max-w-4xl print:hidden">
        <AuditInteractiveSummary record={parseAuditRecord(extra.audit)} />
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
