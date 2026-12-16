<!-- Auto-generated from osdk/ontology.mts + osdk/ontology.oac.kotoba. Do not hand-edit. -->
# cloud-itonami/app-itonami-hakkou — Palantir OSDK & Kotoba OaC

- **Ontology RID**: `ri.ontology.main.ontology.cloud-itonami-app-itonami-hakkou-v1`
- **Display Name**: Hakkou Fermentation Ontology
- **Verification State**: `hypothesis`
- **Canonical Interface**: `gov.DomainGovernedArtifact` (zero local interface duplication)
- **Canonical Parent Target**: `oac.SekaiShushuDomain`
- **Cross-Ontology Links (2)**: `hakkouFermentationToRepositoryAnchor` -> `gov.RepositoryAnchor`, `hakkouFermentationToCanonicalParent` -> `oac.SekaiShushuDomain`
- **Indexed Markdown Artifacts**: 2 (`osdk/docs-manifest.oac.kotoba`)

## Local ObjectTypes (6)
- `FermentationBatch` (PK: `entityId`) — A registered batch of koke-fixed glucose input awaiting or undergoing hakkou fermentation.
- `FermentRun` (PK: `entityId`) — An individual fermentation execution within a batch, tracking the irreversible conversion of glucose to ethanol.
- `HakkouCharterGate` (PK: `entityId`) — A governance gate that validates whether a ferment run may proceed under the domain charter.
- `HakkouGateReceipt` (PK: `entityId`) — An immutable receipt recording the outcome of a charter gate evaluation.
- `FermentationAuditTrail` (PK: `entityId`) — An append-only audit record capturing state transitions and events within the fermentation pipeline.
- `VascularFlowLink` (PK: `entityId`) — A structural link representing the flow of signal (glucose→ethanol) between fermentation stages in the koke→hakkou→ki pipeline.
