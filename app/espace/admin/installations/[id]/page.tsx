import Link from "next/link";
import { notFound } from "next/navigation";
import { InstallationView } from "@/components/app/InstallationView";
import { InstallationDossierTabs } from "@/components/app/InstallationDossierTabs";
import { InstallationMedia } from "@/components/app/InstallationMedia";
import { Photo360Prototype } from "@/components/app/Photo360Prototype";
import { isPhoto360Item } from "@/lib/photos";
import { listDocuments } from "@/lib/documents";
import { InstallationCaption } from "@/components/app/InstallationCaption";
import {
  getAssignedGeranceContacts,
  getInstallationById,
} from "@/lib/installations";
import { auditHasContent, parseAuditRecord } from "@/lib/audit-checklist";
import { hasSpecification } from "@/lib/dossier";
import { parseExtraFields } from "@/lib/norms";
import { requireAdmin } from "@/lib/session";

export default async function AdminInstallationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const item = await getInstallationById(id);
  if (!item) notFound();
  const [documents, geranceContacts] = await Promise.all([
    listDocuments(id),
    getAssignedGeranceContacts(id),
  ]);
  const photos360 = documents.filter(isPhoto360Item);
  const mediaDocuments = documents.filter((item) => item.kind !== "reception");
  const extra = parseExtraFields(item.extraFields);
  const hasAudit = auditHasContent(parseAuditRecord(extra.audit));
  const hasRepair = Boolean(
    extra.repair?.date?.trim() || extra.repair?.notes?.trim(),
  );
  const hasMaintenance = Boolean(
    extra.maintenance?.date?.trim() || extra.maintenance?.notes?.trim(),
  );
  const hasCahier = hasSpecification(extra);

  return (
    <div className="w-full min-w-0 max-w-4xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-brand">
            Installation
          </p>
          <InstallationCaption
            as="h1"
            address={item.buildingAddress}
            reference={item.internalRef}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/espace/admin/installations/${id}/modifier`}
            className="inline-flex h-11 items-center rounded-full bg-logo px-5 text-[14px] font-semibold text-white"
          >
            Modifier
          </Link>
        </div>
      </div>

      <div className="mt-8">
        <InstallationView
          item={item}
          geranceContacts={geranceContacts}
        />
      </div>

      <InstallationDossierTabs
        installationId={id}
        tabs={[
          {
            id: "cahier-des-charges",
            label: "Cahier des charges",
            mark: hasCahier ? { type: "count", value: 1 } : undefined,
          },
          {
            id: "audit",
            label: "Audit",
            mark: hasAudit ? { type: "count", value: 1 } : undefined,
          },
          {
            id: "reparation",
            label: "Réparation",
            mark: hasRepair ? { type: "count", value: 1 } : undefined,
          },
          {
            id: "maintenance",
            label: "Maintenance",
            mark: hasMaintenance ? { type: "count", value: 1 } : undefined,
          },
        ]}
      />

      <Photo360Prototype
        photos={photos360}
        installationId={id}
        canEdit
      />
      <InstallationMedia
        installationId={id}
        documents={mediaDocuments}
        canEdit
        kinds={["video"]}
      />
      <InstallationMedia
        installationId={id}
        documents={mediaDocuments}
        canEdit
        kinds={["photo"]}
        coverPhotoId={parseExtraFields(item.extraFields).coverPhotoId}
      />
      <InstallationMedia
        installationId={id}
        documents={mediaDocuments}
        canEdit
        kinds={["plan"]}
      />
      <InstallationMedia
        installationId={id}
        documents={documents}
        canEdit
        storedKind="reception"
        kinds={["photo"]}
        heading="Réception et dossier"
        empty="Aucun fichier de réception pour le moment."
      >
        <div className="flex shrink-0 flex-wrap items-center gap-2 print:hidden">
          <Link
            href={`/espace/admin/installations/${id}/reception`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center rounded-full bg-logo px-4 text-[13px] font-semibold text-white"
          >
            Fiche de réception
          </Link>
          <Link
            href={`/espace/admin/installations/${id}/rapport-final`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center rounded-full border border-line px-4 text-[13px] font-semibold text-navy"
          >
            Rapport final
          </Link>
        </div>
      </InstallationMedia>
    </div>
  );
}
