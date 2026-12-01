import { notFound } from "next/navigation";
import { InstallationDossierTabs } from "@/components/app/InstallationDossierTabs";
import { InstallationView } from "@/components/app/InstallationView";
import { InstallationMedia } from "@/components/app/InstallationMedia";
import { Photo360Prototype } from "@/components/app/Photo360Prototype";
import { auditHasContent, parseAuditRecord } from "@/lib/audit-checklist";
import { parseExtraFields } from "@/lib/norms";
import { isPhoto360Item } from "@/lib/photos";
import { filterDocumentsForRole, listDocuments } from "@/lib/documents";
import { getAccountPlan, isPro } from "@/lib/plans";
import { InstallationCaption } from "@/components/app/InstallationCaption";
import {
  getAssignedGeranceContacts,
  getInstallationById,
  userCanViewInstallation,
} from "@/lib/installations";
import { requireGerance } from "@/lib/session";
import { listTendersForInstallation } from "@/lib/tenders";

export default async function GeranceInstallationDetailPage({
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
  const [{ plan }, allDocuments, geranceContacts, tenders] = await Promise.all([
    getAccountPlan(user.id),
    listDocuments(id),
    getAssignedGeranceContacts(id),
    listTendersForInstallation(id),
  ]);
  const pro = isPro(user.role, plan);
  const documents = filterDocumentsForRole(user.role, pro, allDocuments);
  const photos360 = documents.filter(isPhoto360Item);
  const coverPhotoId = extra.coverPhotoId;
  const hasRepair = Boolean(
    extra.repair?.date?.trim() || extra.repair?.notes?.trim(),
  );
  const hasMaintenance = Boolean(
    extra.maintenance?.date?.trim() || extra.maintenance?.notes?.trim(),
  );
  const hasAudit = auditHasContent(parseAuditRecord(extra.audit));
  const hasKind = (kind: string) =>
    documents.some((document) => document.kind === kind);

  return (
    <div className="w-full min-w-0 max-w-4xl">
      <p className="text-sm font-bold uppercase tracking-[0.16em] text-brand">
        Fiche technique
      </p>
      <InstallationCaption
        as="h1"
        address={item.buildingAddress}
        reference={item.internalRef}
      />
      <p className="mt-2 text-[14px] text-muted">Consultation uniquement.</p>
      <div className="mt-8">
        <InstallationView item={item} geranceContacts={geranceContacts} />
      </div>

      <InstallationDossierTabs
        installationId={id}
        basePath={`/espace/installations/${id}`}
        tabs={[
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
          {
            id: "appels-doffres",
            label: "Appel d’offres",
            href: tenders[0]
              ? `/espace/appels-doffres/${tenders[0].id}`
              : `/espace/installations/${id}/appels-doffres`,
            mark: { type: "count", value: tenders.length },
          },
        ]}
      />

      {hasKind("photo") ? (
        <InstallationMedia
          installationId={id}
          documents={documents}
          canEdit={false}
          kinds={["photo"]}
          coverPhotoId={coverPhotoId}
          lockedKinds={pro ? [] : ["photo"]}
        />
      ) : null}
      {photos360.length ? (
        <Photo360Prototype photos={photos360} locked={!pro} />
      ) : null}
      {hasKind("video") ? (
        <InstallationMedia
          installationId={id}
          documents={documents}
          canEdit={false}
          kinds={["video"]}
          lockedKinds={pro ? [] : ["video"]}
        />
      ) : null}
      {hasKind("plan") ? (
        <InstallationMedia
          installationId={id}
          documents={documents}
          canEdit={false}
          kinds={["plan"]}
          lockedKinds={pro ? [] : ["plan"]}
        />
      ) : null}
      {hasKind("reception") ? (
        <InstallationMedia
          installationId={id}
          documents={documents}
          canEdit={false}
          storedKind="reception"
          kinds={["photo"]}
          heading="Réception et dossier"
          empty="Aucun fichier de réception pour le moment."
        />
      ) : null}
    </div>
  );
}
