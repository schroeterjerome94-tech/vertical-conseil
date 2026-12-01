import Link from "next/link";
import { DemandeDocument } from "@/components/app/DemandeDocument";
import {
  ListFilters,
  UPDATED_SORT_FILTER,
} from "@/components/app/ListFilters";
import { DeleteRequestButton } from "@/components/app/DeleteRequestButton";
import { dateSortDirection } from "@/lib/list-sort";
import { listAllClientRequests } from "@/lib/requests";
import { requestAddressFromMessage } from "@/lib/requests-ui";
import { requireAdmin } from "@/lib/session";

export default async function AdminDemandesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; tri?: string | string[] }>;
}) {
  await requireAdmin();
  const { q, tri } = await searchParams;
  const query = q?.trim().toLowerCase() ?? "";
  const direction = dateSortDirection(tri);
  const requests = (await listAllClientRequests())
    .filter((item) => {
      if (!query) return true;
      return [
        item.account.email,
        item.account.organizationName,
        item.request.kind,
        item.request.message,
        requestAddressFromMessage(item.request.message),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query);
    })
    .sort(
      (a, b) =>
        (new Date(a.request.createdAt).getTime() -
          new Date(b.request.createdAt).getTime()) *
        direction,
    );

  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-semibold text-navy">Demandes</h1>
      <p className="mt-2 text-[15px] text-muted">
        Appels d’offres, audits, réparations et questions envoyés par les
        gérances.
      </p>
      <ListFilters
        q={q}
        placeholder="Recherche par société, e-mail ou adresse…"
        groups={[UPDATED_SORT_FILTER]}
        selected={{ tri }}
      />
      <div className="mt-6 grid gap-4">
        {requests.length ? (
          requests.map(({ request, account }) => (
            <DemandeDocument
              key={request.id}
              request={request}
              account={account}
              admin
              actions={
                <>
                  {request.installationId ? (
                    <Link
                      href={`/espace/admin/installations/${request.installationId}`}
                      className="inline-flex h-10 items-center rounded-full bg-logo px-5 text-[13px] font-semibold text-white"
                    >
                      Voir la fiche
                    </Link>
                  ) : (
                    <Link
                      href={`/espace/admin/installations/nouvelle?demande=${request.id}`}
                      className="inline-flex h-10 items-center rounded-full bg-logo px-5 text-[13px] font-semibold text-white"
                    >
                      Créer une fiche d’installation
                    </Link>
                  )}
                  <DeleteRequestButton id={request.id} />
                </>
              }
            />
          ))
        ) : (
          <p className="rounded-2xl border border-line bg-white p-6 text-[14px] text-muted">
            Aucune demande pour le moment.
          </p>
        )}
      </div>
    </div>
  );
}
