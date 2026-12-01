import Link from "next/link";
import { PrintSheetButton } from "@/components/app/PrintSheetButton";
import { ReceptionSheet } from "@/components/app/ReceptionSheet";
import { requireAdmin } from "@/lib/session";

export default async function BlankReceptionPage() {
  await requireAdmin();

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-brand">
            Réception à la remise
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-navy">
            Fiche de réception (vierge)
          </h1>
          <p className="mt-2 max-w-xl text-[14px] text-muted">
            Complétez à l’écran ce que vous pouvez, puis imprimez en A4. Les signatures restent à la main.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/espace/admin/installations"
            className="text-[14px] font-semibold text-logo"
          >
            Installations
          </Link>
          <PrintSheetButton />
        </div>
      </div>
      <ReceptionSheet />
    </div>
  );
}
