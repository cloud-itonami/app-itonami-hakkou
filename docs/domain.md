# hakkou kotoba

Phase E Option B reference implementation of hakkou (発酵 / fermentation) on the itonami substrate.

Per [ADR-2605203000](../../../90-docs/adr/2605203000-kotoba-write-target-options.md), hakkou migrates from vendor's `createKyselyDb` + BPMN ferment-pipeline.bpmn to **Option B** — PDS XRPC writes via `@etzhayyim/sdk e.write()`.

Coverage: **2 of 2 (100%) canonical** hakkou commands ported + 1 helper.

| Tier | Commands | Slice |
|---|---|---|
| Ferment | startFerment, getFerment, updateFermentStatus | **1** |

## Bonsai vascular flow

```
koke (fixSignal)  →  hakkou (startFerment)  →  ki (absorb)
                                              → synthesize → bloom
```

## State machine

```
pending → running → done
              ↘ failed
```

`updateFermentStatus` moves a ferment and `updateBatchStatus` moves a batch. Both refuse any other transition.

## Authority-chain DIDs

```
did:web:hakkou.itonami.cloud:ferment:{fermentId-slug}
```

## Sibling reference impls (10 actors)

| Actor | Coverage | Status |
|---|---|---|
| hanrei | 31/31 | complete |
| ipaddress | 37/37 | complete |
| sbom | 17/N (canonical 4/4) | canonical complete |
| kiyo | 12/12 | complete |
| ki | 4/4 | complete |
| otakiage | 13 (10/10 canonical) | complete |
| houki | 9 (8/8 canonical) | complete |
| open-banking | 5/5 | complete |
| open-denki | 12/12 | complete |
| koke | 4/4 | complete |
| **hakkou** | **3 (2/2 canonical)** | **complete** |
