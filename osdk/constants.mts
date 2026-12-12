export const REPO_FULL_NAME = "cloud-itonami/app-itonami-hakkou" as const;
export const ONTOLOGY_RID = "ri.ontology.main.ontology.cloud-itonami-hakkou-v1" as const;
export const ONTOLOGY_API_NAME = "cloudItonamiHakkou" as const;
export const ONTOLOGY_DISPLAY_NAME = "Hakkou Fermentation Pipeline Ontology" as const;

export const HAKKOU_ACTOR_DID = "did:web:hakkou.itonami.cloud" as const;
export const HAKKOU_ACTOR_ID = "hakkou" as const;
export const HAKKOU_ACTOR_NANOID = "h4kk0001" as const;
export const HAKKOU_ACTOR_GLYPH = "醗" as const;
export const HAKKOU_APP_ID = "cloud.itonami.hakkou" as const;
export const HAKKOU_STORE_ID = "network.itonami.hakkou" as const;
export const HAKKOU_STORAGE_KEY = "itonami.hakkou.v1" as const;

export const GREEN_CROSS_ADR = "ADR-2608130100" as const;
export const CREDENTIAL_CARDS_ADR = "ADR-0093" as const;
export const WRITE_TARGET_ADR = "ADR-2605203000" as const;
export const RESERVED_YATAVERSE_PORT = 8788 as const;

export const GREEN_CROSS_POLICY = {
  adr: GREEN_CROSS_ADR,
  credentialCardsAdr: CREDENTIAL_CARDS_ADR,
  failClosed: true,
  egressPermittedByDefault: false,
  zeroUnreviewedFallback: true,
  credentialStoragePlane: "host-or-vm-keystore-only",
  credentialsNeverInPromptsOrLogs: true,
  reservedYataversePort: RESERVED_YATAVERSE_PORT,
  port8788Touched: false,
  allowedOrgs: ["kotoba-lang", "com-junkawasaki", "cloud-itonami", "network-awai"] as const,
  excludedOrgs: ["mithril-lang"] as const,
  excludedRepos: ["kotoba-lang/hikari-baito-ludo"] as const,
} as const;

export const EXECUTION_MODES = ["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"] as const;
export type ExecutionMode = (typeof EXECUTION_MODES)[number];

export const EXECUTION_PLANES = ["awai-vm-linux", "21mbp-node24"] as const;
export type ExecutionPlane = (typeof EXECUTION_PLANES)[number];

export const GOVERNANCE_STATUSES = ["admitted", "passed", "recorded", "blocked"] as const;
export type GovernanceStatus = (typeof GOVERNANCE_STATUSES)[number];

export const BATCH_TYPES = ["sake", "miso", "koji", "vinegar"] as const;
export type BatchType = (typeof BATCH_TYPES)[number];

export const FERMENT_STATUSES = ["pending", "running", "done", "failed"] as const;
export type FermentStatus = (typeof FERMENT_STATUSES)[number];

export const VALID_FERMENT_TRANSITIONS: Record<FermentStatus, readonly FermentStatus[]> = {
  pending: ["running"],
  running: ["done", "failed"],
  done: [],
  failed: [],
};

export const FERMENT_INPUT_KINDS = ["text", "record", "stream"] as const;
export type FermentInputKind = (typeof FERMENT_INPUT_KINDS)[number];

export const FERMENT_OUTPUT_KINDS = [
  "summary",
  "embedding",
  "graph-fragment",
  "classification",
] as const;
export type FermentOutputKind = (typeof FERMENT_OUTPUT_KINDS)[number];

export const AUDIT_EVENT_KINDS = [
  "batch-registered",
  "ferment-started",
  "status-transition",
  "charter-gate-evaluated",
] as const;
export type AuditEventKind = (typeof AUDIT_EVENT_KINDS)[number];

export const GATE_VERDICTS = ["passed", "rejected"] as const;
export type GateVerdict = (typeof GATE_VERDICTS)[number];

export const HAKKOU_CHARTER_GATES = ["HK1", "HK2", "HK3", "HK4", "HK5", "HK6", "HK7"] as const;
export type HakkouCharterGateCode = (typeof HAKKOU_CHARTER_GATES)[number];

export const HAKKOU_CHARTER_GATE_RULES: Record<
  HakkouCharterGateCode,
  {
    readonly title: string;
    readonly adr: string;
    readonly invariant: string;
  }
> = {
  HK1: {
    title: "Irreversible One-Way Fermentation State Machine",
    adr: WRITE_TARGET_ADR,
    invariant:
      "Transitions strictly follow pending -> running -> done | failed; terminal states done and failed accept no outgoing transitions.",
  },
  HK2: {
    title: "Green-Cross Local-Only Zero-Egress Boundary",
    adr: GREEN_CROSS_ADR,
    invariant:
      "egressPermitted defaults to false, descriptor declares operations: [] and workers: [], shipped scripts contain zero network APIs, and zero unreviewed fallback exists.",
  },
  HK3: {
    title: "Credential Cards Keystore Isolation",
    adr: CREDENTIAL_CARDS_ADR,
    invariant:
      "Secrets and keys reside strictly in host/VM keystore and must never appear in OSDK properties, action parameters, prompts, or audit logs.",
  },
  HK4: {
    title: "Port 8788 Yataverse Isolation and Scope Guard",
    adr: GREEN_CROSS_ADR,
    invariant:
      "Reserved Yataverse OSDK port 8788 is never bound, restarted, or contacted by Hakkou; *.gftd.* hosts and excluded/external orgs fail closed.",
  },
  HK5: {
    title: "KOTOBA-159 Static Host-Info and Strict CSP",
    adr: "KOTOBA-159",
    invariant:
      "host-info.js is statically injected at build time matching tauri.conf.json identifier; UI makes zero Tauri IPC calls under strict CSP and single read-only allow-awai-host-info capability.",
  },
  HK6: {
    title: "Vendor Runtime Pin and Release Manifest Integrity",
    adr: "AWAI-3082",
    invariant:
      "Every vendored runtime file matches vendor/PINS.json SHA-256 digests and dist/release.json pins every shipped artifact.",
  },
  HK7: {
    title: "Bonsai Vascular Flow Isolation and Immutable CO2 Audit Trail",
    adr: WRITE_TARGET_ADR,
    invariant:
      "koke (glucose) -> hakkou (ferment) -> ki (ethanol) maintains strict per-app local storage isolation (crossAppDirectWritePermitted: false) and emits an immutable write-only CO2 audit trail.",
  },
};

export const HAKKOU_EXPECTED_COLLECTIONS = [
  "cloud.itonami.hakkou.batch",
  "cloud.itonami.hakkou.ferment",
] as const;

export const HAKKOU_EXPECTED_CSP_PREFIX =
  "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src ipc: http://ipc.localhost" as const;
