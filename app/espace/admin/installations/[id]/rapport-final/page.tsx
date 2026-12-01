import Link from "next/link";
import { notFound } from "next/navigation";
import { InstallationCaption } from "@/components/app/InstallationCaption";
import { PrintSheetButton } from "@/components/app/PrintSheetButton";
import { RapportPhotoPicker } from "@/components/app/RapportPhotoPicker";
import { listDocuments } from "@/lib/documents";
import { getInstallationById } from "@/lib/installations";
import { displayAddress, displayReference } from "@/lib/installation-display";
import { parseExtraFields } from "@/lib/norms";
import { requireAdmin } from "@/lib/session";

export default async function InstallationRapportFinalPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const item = await getInstallationById(id);
  if (!item) notFound();
  const photos = (await listDocuments(id)).filter(
    (doc) =>
      (doc.kind === "photo" || doc.kind === "reception") &&
      doc.mimeType.startsWith("image/"),
  );
  const selectedIds = parseExtraFields(item.extraFields).rapportPhotoIds ?? [];

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-brand">
            Rapport final
          </p>
          <InstallationCaption
            as="h1"
            address={item.buildingAddress}
            reference={item.internalRef}
          />
          <p className="mt-2 max-w-xl text-[14px] text-muted">
            Choisissez les photos de la fiche, complétez le texte, puis
            imprimez en A4.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={`/espace/admin/installations/${id}`}
            className="text-[14px] font-semibold text-logo"
          >
            Retour à la fiche
          </Link>
          <PrintSheetButton bodyClass="print-rapport" pageMargin="0" />
        </div>
      </div>

      <RapportPhotoPicker
        installationId={id}
        photos={photos}
        selectedIds={selectedIds.filter((photoId) =>
          photos.some((item) => item.id === photoId),
        )}
        sheet={{
          storageKey: id,
          address: displayAddress(item),
          reference: displayReference(item),
          owner: item.ownerName,
          gerance: item.propertyManagerName,
          contractor: item.currentContractor,
          manufacturer: item.manufacturer,
          installationNumber: item.installationNumber,
          elevatorType: item.elevatorType,
          ratedLoad: item.ratedLoad,
          stopCount: item.stopCount,
        }}
      />
    </div>
  );
}
