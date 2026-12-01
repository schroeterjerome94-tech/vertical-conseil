"use client";

export function PrintSheetButton({
  bodyClass = "print-reception",
  label = "Imprimer en A4",
  pageMargin = "0",
  sheetId,
}: {
  bodyClass?: string;
  label?: string;
  pageMargin?: string;
  sheetId?: string;
}) {
  function printSheet() {
    const source = sheetId ? document.getElementById(sheetId) : null;
    if (sheetId && !source) return;

    document
      .querySelectorAll(".demande-sheet.is-printing")
      .forEach((el) => el.classList.remove("is-printing"));
    document.getElementById("demande-print-root")?.remove();

    let root: HTMLElement | null = null;
    if (source) {
      root = document.createElement("div");
      root.id = "demande-print-root";
      const clone = source.cloneNode(true) as HTMLElement;
      clone.id = "";
      clone.classList.remove("demande-sheet-print");
      clone.classList.add("is-printing");
      root.appendChild(clone);
      document.body.appendChild(root);
    }

    document.body.classList.add(bodyClass);
    source?.classList.add("is-printing");
    const previousTitle = document.title;
    document.title = "";
    const pageStyle = document.createElement("style");
    pageStyle.textContent = `@media print { @page { size: A4; margin: ${pageMargin}; } }`;
    document.head.appendChild(pageStyle);

    let cleaned = false;
    const media = window.matchMedia("print");
    const cleanup = () => {
      if (cleaned) return;
      if (media.matches) return;
      cleaned = true;
      document.body.classList.remove(bodyClass);
      source?.classList.remove("is-printing");
      root?.remove();
      document.title = previousTitle;
      pageStyle.remove();
      window.removeEventListener("afterprint", cleanup);
      media.removeEventListener("change", onMedia);
    };
    const onMedia = (event: MediaQueryListEvent) => {
      if (!event.matches) cleanup();
    };
    window.addEventListener("afterprint", cleanup);
    media.addEventListener("change", onMedia);
    window.setTimeout(() => {
      if (!media.matches) cleanup();
    }, 120000);
    window.print();
  }

  return (
    <button
      type="button"
      onClick={printSheet}
      className={
        sheetId
          ? "inline-flex h-10 items-center rounded-full bg-logo px-5 text-[13px] font-semibold text-white print:hidden"
          : "inline-flex h-11 items-center rounded-full bg-logo px-5 text-[14px] font-semibold text-white print:hidden"
      }
    >
      {label}
    </button>
  );
}
