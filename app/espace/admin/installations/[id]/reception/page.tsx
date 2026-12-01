import Link from "next/link";
import { notFound } from "next/navigation";
import { InstallationCaption } from "@/components/app/InstallationCaption";
import { PrintSheetButton } from "@/components/app/PrintSheetButton";
import { ReceptionSheet } from "@/components/app/ReceptionSheet";
import { getInstallationById } from "@/lib/installations";
import { displayAddress, displayReference } from "@/lib/installation-display";
import { requireAdmin } from "@/lib/session";

export default async function InstallationReceptionPage({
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
            Réception
          </p>
          <InstallationCaption
            as="h1"
            address={item.buildingAddress}
            reference={item.internalRef}
          />
          <p className="mt-2 max-w-xl text-[14px] text-muted">
            Fiche préremplie. Complétez à l’écran, puis imprimez en A4. Les
            signatures restent à la main.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={`/espace/admin/installations/${id}`}
            className="text-[14px] font-semibold text-logo"
          >
            Retour à la fiche
          </Link>
          <PrintSheetButton />
        </div>
      </div>
      <ReceptionSheet
        storageKey={id}
        address={displayAddress(item)}
        reference={displayReference(item)}
        owner={item.ownerName}
        gerance={item.propertyManagerName}
        contractor={item.currentContractor}
        manufacturer={item.manufacturer}
        installationNumber={item.installationNumber}
        elevatorType={item.elevatorType}
        ratedLoad={item.ratedLoad}
        stopCount={item.stopCount}
      />
    </div>
  );
}
