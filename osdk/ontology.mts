import {
  defineCreateObjectAction,
  defineInterface,
  defineLink,
  defineObject,
  defineSharedPropertyType,
} from "@osdk/maker";
import {
  AUDIT_EVENT_KINDS,
  BATCH_TYPES,
  EXECUTION_MODES,
  EXECUTION_PLANES,
  FERMENT_INPUT_KINDS,
  FERMENT_OUTPUT_KINDS,
  FERMENT_STATUSES,
  GATE_VERDICTS,
  GOVERNANCE_STATUSES,
  HAKKOU_CHARTER_GATES,
} from "./constants.mts";

const str = () => ({ type: "string" as const });
const bool = () => ({ type: "boolean" as const });
const ts = () => ({ type: "timestamp" as const });

const oneOf = (values: readonly string[]) => ({
  type: "oneOf" as const,
  oneOf: values.map((value) => ({
    label: value,
    value: { type: "string" as const, string: value },
  })),
});

const requiredStr = () => ({ customParameterType: "string" as const, required: true });
const requiredBool = () => ({ customParameterType: "boolean" as const, required: true });
const requiredTs = () => ({ customParameterType: "timestamp" as const, required: true });
const requiredChoice = (values: readonly string[]) => ({
  customParameterType: "string" as const,
  required: true,
  allowedValues: oneOf(values),
});

export const sptValidationDigest = defineSharedPropertyType({
  apiName: "validationDigest",
  displayName: "Validation Digest",
  type: "string",
  description:
    "Canonical SHA-256 digest binding VALIDATE_ONLY admission to VALIDATE_AND_EXECUTE.",
});

export const sptExecutionMode = defineSharedPropertyType({
  apiName: "executionMode",
  displayName: "Execution Mode",
  type: "string",
  description:
    "Palantir OSDK governed execution mode (VALIDATE_ONLY or VALIDATE_AND_EXECUTE).",
});

export const sptEgressPermitted = defineSharedPropertyType({
  apiName: "egressPermitted",
  displayName: "Egress Permitted",
  type: "boolean",
  description:
    "Green-Cross ADR-2608130100 egress flag; defaults to false (fail-closed, zero network egress).",
});

export const sptGovernanceStatus = defineSharedPropertyType({
  apiName: "governanceStatus",
  displayName: "Governance Status",
  type: "string",
  description: "Fail-closed OSDK governance status.",
});

export const hakkouGovernedArtifact = defineInterface({
  apiName: "HakkouGovernedArtifact",
  displayName: "Hakkou Governed Artifact",
  description:
    "Common interface for cloud-itonami/app-itonami-hakkou (Hakkou 発酵) objects governed under charter gates HK1-HK7, Green-Cross (ADR-2608130100), and Credential Cards (ADR-0093).",
  properties: {
    validationDigest: sptValidationDigest,
    executionMode: sptExecutionMode,
    egressPermitted: sptEgressPermitted,
    governanceStatus: sptGovernanceStatus,
  },
});

const interfaceMapping = [
  {
    implements: hakkouGovernedArtifact,
    propertyMapping: [
      { interfaceProperty: "validationDigest", mapsTo: "validationDigest" },
      { interfaceProperty: "executionMode", mapsTo: "executionMode" },
      { interfaceProperty: "egressPermitted", mapsTo: "egressPermitted" },
      { interfaceProperty: "governanceStatus", mapsTo: "governanceStatus" },
    ],
  },
];

// 1/6: FermentationBatch (cloud.itonami.hakkou.batch)
export const fermentationBatch = defineObject({
  apiName: "FermentationBatch",
  displayName: "Fermentation Batch",
  pluralDisplayName: "Fermentation Batches",
  description:
    "Local fermentation batch record (cloud.itonami.hakkou.batch) stored under itonami.hakkou.v1 with irreversible one-way status progression.",
  primaryKeyPropertyApiName: "batchId",
  titlePropertyApiName: "batchId",
  implementsInterfaces: interfaceMapping,
  properties: {
    batchId: str(),
    batchDid: str(),
    batchRkey: str(),
    batchType: str(),
    startDate: str(),
    targetEndDate: str(),
    batchStatus: str(),
    irreversibleOneWay: bool(),
    localOnlyStorageKey: str(),
    egressPermitted: bool(),
    executionMode: str(),
    validationDigest: str(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

// 2/6: FermentRun (cloud.itonami.hakkou.ferment)
export const fermentRun = defineObject({
  apiName: "FermentRun",
  displayName: "Ferment Run",
  pluralDisplayName: "Ferment Runs",
  description:
    "Irreversible write-only fermentation run (cloud.itonami.hakkou.ferment) transforming fixed koke signals (glucose) into structured knowledge (ethanol) for ki absorption.",
  primaryKeyPropertyApiName: "fermentId",
  titlePropertyApiName: "fermentId",
  implementsInterfaces: interfaceMapping,
  properties: {
    fermentId: str(),
    fermentDid: str(),
    fermentRkey: str(),
    batchId: str(),
    agentDid: str(),
    inputKind: str(),
    inputRef: str(),
    outputKind: str(),
    fermentStatus: str(),
    sourceFixationDid: str(),
    resultRef: str(),
    errorReason: str(),
    writeOnlyIrreversible: bool(),
    egressPermitted: bool(),
    executionMode: str(),
    validationDigest: str(),
    governanceStatus: str(),
    startedAt: ts(),
    updatedAt: ts(),
  },
});

// 3/6: FermentationAuditTrail (immutable CO2 trail)
export const fermentationAuditTrail = defineObject({
  apiName: "FermentationAuditTrail",
  displayName: "Fermentation Audit Trail",
  pluralDisplayName: "Fermentation Audit Trails",
  description:
    "Immutable write-only CO2 audit trail emitted on every Hakkou batch creation, fermentation start, or one-way status transition.",
  primaryKeyPropertyApiName: "trailId",
  titlePropertyApiName: "eventKind",
  implementsInterfaces: interfaceMapping,
  properties: {
    trailId: str(),
    fermentId: str(),
    batchId: str(),
    eventKind: str(),
    previousStatus: str(),
    nextStatus: str(),
    co2Digest: str(),
    actorDid: str(),
    executionPlane: str(),
    egressPermitted: bool(),
    executionMode: str(),
    validationDigest: str(),
    governanceStatus: str(),
    emittedAt: ts(),
  },
});

// 4/6: VascularFlowLink (koke -> hakkou -> ki)
export const vascularFlowLink = defineObject({
  apiName: "VascularFlowLink",
  displayName: "Vascular Flow Link",
  pluralDisplayName: "Vascular Flow Links",
  description:
    "Bonsai vascular flow lineage linking upstream koke fixation (glucose), hakkou fermentation, and downstream ki absorption (ethanol) with strict local storage isolation.",
  primaryKeyPropertyApiName: "flowId",
  titlePropertyApiName: "stageTransition",
  implementsInterfaces: interfaceMapping,
  properties: {
    flowId: str(),
    fermentId: str(),
    upstreamActor: str(),
    currentActor: str(),
    downstreamActor: str(),
    stageTransition: str(),
    sourceFixationDid: str(),
    targetAbsorptionRef: str(),
    crossAppDirectWritePermitted: bool(),
    egressPermitted: bool(),
    executionMode: str(),
    validationDigest: str(),
    governanceStatus: str(),
    verifiedAt: ts(),
  },
});

// 5/6: HakkouCharterGate (HK1-HK7)
export const hakkouCharterGate = defineObject({
  apiName: "HakkouCharterGate",
  displayName: "Hakkou Charter Gate",
  pluralDisplayName: "Hakkou Charter Gates",
  description:
    "Fail-closed domain charter gate (HK1-HK7) enforcing irreversible fermentation, ADR-2608130100 Green-Cross zero egress, ADR-0093 Credential Cards isolation, port 8788 isolation, KOTOBA-159 static host-info, vendor pins, and CO2 audit integrity.",
  primaryKeyPropertyApiName: "gateId",
  titlePropertyApiName: "gateCode",
  implementsInterfaces: interfaceMapping,
  properties: {
    gateId: str(),
    fermentId: str(),
    gateCode: str(),
    gateTitle: str(),
    adrReference: str(),
    invariantSummary: str(),
    verdict: str(),
    failureReason: str(),
    executionPlane: str(),
    egressPermitted: bool(),
    executionMode: str(),
    validationDigest: str(),
    governanceStatus: str(),
    evaluatedAt: ts(),
  },
});

// 6/6: HakkouGateReceipt
export const hakkouGateReceipt = defineObject({
  apiName: "HakkouGateReceipt",
  displayName: "Hakkou Gate Receipt",
  pluralDisplayName: "Hakkou Gate Receipts",
  description:
    "Verifiable admission and execution receipt for a Hakkou charter gate under VALIDATE_ONLY -> VALIDATE_AND_EXECUTE.",
  primaryKeyPropertyApiName: "receiptId",
  titlePropertyApiName: "gateCode",
  implementsInterfaces: interfaceMapping,
  properties: {
    receiptId: str(),
    gateId: str(),
    gateCode: str(),
    targetId: str(),
    actor: str(),
    executionPlane: str(),
    verdict: str(),
    dryRunDigest: str(),
    egressPermitted: bool(),
    executionMode: str(),
    validationDigest: str(),
    governanceStatus: str(),
    recordedAt: ts(),
  },
});

// LinkTypes (5 links / 10 directed traversals)
export const linkBatchToFermentRuns = defineLink({
  apiName: "batchToFermentRuns",
  one: {
    object: fermentationBatch,
    metadata: {
      apiName: "fermentRuns",
      displayName: "Ferment Run",
      pluralDisplayName: "Ferment Runs",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: fermentRun,
    metadata: {
      apiName: "batch",
      displayName: "Batch",
      pluralDisplayName: "Batches",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "batchId",
});

export const linkFermentRunToAuditTrails = defineLink({
  apiName: "fermentRunToAuditTrails",
  one: {
    object: fermentRun,
    metadata: {
      apiName: "auditTrails",
      displayName: "Audit Trail",
      pluralDisplayName: "Audit Trails",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: fermentationAuditTrail,
    metadata: {
      apiName: "fermentRun",
      displayName: "Ferment Run",
      pluralDisplayName: "Ferment Runs",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "fermentId",
});

export const linkFermentRunToVascularFlows = defineLink({
  apiName: "fermentRunToVascularFlows",
  one: {
    object: fermentRun,
    metadata: {
      apiName: "vascularFlows",
      displayName: "Vascular Flow",
      pluralDisplayName: "Vascular Flows",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: vascularFlowLink,
    metadata: {
      apiName: "fermentRun",
      displayName: "Ferment Run",
      pluralDisplayName: "Ferment Runs",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "fermentId",
});

export const linkFermentRunToCharterGates = defineLink({
  apiName: "fermentRunToCharterGates",
  one: {
    object: fermentRun,
    metadata: {
      apiName: "charterGates",
      displayName: "Charter Gate",
      pluralDisplayName: "Charter Gates",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: hakkouCharterGate,
    metadata: {
      apiName: "fermentRun",
      displayName: "Ferment Run",
      pluralDisplayName: "Ferment Runs",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "fermentId",
});

export const linkCharterGateToGateReceipts = defineLink({
  apiName: "charterGateToGateReceipts",
  one: {
    object: hakkouCharterGate,
    metadata: {
      apiName: "gateReceipts",
      displayName: "Gate Receipt",
      pluralDisplayName: "Gate Receipts",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: hakkouGateReceipt,
    metadata: {
      apiName: "charterGate",
      displayName: "Charter Gate",
      pluralDisplayName: "Charter Gates",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "gateId",
});

// ActionTypes (5 actions with VALIDATE_ONLY -> VALIDATE_AND_EXECUTE discipline)
export const actionRegisterFermentationBatch = defineCreateObjectAction({
  objectType: fermentationBatch,
  apiName: "register-fermentation-batch",
  displayName: "Register Fermentation Batch",
  status: "active",
  parameterConfiguration: {
    batchId: requiredStr(),
    batchDid: requiredStr(),
    batchRkey: requiredStr(),
    batchType: requiredChoice(BATCH_TYPES),
    startDate: requiredStr(),
    targetEndDate: requiredStr(),
    batchStatus: requiredChoice(FERMENT_STATUSES),
    irreversibleOneWay: requiredBool(),
    localOnlyStorageKey: requiredStr(),
    egressPermitted: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    governanceStatus: requiredChoice(GOVERNANCE_STATUSES),
    createdAt: requiredTs(),
    updatedAt: requiredTs(),
  },
});

export const actionStartFermentRun = defineCreateObjectAction({
  objectType: fermentRun,
  apiName: "start-ferment-run",
  displayName: "Start Ferment Run",
  status: "active",
  parameterConfiguration: {
    fermentId: requiredStr(),
    fermentDid: requiredStr(),
    fermentRkey: requiredStr(),
    batchId: requiredStr(),
    agentDid: requiredStr(),
    inputKind: requiredChoice(FERMENT_INPUT_KINDS),
    inputRef: requiredStr(),
    outputKind: requiredChoice(FERMENT_OUTPUT_KINDS),
    fermentStatus: requiredChoice(FERMENT_STATUSES),
    sourceFixationDid: requiredStr(),
    resultRef: requiredStr(),
    errorReason: requiredStr(),
    writeOnlyIrreversible: requiredBool(),
    egressPermitted: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    governanceStatus: requiredChoice(GOVERNANCE_STATUSES),
    startedAt: requiredTs(),
    updatedAt: requiredTs(),
  },
});

export const actionTransitionFermentStatus = defineCreateObjectAction({
  objectType: fermentationAuditTrail,
  apiName: "transition-ferment-status",
  displayName: "Transition Ferment Status",
  status: "active",
  parameterConfiguration: {
    trailId: requiredStr(),
    fermentId: requiredStr(),
    batchId: requiredStr(),
    eventKind: requiredChoice(AUDIT_EVENT_KINDS),
    previousStatus: requiredChoice(FERMENT_STATUSES),
    nextStatus: requiredChoice(FERMENT_STATUSES),
    co2Digest: requiredStr(),
    actorDid: requiredStr(),
    executionPlane: requiredChoice(EXECUTION_PLANES),
    egressPermitted: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    governanceStatus: requiredChoice(GOVERNANCE_STATUSES),
    emittedAt: requiredTs(),
  },
});

export const actionEvaluateHakkouCharterGate = defineCreateObjectAction({
  objectType: hakkouCharterGate,
  apiName: "evaluate-hakkou-charter-gate",
  displayName: "Evaluate Hakkou Charter Gate",
  status: "active",
  parameterConfiguration: {
    gateId: requiredStr(),
    fermentId: requiredStr(),
    gateCode: requiredChoice(HAKKOU_CHARTER_GATES),
    gateTitle: requiredStr(),
    adrReference: requiredStr(),
    invariantSummary: requiredStr(),
    verdict: requiredChoice(GATE_VERDICTS),
    failureReason: requiredStr(),
    executionPlane: requiredChoice(EXECUTION_PLANES),
    egressPermitted: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    governanceStatus: requiredChoice(GOVERNANCE_STATUSES),
    evaluatedAt: requiredTs(),
  },
});

export const actionRecordHakkouGateReceipt = defineCreateObjectAction({
  objectType: hakkouGateReceipt,
  apiName: "record-hakkou-gate-receipt",
  displayName: "Record Hakkou Gate Receipt",
  status: "active",
  parameterConfiguration: {
    receiptId: requiredStr(),
    gateId: requiredStr(),
    gateCode: requiredChoice(HAKKOU_CHARTER_GATES),
    targetId: requiredStr(),
    actor: requiredStr(),
    executionPlane: requiredChoice(EXECUTION_PLANES),
    verdict: requiredChoice(GATE_VERDICTS),
    dryRunDigest: requiredStr(),
    egressPermitted: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    governanceStatus: requiredChoice(GOVERNANCE_STATUSES),
    recordedAt: requiredTs(),
  },
});
