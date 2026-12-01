"use client";

import { useState, useTransition } from "react";
import { saveRapportPhotos } from "@/app/espace/admin/installations/document-actions";
import type { DocumentItem } from "./DocumentSection";
import { RapportFinalSheet, type RapportPhoto } from "./RapportFinalSheet";

export function RapportPhotoPicker({
  installationId,
  photos,
  selectedIds,
  sheet,
}: {
  installationId: string;
  photos: DocumentItem[];
  selectedIds: string[];
  sheet: Omit<Parameters<typeof RapportFinalSheet>[0], "photos">;
}) {
  const [chosen, setChosen] = useState<string[]>(selectedIds);
  const [, startTransition] = useTransition();

  function toggle(id: string) {
    const next = chosen.includes(id)
      ? chosen.filter((item) => item !== id)
      : [...chosen, id];
    setChosen(next);
    startTransition(() => {
      void saveRapportPhotos(installationId, next);
    });
  }

  const selectedPhotos: RapportPhoto[] = photos
    .filter((item) => chosen.includes(item.id))
    .map((item) => ({ id: item.id, originalName: item.originalName }));

  return (
    <>
      <RapportFinalSheet {...sheet} photos={selectedPhotos} />
      <section className="mx-auto mt-6 max-w-[210mm] rounded-2xl border border-line bg-white p-6 print:hidden">
        <h2 className="text-lg font-semibold text-navy">
          Photos de la fiche
        </h2>
        <p className="mt-1 text-[14px] text-muted">
          Cochez les photos de l’installation à faire figurer sur le rapport.
        </p>
        {photos.length ? (
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {photos.map((item) => {
              const on = chosen.includes(item.id);
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => toggle(item.id)}
                    className={`w-full overflow-hidden rounded-xl border text-left ${
                      on ? "border-logo ring-2 ring-logo/30" : "border-line"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/espace/fichiers/${item.id}`}
                      alt={item.originalName}
                      className="h-28 w-full object-cover"
                    />
                    <p className="flex items-center gap-2 px-2 py-1.5 text-[12px] font-semibold text-navy">
                      <span
                        className={`flex size-4 items-center justify-center rounded-[3px] border ${
                          on ? "border-logo bg-logo" : "border-navy/40"
                        }`}
                      >
                        {on ? (
                          <span className="block size-2 bg-white" />
                        ) : null}
                      </span>
                      <span className="min-w-0 truncate">{item.originalName}</span>
                    </p>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-5 text-[14px] text-muted">
            Aucune photo sur la fiche d’installation. Ajoutez-les d’abord sur
            la fiche, puis revenez ici.
          </p>
        )}
      </section>
    </>
  );
}
