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

export namespace FermentationBatch {
  export type PropertyKeys =
    | 'batchDid'
    | 'batchId'
    | 'batchRkey'
    | 'batchStatus'
    | 'batchType'
    | 'createdAt'
    | 'egressPermitted'
    | 'executionMode'
    | 'governanceStatus'
    | 'irreversibleOneWay'
    | 'localOnlyStorageKey'
    | 'startDate'
    | 'targetEndDate'
    | 'updatedAt'
    | 'validationDigest';

  export interface Links {
    readonly fermentRuns: FermentRun.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'BatchDid'
     */
    readonly batchDid: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'BatchId'
     */
    readonly batchId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'BatchRkey'
     */
    readonly batchRkey: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'BatchStatus'
     */
    readonly batchStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'BatchType'
     */
    readonly batchType: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CreatedAt'
     */
    readonly createdAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EgressPermitted'
     */
    readonly egressPermitted: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExecutionMode'
     */
    readonly executionMode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GovernanceStatus'
     */
    readonly governanceStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'IrreversibleOneWay'
     */
    readonly irreversibleOneWay: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'LocalOnlyStorageKey'
     */
    readonly localOnlyStorageKey: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StartDate'
     */
    readonly startDate: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TargetEndDate'
     */
    readonly targetEndDate: $PropType['string'] | undefined;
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
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<FermentationBatch, FermentationBatch.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof FermentationBatch.Props = keyof FermentationBatch.Props,
  > = $Osdk.Instance<FermentationBatch, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof FermentationBatch.Props = keyof FermentationBatch.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface FermentationBatch extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'FermentationBatch';
  primaryKeyApiName: 'batchId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: FermentationBatch.ObjectSet;
    props: FermentationBatch.Props;
    linksType: FermentationBatch.Links;
    strictProps: FermentationBatch.StrictProps;
    requiredProps: 'batchId';
    apiName: 'FermentationBatch';
    description: 'Local fermentation batch record (cloud.itonami.hakkou.batch) stored under itonami.hakkou.v1 with irreversible one-way status progression.';
    displayName: 'Fermentation Batch';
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
      fermentRuns: $ObjectMetadata.Link<FermentRun, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'batchId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'BatchDid'
       */
      batchDid: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'BatchId'
       */
      batchId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'BatchRkey'
       */
      batchRkey: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'BatchStatus'
       */
      batchStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'BatchType'
       */
      batchType: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CreatedAt'
       */
      createdAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EgressPermitted'
       */
      egressPermitted: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExecutionMode'
       */
      executionMode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GovernanceStatus'
       */
      governanceStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'IrreversibleOneWay'
       */
      irreversibleOneWay: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'LocalOnlyStorageKey'
       */
      localOnlyStorageKey: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StartDate'
       */
      startDate: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TargetEndDate'
       */
      targetEndDate: $PropertyDef<'string', 'nullable', 'single'>;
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
    };
    rid: 'ri.FermentationBatch';
    status: 'ACTIVE';
    titleProperty: 'batchId';
    type: 'object';
    visibility: undefined;
  };
}

export const FermentationBatch = {
  type: 'object',
  apiName: 'FermentationBatch',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'batchId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.FermentationBatch',
  },
} satisfies FermentationBatch & { internalDoNotUseMetadata: { rid: string } } as FermentationBatch;
