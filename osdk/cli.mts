import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  CREDENTIAL_CARDS_ADR,
  GREEN_CROSS_ADR,
  GREEN_CROSS_POLICY,
  HAKKOU_ACTOR_DID,
  HAKKOU_CHARTER_GATES,
  HAKKOU_STORAGE_KEY,
  RESERVED_YATAVERSE_PORT,
  type BatchType,
  type ExecutionPlane,
  type FermentStatus,
} from "./constants.mts";
import {
  $Objects,
  computeActionDigest,
  createHakkouOsdkRuntime,
  getSchemaSummary,
  registerFermentationBatch,
  sha256Hex,
  transitionFermentStatus,
} from "./runtime.mts";

function parseArgs(argv: readonly string[]): {
  command: string;
  flags: Record<string, string | boolean>;
} {
  const [command = "validate", ...rest] = argv;
  const flags: Record<string, string | boolean> = {};
  for (let i = 0; i < rest.length; i += 1) {
    const token = rest[i];
    if (token.startsWith("--")) {
      const key = token.slice(2);
      const next = rest[i + 1];
      if (next && !next.startsWith("--")) {
        flags[key] = next;
        i += 1;
      } else {
        flags[key] = true;
      }
    }
  }
  return { command, flags };
}

export async function runValidate() {
  const runtime = createHakkouOsdkRuntime();
  const artifacts = runtime.repoArtifacts;

  const batches = await runtime.client($Objects.FermentationBatch).fetchPage({ $pageSize: 50 });
  const runs = await runtime.client($Objects.FermentRun).fetchPage({ $pageSize: 50 });
  const trails = await runtime.client($Objects.FermentationAuditTrail).fetchPage({ $pageSize: 50 });
  const flows = await runtime.client($Objects.VascularFlowLink).fetchPage({ $pageSize: 50 });
  const gates = await runtime.client($Objects.HakkouCharterGate).fetchPage({ $pageSize: 50 });
  const receipts = await runtime.client($Objects.HakkouGateReceipt).fetchPage({ $pageSize: 50 });

  const seedRun = runs.data[0];
  const linkedGates = seedRun
    ? await runtime
        .client($Objects.FermentRun)
        .where({ fermentId: { $eq: seedRun.fermentId } })
        .pivotTo("charterGates")
        .fetchPage({ $pageSize: 50 })
    : { data: [] };

  const allGatesPassed =
    linkedGates.data.length === HAKKOU_CHARTER_GATES.length &&
    linkedGates.data.every((g) => g.verdict === "passed" && g.egressPermitted === false);

  const ok =
    artifacts.errors.length === 0 &&
    batches.data.length >= 1 &&
    runs.data.length >= 1 &&
    trails.data.length >= 1 &&
    flows.data.length >= 1 &&
    gates.data.length === HAKKOU_CHARTER_GATES.length &&
    receipts.data.length >= 1 &&
    allGatesPassed;

  return {
    ok,
    command: "validate",
    executionPlane: runtime.executionPlane,
    schema: getSchemaSummary(),
    counts: {
      fermentationBatches: batches.data.length,
      fermentRuns: runs.data.length,
      auditTrails: trails.data.length,
      vascularFlows: flows.data.length,
      charterGates: gates.data.length,
      gateReceipts: receipts.data.length,
    },
    guardrails: {
      greenCrossAdr: GREEN_CROSS_ADR,
      egressPermitted: false,
      credentialCardsAdr: CREDENTIAL_CARDS_ADR,
      credentialStoragePlane: GREEN_CROSS_POLICY.credentialStoragePlane,
      reservedYataversePort: RESERVED_YATAVERSE_PORT,
      port8788Touched: false,
    },
    repoInvariants: {
      readmeEdnValid: artifacts.readmeEdnValid,
      kotodamaValid: artifacts.kotodamaValid,
      vendorPinsValid: artifacts.vendorPinsValid,
      vendorPinCount: artifacts.vendorPinCount,
      strictCspValid: artifacts.strictCspValid,
      hostInfoNoIpcValid: artifacts.hostInfoNoIpcValid,
      tauriReadOnlyCapValid: artifacts.tauriReadOnlyCapValid,
      collectionsValid: artifacts.collectionsValid,
      allCharterGatesPassed: allGatesPassed,
    },
    sdkManifest: artifacts.sdkManifest,
    errors: artifacts.errors,
  };
}

export async function runPlan(flags: Record<string, string | boolean>) {
  const runtime = createHakkouOsdkRuntime();
  const now = new Date().toISOString();
  const batchId = typeof flags["batch-id"] === "string" ? flags["batch-id"] : "batch-plan-001";
  const batchType = (
    typeof flags["batch-type"] === "string" ? flags["batch-type"] : "sake"
  ) as BatchType;
  const startDate = typeof flags["start-date"] === "string" ? flags["start-date"] : "2026-12-12";
  const targetEndDate =
    typeof flags["target-end-date"] === "string" ? flags["target-end-date"] : "2027-02-12";

  const baseParams = {
    batchId,
    batchDid: `${HAKKOU_ACTOR_DID}:batch:${batchId.toLowerCase().replace(/[^a-z0-9]/g, "-")}`,
    batchRkey: `batch-${batchId.toLowerCase().replace(/[^a-z0-9]/g, "-")}`,
    batchType,
    startDate,
    targetEndDate,
    batchStatus: "pending" as const,
    irreversibleOneWay: true,
    localOnlyStorageKey: HAKKOU_STORAGE_KEY,
    egressPermitted: false,
    executionMode: "VALIDATE_ONLY" as const,
    governanceStatus: "admitted" as const,
    createdAt: now,
    updatedAt: now,
  };
  const validationDigest = computeActionDigest("register-fermentation-batch", baseParams);
  const res = await runtime
    .client(registerFermentationBatch)
    .applyAction({ ...baseParams, validationDigest }, { $validateOnly: true });

  return {
    ok: res.result === "VALID",
    command: "plan",
    action: "register-fermentation-batch",
    executionMode: "VALIDATE_ONLY",
    executionPlane: runtime.executionPlane,
    validationDigest,
    validation: res,
    guardrails: {
      greenCrossAdr: GREEN_CROSS_ADR,
      credentialCardsAdr: CREDENTIAL_CARDS_ADR,
      port8788Touched: false,
    },
  };
}

export async function runApply(flags: Record<string, string | boolean>) {
  const dryRun = flags["dry-run"] === true;
  const storePath = typeof flags.store === "string" ? flags.store : undefined;
  const runtime = createHakkouOsdkRuntime({ storePath });
  const now = new Date().toISOString();
  const action =
    typeof flags.action === "string" ? flags.action : "transition-ferment-status";

  if (action === "register-fermentation-batch") {
    const batchId =
      typeof flags["batch-id"] === "string" ? flags["batch-id"] : "batch-apply-001";
    const batchType = (
      typeof flags["batch-type"] === "string" ? flags["batch-type"] : "koji"
    ) as BatchType;
    const startDate = typeof flags["start-date"] === "string" ? flags["start-date"] : "2026-12-12";
    const targetEndDate =
      typeof flags["target-end-date"] === "string" ? flags["target-end-date"] : "2027-01-31";
    const slug = batchId.toLowerCase().replace(/[^a-z0-9]/g, "-");
    const core = {
      batchId,
      batchDid: `${HAKKOU_ACTOR_DID}:batch:${slug}`,
      batchRkey: `batch-${slug}`,
      batchType,
      startDate,
      targetEndDate,
      batchStatus: "pending" as const,
      irreversibleOneWay: true,
      localOnlyStorageKey: HAKKOU_STORAGE_KEY,
      egressPermitted: false,
      governanceStatus: "admitted" as const,
      createdAt: now,
      updatedAt: now,
    };
    const validationDigest = computeActionDigest("register-fermentation-batch", core);
    const validateRes = await runtime
      .client(registerFermentationBatch)
      .applyAction(
        { ...core, executionMode: "VALIDATE_ONLY", validationDigest },
        { $validateOnly: true },
      );

    if (dryRun || validateRes.result !== "VALID") {
      return {
        ok: validateRes.result === "VALID",
        command: "apply",
        dryRun,
        action,
        executionMode: "VALIDATE_ONLY",
        validationDigest,
        validation: validateRes,
      };
    }

    const executeRes = await runtime
      .client(registerFermentationBatch)
      .applyAction(
        { ...core, executionMode: "VALIDATE_AND_EXECUTE", validationDigest },
        { $returnEdits: true },
      );

    return {
      ok: true,
      command: "apply",
      dryRun: false,
      action,
      executionMode: "VALIDATE_AND_EXECUTE",
      validationDigest,
      edits: executeRes,
    };
  }

  const fermentId =
    typeof flags["ferment-id"] === "string" ? flags["ferment-id"] : "ferment-hakkou-seed-001";
  const batchId =
    typeof flags["batch-id"] === "string" ? flags["batch-id"] : "batch-hakkou-seed-001";
  const previousStatus = (
    typeof flags["from-status"] === "string" ? flags["from-status"] : "running"
  ) as FermentStatus;
  const nextStatus = (
    typeof flags["to-status"] === "string" ? flags["to-status"] : "done"
  ) as FermentStatus;
  const trailId =
    typeof flags["trail-id"] === "string"
      ? flags["trail-id"]
      : `trail-${fermentId}-${previousStatus}-to-${nextStatus}`;
  const executionPlane: ExecutionPlane = runtime.executionPlane;

  const core = {
    trailId,
    fermentId,
    batchId,
    eventKind: "status-transition" as const,
    previousStatus,
    nextStatus,
    co2Digest: sha256Hex(`${fermentId}:${previousStatus}->${nextStatus}:${now}`),
    actorDid: HAKKOU_ACTOR_DID,
    executionPlane,
    egressPermitted: false,
    governanceStatus: "recorded" as const,
    emittedAt: now,
  };
  const validationDigest = computeActionDigest("transition-ferment-status", core);

  const validateRes = await runtime
    .client(transitionFermentStatus)
    .applyAction(
      { ...core, executionMode: "VALIDATE_ONLY", validationDigest },
      { $validateOnly: true },
    );

  if (dryRun || validateRes.result !== "VALID") {
    return {
      ok: validateRes.result === "VALID",
      command: "apply",
      dryRun,
      action: "transition-ferment-status",
      executionMode: "VALIDATE_ONLY",
      validationDigest,
      validation: validateRes,
    };
  }

  const executeRes = await runtime
    .client(transitionFermentStatus)
    .applyAction(
      { ...core, executionMode: "VALIDATE_AND_EXECUTE", validationDigest },
      { $returnEdits: true },
    );

  return {
    ok: true,
    command: "apply",
    dryRun: false,
    action: "transition-ferment-status",
    executionMode: "VALIDATE_AND_EXECUTE",
    validationDigest,
    edits: executeRes,
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { command, flags } = parseArgs(process.argv.slice(2));
  let output: Record<string, unknown>;
  if (command === "validate") {
    output = await runValidate();
  } else if (command === "plan") {
    output = await runPlan(flags);
  } else if (command === "apply") {
    output = await runApply(flags);
  } else {
    console.error(`Unknown command: ${command}. Expected validate | plan | apply`);
    process.exit(1);
  }
  console.log(JSON.stringify(output, null, 2));
  if (output.ok !== true) {
    process.exit(1);
  }
}
