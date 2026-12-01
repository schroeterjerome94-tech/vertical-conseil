import Link from "next/link";
import { notFound } from "next/navigation";
import { InstallationCaption } from "@/components/app/InstallationCaption";
import {
  getInstallationById,
  userCanViewInstallation,
} from "@/lib/installations";
import { parseExtraFields } from "@/lib/norms";
import { requireGerance } from "@/lib/session";

function formatDate(value?: string) {
  if (!value?.trim()) return "—";
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (iso) return `${iso[3]}.${iso[2]}.${iso[1]}`;
  return value;
}

export default async function GeranceMaintenancePage({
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
  const maintenance = parseExtraFields(item.extraFields).maintenance;
  const hasContent = Boolean(
    maintenance?.date?.trim() || maintenance?.notes?.trim(),
  );

  return (
    <div className="max-w-4xl">
      <p className="text-sm font-bold uppercase tracking-[0.16em] text-brand">
        Maintenance
      </p>
      <InstallationCaption
        as="h1"
        address={item.buildingAddress}
        reference={item.internalRef}
      />
      <p className="mt-2 text-[14px] text-muted">Consultation uniquement.</p>
      <p className="mt-4">
        <Link
          href={`/espace/installations/${id}`}
          className="text-[14px] font-semibold text-logo"
        >
          Retour à la fiche
        </Link>
      </p>
      {hasContent ? (
        <section className="mt-8 rounded-2xl border border-line bg-white p-6">
          <p className="text-[12px] font-semibold uppercase tracking-wide text-muted">
            Date
          </p>
          <p className="mt-1 text-[15px] text-navy">
            {formatDate(maintenance?.date)}
          </p>
          <p className="mt-4 text-[12px] font-semibold uppercase tracking-wide text-muted">
            Commentaire
          </p>
          <p className="mt-1 whitespace-pre-wrap text-[15px] text-navy">
            {maintenance?.notes?.trim() || "—"}
          </p>
        </section>
      ) : (
        <p className="mt-8 rounded-2xl border border-line bg-white px-5 py-8 text-[14px] text-muted">
          Aucune maintenance n’est encore enregistrée pour cette installation.
        </p>
      )}
    </div>
  );
}
