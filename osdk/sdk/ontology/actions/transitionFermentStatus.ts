import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace transitionFermentStatus {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    actorDid: {
      displayName: 'ActorDid';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    batchId: {
      displayName: 'BatchId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    co2Digest: {
      displayName: 'Co2Digest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    egressPermitted: {
      displayName: 'EgressPermitted';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    emittedAt: {
      displayName: 'EmittedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    eventKind: {
      displayName: 'EventKind';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    executionMode: {
      displayName: 'ExecutionMode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    executionPlane: {
      displayName: 'ExecutionPlane';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    fermentId: {
      displayName: 'FermentId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    governanceStatus: {
      displayName: 'GovernanceStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    nextStatus: {
      displayName: 'NextStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    previousStatus: {
      displayName: 'PreviousStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    trailId: {
      displayName: 'TrailId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    validationDigest: {
      displayName: 'ValidationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  export interface Params {
    readonly actorDid: ActionParam.PrimitiveType<'string'>;

    readonly batchId: ActionParam.PrimitiveType<'string'>;

    readonly co2Digest: ActionParam.PrimitiveType<'string'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly emittedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly eventKind: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly executionPlane: ActionParam.PrimitiveType<'string'>;

    readonly fermentId: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly nextStatus: ActionParam.PrimitiveType<'string'>;

    readonly previousStatus: ActionParam.PrimitiveType<'string'>;

    readonly trailId: ActionParam.PrimitiveType<'string'>;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    applyAction<OP extends ApplyActionOptions>(
      args: transitionFermentStatus.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<transitionFermentStatus.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 *
 * @param {ActionParam.PrimitiveType<"string">} actorDid
 * @param {ActionParam.PrimitiveType<"string">} batchId
 * @param {ActionParam.PrimitiveType<"string">} co2Digest
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"timestamp">} emittedAt
 * @param {ActionParam.PrimitiveType<"string">} eventKind
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} executionPlane
 * @param {ActionParam.PrimitiveType<"string">} fermentId
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} nextStatus
 * @param {ActionParam.PrimitiveType<"string">} previousStatus
 * @param {ActionParam.PrimitiveType<"string">} trailId
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface transitionFermentStatus extends ActionDefinition<transitionFermentStatus.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'transitionFermentStatus';
    description: '';
    displayName: 'Transition Ferment Status';
    modifiedEntities: {
      FermentationAuditTrail: {
        created: true;
        modified: false;
      };
    };
    parameters: transitionFermentStatus.ParamsDefinition;
    rid: 'ri.action.transition-ferment-status';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'transition-ferment-status';

    signatures: transitionFermentStatus.Signatures;
  };
  apiName: 'transitionFermentStatus';
  type: 'action';
  unsanitizedApiName: 'transition-ferment-status';
  osdkMetadata: typeof $osdkMetadata;
}

export const transitionFermentStatus: transitionFermentStatus = {
  apiName: 'transitionFermentStatus',
  type: 'action',
  unsanitizedApiName: 'transition-ferment-status',
  osdkMetadata: $osdkMetadata,
};
