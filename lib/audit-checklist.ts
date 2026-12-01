export type AuditEtat = "" | "ok" | "non";
export type AuditRisque = "" | "eleve" | "moyen" | "faible";
export type AuditConclusion = "" | "conforme" | "reserve" | "arret";
export type AuditSeverity = "none" | "ok" | "faible" | "moyen" | "eleve";

export type AuditCheck = {
  etat: AuditEtat;
  risque: AuditRisque;
  action: string;
};

export type AuditMesure = {
  point: string;
  immediate: boolean;
  temporaire: string;
  definitive: string;
};

export const AUDIT_SECTION_KEYS = ["A", "B", "C", "D"] as const;
export type AuditSectionKey = (typeof AUDIT_SECTION_KEYS)[number];

export type AuditRecord = {
  date: string;
  notes: string;
  commentaires: Record<AuditSectionKey, string>;
  checks: Record<string, AuditCheck>;
  mesures: AuditMesure[];
  conclusion: AuditConclusion;
  delaiMois: string;
};

export function auditSectionKey(group: string): AuditSectionKey {
  const letter = group.slice(0, 1);
  return AUDIT_SECTION_KEYS.includes(letter as AuditSectionKey)
    ? (letter as AuditSectionKey)
    : "A";
}

export const AUDIT_RISQUE_LABEL: Record<Exclude<AuditRisque, "">, string> = {
  eleve: "Élevé",
  moyen: "Moyen",
  faible: "Faible",
};

export const AUDIT_SEVERITY_LABEL: Record<AuditSeverity, string> = {
  none: "Non évalué",
  ok: "Conforme",
  faible: "Faible",
  moyen: "Moyen",
  eleve: "Élevé",
};

export const AUDIT_CONCLUSION_TEXT: Record<
  Exclude<AuditConclusion, "">,
  string
> = {
  conforme:
    "Installation conforme : l’ascenseur répond aux exigences de sécurité actuelles.",
  reserve:
    "Conforme sous réserve : l’ascenseur peut rester en service moyennant les mesures compensatoires temporaires et la planification des travaux.",
  arret:
    "Danger immédiat — mise à l’arrêt : l’appareil présente un risque élevé. Il est mis hors service ce jour dans l’attente des réparations.",
};

export const AUDIT_ITEMS = [
  {
    group: "A. Cabine et gaines (sécurité des usagers)",
    items: [
      {
        id: "A.1",
        label:
          "Porte de cabine : présence et bon fonctionnement d’un rideau lumineux ou cellule photoélectrique (évitement du choc).",
        risqueSiNon: "eleve" as AuditRisque,
      },
      {
        id: "A.2",
        label:
          "Dispositif de téléalarme : liaison bidirectionnelle 24h/24 fonctionnelle (norme EN 81-28) avec batterie de secours.",
        risqueSiNon: "eleve" as AuditRisque,
      },
      {
        id: "A.3",
        label:
          "Éclairage de secours : fonctionnement automatique en cabine en cas de coupure de courant.",
        risqueSiNon: "moyen" as AuditRisque,
      },
      {
        id: "A.4",
        label:
          "Parachutes et limiteur de vitesse : contrôle de l’état mécanique et efficacité du blocage en cas de survitesse.",
        risqueSiNon: "eleve" as AuditRisque,
      },
      {
        id: "A.5",
        label:
          "Précision d’arrêt au niveau : précision de nivelage (± 10 mm) pour éviter les risques de trébuchement.",
        risqueSiNon: "moyen" as AuditRisque,
      },
    ],
  },
  {
    group: "B. Portes palières (accès et verrouillage)",
    items: [
      {
        id: "B.1",
        label:
          "Verrouillage des portes : impossibilité d’ouvrir une porte palière si la cabine n’est pas présente (contacts de sécurité).",
        risqueSiNon: "eleve" as AuditRisque,
      },
      {
        id: "B.2",
        label:
          "Résistance des panneaux : portes et vitrages conformes aux chocs (évite la chute dans la gaine).",
        risqueSiNon: "eleve" as AuditRisque,
      },
      {
        id: "B.3",
        label:
          "Clé de déverrouillage d’urgence : accessibilité et présence de la clé réglementaire pour les secours.",
        risqueSiNon: "moyen" as AuditRisque,
      },
    ],
  },
  {
    group: "C. Local des machines et poulies (sécurité technique et électrique — ESTI)",
    items: [
      {
        id: "C.1",
        label:
          "Accès au local : accès sécurisé, verrouillé à clé, interdit au public, éclairé et sans encombrement.",
        risqueSiNon: "moyen" as AuditRisque,
      },
      {
        id: "C.2",
        label:
          "Protections des pièces en mouvement : présence de carters sur les poulies, câbles et limiteur (anti-pincement).",
        risqueSiNon: "moyen" as AuditRisque,
      },
      {
        id: "C.3",
        label:
          "Conformité électrique (ESTI) : mise à la terre, disjoncteurs identifiés, absence de fils dénudés ou de matériel obsolète.",
        risqueSiNon: "eleve" as AuditRisque,
      },
      {
        id: "C.4",
        label:
          "Protection contre l’incendie : présence d’un extincteur conforme (CO2) et gaine coupe-feu si exigé.",
        risqueSiNon: "moyen" as AuditRisque,
      },
    ],
  },
  {
    group: "D. Cuvette et toit de cabine (sécurité du personnel de maintenance / Suva)",
    items: [
      {
        id: "D.1",
        label:
          "Commandes d’inspection : fonctionnement parfait de la boîte à boutons sur le toit de cabine et du bouton « Stop ».",
        risqueSiNon: "eleve" as AuditRisque,
      },
      {
        id: "D.2",
        label:
          "Espaces de survie : volumes de sécurité préservés en cuvette et en toit de cabine pour le technicien.",
        risqueSiNon: "eleve" as AuditRisque,
      },
      {
        id: "D.3",
        label:
          "Garde-corps sur le toit : présence si l’espace entre le toit de cabine et la paroi de la gaine dépasse 30 cm.",
        risqueSiNon: "eleve" as AuditRisque,
      },
      {
        id: "D.4",
        label:
          "Éclairage de la gaine : luminosité suffisante tout au long de la gaine pour intervenir en sécurité.",
        risqueSiNon: "faible" as AuditRisque,
      },
    ],
  },
] as const;

export const AUDIT_ITEM_IDS = AUDIT_SECTIONS_IDS();

function AUDIT_SECTIONS_IDS() {
  return AUDIT_ITEMS.flatMap((section) => section.items.map((item) => item.id));
}

function emptyCheck(): AuditCheck {
  return { etat: "", risque: "", action: "" };
}

function emptyMesure(): AuditMesure {
  return {
    point: "",
    immediate: false,
    temporaire: "",
    definitive: "",
  };
}

function emptyCommentaires(): Record<AuditSectionKey, string> {
  return { A: "", B: "", C: "", D: "" };
}

export function emptyAuditRecord(): AuditRecord {
  return {
    date: "",
    notes: "",
    commentaires: emptyCommentaires(),
    checks: Object.fromEntries(AUDIT_ITEM_IDS.map((id) => [id, emptyCheck()])),
    mesures: [emptyMesure(), emptyMesure(), emptyMesure()],
    conclusion: "",
    delaiMois: "",
  };
}

export function parseAuditRecord(raw: unknown): AuditRecord {
  const base = emptyAuditRecord();
  if (!raw || typeof raw !== "object") return base;
  const value = raw as Partial<AuditRecord> & { notes?: string; date?: string };
  const checks = { ...base.checks };
  if (value.checks && typeof value.checks === "object") {
    for (const id of AUDIT_ITEM_IDS) {
      const row = value.checks[id];
      if (!row || typeof row !== "object") continue;
      const etat = row.etat === "ok" || row.etat === "non" ? row.etat : "";
      const risque =
        row.risque === "eleve" ||
        row.risque === "moyen" ||
        row.risque === "faible"
          ? row.risque
          : "";
      checks[id] = {
        etat,
        risque,
        action: String(row.action ?? ""),
      };
    }
  }
  const mesures = Array.isArray(value.mesures)
    ? value.mesures.slice(0, 6).map((row) => ({
        point: String(row?.point ?? ""),
        immediate: Boolean(row?.immediate),
        temporaire: String(row?.temporaire ?? ""),
        definitive: String(row?.definitive ?? ""),
      }))
    : base.mesures;
  while (mesures.length < 3) mesures.push(emptyMesure());
  const conclusion =
    value.conclusion === "conforme" ||
    value.conclusion === "reserve" ||
    value.conclusion === "arret"
      ? value.conclusion
      : "";
  const commentaires = emptyCommentaires();
  if (value.commentaires && typeof value.commentaires === "object") {
    for (const key of AUDIT_SECTION_KEYS) {
      commentaires[key] = String(
        (value.commentaires as Record<string, unknown>)[key] ?? "",
      );
    }
  }
  return {
    date: value.date ? String(value.date) : "",
    notes: value.notes ? String(value.notes) : "",
    commentaires,
    checks,
    mesures,
    conclusion,
    delaiMois: value.delaiMois ? String(value.delaiMois) : "",
  };
}

export function auditHasContent(record: AuditRecord) {
  if (record.date.trim() || record.notes.trim() || record.conclusion) {
    return true;
  }
  if (AUDIT_SECTION_KEYS.some((key) => record.commentaires[key]?.trim())) {
    return true;
  }
  return AUDIT_ITEM_IDS.some((id) => {
    const row = record.checks[id];
    return row?.etat || row?.action?.trim();
  });
}

const SEVERITY_RANK: Record<AuditSeverity, number> = {
  none: 0,
  ok: 1,
  faible: 2,
  moyen: 3,
  eleve: 4,
};

const DEFAULT_RISQUE: Record<string, AuditRisque> = Object.fromEntries(
  AUDIT_ITEMS.flatMap((section) =>
    section.items.map((item) => [item.id, item.risqueSiNon]),
  ),
);

export const AUDIT_SEVERITY_HEX: Record<AuditSeverity, string> = {
  none: "#c5cdd8",
  ok: "#079b5b",
  faible: "#079b5b",
  moyen: "#f27700",
  eleve: "#dc2626",
};

export function auditPointSeverity(
  record: AuditRecord | undefined | null,
  id: string,
): AuditSeverity {
  if (!record) return "none";
  const row = record.checks[id];
  if (!row?.etat) return "none";
  if (row.etat === "ok") return "ok";
  const risque =
    row.risque || DEFAULT_RISQUE[id] || ("moyen" as AuditRisque);
  if (risque === "eleve" || risque === "moyen" || risque === "faible") {
    return risque;
  }
  return "moyen";
}

export type AuditSummaryFilter = "all" | "non" | AuditSeverity;

export function auditMatchesFilter(
  record: AuditRecord | undefined | null,
  id: string,
  filter: AuditSummaryFilter,
) {
  const level = auditPointSeverity(record, id);
  if (filter === "all") return true;
  if (filter === "non") {
    return level === "eleve" || level === "moyen" || level === "faible";
  }
  return level === filter;
}

export function auditCounts(record: AuditRecord | undefined | null) {
  const counts = {
    total: AUDIT_ITEM_IDS.length,
    ok: 0,
    non: 0,
    none: 0,
    eleve: 0,
    moyen: 0,
    faible: 0,
  };
  for (const id of AUDIT_ITEM_IDS) {
    const level = auditPointSeverity(record, id);
    if (level === "none") counts.none += 1;
    else if (level === "ok") counts.ok += 1;
    else {
      counts.non += 1;
      counts[level] += 1;
    }
  }
  return counts;
}

export function parseCommissioningYear(value?: string | null) {
  const match = String(value ?? "").match(/\b(19|20)\d{2}\b/);
  if (!match) return null;
  const year = Number(match[0]);
  return year >= 1900 && year <= 2100 ? year : null;
}

export function installationEtat(input: {
  audit: unknown;
  commissioningYear?: string | null;
}): AuditSeverity {
  const record = parseAuditRecord(input.audit);
  if (auditHasContent(record)) return auditSeverity(record);
  const year = parseCommissioningYear(input.commissioningYear);
  const currentYear = new Date().getFullYear();
  if (year != null && year >= currentYear - 2) return "ok";
  return "none";
}

export function auditSeverity(record: AuditRecord | undefined | null): AuditSeverity {
  if (!record || !auditHasContent(record)) return "none";
  let worst: AuditSeverity =
    record.conclusion === "arret"
      ? "eleve"
      : record.conclusion === "reserve"
        ? "moyen"
        : "ok";
  for (const id of AUDIT_ITEM_IDS) {
    const row = record.checks[id];
    if (row?.etat !== "non") continue;
    const risque =
      row.risque || DEFAULT_RISQUE[id] || ("moyen" as AuditRisque);
    if (!risque) continue;
    if (SEVERITY_RANK[risque] > SEVERITY_RANK[worst]) {
      worst = risque;
    }
  }
  return worst;
}
