"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";

// Fiche A4 rapport final (impression PDF).

function inputClass(lined = true) {
  return `reception-input min-w-0 flex-1 border-0 bg-transparent pb-px text-[12px] font-bold text-navy outline-none ${
    lined ? "border-b border-solid border-[#8a96ad]" : ""
  }`;
}

function Field({
  label,
  value,
  onChange,
  className = "",
  lined = true,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
  lined?: boolean;
}) {
  return (
    <label className={`flex items-end gap-2 ${className}`}>
      <span className="w-[7.4rem] shrink-0 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted">
        {label}
      </span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={inputClass(lined)}
      />
    </label>
  );
}

function Block({
  title,
  children,
  className = "",
  titleLine = true,
  grow = false,
}: {
  title: string;
  children: ReactNode;
  className?: string;
  titleLine?: boolean;
  grow?: boolean;
}) {
  return (
    <section
      className={`rapport-block rounded-xl border border-solid border-[#c5cedd] px-3.5 py-2.5 ${
        grow ? "flex min-h-0 flex-1 flex-col" : "shrink-0"
      } ${className}`}
    >
      <h2
        className={`mb-2 pb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-logo ${
          titleLine ? "border-b border-solid border-[#c5cedd]" : ""
        }`}
      >
        {title}
      </h2>
      {children}
    </section>
  );
}

function Tick({
  on,
  onClick,
}: {
  on: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`size-[12px] shrink-0 appearance-none rounded-[2px] border border-black p-0 print:pointer-events-none ${
        on ? "bg-black" : "bg-transparent"
      }`}
    />
  );
}

function LinedArea({
  value,
  onChange,
  placeholder,
  minLines,
  grow = false,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minLines: number;
  grow?: boolean;
}) {
  const lineCount = Math.max(
    minLines,
    value.split("\n").length + 1,
    Math.ceil(value.length / 92) + 1,
  );

  return (
    <textarea
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      rows={lineCount}
      className={`mt-1 w-full resize-none border-0 bg-transparent p-0 text-[12px] leading-relaxed text-navy outline-none placeholder:text-muted ${
        grow ? "min-h-0 flex-1" : ""
      }`}
    />
  );
}

function withKg(value?: string | null) {
  const text = value?.trim() ?? "";
  if (!text) return "";
  if (/\bkg\b/i.test(text)) return text;
  return text.replace(/^(\d+(?:[.,]\d+)?)/, "$1 kg");
}

function formatLoadStops(load?: string | null, stops?: string | null) {
  return [withKg(load), stops?.trim()].filter(Boolean).join(" · ");
}

function todayDate() {
  return new Intl.DateTimeFormat("fr-CH", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date());
}

const DEFAULT_SYNTHESE =
  "L’ascenseur a été essayé en montée et en descente. Les arrêts, le nivelage aux paliers, les portes, les commandes, l’éclairage et le dispositif d’alarme ont été contrôlés. L’installation fonctionne correctement.";

type ReportState = {
  address: string;
  reference: string;
  installationNumber: string;
  elevatorType: string;
  manufacturer: string;
  loadStops: string;
  contractor: string;
  gerance: string;
  owner: string;
  date: string;
  signDate: string;
  lastName: string;
  firstName: string;
  synthese: string;
  retouches: string;
  workDone: number[];
  conclusion: string;
};

export type RapportPhoto = {
  id: string;
  originalName: string;
};

export function RapportFinalSheet({
  storageKey = "blank",
  address,
  reference,
  owner,
  gerance,
  contractor,
  manufacturer,
  installationNumber,
  elevatorType,
  ratedLoad,
  stopCount,
  photos = [],
}: {
  storageKey?: string;
  address?: string | null;
  reference?: string | null;
  owner?: string | null;
  gerance?: string | null;
  contractor?: string | null;
  manufacturer?: string | null;
  installationNumber?: string | null;
  elevatorType?: string | null;
  ratedLoad?: string | null;
  stopCount?: string | null;
  photos?: RapportPhoto[];
}) {
  const seeded = useMemo<ReportState>(
    () => ({
      address: address?.trim() || "",
      reference: reference?.trim() || "",
      installationNumber: installationNumber?.trim() || "",
      elevatorType: elevatorType?.trim() || "",
      manufacturer: manufacturer?.trim() || "",
      loadStops: formatLoadStops(ratedLoad, stopCount),
      contractor: contractor?.trim() || "",
      gerance: gerance?.trim() || "",
      owner: owner?.trim() || "",
      date: todayDate(),
      signDate: "",
      lastName: "",
      firstName: "",
      synthese: DEFAULT_SYNTHESE,
      retouches: "",
      workDone: [],
      conclusion: "",
    }),
    [
      address,
      contractor,
      elevatorType,
      gerance,
      installationNumber,
      manufacturer,
      owner,
      ratedLoad,
      reference,
      stopCount,
    ],
  );

  const [form, setForm] = useState<ReportState>(seeded);
  const [ready, setReady] = useState(false);
  const key = `vc-rapport-final:${storageKey}`;

  useEffect(() => {
    function read(name: string) {
      try {
        const raw = localStorage.getItem(name);
        if (!raw) return null;
        return JSON.parse(raw) as Partial<ReportState>;
      } catch {
        return null;
      }
    }
    const previous = read(`vc-rapport-final:v2:${storageKey}`);
    const original = read(key);
    const saved = { ...previous, ...original };
    if (!original && !previous) {
      setForm(seeded);
    } else {
      setForm({
        ...seeded,
        ...saved,
        synthese: saved.synthese?.trim() ? saved.synthese : DEFAULT_SYNTHESE,
        loadStops: saved.loadStops?.trim()
          ? withKg(saved.loadStops)
          : seeded.loadStops,
        retouches: saved.retouches ?? "",
        workDone: Array.isArray(saved.workDone) ? saved.workDone : [],
        conclusion: saved.conclusion ?? "",
        date: saved.date?.trim() || todayDate(),
        signDate: saved.signDate ?? "",
        lastName: saved.lastName ?? "",
        firstName: saved.firstName ?? "",
      });
    }
    setReady(true);
  }, [key, seeded, storageKey]);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(key, JSON.stringify(form));
  }, [form, key, ready]);

  function patch(partial: Partial<ReportState>) {
    setForm((current) => ({ ...current, ...partial }));
  }

  function toggleWork(index: number) {
    setForm((current) => ({
      ...current,
      workDone: current.workDone.includes(index)
        ? current.workDone.filter((item) => item !== index)
        : [...current.workDone, index],
    }));
  }

  const retouchLines = form.retouches
    .split("\n")
    .filter((line) => line.trim());

  function setRetouchLine(index: number, value: string) {
    const next = [...retouchLines];
    if (index < next.length) next[index] = value;
    else next.push(value);
    patch({
      retouches: next.filter((line) => line.trim()).join("\n"),
    });
  }

  return (
    <article className="rapport-sheet mx-auto w-[210mm] max-w-full bg-white text-[12px] leading-snug text-navy shadow-[0_12px_40px_rgba(7,29,68,0.08)] print:shadow-none">
      <div
        className={`rapport-page flex min-h-[297mm] flex-col justify-between p-[8mm] ${
          photos.length ? "rapport-has-photos" : ""
        }`}
      >
      <header className="flex shrink-0 items-center justify-between gap-4 border-b-2 border-navy pb-2.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/logo-transparent.png"
          alt="Vertical Conseil"
          className="h-16 w-auto"
        />
        <div className="flex flex-col items-center gap-1">
          <h1 className="text-[20px] font-semibold leading-tight">
            Rapport final
          </h1>
          <label className="inline-flex w-fit flex-col items-center rounded-full border border-solid border-navy/30 px-2.5 py-0.5">
            <span className="text-[7px] font-bold uppercase tracking-[0.18em] text-logo">
              Date
            </span>
            <input
              value={form.date}
              onChange={(event) => patch({ date: event.target.value })}
              size={Math.max(form.date.length, 8)}
              className="reception-input min-w-0 border-0 bg-transparent p-0 text-center text-[14px] font-semibold leading-tight text-navy outline-none"
            />
          </label>
        </div>
      </header>

      <Block title="Information" titleLine={false}>
        <div className="grid grid-cols-2 gap-x-5 gap-y-2">
          <Field
            label="Adresse"
            value={form.address}
            onChange={(value) => patch({ address: value })}
            className="col-span-2"
            lined={false}
          />
          <Field
            label="Référence"
            value={form.reference}
            onChange={(value) => patch({ reference: value })}
            lined={false}
          />
          <Field
            label="N° installation"
            value={form.installationNumber}
            onChange={(value) => patch({ installationNumber: value })}
            lined={false}
          />
          <Field
            label="Type"
            value={form.elevatorType}
            onChange={(value) => patch({ elevatorType: value })}
            lined={false}
          />
          <Field
            label="Marque"
            value={form.manufacturer}
            onChange={(value) => patch({ manufacturer: value })}
            lined={false}
          />
          <Field
            label="Charge / arrêts"
            value={form.loadStops}
            onChange={(value) => patch({ loadStops: value })}
            lined={false}
          />
          <Field
            label="Ascensoriste"
            value={form.contractor}
            onChange={(value) => patch({ contractor: value })}
            lined={false}
          />
          <Field
            label="Gérance"
            value={form.gerance}
            onChange={(value) => patch({ gerance: value })}
            lined={false}
          />
          <Field
            label="Propriétaire"
            value={form.owner}
            onChange={(value) => patch({ owner: value })}
            className="col-span-2"
            lined={false}
          />
        </div>
      </Block>

      <Block title="Condition de réception">
        <ul className="grid gap-1.5 text-[12px] leading-relaxed">
          <li>
            Le présent rapport constate l’état de l’installation à la date
            du rapport, à l’issue de la visite de réception.
          </li>
          <li>
            Les retouches et réserves restantes sont à la charge de
            l’ascensoriste. Elles doivent être levées dans un délai de{" "}
            <strong>30 jours</strong> dès la date du présent rapport.
          </li>
          <li>
            La levée des retouches est confirmée par la{" "}
            <strong>signature de l’ascensoriste</strong> ci-dessous.
          </li>
          <li>
            L’ascensoriste demeure seul responsable de la conformité de
            l’installation aux normes et prescriptions légales en vigueur,
            ainsi que de son annonce auprès des autorités compétentes,
            notamment de l’IFA/ASIT lorsque celle-ci est requise.
          </li>
        </ul>
      </Block>

      <Block title="Résultat des contrôles">
        <LinedArea
          value={form.synthese}
          onChange={(value) => patch({ synthese: value })}
          minLines={3}
        />
      </Block>

      <Block title="Retouche et travaux à corriger">
        <ul className="mt-1">
          {[...retouchLines, ""].map((line, index) => {
            const empty = !line.trim();
            return (
              <li
                key={index}
                className={`flex h-[22px] items-center gap-2 ${empty ? "print:hidden" : ""}`}
              >
                <Tick
                  on={form.workDone.includes(index)}
                  onClick={() => toggleWork(index)}
                />
                <input
                  value={line}
                  onChange={(event) =>
                    setRetouchLine(index, event.target.value)
                  }
                  placeholder={empty ? "Lister les retouches restantes…" : undefined}
                  className="reception-input h-[22px] min-w-0 flex-1 border-0 bg-transparent p-0 text-[12px] font-bold leading-[22px] text-navy outline-none placeholder:font-normal placeholder:text-muted"
                />
              </li>
            );
          })}
        </ul>
      </Block>

      <section className="rapport-sign rapport-block shrink-0 rounded-xl border border-solid border-[#c5cedd] px-3.5 py-2.5">
        <div className="grid grid-cols-3 gap-x-5">
          <label className="flex min-w-0 items-end gap-2">
            <span className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted">
              Date
            </span>
            <input
              value={form.signDate}
              onChange={(event) => patch({ signDate: event.target.value })}
              className={inputClass()}
            />
          </label>
          <label className="flex min-w-0 items-end gap-2">
            <span className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted">
              Nom
            </span>
            <input
              value={form.lastName}
              onChange={(event) => patch({ lastName: event.target.value })}
              className={inputClass()}
            />
          </label>
          <label className="flex min-w-0 items-end gap-2">
            <span className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted">
              Prénom
            </span>
            <input
              value={form.firstName}
              onChange={(event) => patch({ firstName: event.target.value })}
              className={inputClass()}
            />
          </label>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-x-8">
          <div className="flex min-h-[28mm] flex-col">
            <p className="border-b border-solid border-[#c5cedd] pb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-logo">
              Signature
            </p>
          </div>
          <div className="flex min-h-[28mm] flex-col">
            <p className="border-b border-solid border-[#c5cedd] pb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-logo">
              Timbre
            </p>
          </div>
        </div>
      </section>

      <p className="shrink-0 text-center text-[9px] text-muted">
        Vertical Conseil Sàrl · Rue du Molage 10b, 1860 Aigle ·
        info@vertical-conseil.ch
      </p>
      </div>

      {photos.length ? (
        <div className="rapport-photos-page flex min-h-[297mm] flex-col p-[8mm]">
        <Block title="Photos" className="rapport-photos" grow>
          <ul className="grid min-h-0 flex-1 grid-cols-3 gap-0.5">
            {photos.map((photo) => (
              <li
                key={photo.id}
                className="rapport-photo flex min-h-[42mm] items-center justify-center bg-white"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/espace/fichiers/${photo.id}`}
                  alt={photo.originalName}
                  className="max-h-full max-w-full object-contain"
                />
              </li>
            ))}
          </ul>
        </Block>
        </div>
      ) : null}
    </article>
  );
}

