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

export namespace VascularFlowLink {
  export type PropertyKeys =
    | 'crossAppDirectWritePermitted'
    | 'currentActor'
    | 'downstreamActor'
    | 'egressPermitted'
    | 'executionMode'
    | 'fermentId'
    | 'flowId'
    | 'governanceStatus'
    | 'sourceFixationDid'
    | 'stageTransition'
    | 'targetAbsorptionRef'
    | 'upstreamActor'
    | 'validationDigest'
    | 'verifiedAt';

  export interface Links {
    readonly fermentRun: $SingleLinkAccessor<FermentRun>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'CrossAppDirectWritePermitted'
     */
    readonly crossAppDirectWritePermitted: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CurrentActor'
     */
    readonly currentActor: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DownstreamActor'
     */
    readonly downstreamActor: $PropType['string'] | undefined;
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
     *   display name: 'FermentId'
     */
    readonly fermentId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'FlowId'
     */
    readonly flowId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'GovernanceStatus'
     */
    readonly governanceStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SourceFixationDid'
     */
    readonly sourceFixationDid: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StageTransition'
     */
    readonly stageTransition: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TargetAbsorptionRef'
     */
    readonly targetAbsorptionRef: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpstreamActor'
     */
    readonly upstreamActor: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'VerifiedAt'
     */
    readonly verifiedAt: $PropType['timestamp'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<VascularFlowLink, VascularFlowLink.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof VascularFlowLink.Props = keyof VascularFlowLink.Props,
  > = $Osdk.Instance<VascularFlowLink, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof VascularFlowLink.Props = keyof VascularFlowLink.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface VascularFlowLink extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'VascularFlowLink';
  primaryKeyApiName: 'flowId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: VascularFlowLink.ObjectSet;
    props: VascularFlowLink.Props;
    linksType: VascularFlowLink.Links;
    strictProps: VascularFlowLink.StrictProps;
    requiredProps: 'flowId';
    apiName: 'VascularFlowLink';
    description: 'Bonsai vascular flow lineage linking upstream koke fixation (glucose), hakkou fermentation, and downstream ki absorption (ethanol) with strict local storage isolation.';
    displayName: 'Vascular Flow Link';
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
    primaryKeyApiName: 'flowId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'CrossAppDirectWritePermitted'
       */
      crossAppDirectWritePermitted: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CurrentActor'
       */
      currentActor: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DownstreamActor'
       */
      downstreamActor: $PropertyDef<'string', 'nullable', 'single'>;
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
       *   display name: 'FermentId'
       */
      fermentId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FlowId'
       */
      flowId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GovernanceStatus'
       */
      governanceStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SourceFixationDid'
       */
      sourceFixationDid: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StageTransition'
       */
      stageTransition: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TargetAbsorptionRef'
       */
      targetAbsorptionRef: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpstreamActor'
       */
      upstreamActor: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'VerifiedAt'
       */
      verifiedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
    };
    rid: 'ri.VascularFlowLink';
    status: 'ACTIVE';
    titleProperty: 'stageTransition';
    type: 'object';
    visibility: undefined;
  };
}

export const VascularFlowLink = {
  type: 'object',
  apiName: 'VascularFlowLink',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'flowId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.VascularFlowLink',
  },
} satisfies VascularFlowLink & { internalDoNotUseMetadata: { rid: string } } as VascularFlowLink;
