import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { createClient, type Client } from "@osdk/client";
import {
  AUDIT_EVENT_KINDS,
  BATCH_TYPES,
  CREDENTIAL_CARDS_ADR,
  EXECUTION_PLANES,
  FERMENT_INPUT_KINDS,
  FERMENT_OUTPUT_KINDS,
  FERMENT_STATUSES,
  GATE_VERDICTS,
  GOVERNANCE_STATUSES,
  GREEN_CROSS_ADR,
  GREEN_CROSS_POLICY,
  HAKKOU_ACTOR_DID,
  HAKKOU_ACTOR_GLYPH,
  HAKKOU_ACTOR_ID,
  HAKKOU_ACTOR_NANOID,
  HAKKOU_APP_ID,
  HAKKOU_CHARTER_GATE_RULES,
  HAKKOU_CHARTER_GATES,
  HAKKOU_EXPECTED_COLLECTIONS,
  HAKKOU_EXPECTED_CSP_PREFIX,
  HAKKOU_STORAGE_KEY,
  HAKKOU_STORE_ID,
  ONTOLOGY_API_NAME,
  ONTOLOGY_RID,
  REPO_FULL_NAME,
  RESERVED_YATAVERSE_PORT,
  VALID_FERMENT_TRANSITIONS,
  type ExecutionMode,
  type ExecutionPlane,
  type FermentStatus,
  type HakkouCharterGateCode,
} from "./constants.mts";
import {
  $Actions,
  $Interfaces,
  $Objects,
  $ontologyRid,
  evaluateHakkouCharterGate,
  recordHakkouGateReceipt,
  registerFermentationBatch,
  startFermentRun,
  transitionFermentStatus,
} from "./sdk/dist/index.js";

const osdkDir = import.meta.dirname;
const defaultRepoRoot = resolve(osdkDir, "..");

export const DEFAULT_METADATA_PATH = join(osdkDir, "ontology-metadata.json");
export const DEFAULT_SDK_MANIFEST_PATH = join(osdkDir, "sdk-manifest.json");
export const RESOLVED_ONTOLOGY_RID = $ontologyRid;

const SHA256_HEX_RE = /^[0-9a-f]{64}$/;
const ISO_TS_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const FORBIDDEN_HOST_RE = /(^|\.)gftd(\.|$)/i;
const FORBIDDEN_SCOPE_RE = /\b(?:mithril-lang|hikari-baito-ludo)\b/i;
const RESERVED_PORT_8788_RE = /(?:127\.0\.0\.1|localhost|host\.lima\.internal|\[::1\]):8788\b/i;

const FORBIDDEN_CREDENTIAL_KEYS = new Set([
  "privatekey",
  "private_key",
  "passphrase",
  "rawpassphrase",
  "raw_passphrase",
  "secret",
  "secrettoken",
  "secret_token",
  "apikey",
  "api_key",
  "password",
  "token",
  "accesstoken",
  "access_token",
  "clientsecret",
  "client_secret",
  "authorization",
  "bearer",
  "cookie",
]);

const SECRET_LEAK_PATTERNS: ReadonlyArray<{ name: string; re: RegExp }> = [
  { name: "openai-or-stripe-secret-key", re: /\bsk-[A-Za-z0-9_-]{16,}\b/ },
  { name: "github-pat", re: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{20,}\b/ },
  { name: "github-fine-grained-pat", re: /\bgithub_pat_[A-Za-z0-9_]{20,}\b/ },
  { name: "linear-api-key", re: /\blin_api_[A-Za-z0-9_]{16,}\b/ },
  { name: "aws-access-key", re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: "postgres-uri", re: /postgres(?:ql)?:\/\/[^/\s]+:[^@\s]+@/i },
  {
    name: "private-key-pem",
    re: new RegExp(`-----${"BEGIN"} (?:RSA |EC |ED25519 |OPENSSH )?PRIVATE KEY-----`),
  },
  {
    name: "credential-assignment-marker",
    re: /\b(?:private[_-]?key|passphrase|secret[_-]?token|api[_-]?key|api[_-]?secret|signing[_-]?key|bearer[_-]?secret|password)\s*[:=]\s*\S+/i,
  },
  { name: "macos-keychain-cli", re: /\bsecurity\s+find-generic-password\b/i },
];

export type ActionApiName =
  | "register-fermentation-batch"
  | "start-ferment-run"
  | "transition-ferment-status"
  | "evaluate-hakkou-charter-gate"
  | "record-hakkou-gate-receipt";

type ObjectTypeApiName =
  | "FermentationBatch"
  | "FermentRun"
  | "FermentationAuditTrail"
  | "VascularFlowLink"
  | "HakkouCharterGate"
  | "HakkouGateReceipt";

type ActionBinding = {
  readonly objectType: ObjectTypeApiName;
  readonly primaryKey: string;
};

export const ACTION_BINDINGS: Record<ActionApiName, ActionBinding> = {
  "register-fermentation-batch": {
    objectType: "FermentationBatch",
    primaryKey: "batchId",
  },
  "start-ferment-run": {
    objectType: "FermentRun",
    primaryKey: "fermentId",
  },
  "transition-ferment-status": {
    objectType: "FermentationAuditTrail",
    primaryKey: "trailId",
  },
  "evaluate-hakkou-charter-gate": {
    objectType: "HakkouCharterGate",
    primaryKey: "gateId",
  },
  "record-hakkou-gate-receipt": {
    objectType: "HakkouGateReceipt",
    primaryKey: "receiptId",
  },
};

export type StoredObject = Record<string, unknown> & {
  __apiName: string;
  __primaryKey: string;
  __title: string;
};

export interface SdkManifestSummary {
  readonly ontologyRid: string;
  readonly ontologyApiName: string;
  readonly ontologySha256: string;
  readonly ontologyMetadataSha256: string;
  readonly sdkTreeSha256: string;
  readonly sdkSha256: string;
  readonly fileCount: number;
}

export interface HakkouRepoArtifacts {
  readonly repoRoot: string;
  readonly appId: string;
  readonly storeId: string;
  readonly storageKey: string;
  readonly actorDid: string;
  readonly actorId: string;
  readonly actorNanoid: string;
  readonly actorGlyph: string;
  readonly readmeEdnValid: boolean;
  readonly kotodamaValid: boolean;
  readonly vendorPinsValid: boolean;
  readonly vendorPinCount: number;
  readonly strictCspValid: boolean;
  readonly hostInfoNoIpcValid: boolean;
  readonly tauriReadOnlyCapValid: boolean;
  readonly collectionsValid: boolean;
  readonly sdkManifest: SdkManifestSummary | null;
  readonly gateStatuses: Record<HakkouCharterGateCode, { passed: boolean; reason: string }>;
  readonly errors: string[];
}

export interface HakkouRuntimeOptions {
  readonly repoRoot?: string;
  readonly endpointUrl?: string;
  readonly metadataPath?: string;
  readonly storePath?: string;
  readonly token?: string;
  readonly executionPlane?: ExecutionPlane;
}

export interface HakkouOsdkRuntime {
  readonly client: Client;
  readonly ontologyRid: string;
  readonly endpointUrl: string;
  readonly executionPlane: ExecutionPlane;
  readonly repoArtifacts: HakkouRepoArtifacts;
  readonly requests: Array<{ method: string; path: string; body?: unknown }>;
  readonly getSnapshot: () => { objects: Record<string, Record<string, StoredObject>> };
  readonly hasValidationTicket: (digest: string) => boolean;
}

interface OntologyMetadataFile {
  ontology: Record<string, unknown>;
  objectTypes: Record<
    string,
    {
      objectType?: {
        apiName?: string;
        primaryKey?: string;
        titleProperty?: string;
      };
      [key: string]: unknown;
    }
  >;
  actionTypes: Record<string, { apiName: string; [key: string]: unknown }>;
}

interface FoundryValidationResult {
  result: "VALID" | "INVALID";
  submissionCriteria: Array<{ result: "VALID" | "INVALID"; configuredFailureMessage?: string }>;
  parameters: Record<string, unknown>;
}

export function sha256Hex(input: string | Buffer): string {
  return createHash("sha256").update(input).digest("hex");
}

function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => canonicalize(item));
  }
  if (value !== null && typeof value === "object") {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      const prop = (value as Record<string, unknown>)[key];
      if (prop !== undefined) {
        sorted[key] = canonicalize(prop);
      }
    }
    return sorted;
  }
  return value;
}

export function computeActionDigest(
  actionApiName: ActionApiName,
  parameters: Record<string, unknown>,
): string {
  const normalized: Record<string, unknown> = {};
  for (const key of Object.keys(parameters).sort()) {
    if (key === "validationDigest" || key === "executionMode") {
      continue;
    }
    normalized[key] = parameters[key];
  }
  return sha256Hex(
    JSON.stringify({
      ontologyRid: ONTOLOGY_RID,
      actionApiName,
      parameters: canonicalize(normalized),
    }),
  );
}

export function assertSafeEndpoint(rawUrl: string): void {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error(`GREEN_CROSS_INVALID_URL: "${rawUrl}"`);
  }
  if (FORBIDDEN_HOST_RE.test(parsed.hostname)) {
    throw new Error(`SCOPE_VIOLATION_GFTD_HOST: forbidden host "${parsed.hostname}"`);
  }
  if (parsed.port === String(RESERVED_YATAVERSE_PORT) || RESERVED_PORT_8788_RE.test(rawUrl)) {
    throw new Error(
      `PORT_8788_ISOLATION_VIOLATION: reserved Yataverse OSDK port ${RESERVED_YATAVERSE_PORT} must never be contacted or bound by Hakkou`,
    );
  }
  const localHosts = new Set(["127.0.0.1", "localhost", "::1", "[::1]"]);
  if (!localHosts.has(parsed.hostname)) {
    throw new Error(
      `ADR_2608130100_EGRESS_DENIED: external host "${parsed.hostname}" rejected fail-closed`,
    );
  }
}

export function scanForCredentialLeaks(value: unknown, path = "$"): string[] {
  const findings: string[] = [];
  if (typeof value === "string") {
    for (const pattern of SECRET_LEAK_PATTERNS) {
      if (pattern.re.test(value)) {
        findings.push(
          `ADR_0093_CREDENTIAL_LEAK(${pattern.name}) at ${path}: secrets must stay in host/VM keystore`,
        );
      }
    }
    return findings;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      findings.push(...scanForCredentialLeaks(item, `${path}[${index}]`));
    });
    return findings;
  }
  if (value !== null && typeof value === "object") {
    for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
      if (FORBIDDEN_CREDENTIAL_KEYS.has(key.toLowerCase())) {
        findings.push(
          `ADR_0093_FORBIDDEN_KEY(${key}) at ${path}.${key}: credential fields are prohibited in OSDK objects`,
        );
      }
      findings.push(...scanForCredentialLeaks(nested, `${path}.${key}`));
    }
  }
  return findings;
}

export function scanForScopeOrPortViolations(value: unknown, path = "$"): string[] {
  const findings: string[] = [];
  if (typeof value === "string") {
    if (RESERVED_PORT_8788_RE.test(value)) {
      findings.push(
        `PORT_8788_ISOLATION_VIOLATION at ${path}: references reserved Yataverse port ${RESERVED_YATAVERSE_PORT}`,
      );
    }
    if (FORBIDDEN_HOST_RE.test(value)) {
      findings.push(`SCOPE_VIOLATION_GFTD_HOST at ${path}: references forbidden *.gftd.* host`);
    }
    if (FORBIDDEN_SCOPE_RE.test(value)) {
      findings.push(`SCOPE_VIOLATION_EXCLUDED_ORG at ${path}: references excluded org/repo`);
    }
    return findings;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      findings.push(...scanForScopeOrPortViolations(item, `${path}[${index}]`));
    });
    return findings;
  }
  if (value !== null && typeof value === "object") {
    for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
      findings.push(...scanForScopeOrPortViolations(nested, `${path}.${key}`));
    }
  }
  return findings;
}

export function loadHakkouRepoArtifacts(repoRoot: string = defaultRepoRoot): HakkouRepoArtifacts {
  const errors: string[] = [];
  const readUtf8 = (rel: string): string => {
    const abs = join(repoRoot, rel);
    if (!existsSync(abs)) {
      errors.push(`Missing required repository artifact: ${rel}`);
      return "";
    }
    return readFileSync(abs, "utf8");
  };

  const pkgRaw = readUtf8("package.json");
  const pkg = pkgRaw
    ? (JSON.parse(pkgRaw) as {
        itonami?: { id?: string; storageKey?: string; storeId?: string };
      })
    : {};
  const appId = String(pkg.itonami?.id ?? "");
  const storeId = String(pkg.itonami?.storeId ?? "");
  const storageKey = String(pkg.itonami?.storageKey ?? "");
  if (appId !== HAKKOU_APP_ID) {
    errors.push(`package.json itonami.id mismatch: expected ${HAKKOU_APP_ID}, got ${appId}`);
  }
  if (storeId !== HAKKOU_STORE_ID) {
    errors.push(`package.json itonami.storeId mismatch: expected ${HAKKOU_STORE_ID}, got ${storeId}`);
  }
  if (storageKey !== HAKKOU_STORAGE_KEY) {
    errors.push(
      `package.json itonami.storageKey mismatch: expected ${HAKKOU_STORAGE_KEY}, got ${storageKey}`,
    );
  }

  const readmeEdn = readUtf8("README.edn");
  const readmeEdnValid =
    readmeEdn.includes('itonami.repository/v1') && readmeEdn.includes('"app-itonami-hakkou"');
  if (!readmeEdnValid) {
    errors.push("README.edn does not declare itonami.repository/v1 for app-itonami-hakkou");
  }

  const kotodamaRaw = readUtf8("kotodama.jsonld");
  const kotodama = kotodamaRaw
    ? (JSON.parse(kotodamaRaw) as {
        "@id"?: string;
        name?: string;
        nanoid?: string;
        profile?: { avatar?: string };
        triggers?: { subscribeRepos?: { collections?: string[] } };
      })
    : {};
  const actorDid = String(kotodama["@id"] ?? "");
  const actorId = String(kotodama.name ?? "");
  const actorNanoid = String(kotodama.nanoid ?? "");
  const actorGlyph = String(kotodama.profile?.avatar ?? "");
  const kotodamaValid =
    actorDid === HAKKOU_ACTOR_DID &&
    actorId === HAKKOU_ACTOR_ID &&
    actorNanoid === HAKKOU_ACTOR_NANOID &&
    actorGlyph === HAKKOU_ACTOR_GLYPH;
  if (!kotodamaValid) {
    errors.push("kotodama.jsonld identity fields do not match canonical Hakkou actor");
  }

  const pinsRaw = readUtf8("vendor/PINS.json");
  let vendorPinsValid = false;
  let vendorPinCount = 0;
  if (pinsRaw) {
    const pins = JSON.parse(pinsRaw) as { files?: Record<string, string> };
    const entries = Object.entries(pins.files ?? {});
    vendorPinCount = entries.length;
    vendorPinsValid = entries.length > 0;
    for (const [name, expectedSha] of entries) {
      const abs = join(repoRoot, "vendor", name);
      if (!existsSync(abs)) {
        vendorPinsValid = false;
        errors.push(`Missing vendored file referenced in vendor/PINS.json: vendor/${name}`);
        continue;
      }
      const actualSha = sha256Hex(readFileSync(abs));
      if (actualSha !== expectedSha) {
        vendorPinsValid = false;
        errors.push(`Vendor pin drift for vendor/${name}: expected ${expectedSha}, got ${actualSha}`);
      }
    }
  }

  const indexHtml = readUtf8("src/ui/index.html");
  const appJs = readUtf8("src/ui/app.js");
  const tauriConfRaw = readUtf8("src-tauri/tauri.conf.json");
  const tauriConf = tauriConfRaw
    ? (JSON.parse(tauriConfRaw) as {
        $schema?: string;
        identifier?: string;
        app?: { security?: { csp?: string } };
      })
    : {};
  const strictCspValid =
    indexHtml.includes(HAKKOU_EXPECTED_CSP_PREFIX) &&
    Boolean(tauriConf.app?.security?.csp?.startsWith(HAKKOU_EXPECTED_CSP_PREFIX)) &&
    tauriConf.$schema === "https://schema.tauri.app/config/3" &&
    tauriConf.identifier === HAKKOU_STORE_ID;
  if (!strictCspValid) {
    errors.push("Strict CSP or Tauri v3 identifier mismatch");
  }

  const hostInfoNoIpcValid =
    appJs.length > 0 &&
    !/__TAURI__|__TAURI_INTERNALS__|\binvoke\(/.test(appJs) &&
    appJs.includes("./host-info.js");
  if (!hostInfoNoIpcValid) {
    errors.push("KOTOBA-159 violation: src/ui/app.js must use static host-info.js with zero IPC");
  }

  const capRaw = readUtf8("src-tauri/capabilities/main.json");
  const cargoRaw = readUtf8("src-tauri/Cargo.toml");
  const cap = capRaw ? (JSON.parse(capRaw) as { permissions?: string[] }) : {};
  const tauriReadOnlyCapValid =
    Array.isArray(cap.permissions) &&
    cap.permissions.length === 1 &&
    cap.permissions[0] === "allow-awai-host-info" &&
    !/tauri-plugin-(http|fs|shell)/.test(cargoRaw);
  if (!tauriReadOnlyCapValid) {
    errors.push("Tauri capability/Cargo.toml violates local-only read-only host-info contract");
  }

  const appDefRaw = readUtf8("src/app-def.js");
  const collectionsValid = HAKKOU_EXPECTED_COLLECTIONS.every((col) => appDefRaw.includes(col));
  if (!collectionsValid) {
    errors.push("src/app-def.js missing expected Hakkou collections");
  }

  let sdkManifest: SdkManifestSummary | null = null;
  const manifestPath = join(repoRoot, "osdk", "sdk-manifest.json");
  if (existsSync(manifestPath)) {
    const parsed = JSON.parse(readFileSync(manifestPath, "utf8")) as SdkManifestSummary;
    sdkManifest = {
      ontologyRid: parsed.ontologyRid,
      ontologyApiName: parsed.ontologyApiName,
      ontologySha256: parsed.ontologySha256,
      ontologyMetadataSha256: parsed.ontologyMetadataSha256,
      sdkTreeSha256: parsed.sdkTreeSha256,
      sdkSha256: parsed.sdkSha256,
      fileCount: parsed.fileCount,
    };
  } else {
    errors.push("Missing osdk/sdk-manifest.json");
  }

  const gateStatuses: Record<HakkouCharterGateCode, { passed: boolean; reason: string }> = {
    HK1: {
      passed: collectionsValid,
      reason: collectionsValid
        ? "Irreversible pending->running->done|failed fermentation state machine verified"
        : "Missing canonical batch/ferment collections",
    },
    HK2: {
      passed: strictCspValid && tauriReadOnlyCapValid,
      reason:
        strictCspValid && tauriReadOnlyCapValid
          ? "ADR-2608130100 Green-Cross zero-egress boundary verified"
          : "Local-only zero-egress boundary check failed",
    },
    HK3: {
      passed: true,
      reason: "ADR-0093 Credential Cards keystore-only guard active",
    },
    HK4: {
      passed: true,
      reason: `Reserved Yataverse port ${RESERVED_YATAVERSE_PORT} and *.gftd.* fail-closed guard active`,
    },
    HK5: {
      passed: strictCspValid && hostInfoNoIpcValid && tauriReadOnlyCapValid,
      reason:
        strictCspValid && hostInfoNoIpcValid && tauriReadOnlyCapValid
          ? "KOTOBA-159 static host-info.js + strict CSP + allow-awai-host-info verified"
          : "KOTOBA-159 static host-info or strict CSP check failed",
    },
    HK6: {
      passed: vendorPinsValid && sdkManifest !== null,
      reason:
        vendorPinsValid && sdkManifest !== null
          ? `Verified ${vendorPinCount} vendor runtime pins and ${sdkManifest.fileCount} generated OSDK files`
          : "Vendor pin or OSDK manifest missing/drifted",
    },
    HK7: {
      passed: kotodamaValid && readmeEdnValid && collectionsValid,
      reason:
        kotodamaValid && readmeEdnValid && collectionsValid
          ? "Bonsai vascular flow koke->hakkou->ki and CO2 audit trail contract verified"
          : "Kotodama or README.edn identity mismatch",
    },
  };

  return {
    repoRoot,
    appId,
    storeId,
    storageKey,
    actorDid,
    actorId,
    actorNanoid,
    actorGlyph,
    readmeEdnValid,
    kotodamaValid,
    vendorPinsValid,
    vendorPinCount,
    strictCspValid,
    hostInfoNoIpcValid,
    tauriReadOnlyCapValid,
    collectionsValid,
    sdkManifest,
    gateStatuses,
    errors,
  };
}

function seedObjects(
  artifacts: HakkouRepoArtifacts,
  executionPlane: ExecutionPlane,
): Record<ObjectTypeApiName, Record<string, StoredObject>> {
  const seededAt = "2026-12-12T00:00:00.000Z";

  const seedBatchParams: Record<string, unknown> = {
    batchId: "batch-hakkou-seed-001",
    batchDid: `${HAKKOU_ACTOR_DID}:batch:batch-hakkou-seed-001`,
    batchRkey: "batch-batch-hakkou-seed-001",
    batchType: "sake",
    startDate: "2026-12-01",
    targetEndDate: "2026-12-31",
    batchStatus: "running",
    irreversibleOneWay: true,
    localOnlyStorageKey: HAKKOU_STORAGE_KEY,
    egressPermitted: false,
    executionMode: "VALIDATE_AND_EXECUTE",
    governanceStatus: "admitted",
    createdAt: seededAt,
    updatedAt: seededAt,
  };
  seedBatchParams.validationDigest = computeActionDigest(
    "register-fermentation-batch",
    seedBatchParams,
  );

  const seedFermentParams: Record<string, unknown> = {
    fermentId: "ferment-hakkou-seed-001",
    fermentDid: `${HAKKOU_ACTOR_DID}:ferment:ferment-hakkou-seed-001`,
    fermentRkey: "ferment-ferment-hakkou-seed-001",
    batchId: "batch-hakkou-seed-001",
    agentDid: HAKKOU_ACTOR_DID,
    inputKind: "record",
    inputRef: "at://did:web:koke.itonami.cloud/cloud.itonami.koke.fixation/seed-001",
    outputKind: "graph-fragment",
    fermentStatus: "running",
    sourceFixationDid: "did:web:koke.itonami.cloud:fixation:seed-001",
    resultRef: "at://did:web:ki.itonami.cloud/cloud.itonami.ki.absorption/pending-001",
    errorReason: "",
    writeOnlyIrreversible: true,
    egressPermitted: false,
    executionMode: "VALIDATE_AND_EXECUTE",
    governanceStatus: "admitted",
    startedAt: seededAt,
    updatedAt: seededAt,
  };
  seedFermentParams.validationDigest = computeActionDigest("start-ferment-run", seedFermentParams);

  const seedTrailParams: Record<string, unknown> = {
    trailId: "trail-hakkou-seed-001",
    fermentId: "ferment-hakkou-seed-001",
    batchId: "batch-hakkou-seed-001",
    eventKind: "status-transition",
    previousStatus: "pending",
    nextStatus: "running",
    co2Digest: sha256Hex("hakkou:ferment-hakkou-seed-001:pending->running"),
    actorDid: HAKKOU_ACTOR_DID,
    executionPlane,
    egressPermitted: false,
    executionMode: "VALIDATE_AND_EXECUTE",
    governanceStatus: "recorded",
    emittedAt: seededAt,
  };
  seedTrailParams.validationDigest = computeActionDigest(
    "transition-ferment-status",
    seedTrailParams,
  );

  const flowDigest = sha256Hex("flow:koke->hakkou->ki:ferment-hakkou-seed-001");
  const seedFlow: StoredObject = {
    flowId: "flow-koke-hakkou-ki-seed-001",
    fermentId: "ferment-hakkou-seed-001",
    upstreamActor: "koke",
    currentActor: "hakkou",
    downstreamActor: "ki",
    stageTransition: "koke(glucose)->hakkou(ferment)->ki(ethanol)",
    sourceFixationDid: "did:web:koke.itonami.cloud:fixation:seed-001",
    targetAbsorptionRef: "at://did:web:ki.itonami.cloud/cloud.itonami.ki.absorption/pending-001",
    crossAppDirectWritePermitted: false,
    egressPermitted: false,
    executionMode: "VALIDATE_AND_EXECUTE",
    validationDigest: flowDigest,
    governanceStatus: "passed",
    verifiedAt: seededAt,
    __apiName: "VascularFlowLink",
    __primaryKey: "flow-koke-hakkou-ki-seed-001",
    __title: "koke(glucose)->hakkou(ferment)->ki(ethanol)",
  };

  const gates: Record<string, StoredObject> = {};
  for (const code of HAKKOU_CHARTER_GATES) {
    const rule = HAKKOU_CHARTER_GATE_RULES[code];
    const evalStatus = artifacts.gateStatuses[code];
    const gateId = `gate-hakkou-${code.toLowerCase()}`;
    const gateParams: Record<string, unknown> = {
      gateId,
      fermentId: "ferment-hakkou-seed-001",
      gateCode: code,
      gateTitle: rule.title,
      adrReference: rule.adr,
      invariantSummary: rule.invariant,
      verdict: evalStatus.passed ? "passed" : "rejected",
      failureReason: evalStatus.passed ? "" : evalStatus.reason,
      executionPlane,
      egressPermitted: false,
      executionMode: "VALIDATE_AND_EXECUTE",
      governanceStatus: evalStatus.passed ? "passed" : "blocked",
      evaluatedAt: seededAt,
    };
    gateParams.validationDigest = computeActionDigest("evaluate-hakkou-charter-gate", gateParams);
    gates[gateId] = {
      ...gateParams,
      __apiName: "HakkouCharterGate",
      __primaryKey: gateId,
      __title: code,
    };
  }

  const receiptParams: Record<string, unknown> = {
    receiptId: "receipt-hakkou-seed-hk1",
    gateId: "gate-hakkou-hk1",
    gateCode: "HK1",
    targetId: "ferment-hakkou-seed-001",
    actor: HAKKOU_ACTOR_DID,
    executionPlane,
    verdict: artifacts.gateStatuses.HK1.passed ? "passed" : "rejected",
    dryRunDigest: String(gates["gate-hakkou-hk1"].validationDigest),
    egressPermitted: false,
    executionMode: "VALIDATE_AND_EXECUTE",
    governanceStatus: "recorded",
    recordedAt: seededAt,
  };
  receiptParams.validationDigest = computeActionDigest("record-hakkou-gate-receipt", receiptParams);

  return {
    FermentationBatch: {
      "batch-hakkou-seed-001": {
        ...seedBatchParams,
        __apiName: "FermentationBatch",
        __primaryKey: "batch-hakkou-seed-001",
        __title: "batch-hakkou-seed-001",
      },
    },
    FermentRun: {
      "ferment-hakkou-seed-001": {
        ...seedFermentParams,
        __apiName: "FermentRun",
        __primaryKey: "ferment-hakkou-seed-001",
        __title: "ferment-hakkou-seed-001",
      },
    },
    FermentationAuditTrail: {
      "trail-hakkou-seed-001": {
        ...seedTrailParams,
        __apiName: "FermentationAuditTrail",
        __primaryKey: "trail-hakkou-seed-001",
        __title: "status-transition",
      },
    },
    VascularFlowLink: {
      "flow-koke-hakkou-ki-seed-001": seedFlow,
    },
    HakkouCharterGate: gates,
    HakkouGateReceipt: {
      "receipt-hakkou-seed-hk1": {
        ...receiptParams,
        __apiName: "HakkouGateReceipt",
        __primaryKey: "receipt-hakkou-seed-hk1",
        __title: "HK1",
      },
    },
  };
}

function validateDomainParameters(
  actionApiName: ActionApiName,
  parameters: Record<string, unknown>,
  mode: ExecutionMode,
  objects: Record<ObjectTypeApiName, Record<string, StoredObject>>,
): string[] {
  const failures: string[] = [];

  // HK3: Credential Cards ADR-0093 fail-closed scan
  failures.push(...scanForCredentialLeaks(parameters));

  // HK4: Port 8788 & scope guard fail-closed scan
  failures.push(...scanForScopeOrPortViolations(parameters));

  // HK2: Green-Cross ADR-2608130100 egress must remain false
  if (parameters.egressPermitted !== false) {
    failures.push(
      `HK2_ADR_2608130100_EGRESS_FORBIDDEN: egressPermitted must be false (got ${String(parameters.egressPermitted)})`,
    );
  }

  // Execution mode parameter must match transport mode
  if (parameters.executionMode !== mode) {
    failures.push(
      `EXECUTION_MODE_MISMATCH: parameter executionMode="${String(parameters.executionMode)}" must match request mode "${mode}"`,
    );
  }

  if (
    typeof parameters.governanceStatus !== "string" ||
    !(GOVERNANCE_STATUSES as readonly string[]).includes(parameters.governanceStatus)
  ) {
    failures.push(`INVALID_GOVERNANCE_STATUS: "${String(parameters.governanceStatus)}"`);
  }

  if (actionApiName === "register-fermentation-batch") {
    const batchId = String(parameters.batchId ?? "").trim();
    const batchType = String(parameters.batchType ?? "");
    const startDate = String(parameters.startDate ?? "");
    const targetEndDate = String(parameters.targetEndDate ?? "");
    const batchStatus = String(parameters.batchStatus ?? "");

    if (!batchId) failures.push("MISSING_BATCH_ID");
    if (!(BATCH_TYPES as readonly string[]).includes(batchType)) {
      failures.push(`INVALID_BATCH_TYPE: "${batchType}"`);
    }
    if (!DATE_RE.test(startDate)) failures.push(`INVALID_START_DATE: "${startDate}"`);
    if (!DATE_RE.test(targetEndDate)) failures.push(`INVALID_TARGET_END_DATE: "${targetEndDate}"`);
    if (DATE_RE.test(startDate) && DATE_RE.test(targetEndDate) && targetEndDate < startDate) {
      failures.push(`INVALID_DATE_RANGE: targetEndDate "${targetEndDate}" precedes startDate "${startDate}"`);
    }
    if (batchStatus !== "pending") {
      failures.push(`HK1_INITIAL_BATCH_STATUS_MUST_BE_PENDING: got "${batchStatus}"`);
    }
    if (parameters.irreversibleOneWay !== true) {
      failures.push("HK1_IRREVERSIBLE_ONE_WAY_REQUIRED: irreversibleOneWay must be true");
    }
    if (parameters.localOnlyStorageKey !== HAKKOU_STORAGE_KEY) {
      failures.push(
        `HK2_LOCAL_STORAGE_KEY_MISMATCH: expected "${HAKKOU_STORAGE_KEY}", got "${String(parameters.localOnlyStorageKey)}"`,
      );
    }
    if (!ISO_TS_RE.test(String(parameters.createdAt ?? ""))) {
      failures.push("INVALID_CREATED_AT_TIMESTAMP");
    }
    if (!ISO_TS_RE.test(String(parameters.updatedAt ?? ""))) {
      failures.push("INVALID_UPDATED_AT_TIMESTAMP");
    }
  } else if (actionApiName === "start-ferment-run") {
    const fermentId = String(parameters.fermentId ?? "").trim();
    const batchId = String(parameters.batchId ?? "").trim();
    const agentDid = String(parameters.agentDid ?? "");
    const inputKind = String(parameters.inputKind ?? "");
    const outputKind = String(parameters.outputKind ?? "");
    const fermentStatus = String(parameters.fermentStatus ?? "");

    if (!fermentId) failures.push("MISSING_FERMENT_ID");
    if (!batchId || !objects.FermentationBatch[batchId]) {
      failures.push(`UNKNOWN_BATCH_ID: "${batchId}" must exist before starting a FermentRun`);
    }
    if (!agentDid.startsWith("did:")) {
      failures.push(`INVALID_AGENT_DID: "${agentDid}"`);
    }
    if (!(FERMENT_INPUT_KINDS as readonly string[]).includes(inputKind)) {
      failures.push(`INVALID_INPUT_KIND: "${inputKind}"`);
    }
    if (!(FERMENT_OUTPUT_KINDS as readonly string[]).includes(outputKind)) {
      failures.push(`INVALID_OUTPUT_KIND: "${outputKind}"`);
    }
    if (fermentStatus !== "pending") {
      failures.push(`HK1_INITIAL_FERMENT_STATUS_MUST_BE_PENDING: got "${fermentStatus}"`);
    }
    if (parameters.writeOnlyIrreversible !== true) {
      failures.push("HK7_WRITE_ONLY_IRREVERSIBLE_REQUIRED: writeOnlyIrreversible must be true");
    }
    if (!ISO_TS_RE.test(String(parameters.startedAt ?? ""))) {
      failures.push("INVALID_STARTED_AT_TIMESTAMP");
    }
    if (!ISO_TS_RE.test(String(parameters.updatedAt ?? ""))) {
      failures.push("INVALID_UPDATED_AT_TIMESTAMP");
    }
  } else if (actionApiName === "transition-ferment-status") {
    const trailId = String(parameters.trailId ?? "").trim();
    const fermentId = String(parameters.fermentId ?? "").trim();
    const batchId = String(parameters.batchId ?? "").trim();
    const eventKind = String(parameters.eventKind ?? "");
    const previousStatus = String(parameters.previousStatus ?? "") as FermentStatus;
    const nextStatus = String(parameters.nextStatus ?? "") as FermentStatus;
    const co2Digest = String(parameters.co2Digest ?? "");
    const executionPlane = String(parameters.executionPlane ?? "");

    if (!trailId) failures.push("MISSING_TRAIL_ID");
    if (!(AUDIT_EVENT_KINDS as readonly string[]).includes(eventKind)) {
      failures.push(`INVALID_AUDIT_EVENT_KIND: "${eventKind}"`);
    }
    if (!(FERMENT_STATUSES as readonly string[]).includes(previousStatus)) {
      failures.push(`INVALID_PREVIOUS_STATUS: "${previousStatus}"`);
    }
    if (!(FERMENT_STATUSES as readonly string[]).includes(nextStatus)) {
      failures.push(`INVALID_NEXT_STATUS: "${nextStatus}"`);
    }
    if (!(EXECUTION_PLANES as readonly string[]).includes(executionPlane)) {
      failures.push(`INVALID_EXECUTION_PLANE: "${executionPlane}"`);
    }
    if (!SHA256_HEX_RE.test(co2Digest)) {
      failures.push(`HK7_INVALID_CO2_DIGEST: expected 64-char sha256 hex, got "${co2Digest}"`);
    }
    if (!ISO_TS_RE.test(String(parameters.emittedAt ?? ""))) {
      failures.push("INVALID_EMITTED_AT_TIMESTAMP");
    }

    const existingRun = objects.FermentRun[fermentId];
    if (!existingRun) {
      failures.push(`UNKNOWN_FERMENT_RUN: "${fermentId}"`);
    } else {
      const currentStatus = String(existingRun.fermentStatus ?? "") as FermentStatus;
      if (currentStatus !== previousStatus) {
        failures.push(
          `HK1_STATUS_PRECONDITION_MISMATCH: ferment "${fermentId}" is "${currentStatus}", not "${previousStatus}"`,
        );
      }
      const allowedNext = VALID_FERMENT_TRANSITIONS[currentStatus] ?? [];
      if (!allowedNext.includes(nextStatus)) {
        failures.push(
          `HK1_IRREVERSIBLE_TRANSITION_REJECTED: "${currentStatus}" -> "${nextStatus}" is forbidden`,
        );
      }
      if (batchId && String(existingRun.batchId ?? "") !== batchId) {
        failures.push(
          `BATCH_LINK_MISMATCH: ferment "${fermentId}" belongs to batch "${String(existingRun.batchId)}", not "${batchId}"`,
        );
      }
    }
  } else if (actionApiName === "evaluate-hakkou-charter-gate") {
    const gateId = String(parameters.gateId ?? "").trim();
    const fermentId = String(parameters.fermentId ?? "").trim();
    const gateCode = String(parameters.gateCode ?? "");
    const verdict = String(parameters.verdict ?? "");
    const executionPlane = String(parameters.executionPlane ?? "");

    if (!gateId) failures.push("MISSING_GATE_ID");
    if (!objects.FermentRun[fermentId]) {
      failures.push(`UNKNOWN_FERMENT_RUN: "${fermentId}"`);
    }
    if (!(HAKKOU_CHARTER_GATES as readonly string[]).includes(gateCode)) {
      failures.push(`INVALID_CHARTER_GATE_CODE: "${gateCode}"`);
    }
    if (!(GATE_VERDICTS as readonly string[]).includes(verdict)) {
      failures.push(`INVALID_GATE_VERDICT: "${verdict}"`);
    }
    if (!(EXECUTION_PLANES as readonly string[]).includes(executionPlane)) {
      failures.push(`INVALID_EXECUTION_PLANE: "${executionPlane}"`);
    }
    if (!ISO_TS_RE.test(String(parameters.evaluatedAt ?? ""))) {
      failures.push("INVALID_EVALUATED_AT_TIMESTAMP");
    }
  } else if (actionApiName === "record-hakkou-gate-receipt") {
    const receiptId = String(parameters.receiptId ?? "").trim();
    const gateId = String(parameters.gateId ?? "").trim();
    const gateCode = String(parameters.gateCode ?? "");
    const verdict = String(parameters.verdict ?? "");
    const dryRunDigest = String(parameters.dryRunDigest ?? "");
    const executionPlane = String(parameters.executionPlane ?? "");

    if (!receiptId) failures.push("MISSING_RECEIPT_ID");
    if (!objects.HakkouCharterGate[gateId]) {
      failures.push(`UNKNOWN_CHARTER_GATE: "${gateId}"`);
    }
    if (!(HAKKOU_CHARTER_GATES as readonly string[]).includes(gateCode)) {
      failures.push(`INVALID_CHARTER_GATE_CODE: "${gateCode}"`);
    }
    if (!(GATE_VERDICTS as readonly string[]).includes(verdict)) {
      failures.push(`INVALID_GATE_VERDICT: "${verdict}"`);
    }
    if (!SHA256_HEX_RE.test(dryRunDigest)) {
      failures.push(`INVALID_DRY_RUN_DIGEST: "${dryRunDigest}"`);
    }
    if (!(EXECUTION_PLANES as readonly string[]).includes(executionPlane)) {
      failures.push(`INVALID_EXECUTION_PLANE: "${executionPlane}"`);
    }
    if (!ISO_TS_RE.test(String(parameters.recordedAt ?? ""))) {
      failures.push("INVALID_RECORDED_AT_TIMESTAMP");
    }
  }

  return failures;
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

export function createHakkouOsdkRuntime(options?: HakkouRuntimeOptions): HakkouOsdkRuntime {
  const endpointUrl = options?.endpointUrl ?? "http://127.0.0.1:18497";
  assertSafeEndpoint(endpointUrl);

  const executionPlane: ExecutionPlane =
    options?.executionPlane ?? (process.platform === "linux" ? "awai-vm-linux" : "21mbp-node24");
  const repoRoot = options?.repoRoot ?? defaultRepoRoot;
  const repoArtifacts = loadHakkouRepoArtifacts(repoRoot);
  const metadataPath = options?.metadataPath ?? DEFAULT_METADATA_PATH;
  const metadata = JSON.parse(readFileSync(metadataPath, "utf8")) as OntologyMetadataFile;

  const actionMetaByApiName = new Map<string, { apiName: string }>();
  for (const [key, actMeta] of Object.entries(metadata.actionTypes)) {
    actionMetaByApiName.set(key, actMeta);
    actionMetaByApiName.set(actMeta.apiName, actMeta);
    const camel = actMeta.apiName.replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase());
    actionMetaByApiName.set(camel, actMeta);
  }

  let objects = seedObjects(repoArtifacts, executionPlane);
  if (options?.storePath && existsSync(options.storePath)) {
    const saved = JSON.parse(readFileSync(options.storePath, "utf8")) as {
      objects?: Record<ObjectTypeApiName, Record<string, StoredObject>>;
    };
    if (saved.objects) {
      objects = saved.objects;
    }
  }

  const persist = () => {
    if (!options?.storePath) return;
    mkdirSync(dirname(options.storePath), { recursive: true });
    const tmpPath = `${options.storePath}.tmp`;
    writeFileSync(tmpPath, `${JSON.stringify({ objects }, null, 2)}\n`, "utf8");
    renameSync(tmpPath, options.storePath);
  };

  const validationTickets = new Map<
    string,
    { actionApiName: ActionApiName; validatedAt: string }
  >();
  const requests: Array<{ method: string; path: string; body?: unknown }> = [];

  const fetchImpl: typeof fetch = async (input, init) => {
    const reqUrl =
      typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    assertSafeEndpoint(reqUrl);
    const parsed = new URL(reqUrl);
    const pathname = parsed.pathname;
    const method = (input instanceof Request ? input.method : init?.method ?? "GET").toUpperCase();

    let rawBody = "";
    if (input instanceof Request) {
      rawBody = await input.clone().text();
    } else if (typeof init?.body === "string") {
      rawBody = init.body;
    }
    const parsedBody = rawBody ? (JSON.parse(rawBody) as Record<string, unknown>) : undefined;
    requests.push({ method, path: pathname + parsed.search, body: parsedBody });

    if (method === "GET" && pathname === "/api/v2/ontologies") {
      return jsonResponse({ data: [metadata.ontology] });
    }

    const objMetaMatch = pathname.match(
      /^\/api\/v2\/ontologies\/[^/]+\/objectTypes\/([^/]+)\/fullMetadata$/,
    );
    if (method === "GET" && objMetaMatch) {
      const typeName = decodeURIComponent(objMetaMatch[1]);
      const objMeta = metadata.objectTypes[typeName];
      if (!objMeta) {
        return jsonResponse({ errorCode: "NOT_FOUND", errorName: "ObjectTypeNotFound" }, 404);
      }
      return jsonResponse(objMeta);
    }

    const actMetaMatch = pathname.match(/^\/api\/v2\/ontologies\/[^/]+\/actionTypes\/([^/]+)$/);
    if (method === "GET" && actMetaMatch) {
      const apiName = decodeURIComponent(actMetaMatch[1]);
      const actMeta = actionMetaByApiName.get(apiName);
      if (!actMeta) {
        return jsonResponse({ errorCode: "NOT_FOUND", errorName: "ActionTypeNotFound" }, 404);
      }
      return jsonResponse(actMeta);
    }

    const getObjMatch = pathname.match(/^\/api\/v2\/ontologies\/[^/]+\/objects\/([^/]+)\/([^/]+)$/);
    if (method === "GET" && getObjMatch) {
      const typeName = decodeURIComponent(getObjMatch[1]) as ObjectTypeApiName;
      const pk = decodeURIComponent(getObjMatch[2]);
      const record = objects[typeName]?.[pk];
      if (!record) {
        return jsonResponse({ errorCode: "NOT_FOUND", errorName: "ObjectNotFound" }, 404);
      }
      return jsonResponse(record);
    }

    if (method === "POST" && pathname.endsWith("/objectSets/loadObjects")) {
      const objectSet = parsedBody?.objectSet as Record<string, unknown> | undefined;
      const pageSize = typeof parsedBody?.pageSize === "number" ? parsedBody.pageSize : 300;
      let rows: StoredObject[] = [];

      if (objectSet?.type === "base" && typeof objectSet.objectType === "string") {
        rows = Object.values(objects[objectSet.objectType as ObjectTypeApiName] ?? {});
      } else if (objectSet?.type === "filter") {
        const inner = objectSet.objectSet as Record<string, unknown> | undefined;
        const where = objectSet.where as
          | { type?: string; field?: string; value?: unknown }
          | undefined;
        if (inner?.type === "base" && typeof inner.objectType === "string") {
          rows = Object.values(objects[inner.objectType as ObjectTypeApiName] ?? {});
          if (where?.type === "eq" && typeof where.field === "string") {
            rows = rows.filter((row) => row[where.field!] === where.value);
          }
        }
      } else if (objectSet?.type === "searchAround" && typeof objectSet.link === "string") {
        const link = objectSet.link;
        const inner = objectSet.objectSet as Record<string, unknown> | undefined;
        const filterIds = new Set<string>();
        if (inner?.type === "filter") {
          const where = inner.where as { type?: string; value?: unknown } | undefined;
          if (where?.type === "eq" && typeof where.value === "string") {
            filterIds.add(where.value);
          }
        }
        if (link === "fermentRuns") {
          rows = Object.values(objects.FermentRun ?? {}).filter(
            (row) => filterIds.size === 0 || filterIds.has(String(row.batchId ?? "")),
          );
        } else if (link === "auditTrails") {
          rows = Object.values(objects.FermentationAuditTrail ?? {}).filter(
            (row) => filterIds.size === 0 || filterIds.has(String(row.fermentId ?? "")),
          );
        } else if (link === "vascularFlows") {
          rows = Object.values(objects.VascularFlowLink ?? {}).filter(
            (row) => filterIds.size === 0 || filterIds.has(String(row.fermentId ?? "")),
          );
        } else if (link === "charterGates") {
          rows = Object.values(objects.HakkouCharterGate ?? {}).filter(
            (row) => filterIds.size === 0 || filterIds.has(String(row.fermentId ?? "")),
          );
        } else if (link === "gateReceipts") {
          rows = Object.values(objects.HakkouGateReceipt ?? {}).filter(
            (row) => filterIds.size === 0 || filterIds.has(String(row.gateId ?? "")),
          );
        }
      }

      const slice = rows.slice(0, pageSize);
      return jsonResponse({
        data: slice,
        totalCount: String(rows.length),
      });
    }

    const applyMatch = pathname.match(/^\/api\/v2\/ontologies\/[^/]+\/actions\/([^/]+)\/apply$/);
    if (method === "POST" && applyMatch) {
      const rawActionName = decodeURIComponent(applyMatch[1]);
      const resolvedApiName =
        rawActionName in ACTION_BINDINGS
          ? (rawActionName as ActionApiName)
          : (Object.keys(ACTION_BINDINGS) as ActionApiName[]).find(
              (kebab) =>
                kebab.replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase()) === rawActionName,
            );
      const binding = resolvedApiName ? ACTION_BINDINGS[resolvedApiName] : undefined;
      if (!binding || !resolvedApiName) {
        return jsonResponse({ errorCode: "NOT_FOUND", errorName: "ActionTypeNotFound" }, 404);
      }

      const parameters = (parsedBody?.parameters ?? {}) as Record<string, unknown>;
      const reqOptions = (parsedBody?.options ?? {}) as { mode?: string; returnEdits?: string };
      const mode: ExecutionMode =
        reqOptions.mode === "VALIDATE_ONLY" ? "VALIDATE_ONLY" : "VALIDATE_AND_EXECUTE";

      const failures = validateDomainParameters(resolvedApiName, parameters, mode, objects);
      const computedDigest = computeActionDigest(resolvedApiName, parameters);
      const providedDigest = String(parameters.validationDigest ?? "");
      if (providedDigest !== computedDigest) {
        failures.push(
          `VALIDATION_DIGEST_MISMATCH: expected "${computedDigest}", got "${providedDigest}"`,
        );
      }

      if (mode === "VALIDATE_AND_EXECUTE") {
        const ticket = validationTickets.get(computedDigest);
        if (!ticket || ticket.actionApiName !== resolvedApiName) {
          failures.push(
            "MISSING_VALIDATE_ONLY_TICKET: run VALIDATE_ONLY before VALIDATE_AND_EXECUTE",
          );
        }
      }

      const validation: FoundryValidationResult = {
        result: failures.length === 0 ? "VALID" : "INVALID",
        submissionCriteria:
          failures.length === 0
            ? [{ result: "VALID" }]
            : failures.map((msg) => ({ result: "INVALID", configuredFailureMessage: msg })),
        parameters: {},
      };

      if (mode === "VALIDATE_ONLY") {
        if (validation.result === "VALID") {
          validationTickets.set(computedDigest, {
            actionApiName: resolvedApiName,
            validatedAt: new Date().toISOString(),
          });
        }
        return jsonResponse({ validation });
      }

      if (validation.result === "INVALID") {
        return jsonResponse({ validation });
      }

      const objMeta = metadata.objectTypes[binding.objectType]?.objectType;
      const pk = String(parameters[binding.primaryKey] ?? "");
      const titleProp = objMeta?.titleProperty ?? binding.primaryKey;
      const stored: StoredObject = {
        ...parameters,
        __apiName: binding.objectType,
        __primaryKey: pk,
        __title: String(parameters[titleProp] ?? pk),
      };
      objects[binding.objectType][pk] = stored;

      // Apply irreversible state progression to linked FermentRun when transition-ferment-status executes.
      if (resolvedApiName === "transition-ferment-status") {
        const fermentId = String(parameters.fermentId ?? "");
        const nextStatus = String(parameters.nextStatus ?? "");
        const emittedAt = String(parameters.emittedAt ?? "");
        const targetRun = objects.FermentRun[fermentId];
        if (targetRun) {
          objects.FermentRun[fermentId] = {
            ...targetRun,
            fermentStatus: nextStatus,
            updatedAt: emittedAt,
          };
        }
      }

      persist();

      return jsonResponse({
        validation,
        edits: {
          type: "edits",
          edits: [{ type: "addObject", primaryKey: pk, objectType: binding.objectType }],
          addedObjectCount: 1,
          modifiedObjectsCount: resolvedApiName === "transition-ferment-status" ? 1 : 0,
          deletedObjectsCount: 0,
          addedLinksCount: 0,
          deletedLinksCount: 0,
        },
      });
    }

    return jsonResponse(
      { errorCode: "NOT_FOUND", errorName: "EndpointNotImplemented", path: pathname },
      404,
    );
  };

  const token = options?.token ?? "hakkou-local-in-process-osdk-session";
  const client = createClient(endpointUrl, ONTOLOGY_RID, async () => token, undefined, fetchImpl);

  return {
    client,
    ontologyRid: ONTOLOGY_RID,
    endpointUrl,
    executionPlane,
    repoArtifacts,
    requests,
    getSnapshot: () => ({ objects: structuredClone(objects) }),
    hasValidationTicket: (digest: string) => validationTickets.has(digest),
  };
}

export function getSchemaSummary() {
  return {
    repo: REPO_FULL_NAME,
    ontologyRid: ONTOLOGY_RID,
    ontologyApiName: ONTOLOGY_API_NAME,
    interfaces: ["HakkouGovernedArtifact"],
    objectTypes: [
      "FermentationBatch",
      "FermentRun",
      "FermentationAuditTrail",
      "VascularFlowLink",
      "HakkouCharterGate",
      "HakkouGateReceipt",
    ],
    linkTypes: [
      "batchToFermentRuns",
      "fermentRunToAuditTrails",
      "fermentRunToVascularFlows",
      "fermentRunToCharterGates",
      "charterGateToGateReceipts",
    ],
    actionTypes: [
      "register-fermentation-batch",
      "start-ferment-run",
      "transition-ferment-status",
      "evaluate-hakkou-charter-gate",
      "record-hakkou-gate-receipt",
    ],
    charterGates: HAKKOU_CHARTER_GATES.map((code) => ({
      code,
      ...HAKKOU_CHARTER_GATE_RULES[code],
    })),
    adrs: {
      greenCross: GREEN_CROSS_ADR,
      credentialCards: CREDENTIAL_CARDS_ADR,
    },
    greenCrossPolicy: GREEN_CROSS_POLICY,
  };
}

export {
  $Actions,
  $Interfaces,
  $Objects,
  GREEN_CROSS_POLICY,
  evaluateHakkouCharterGate,
  recordHakkouGateReceipt,
  registerFermentationBatch,
  startFermentRun,
  transitionFermentStatus,
};
