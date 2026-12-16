export const REPO_FULL_NAME = "cloud-itonami/app-itonami-hakkou" as const;
export const ONTOLOGY_RID = "ri.ontology.main.ontology.cloud-itonami-app-itonami-hakkou-v1" as const;
export const ONTOLOGY_NAMESPACE = "cloud.itonami.hakkoufermentation" as const;
export const ONTOLOGY_API_NAME = "cloudItonamiAppItonamiHakkou" as const;
export const ONTOLOGY_DISPLAY_NAME = "Hakkou Fermentation Ontology" as const;
export const ONTOLOGY_SUMMARY = "Ontology for tracking fermentation batches, runs, governance gates, audit trails, and vascular flow links in the koke→hakkou→ki signal transformation pipeline." as const;
export const INTERFACE_API_NAME = "gov.DomainGovernedArtifact" as const;
export const CROSS_ONTOLOGY_MODE = true as const;
export const ONTOLOGY_VERIFICATION_STATE = "hypothesis" as const;
export const CANONICAL_PARENT_OBJECT = "oac.SekaiShushuDomain" as const;
export const CANONICAL_PARENT_INTERFACE = "gov.DomainGovernedArtifact" as const;
export const IMPORTED_ONTOLOGY_REFS = ["west-manifest.governance-core (gov.DomainGovernedArtifact, gov.RepositoryAnchor)","itonami.oac.keisan.shushu (oac.SekaiShushuDomain)"] as const;
export const CROSS_ONTOLOGY_LINKS = [
  {
    "apiName": "hakkouFermentationToRepositoryAnchor",
    "fromObject": "FermentationBatch",
    "targetObject": "gov.RepositoryAnchor",
    "targetOntology": "west-manifest.governance-core",
    "foreignKey": "repositoryAnchorId"
  },
  {
    "apiName": "hakkouFermentationToCanonicalParent",
    "fromObject": "FermentationBatch",
    "targetObject": "oac.SekaiShushuDomain",
    "targetOntology": "itonami.oac.keisan.shushu",
    "foreignKey": "canonicalTargetId"
  }
] as const;
export const MD_DOCS_INDEXED = 2 as const;
export const SDK_PACKAGE_NAME = "@itonami/hakkou-fermentation-osdk/1" as const;
export const GREEN_CROSS_ADR = "ADR-2608130100" as const;
export const CREDENTIAL_CARDS_ADR = "ADR-0093" as const;
export const RESERVED_YATAVERSE_PORT = 8788 as const;

export const EXECUTION_MODES = ["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"] as const;
export type ExecutionMode = (typeof EXECUTION_MODES)[number];

export const GOVERNANCE_STATUSES = ["admitted", "passed", "recorded", "blocked"] as const;
export type GovernanceStatus = (typeof GOVERNANCE_STATUSES)[number];

export const OBJECT_TYPE_PRIMARY_KEYS = {
  "FermentationBatch": "entityId",
  "FermentRun": "entityId",
  "HakkouCharterGate": "entityId",
  "HakkouGateReceipt": "entityId",
  "FermentationAuditTrail": "entityId",
  "VascularFlowLink": "entityId"
} as const;
export const ACTION_BINDINGS = {
  "register-fermentation-batch": {
    "objectType": "FermentationBatch",
    "primaryKey": "entityId"
  },
  "start-ferment-run": {
    "objectType": "FermentRun",
    "primaryKey": "entityId"
  },
  "transition-ferment-status": {
    "objectType": "FermentRun",
    "primaryKey": "entityId"
  },
  "evaluate-hakkou-charter-gate": {
    "objectType": "HakkouCharterGate",
    "primaryKey": "entityId"
  },
  "record-hakkou-gate-receipt": {
    "objectType": "HakkouGateReceipt",
    "primaryKey": "entityId"
  }
} as const;
export type ActionApiName = keyof typeof ACTION_BINDINGS;
