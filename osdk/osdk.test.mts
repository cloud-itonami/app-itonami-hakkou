import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, it } from "node:test";
import {
  CREDENTIAL_CARDS_ADR,
  GREEN_CROSS_ADR,
  HAKKOU_ACTOR_DID,
  HAKKOU_CHARTER_GATES,
  HAKKOU_STORAGE_KEY,
  ONTOLOGY_API_NAME,
  ONTOLOGY_RID,
  RESERVED_YATAVERSE_PORT,
} from "./constants.mts";
import { runApply, runPlan, runValidate } from "./cli.mts";
import {
  $Objects,
  assertSafeEndpoint,
  computeActionDigest,
  createHakkouOsdkRuntime,
  evaluateHakkouCharterGate,
  getSchemaSummary,
  recordHakkouGateReceipt,
  registerFermentationBatch,
  sha256Hex,
  startFermentRun,
  transitionFermentStatus,
} from "./runtime.mts";

const osdkDir = import.meta.dirname;
const repoRoot = resolve(osdkDir, "..");

describe("Hakkou Palantir OSDK Ontology & Runtime", () => {
  it("matches generated ontology metadata and deterministic SDK manifest", () => {
    const manifest = JSON.parse(readFileSync(join(osdkDir, "sdk-manifest.json"), "utf8")) as {
      ontologyRid: string;
      ontologyApiName: string;
      ontologySha256: string;
      ontologyMetadataSha256: string;
      sdkTreeSha256: string;
      sdkSha256: string;
      fileCount: number;
      files: Array<{ path: string; sha256: string }>;
    };
    const schema = getSchemaSummary();

    assert.equal(manifest.ontologyRid, ONTOLOGY_RID);
    assert.equal(manifest.ontologyApiName, ONTOLOGY_API_NAME);
    assert.equal(manifest.fileCount, manifest.files.length);
    assert.equal(manifest.fileCount, 19);
    assert.match(manifest.ontologySha256, /^[0-9a-f]{64}$/);
    assert.match(manifest.sdkTreeSha256, /^[0-9a-f]{64}$/);
    assert.match(manifest.sdkSha256, /^[0-9a-f]{64}$/);

    assert.equal(schema.objectTypes.length, 6);
    assert.equal(schema.linkTypes.length, 5);
    assert.equal(schema.actionTypes.length, 5);
    assert.equal(schema.interfaces.length, 1);
    assert.equal(schema.charterGates.length, 7);
    assert.equal(schema.adrs.greenCross, GREEN_CROSS_ADR);
    assert.equal(schema.adrs.credentialCards, CREDENTIAL_CARDS_ADR);
    assert.equal(schema.greenCrossPolicy.reservedYataversePort, RESERVED_YATAVERSE_PORT);
    assert.equal(schema.greenCrossPolicy.port8788Touched, false);
  });

  it("loads seeded objects and traverses Palantir OSDK links via pivotTo", async () => {
    const runtime = createHakkouOsdkRuntime({ repoRoot });
    assert.equal(runtime.repoArtifacts.errors.length, 0);

    const batches = await runtime.client($Objects.FermentationBatch).fetchPage({ $pageSize: 20 });
    assert.equal(batches.data.length, 1);
    assert.equal(batches.data[0].batchId, "batch-hakkou-seed-001");

    const linkedRuns = await runtime
      .client($Objects.FermentationBatch)
      .where({ batchId: { $eq: "batch-hakkou-seed-001" } })
      .pivotTo("fermentRuns")
      .fetchPage({ $pageSize: 20 });
    assert.equal(linkedRuns.data.length, 1);
    assert.equal(linkedRuns.data[0].fermentId, "ferment-hakkou-seed-001");

    const linkedTrails = await runtime
      .client($Objects.FermentRun)
      .where({ fermentId: { $eq: "ferment-hakkou-seed-001" } })
      .pivotTo("auditTrails")
      .fetchPage({ $pageSize: 20 });
    assert.equal(linkedTrails.data.length, 1);

    const linkedFlows = await runtime
      .client($Objects.FermentRun)
      .where({ fermentId: { $eq: "ferment-hakkou-seed-001" } })
      .pivotTo("vascularFlows")
      .fetchPage({ $pageSize: 20 });
    assert.equal(linkedFlows.data.length, 1);
    assert.equal(linkedFlows.data[0].crossAppDirectWritePermitted, false);

    const linkedGates = await runtime
      .client($Objects.FermentRun)
      .where({ fermentId: { $eq: "ferment-hakkou-seed-001" } })
      .pivotTo("charterGates")
      .fetchPage({ $pageSize: 20 });
    assert.equal(linkedGates.data.length, HAKKOU_CHARTER_GATES.length);

    const linkedReceipts = await runtime
      .client($Objects.HakkouCharterGate)
      .where({ gateId: { $eq: "gate-hakkou-hk1" } })
      .pivotTo("gateReceipts")
      .fetchPage({ $pageSize: 20 });
    assert.equal(linkedReceipts.data.length, 1);
  });

  it("executes VALIDATE_ONLY -> VALIDATE_AND_EXECUTE lifecycle across all 5 actions", async () => {
    const runtime = createHakkouOsdkRuntime({ repoRoot });
    const now = "2026-12-12T01:00:00.000Z";

    // 1. Register batch
    const batchCore = {
      batchId: "batch-2026-miso",
      batchDid: `${HAKKOU_ACTOR_DID}:batch:batch-2026-miso`,
      batchRkey: "batch-batch-2026-miso",
      batchType: "miso" as const,
      startDate: "2026-12-12",
      targetEndDate: "2027-06-12",
      batchStatus: "pending" as const,
      irreversibleOneWay: true,
      localOnlyStorageKey: HAKKOU_STORAGE_KEY,
      egressPermitted: false,
      governanceStatus: "admitted" as const,
      createdAt: now,
      updatedAt: now,
    };
    const batchDigest = computeActionDigest("register-fermentation-batch", batchCore);
    const batchVal = await runtime
      .client(registerFermentationBatch)
      .applyAction(
        { ...batchCore, executionMode: "VALIDATE_ONLY", validationDigest: batchDigest },
        { $validateOnly: true },
      );
    assert.equal(batchVal.result, "VALID");
    assert.equal(runtime.hasValidationTicket(batchDigest), true);

    await runtime
      .client(registerFermentationBatch)
      .applyAction(
        { ...batchCore, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: batchDigest },
        { $returnEdits: true },
      );

    // 2. Start ferment run linked to the new batch
    const runCore = {
      fermentId: "ferment-2026-miso-01",
      fermentDid: `${HAKKOU_ACTOR_DID}:ferment:ferment-2026-miso-01`,
      fermentRkey: "ferment-ferment-2026-miso-01",
      batchId: "batch-2026-miso",
      agentDid: HAKKOU_ACTOR_DID,
      inputKind: "text" as const,
      inputRef: "at://did:web:koke.itonami.cloud/cloud.itonami.koke.fixation/miso-01",
      outputKind: "summary" as const,
      fermentStatus: "pending" as const,
      sourceFixationDid: "did:web:koke.itonami.cloud:fixation:miso-01",
      resultRef: "",
      errorReason: "",
      writeOnlyIrreversible: true,
      egressPermitted: false,
      governanceStatus: "admitted" as const,
      startedAt: now,
      updatedAt: now,
    };
    const runDigest = computeActionDigest("start-ferment-run", runCore);
    const runVal = await runtime
      .client(startFermentRun)
      .applyAction(
        { ...runCore, executionMode: "VALIDATE_ONLY", validationDigest: runDigest },
        { $validateOnly: true },
      );
    assert.equal(runVal.result, "VALID");
    await runtime
      .client(startFermentRun)
      .applyAction(
        { ...runCore, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: runDigest },
        { $returnEdits: true },
      );

    // 3. Transition pending -> running -> done
    const t1Core = {
      trailId: "trail-miso-pending-running",
      fermentId: "ferment-2026-miso-01",
      batchId: "batch-2026-miso",
      eventKind: "status-transition" as const,
      previousStatus: "pending" as const,
      nextStatus: "running" as const,
      co2Digest: sha256Hex("ferment-2026-miso-01:pending->running"),
      actorDid: HAKKOU_ACTOR_DID,
      executionPlane: "awai-vm-linux" as const,
      egressPermitted: false,
      governanceStatus: "recorded" as const,
      emittedAt: now,
    };
    const t1Digest = computeActionDigest("transition-ferment-status", t1Core);
    const t1Val = await runtime
      .client(transitionFermentStatus)
      .applyAction(
        { ...t1Core, executionMode: "VALIDATE_ONLY", validationDigest: t1Digest },
        { $validateOnly: true },
      );
    assert.equal(t1Val.result, "VALID");
    await runtime
      .client(transitionFermentStatus)
      .applyAction(
        { ...t1Core, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: t1Digest },
        { $returnEdits: true },
      );

    const t2Core = {
      trailId: "trail-miso-running-done",
      fermentId: "ferment-2026-miso-01",
      batchId: "batch-2026-miso",
      eventKind: "status-transition" as const,
      previousStatus: "running" as const,
      nextStatus: "done" as const,
      co2Digest: sha256Hex("ferment-2026-miso-01:running->done"),
      actorDid: HAKKOU_ACTOR_DID,
      executionPlane: "awai-vm-linux" as const,
      egressPermitted: false,
      governanceStatus: "recorded" as const,
      emittedAt: now,
    };
    const t2Digest = computeActionDigest("transition-ferment-status", t2Core);
    const t2Val = await runtime
      .client(transitionFermentStatus)
      .applyAction(
        { ...t2Core, executionMode: "VALIDATE_ONLY", validationDigest: t2Digest },
        { $validateOnly: true },
      );
    assert.equal(t2Val.result, "VALID");
    await runtime
      .client(transitionFermentStatus)
      .applyAction(
        { ...t2Core, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: t2Digest },
        { $returnEdits: true },
      );

    // 4. Evaluate charter gate + 5. Record receipt
    const gateCore = {
      gateId: "gate-miso-hk1",
      fermentId: "ferment-2026-miso-01",
      gateCode: "HK1" as const,
      gateTitle: "Irreversible One-Way Fermentation State Machine",
      adrReference: "ADR-2605203000",
      invariantSummary: "Verified pending->running->done one-way transition.",
      verdict: "passed" as const,
      failureReason: "",
      executionPlane: "awai-vm-linux" as const,
      egressPermitted: false,
      governanceStatus: "passed" as const,
      evaluatedAt: now,
    };
    const gateDigest = computeActionDigest("evaluate-hakkou-charter-gate", gateCore);
    const gateVal = await runtime
      .client(evaluateHakkouCharterGate)
      .applyAction(
        { ...gateCore, executionMode: "VALIDATE_ONLY", validationDigest: gateDigest },
        { $validateOnly: true },
      );
    assert.equal(gateVal.result, "VALID");
    await runtime
      .client(evaluateHakkouCharterGate)
      .applyAction(
        { ...gateCore, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: gateDigest },
        { $returnEdits: true },
      );

    const receiptCore = {
      receiptId: "receipt-miso-hk1",
      gateId: "gate-miso-hk1",
      gateCode: "HK1" as const,
      targetId: "ferment-2026-miso-01",
      actor: HAKKOU_ACTOR_DID,
      executionPlane: "awai-vm-linux" as const,
      verdict: "passed" as const,
      dryRunDigest: gateDigest,
      egressPermitted: false,
      governanceStatus: "recorded" as const,
      recordedAt: now,
    };
    const receiptDigest = computeActionDigest("record-hakkou-gate-receipt", receiptCore);
    const receiptVal = await runtime
      .client(recordHakkouGateReceipt)
      .applyAction(
        { ...receiptCore, executionMode: "VALIDATE_ONLY", validationDigest: receiptDigest },
        { $validateOnly: true },
      );
    assert.equal(receiptVal.result, "VALID");
    await runtime
      .client(recordHakkouGateReceipt)
      .applyAction(
        { ...receiptCore, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: receiptDigest },
        { $returnEdits: true },
      );

    // Confirm terminal state "done" rejects further transitions (HK1 fail-closed)
    const reverseCore = {
      trailId: "trail-miso-done-running-invalid",
      fermentId: "ferment-2026-miso-01",
      batchId: "batch-2026-miso",
      eventKind: "status-transition" as const,
      previousStatus: "done" as const,
      nextStatus: "running" as const,
      co2Digest: sha256Hex("ferment-2026-miso-01:done->running"),
      actorDid: HAKKOU_ACTOR_DID,
      executionPlane: "awai-vm-linux" as const,
      egressPermitted: false,
      governanceStatus: "blocked" as const,
      emittedAt: now,
    };
    const reverseDigest = computeActionDigest("transition-ferment-status", reverseCore);
    const reverseVal = await runtime
      .client(transitionFermentStatus)
      .applyAction(
        { ...reverseCore, executionMode: "VALIDATE_ONLY", validationDigest: reverseDigest },
        { $validateOnly: true },
      );
    assert.equal(reverseVal.result, "INVALID");
    const messages = reverseVal.submissionCriteria.map((c) => c.configuredFailureMessage);
    assert.ok(messages.some((m) => m?.includes("HK1_IRREVERSIBLE_TRANSITION_REJECTED")));
  });

  it("fails closed when VALIDATE_AND_EXECUTE skips VALIDATE_ONLY admission", async () => {
    const runtime = createHakkouOsdkRuntime({ repoRoot });
    const now = "2026-12-12T02:00:00.000Z";
    const batchCore = {
      batchId: "batch-skip-validate",
      batchDid: `${HAKKOU_ACTOR_DID}:batch:batch-skip-validate`,
      batchRkey: "batch-batch-skip-validate",
      batchType: "koji" as const,
      startDate: "2026-12-12",
      targetEndDate: "2027-01-12",
      batchStatus: "pending" as const,
      irreversibleOneWay: true,
      localOnlyStorageKey: HAKKOU_STORAGE_KEY,
      egressPermitted: false,
      governanceStatus: "admitted" as const,
      createdAt: now,
      updatedAt: now,
    };
    const digest = computeActionDigest("register-fermentation-batch", batchCore);
    await assert.rejects(
      async () =>
        runtime
          .client(registerFermentationBatch)
          .applyAction(
            { ...batchCore, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: digest },
            { $returnEdits: true },
          ),
      /ActionValidationError|INVALID|MISSING_VALIDATE_ONLY_TICKET/i,
    );
    assert.equal(runtime.getSnapshot().objects.FermentationBatch["batch-skip-validate"], undefined);
  });

  it("enforces ADR-2608130100 Green-Cross zero egress and ADR-0093 Credential Cards fail-closed", async () => {
    const runtime = createHakkouOsdkRuntime({ repoRoot });
    const now = "2026-12-12T03:00:00.000Z";

    // Egress = true must fail closed
    const egressCore = {
      batchId: "batch-egress-blocked",
      batchDid: `${HAKKOU_ACTOR_DID}:batch:batch-egress-blocked`,
      batchRkey: "batch-batch-egress-blocked",
      batchType: "vinegar" as const,
      startDate: "2026-12-12",
      targetEndDate: "2027-03-12",
      batchStatus: "pending" as const,
      irreversibleOneWay: true,
      localOnlyStorageKey: HAKKOU_STORAGE_KEY,
      egressPermitted: true,
      governanceStatus: "admitted" as const,
      createdAt: now,
      updatedAt: now,
    };
    const egressDigest = computeActionDigest("register-fermentation-batch", egressCore);
    const egressVal = await runtime
      .client(registerFermentationBatch)
      .applyAction(
        { ...egressCore, executionMode: "VALIDATE_ONLY", validationDigest: egressDigest },
        { $validateOnly: true },
      );
    assert.equal(egressVal.result, "INVALID");
    assert.ok(
      egressVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("HK2_ADR_2608130100_EGRESS_FORBIDDEN"),
      ),
    );

    // Embedded secret token in parameters must fail closed under ADR-0093
    const syntheticToken = ["ghp", "1234567890abcdefghij1234567890"].join("_");
    const leakCore = {
      fermentId: "ferment-secret-leak",
      fermentDid: `${HAKKOU_ACTOR_DID}:ferment:ferment-secret-leak`,
      fermentRkey: "ferment-ferment-secret-leak",
      batchId: "batch-hakkou-seed-001",
      agentDid: HAKKOU_ACTOR_DID,
      inputKind: "text" as const,
      inputRef: syntheticToken,
      outputKind: "summary" as const,
      fermentStatus: "pending" as const,
      sourceFixationDid: "did:web:koke.itonami.cloud:fixation:leak",
      resultRef: "",
      errorReason: "",
      writeOnlyIrreversible: true,
      egressPermitted: false,
      governanceStatus: "admitted" as const,
      startedAt: now,
      updatedAt: now,
    };
    const leakDigest = computeActionDigest("start-ferment-run", leakCore);
    const leakVal = await runtime
      .client(startFermentRun)
      .applyAction(
        { ...leakCore, executionMode: "VALIDATE_ONLY", validationDigest: leakDigest },
        { $validateOnly: true },
      );
    assert.equal(leakVal.result, "INVALID");
    assert.ok(
      leakVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("ADR_0093_CREDENTIAL_LEAK"),
      ),
    );
  });

  it("enforces Port 8788 Yataverse isolation and *.gftd.* / excluded-org scope guards", async () => {
    assert.throws(() => assertSafeEndpoint("http://127.0.0.1:8788"), /PORT_8788_ISOLATION_VIOLATION/);
    assert.throws(() => assertSafeEndpoint("http://localhost:8788"), /PORT_8788_ISOLATION_VIOLATION/);
    assert.throws(
      () => assertSafeEndpoint("http://host.lima.internal:8788"),
      /PORT_8788_ISOLATION_VIOLATION/,
    );
    assert.throws(() => assertSafeEndpoint("https://api.gftd.co.jp"), /SCOPE_VIOLATION_GFTD_HOST/);
    assert.throws(
      () => assertSafeEndpoint("https://external.example.com"),
      /ADR_2608130100_EGRESS_DENIED/,
    );

    const runtime = createHakkouOsdkRuntime({ repoRoot });
    const now = "2026-12-12T04:00:00.000Z";
    const portCore = {
      fermentId: "ferment-port-8788",
      fermentDid: `${HAKKOU_ACTOR_DID}:ferment:ferment-port-8788`,
      fermentRkey: "ferment-ferment-port-8788",
      batchId: "batch-hakkou-seed-001",
      agentDid: HAKKOU_ACTOR_DID,
      inputKind: "stream" as const,
      inputRef: "http://127.0.0.1:8788/api/v2/ontologies",
      outputKind: "classification" as const,
      fermentStatus: "pending" as const,
      sourceFixationDid: "did:web:koke.itonami.cloud:fixation:p8788",
      resultRef: "",
      errorReason: "",
      writeOnlyIrreversible: true,
      egressPermitted: false,
      governanceStatus: "admitted" as const,
      startedAt: now,
      updatedAt: now,
    };
    const portDigest = computeActionDigest("start-ferment-run", portCore);
    const portVal = await runtime
      .client(startFermentRun)
      .applyAction(
        { ...portCore, executionMode: "VALIDATE_ONLY", validationDigest: portDigest },
        { $validateOnly: true },
      );
    assert.equal(portVal.result, "INVALID");
    assert.ok(
      portVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("PORT_8788_ISOLATION_VIOLATION"),
      ),
    );
  });

  it("runs CLI validate, plan, and apply (--dry-run and execute) cleanly", async () => {
    const valOut = await runValidate();
    assert.equal(valOut.ok, true);
    assert.equal(valOut.counts.charterGates, 7);
    assert.equal(valOut.guardrails.port8788Touched, false);
    assert.equal(valOut.repoInvariants.allCharterGatesPassed, true);

    const planOut = await runPlan({ "batch-id": "batch-cli-plan-001", "batch-type": "sake" });
    assert.equal(planOut.ok, true);
    assert.equal(planOut.executionMode, "VALIDATE_ONLY");

    const dryApplyOut = await runApply({
      action: "register-fermentation-batch",
      "batch-id": "batch-cli-dry-001",
      "dry-run": true,
    });
    assert.equal(dryApplyOut.ok, true);
    assert.equal(dryApplyOut.executionMode, "VALIDATE_ONLY");

    const liveApplyOut = await runApply({
      action: "transition-ferment-status",
      "ferment-id": "ferment-hakkou-seed-001",
      "batch-id": "batch-hakkou-seed-001",
      "from-status": "running",
      "to-status": "done",
    });
    assert.equal(liveApplyOut.ok, true);
    assert.equal(liveApplyOut.executionMode, "VALIDATE_AND_EXECUTE");
  });
});
