"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";

type CheckMark = "ok" | "reserve" | "";

const CHECKS_LEFT = [
  "Fonctionnement montée / descente",
  "Arrêts et nivelage aux paliers",
  "Portes cabine",
  "Portes palières",
  "Éclairage cabine",
  "Éclairage gaine, fosse, local",
  "Commandes et indicateurs",
];

const CHECKS_RIGHT = [
  "Alarme / interphonie / téléalarme",
  "Tableau d’étages",
  "Propreté cabine, gaine et fosse",
  "Accès fosse et tête de gaine",
  "Signalétique et pictogrammes",
  "Clés remises",
  "Documents techniques remis",
];

const ALL_CHECKS = [...CHECKS_LEFT, ...CHECKS_RIGHT];
const TRAVAUX = ["Remplacement", "Modernisation", "Neuf", "Autre"] as const;
const DOCUMENTS = ["Notice", "Dossier / plans", "Conformité", "Contrat d’entretien"] as const;
const CONCLUSIONS = [
  "Réception sans réserve",
  "Réception avec réserves",
  "Réception reportée",
] as const;

type SheetState = {
  address: string;
  reference: string;
  installationNumber: string;
  elevatorType: string;
  manufacturer: string;
  loadStops: string;
  date: string;
  contractor: string;
  gerance: string;
  owner: string;
  travaux: string;
  checks: Record<string, CheckMark>;
  documents: string[];
  notes: string;
  conclusion: string;
};

function emptyChecks(): Record<string, CheckMark> {
  return Object.fromEntries(ALL_CHECKS.map((item) => [item, ""])) as Record<
    string,
    CheckMark
  >;
}

function inputClass() {
  return "reception-input min-w-0 flex-1 border-0 border-b border-solid border-[#8a96ad] bg-transparent pb-px text-[12px] font-bold text-navy outline-none";
}

function Field({
  label,
  value,
  onChange,
  className = "",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <label className={`flex items-end gap-2 ${className}`}>
      <span className="w-[7.4rem] shrink-0 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted">
        {label}
      </span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={inputClass()}
      />
    </label>
  );
}

function Block({
  title,
  children,
  grow,
}: {
  title: string;
  children: ReactNode;
  grow?: boolean;
}) {
  return (
    <section
      className={`rounded-lg border border-solid border-[#c5cedd] px-3.5 py-2.5 ${
        grow ? "flex min-h-0 flex-1 flex-col" : "shrink-0"
      }`}
    >
      <h2 className="mb-2 border-b border-solid border-[#c5cedd] pb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-logo">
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
      className="mx-auto flex size-[12px] items-center justify-center rounded-[2px] border border-navy/70 print:pointer-events-none"
    >
      {on ? <span className="block size-[7px] bg-navy" /> : null}
    </button>
  );
}

function CheckRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: CheckMark;
  onChange: (value: CheckMark) => void;
}) {
  return (
    <li className="grid grid-cols-[1fr_1.35rem_1.35rem] items-center gap-1 border-b border-solid border-[#c5cedd] py-1.5 last:border-0">
      <span>{label}</span>
      <Tick on={value === "ok"} onClick={() => onChange(value === "ok" ? "" : "ok")} />
      <Tick
        on={value === "reserve"}
        onClick={() => onChange(value === "reserve" ? "" : "reserve")}
      />
    </li>
  );
}

function Choice({
  label,
  on,
  onClick,
}: {
  label: string;
  on: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 print:pointer-events-none"
    >
      <span className="flex size-[12px] items-center justify-center rounded-[2px] border border-navy/70">
        {on ? <span className="block size-[7px] bg-navy" /> : null}
      </span>
      {label}
    </button>
  );
}

function SignBlock({ title }: { title: string }) {
  return (
    <div className="flex min-h-[7.2rem] flex-1 flex-col rounded-md border border-navy/20 p-2.5">
      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-logo">
        {title}
      </p>
      <p className="mt-auto pt-8 text-[10px] text-muted">Signature</p>
    </div>
  );
}

export function ReceptionSheet({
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
}) {
  const seeded = useMemo<SheetState>(
    () => ({
      address: address?.trim() || "",
      reference: reference?.trim() || "",
      installationNumber: installationNumber?.trim() || "",
      elevatorType: elevatorType?.trim() || "",
      manufacturer: manufacturer?.trim() || "",
      loadStops: [ratedLoad, stopCount].filter(Boolean).join(" · "),
      date: "",
      contractor: contractor?.trim() || "",
      gerance: gerance?.trim() || "",
      owner: owner?.trim() || "",
      travaux: "",
      checks: emptyChecks(),
      documents: [],
      notes: "",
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

  const [form, setForm] = useState<SheetState>(seeded);
  const [ready, setReady] = useState(false);
  const key = `vc-reception:${storageKey}`;

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) {
        setForm(seeded);
      } else {
        const saved = JSON.parse(raw) as Partial<SheetState>;
        setForm({
          ...seeded,
          ...saved,
          checks: { ...emptyChecks(), ...saved.checks },
          documents: saved.documents ?? [],
        });
      }
    } catch {
      setForm(seeded);
    }
    setReady(true);
  }, [key, seeded]);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(key, JSON.stringify(form));
  }, [form, key, ready]);

  function patch(partial: Partial<SheetState>) {
    setForm((current) => ({ ...current, ...partial }));
  }

  function toggleDocument(label: string) {
    setForm((current) => ({
      ...current,
      documents: current.documents.includes(label)
        ? current.documents.filter((item) => item !== label)
        : [...current.documents, label],
    }));
  }

  return (
    <article className="reception-sheet mx-auto flex w-[210mm] max-w-full flex-col gap-2.5 bg-white p-[8mm] text-[12px] leading-snug text-navy shadow-[0_12px_40px_rgba(7,29,68,0.08)] print:shadow-none">
      <header className="flex shrink-0 items-end justify-between gap-4 border-b-2 border-navy pb-2.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/logo-transparent.png"
          alt="Vertical Conseil"
          className="h-12 w-auto"
        />
        <h1 className="text-[20px] font-semibold leading-tight">
          Fiche de réception
        </h1>
      </header>

      <Block title="Installation">
        <div className="grid grid-cols-2 gap-x-5 gap-y-2">
          <Field
            label="Adresse"
            value={form.address}
            onChange={(value) => patch({ address: value })}
            className="col-span-2"
          />
          <Field
            label="Référence VC"
            value={form.reference}
            onChange={(value) => patch({ reference: value })}
          />
          <Field
            label="N° installation"
            value={form.installationNumber}
            onChange={(value) => patch({ installationNumber: value })}
          />
          <Field
            label="Type"
            value={form.elevatorType}
            onChange={(value) => patch({ elevatorType: value })}
          />
          <Field
            label="Marque"
            value={form.manufacturer}
            onChange={(value) => patch({ manufacturer: value })}
          />
          <Field
            label="Charge / arrêts"
            value={form.loadStops}
            onChange={(value) => patch({ loadStops: value })}
          />
          <Field
            label="Ascensoriste"
            value={form.contractor}
            onChange={(value) => patch({ contractor: value })}
          />
          <Field
            label="Gérance"
            value={form.gerance}
            onChange={(value) => patch({ gerance: value })}
          />
          <Field
            label="Propriétaire"
            value={form.owner}
            onChange={(value) => patch({ owner: value })}
            className="col-span-2"
          />
          <p className="col-span-2 flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-0.5">
            <span className="w-[7.4rem] shrink-0 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted">
              Travaux
            </span>
            {TRAVAUX.map((label) => (
              <Choice
                key={label}
                label={label}
                on={form.travaux === label}
                onClick={() =>
                  patch({ travaux: form.travaux === label ? "" : label })
                }
              />
            ))}
          </p>
        </div>
      </Block>

      <Block title="Contrôles sur place">
        <div className="grid grid-cols-2 gap-x-6">
          {[CHECKS_LEFT, CHECKS_RIGHT].map((items) => (
            <div key={items[0]}>
              <div className="mb-0.5 grid grid-cols-[1fr_1.35rem_1.35rem] gap-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-muted">
                <span />
                <span className="text-center">OK</span>
                <span className="text-center">Rés.</span>
              </div>
              <ul>
                {items.map((item) => (
                  <CheckRow
                    key={item}
                    label={item}
                    value={form.checks[item] ?? ""}
                    onChange={(value) =>
                      setForm((current) => ({
                        ...current,
                        checks: { ...current.checks, [item]: value },
                      }))
                    }
                  />
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-navy/10 pt-2 text-[11px]">
          <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted">
            Documents
          </span>
          {DOCUMENTS.map((label) => (
            <Choice
              key={label}
              label={label}
              on={form.documents.includes(label)}
              onClick={() => toggleDocument(label)}
            />
          ))}
        </p>
      </Block>

      <Block title="Observations et réserves" grow>
        <div className="reception-notes relative mt-1 min-h-[48mm] w-full flex-1">
          <div
            className="pointer-events-none absolute inset-0 overflow-hidden"
            aria-hidden
          >
            {Array.from({ length: 40 }, (_, index) => (
              <div
                key={index}
                className="h-[22px] border-b border-solid border-[#8a96ad]"
              />
            ))}
          </div>
          <textarea
            value={form.notes}
            onChange={(event) => patch({ notes: event.target.value })}
            className="relative z-[1] h-full min-h-full w-full resize-none border-0 bg-transparent p-0 text-[12px] font-bold leading-[22px] text-navy outline-none"
          />
        </div>
      </Block>

      <div className="grid shrink-0 grid-cols-3 gap-2">
        {CONCLUSIONS.map((label) => (
          <button
            key={label}
            type="button"
            onClick={() =>
              patch({ conclusion: form.conclusion === label ? "" : label })
            }
            className="flex items-center justify-center gap-2 rounded-md border border-navy/20 py-2.5 text-[12px] font-semibold print:pointer-events-none"
          >
            <span className="flex size-[13px] items-center justify-center rounded-[2px] border border-navy/70">
              {form.conclusion === label ? (
                <span className="block size-[7px] bg-navy" />
              ) : null}
            </span>
            {label}
          </button>
        ))}
      </div>

      <section className="flex shrink-0 flex-col gap-2">
        <label className="flex w-fit items-end gap-2">
          <span className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted">
            Date
          </span>
          <input
            value={form.date}
            onChange={(event) => patch({ date: event.target.value })}
            className="reception-input w-[7.5rem] border-0 border-b border-solid border-[#8a96ad] bg-transparent pb-px text-center text-[12px] font-bold text-navy outline-none"
          />
        </label>
        <div className="flex gap-2">
          <SignBlock title="Vertical Conseil" />
          <SignBlock title="Ascensoriste" />
          <SignBlock title="Gérance / propriétaire" />
        </div>
      </section>

      <p className="shrink-0 text-center text-[9px] text-muted">
        Vertical Conseil Sàrl · Rue du Molage 10b, 1860 Aigle ·
        info@vertical-conseil.ch
      </p>
    </article>
  );
}
