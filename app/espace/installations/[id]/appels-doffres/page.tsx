import Link from "next/link";
import { notFound } from "next/navigation";
import { InstallationCaption } from "@/components/app/InstallationCaption";
import { TenderStatusBadge } from "@/components/app/TenderStatusBadge";
import { specificationWorkType } from "@/lib/dossier";
import {
  getInstallationById,
  userCanViewInstallation,
} from "@/lib/installations";
import { requireGerance } from "@/lib/session";
import { listTendersForInstallation } from "@/lib/tenders";
import { formatDeadline, TENDER_STATUS_LABEL } from "@/lib/tenders-ui";

export default async function GeranceInstallationTendersPage({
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
  const tenders = await listTendersForInstallation(id);

  return (
    <div className="max-w-5xl">
      <p className="text-sm font-bold uppercase tracking-[0.16em] text-brand">
        Appel d’offres
      </p>
      <InstallationCaption
        as="h1"
        address={item.buildingAddress}
        reference={item.internalRef}
      />
      <p className="mt-2 text-[14px] text-muted">
        Consultations lancées sur cette installation.
      </p>
      <p className="mt-4">
        <Link
          href={`/espace/installations/${id}`}
          className="text-[14px] font-semibold text-logo"
        >
          Retour à la fiche
        </Link>
      </p>
      <div className="mt-8 overflow-x-auto rounded-2xl border border-line bg-white">
        <div className="grid min-w-[40rem] grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,0.8fr)]">
          <div className="col-span-3 grid grid-cols-subgrid items-center border-b border-line bg-soft py-3 text-[12px] font-semibold uppercase tracking-wide text-muted">
            <span className="truncate pl-4 pr-3">Type de travaux</span>
            <span className="truncate px-3">Échéance</span>
            <span className="truncate pr-4 pl-3">Statut</span>
          </div>
          {tenders.length ? (
            tenders.map((tender) => (
              <Link
                key={tender.id}
                href={`/espace/appels-doffres/${tender.id}`}
                className="col-span-3 grid grid-cols-subgrid items-center border-b border-line last:border-0 hover:bg-soft"
              >
                <span className="truncate py-3 pl-4 pr-3 text-[14px] text-navy">
                  {specificationWorkType(item.extraFields)}
                </span>
                <span className="truncate px-3 py-3 text-[14px] text-muted">
                  {formatDeadline(tender.deadline)}
                </span>
                <span className="flex items-center py-3 pr-4 pl-3">
                  <TenderStatusBadge
                    label={TENDER_STATUS_LABEL[tender.status] ?? tender.status}
                  />
                </span>
              </Link>
            ))
          ) : (
            <p className="col-span-3 px-4 py-8 text-[14px] text-muted">
              Aucun appel d’offres pour cette installation.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
