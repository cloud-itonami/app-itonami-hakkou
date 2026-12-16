import {
  type InterfaceType,
  type ObjectType,
  OntologyEntityTypeEnum,
  defineCreateObjectAction,
  defineLink,
  defineObject,
  importOntologyEntity,
  importSharedPropertyType,
} from "@osdk/maker";

const str = () => ({ type: "string" as const });
const int = () => ({ type: "integer" as const });
const dbl = () => ({ type: "double" as const });
const bool = () => ({ type: "boolean" as const });
const ts = () => ({ type: "timestamp" as const });

const oneOf = (values: readonly string[]) => ({
  type: "oneOf" as const,
  oneOf: values.map((value) => ({
    label: value,
    value: { type: "string" as const, string: value },
  })),
});

const reqStr = () => ({ customParameterType: "string" as const, required: true });
const reqInt = () => ({ customParameterType: "integer" as const, required: true });
const reqDbl = () => ({ customParameterType: "double" as const, required: true });
const reqBool = () => ({ customParameterType: "boolean" as const, required: true });
const reqTs = () => ({ customParameterType: "timestamp" as const, required: true });
const reqChoice = (values: readonly string[]) => ({
  customParameterType: "string" as const,
  required: true,
  allowedValues: oneOf(values),
});

// Canonical SharedPropertyTypes imported from com-junkawasaki/west-manifest governance-core (zero local duplication)
export const sptValidationDigest = importSharedPropertyType({
  apiName: "validationDigest",
  packageName: "gov",
  typeHint: "string",
});
export const sptExecutionMode = importSharedPropertyType({
  apiName: "executionMode",
  packageName: "gov",
  typeHint: "string",
});
export const sptEgressPermitted = importSharedPropertyType({
  apiName: "egressPermitted",
  packageName: "gov",
  typeHint: "boolean",
});
export const sptGovernanceStatus = importSharedPropertyType({
  apiName: "governanceStatus",
  packageName: "gov",
  typeHint: "string",
});

// Canonical InterfaceType imported from west-manifest.governance-core
export const extDomainGovernedArtifact = {
  __type: OntologyEntityTypeEnum.INTERFACE_TYPE,
  apiName: "gov.DomainGovernedArtifact",
  displayMetadata: {
    displayName: "DomainGovernedArtifact",
    description: "Canonical governed artifact interface imported from west-manifest governance-core.",
  },
  status: { type: "active" as const },
  extendsInterfaces: [],
  links: [],
  propertiesV2: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
  propertiesV3: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
} as const;
importOntologyEntity(extDomainGovernedArtifact as unknown as Parameters<typeof importOntologyEntity>[0]);

// Canonical parent ObjectTypes imported for cross-ontology defineLink
export const extRepositoryAnchor = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "gov.RepositoryAnchor",
  displayName: "Repository Anchor",
  pluralDisplayName: "Repository Anchors",
  primaryKeyPropertyApiName: "repoId",
  titlePropertyApiName: "repoId",
  properties: [
    { apiName: "repoId", type: "string", displayName: "Repository ID" },
    { apiName: "org", type: "string", displayName: "Owned Organization" },
    { apiName: "verificationState", type: "string", displayName: "Verification State" },
  ],
} as const;
importOntologyEntity(extRepositoryAnchor as unknown as Parameters<typeof importOntologyEntity>[0]);

export const extCanonicalParent = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "oac.SekaiShushuDomain",
  displayName: "Sekai Shushu Domain",
  pluralDisplayName: "Sekai Shushu Domains",
  primaryKeyPropertyApiName: "domainId",
  titlePropertyApiName: "domainId",
  properties: [
    { apiName: "domainId", type: "string", displayName: "Canonical Parent ID" },
    { apiName: "canonicalCode", type: "string", displayName: "Canonical Code" },
  ],
} as const;
importOntologyEntity(extCanonicalParent as unknown as Parameters<typeof importOntologyEntity>[0]);

const interfaceMapping = [
  {
    implements: extDomainGovernedArtifact as unknown as InterfaceType,
    propertyMapping: [
      { interfaceProperty: "gov.validationDigest", mapsTo: "validationDigest" },
      { interfaceProperty: "gov.executionMode", mapsTo: "executionMode" },
      { interfaceProperty: "gov.egressPermitted", mapsTo: "egressPermitted" },
      { interfaceProperty: "gov.governanceStatus", mapsTo: "governanceStatus" },
    ],
  },
];

export const objFermentationBatch = defineObject({
  apiName: "FermentationBatch",
  displayName: "Fermentation Batch",
  pluralDisplayName: "Fermentation Batchs",
  description: "A registered batch of koke-fixed glucose input awaiting or undergoing hakkou fermentation.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    batchLabel: str(),
    inputKind: str(),
    registeredAt: ts(),
    isActive: bool(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objFermentRun = defineObject({
  apiName: "FermentRun",
  displayName: "Ferment Run",
  pluralDisplayName: "Ferment Runs",
  description: "An individual fermentation execution within a batch, tracking the irreversible conversion of glucose to ethanol.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    status: str(),
    startedAt: ts(),
    outputKind: str(),
    isIrreversible: bool(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objHakkouCharterGate = defineObject({
  apiName: "HakkouCharterGate",
  displayName: "Hakkou Charter Gate",
  pluralDisplayName: "Hakkou Charter Gates",
  description: "A governance gate that validates whether a ferment run may proceed under the domain charter.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    verdict: str(),
    evaluatedAt: ts(),
    statusLabel: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objHakkouGateReceipt = defineObject({
  apiName: "HakkouGateReceipt",
  displayName: "Hakkou Gate Receipt",
  pluralDisplayName: "Hakkou Gate Receipts",
  description: "An immutable receipt recording the outcome of a charter gate evaluation.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    receiptDigest: str(),
    recordedAt: ts(),
    isFinalized: bool(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objFermentationAuditTrail = defineObject({
  apiName: "FermentationAuditTrail",
  displayName: "Fermentation Audit Trail",
  pluralDisplayName: "Fermentation Audit Trails",
  description: "An append-only audit record capturing state transitions and events within the fermentation pipeline.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    eventKind: str(),
    occurredAt: ts(),
    actorId: str(),
    isImmutable: bool(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objVascularFlowLink = defineObject({
  apiName: "VascularFlowLink",
  displayName: "Vascular Flow Link",
  pluralDisplayName: "Vascular Flow Links",
  description: "A structural link representing the flow of signal (glucose→ethanol) between fermentation stages in the koke→hakkou→ki pipeline.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    flowDirection: str(),
    flowVolume: dbl(),
    establishedAt: ts(),
    isSealed: bool(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const linkBatchContainsFermentRun = defineLink({
  apiName: "batchContainsFermentRun",
  one: {
    object: objFermentationBatch,
    metadata: {
      apiName: "fermentRuns",
      displayName: "fermentRuns",
      pluralDisplayName: "fermentRuns",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objFermentRun,
    metadata: {
      apiName: "parentBatch",
      displayName: "parentBatch",
      pluralDisplayName: "parentBatch",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkFermentRunRequiresCharterGate = defineLink({
  apiName: "fermentRunRequiresCharterGate",
  one: {
    object: objFermentRun,
    metadata: {
      apiName: "charterGates",
      displayName: "charterGates",
      pluralDisplayName: "charterGates",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objHakkouCharterGate,
    metadata: {
      apiName: "requiredByRun",
      displayName: "requiredByRun",
      pluralDisplayName: "requiredByRun",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkCharterGateProducesReceipt = defineLink({
  apiName: "charterGateProducesReceipt",
  one: {
    object: objHakkouCharterGate,
    metadata: {
      apiName: "gateReceipts",
      displayName: "gateReceipts",
      pluralDisplayName: "gateReceipts",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objHakkouGateReceipt,
    metadata: {
      apiName: "producingGate",
      displayName: "producingGate",
      pluralDisplayName: "producingGate",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkFermentRunGeneratesAuditTrail = defineLink({
  apiName: "fermentRunGeneratesAuditTrail",
  one: {
    object: objFermentRun,
    metadata: {
      apiName: "auditTrails",
      displayName: "auditTrails",
      pluralDisplayName: "auditTrails",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objFermentationAuditTrail,
    metadata: {
      apiName: "generatingRun",
      displayName: "generatingRun",
      pluralDisplayName: "generatingRun",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkBatchFeedsVascularFlow = defineLink({
  apiName: "batchFeedsVascularFlow",
  one: {
    object: objFermentationBatch,
    metadata: {
      apiName: "vascularFlowLinks",
      displayName: "vascularFlowLinks",
      pluralDisplayName: "vascularFlowLinks",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objVascularFlowLink,
    metadata: {
      apiName: "feedingBatch",
      displayName: "feedingBatch",
      pluralDisplayName: "feedingBatch",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkToRepositoryAnchor = defineLink({
  apiName: "hakkouFermentationToRepositoryAnchor",
  one: {
    object: extRepositoryAnchor as unknown as ObjectType,
    metadata: {
      apiName: "hakkouFermentationGovernedRecords",
      displayName: "hakkouFermentationGovernedRecords",
      pluralDisplayName: "hakkouFermentationGovernedRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objFermentationBatch,
    metadata: {
      apiName: "repositoryAnchor",
      displayName: "repositoryAnchor",
      pluralDisplayName: "repositoryAnchor",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "repositoryAnchorId",
});

export const linkToCanonicalParent = defineLink({
  apiName: "hakkouFermentationToCanonicalParent",
  one: {
    object: extCanonicalParent as unknown as ObjectType,
    metadata: {
      apiName: "hakkouFermentationDomainItems",
      displayName: "hakkouFermentationDomainItems",
      pluralDisplayName: "hakkouFermentationDomainItems",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objFermentationBatch,
    metadata: {
      apiName: "canonicalDomain",
      displayName: "canonicalDomain",
      pluralDisplayName: "canonicalDomain",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "canonicalTargetId",
});

export const actionRegisterFermentationBatch = defineCreateObjectAction({
  objectType: objFermentationBatch,
  apiName: "register-fermentation-batch",
  displayName: "Register Fermentation Batch",
  description: "Registers a new koke-fixed glucose batch for fermentation processing.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    batchLabel: reqStr(),
    inputKind: reqStr(),
    registeredAt: reqTs(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionStartFermentRun = defineCreateObjectAction({
  objectType: objFermentRun,
  apiName: "start-ferment-run",
  displayName: "Start Ferment Run",
  description: "Initiates a new ferment run within an active batch, converting glucose to structured ethanol.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    status: reqStr(),
    startedAt: reqTs(),
    outputKind: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionTransitionFermentStatus = defineCreateObjectAction({
  objectType: objFermentRun,
  apiName: "transition-ferment-status",
  displayName: "Transition Ferment Status",
  description: "Updates the status of an in-progress ferment run (e.g. from in-progress to completed or failed).",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    status: reqStr(),
    startedAt: reqTs(),
    outputKind: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionEvaluateHakkouCharterGate = defineCreateObjectAction({
  objectType: objHakkouCharterGate,
  apiName: "evaluate-hakkou-charter-gate",
  displayName: "Evaluate Hakkou Charter Gate",
  description: "Evaluates whether a ferment run satisfies the domain charter requirements and produces a verdict.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    verdict: reqStr(),
    evaluatedAt: reqTs(),
    statusLabel: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionRecordHakkouGateReceipt = defineCreateObjectAction({
  objectType: objHakkouGateReceipt,
  apiName: "record-hakkou-gate-receipt",
  displayName: "Record Hakkou Gate Receipt",
  description: "Records an immutable receipt capturing the outcome of a charter gate evaluation.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    receiptDigest: reqStr(),
    recordedAt: reqTs(),
    isFinalized: reqBool(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});
