import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { FermentRun } from './FermentRun.js';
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

export namespace FermentationAuditTrail {
  export type PropertyKeys =
    | 'actorDid'
    | 'batchId'
    | 'co2Digest'
    | 'egressPermitted'
    | 'emittedAt'
    | 'eventKind'
    | 'executionMode'
    | 'executionPlane'
    | 'fermentId'
    | 'governanceStatus'
    | 'nextStatus'
    | 'previousStatus'
    | 'trailId'
    | 'validationDigest';

  export interface Links {
    readonly fermentRun: $SingleLinkAccessor<FermentRun>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'ActorDid'
     */
    readonly actorDid: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'BatchId'
     */
    readonly batchId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Co2Digest'
     */
    readonly co2Digest: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EgressPermitted'
     */
    readonly egressPermitted: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EmittedAt'
     */
    readonly emittedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EventKind'
     */
    readonly eventKind: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExecutionMode'
     */
    readonly executionMode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExecutionPlane'
     */
    readonly executionPlane: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'FermentId'
     */
    readonly fermentId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GovernanceStatus'
     */
    readonly governanceStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'NextStatus'
     */
    readonly nextStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'PreviousStatus'
     */
    readonly previousStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TrailId'
     */
    readonly trailId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<FermentationAuditTrail, FermentationAuditTrail.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof FermentationAuditTrail.Props = keyof FermentationAuditTrail.Props,
  > = $Osdk.Instance<FermentationAuditTrail, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof FermentationAuditTrail.Props = keyof FermentationAuditTrail.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface FermentationAuditTrail extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'FermentationAuditTrail';
  primaryKeyApiName: 'trailId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: FermentationAuditTrail.ObjectSet;
    props: FermentationAuditTrail.Props;
    linksType: FermentationAuditTrail.Links;
    strictProps: FermentationAuditTrail.StrictProps;
    requiredProps: 'trailId';
    apiName: 'FermentationAuditTrail';
    description: 'Immutable write-only CO2 audit trail emitted on every Hakkou batch creation, fermentation start, or one-way status transition.';
    displayName: 'Fermentation Audit Trail';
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
      fermentRun: $ObjectMetadata.Link<FermentRun, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'trailId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'ActorDid'
       */
      actorDid: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'BatchId'
       */
      batchId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Co2Digest'
       */
      co2Digest: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EgressPermitted'
       */
      egressPermitted: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EmittedAt'
       */
      emittedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EventKind'
       */
      eventKind: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExecutionMode'
       */
      executionMode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExecutionPlane'
       */
      executionPlane: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FermentId'
       */
      fermentId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GovernanceStatus'
       */
      governanceStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'NextStatus'
       */
      nextStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'PreviousStatus'
       */
      previousStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TrailId'
       */
      trailId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.FermentationAuditTrail';
    status: 'ACTIVE';
    titleProperty: 'eventKind';
    type: 'object';
    visibility: undefined;
  };
}

export const FermentationAuditTrail = {
  type: 'object',
  apiName: 'FermentationAuditTrail',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'trailId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.FermentationAuditTrail',
  },
} satisfies FermentationAuditTrail & { internalDoNotUseMetadata: { rid: string } } as FermentationAuditTrail;
