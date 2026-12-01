"use client";

import { deleteRequest } from "@/app/espace/admin/demandes/actions";

export function DeleteRequestButton({ id }: { id: string }) {
  return (
    <form
      action={deleteRequest.bind(null, id)}
      onSubmit={(event) => {
        if (!confirm("Supprimer cette demande ?")) event.preventDefault();
      }}
      className="inline-flex"
    >
      <button
        type="submit"
        className="inline-flex h-10 items-center rounded-full border border-line px-5 text-[13px] font-semibold text-navy hover:border-brand"
      >
        Supprimer
      </button>
    </form>
  );
}
