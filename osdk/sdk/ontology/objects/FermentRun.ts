import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { FermentationBatch } from './FermentationBatch.js';
import type { FermentationAuditTrail } from './FermentationAuditTrail.js';
import type { VascularFlowLink } from './VascularFlowLink.js';
import type { HakkouCharterGate } from './HakkouCharterGate.js';
import type {
  PropertyKeys as $PropertyKeys,
  ObjectTypeDefinition as $ObjectTypeDefinition,
  ObjectMetadata as $ObjectMetadata,
} from '@osdk/client';
import type {
  ObjectSet as $ObjectSet,
  Osdk as $Osdk,
  OsdkObject as $OsdkObject,
  PropertyValueWireToClient as $PropType,
  SingleLinkAccessor as $SingleLinkAccessor,
} from '@osdk/client';

export namespace FermentRun {
  export type PropertyKeys =
    | 'agentDid'
    | 'batchId'
    | 'egressPermitted'
    | 'errorReason'
    | 'executionMode'
    | 'fermentDid'
    | 'fermentId'
    | 'fermentRkey'
    | 'fermentStatus'
    | 'governanceStatus'
    | 'inputKind'
    | 'inputRef'
    | 'outputKind'
    | 'resultRef'
    | 'sourceFixationDid'
    | 'startedAt'
    | 'updatedAt'
    | 'validationDigest'
    | 'writeOnlyIrreversible';

  export interface Links {
    readonly auditTrails: FermentationAuditTrail.ObjectSet;
    readonly batch: $SingleLinkAccessor<FermentationBatch>;
    readonly charterGates: HakkouCharterGate.ObjectSet;
    readonly vascularFlows: VascularFlowLink.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'AgentDid'
     */
    readonly agentDid: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'BatchId'
     */
    readonly batchId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EgressPermitted'
     */
    readonly egressPermitted: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ErrorReason'
     */
    readonly errorReason: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExecutionMode'
     */
    readonly executionMode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'FermentDid'
     */
    readonly fermentDid: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'FermentId'
     */
    readonly fermentId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'FermentRkey'
     */
    readonly fermentRkey: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'FermentStatus'
     */
    readonly fermentStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GovernanceStatus'
     */
    readonly governanceStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'InputKind'
     */
    readonly inputKind: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'InputRef'
     */
    readonly inputRef: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'OutputKind'
     */
    readonly outputKind: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ResultRef'
     */
    readonly resultRef: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SourceFixationDid'
     */
    readonly sourceFixationDid: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StartedAt'
     */
    readonly startedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'WriteOnlyIrreversible'
     */
    readonly writeOnlyIrreversible: $PropType['boolean'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<FermentRun, FermentRun.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof FermentRun.Props = keyof FermentRun.Props,
  > = $Osdk.Instance<FermentRun, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof FermentRun.Props = keyof FermentRun.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface FermentRun extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'FermentRun';
  primaryKeyApiName: 'fermentId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: FermentRun.ObjectSet;
    props: FermentRun.Props;
    linksType: FermentRun.Links;
    strictProps: FermentRun.StrictProps;
    requiredProps: 'fermentId';
    apiName: 'FermentRun';
    description: 'Irreversible write-only fermentation run (cloud.itonami.hakkou.ferment) transforming fixed koke signals (glucose) into structured knowledge (ethanol) for ki absorption.';
    displayName: 'Ferment Run';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {
      HakkouGovernedArtifact: {};
    };
    inverseInterfaceMap: {
      HakkouGovernedArtifact: {};
    };
    links: {
      auditTrails: $ObjectMetadata.Link<FermentationAuditTrail, true>;
      batch: $ObjectMetadata.Link<FermentationBatch, false>;
      charterGates: $ObjectMetadata.Link<HakkouCharterGate, true>;
      vascularFlows: $ObjectMetadata.Link<VascularFlowLink, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'fermentId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'AgentDid'
       */
      agentDid: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'BatchId'
       */
      batchId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EgressPermitted'
       */
      egressPermitted: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ErrorReason'
       */
      errorReason: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExecutionMode'
       */
      executionMode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FermentDid'
       */
      fermentDid: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FermentId'
       */
      fermentId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FermentRkey'
       */
      fermentRkey: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FermentStatus'
       */
      fermentStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GovernanceStatus'
       */
      governanceStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'InputKind'
       */
      inputKind: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'InputRef'
       */
      inputRef: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'OutputKind'
       */
      outputKind: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ResultRef'
       */
      resultRef: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SourceFixationDid'
       */
      sourceFixationDid: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StartedAt'
       */
      startedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'WriteOnlyIrreversible'
       */
      writeOnlyIrreversible: $PropertyDef<'boolean', 'nullable', 'single'>;
    };
    rid: 'ri.FermentRun';
    status: 'ACTIVE';
    titleProperty: 'fermentId';
    type: 'object';
    visibility: undefined;
  };
}

export const FermentRun = {
  type: 'object',
  apiName: 'FermentRun',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'fermentId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.FermentRun',
  },
} satisfies FermentRun & { internalDoNotUseMetadata: { rid: string } } as FermentRun;
