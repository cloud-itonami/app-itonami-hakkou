import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace registerFermentationBatch {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    batchDid: {
      displayName: 'BatchDid';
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
    batchRkey: {
      displayName: 'BatchRkey';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    batchStatus: {
      displayName: 'BatchStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    batchType: {
      displayName: 'BatchType';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    createdAt: {
      displayName: 'CreatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    egressPermitted: {
      displayName: 'EgressPermitted';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    executionMode: {
      displayName: 'ExecutionMode';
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
    irreversibleOneWay: {
      displayName: 'IrreversibleOneWay';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    localOnlyStorageKey: {
      displayName: 'LocalOnlyStorageKey';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    startDate: {
      displayName: 'StartDate';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    targetEndDate: {
      displayName: 'TargetEndDate';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    updatedAt: {
      displayName: 'UpdatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    validationDigest: {
      displayName: 'ValidationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  export interface Params {
    readonly batchDid: ActionParam.PrimitiveType<'string'>;

    readonly batchId: ActionParam.PrimitiveType<'string'>;

    readonly batchRkey: ActionParam.PrimitiveType<'string'>;

    readonly batchStatus: ActionParam.PrimitiveType<'string'>;

    readonly batchType: ActionParam.PrimitiveType<'string'>;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly irreversibleOneWay: ActionParam.PrimitiveType<'boolean'>;

    readonly localOnlyStorageKey: ActionParam.PrimitiveType<'string'>;

    readonly startDate: ActionParam.PrimitiveType<'string'>;

    readonly targetEndDate: ActionParam.PrimitiveType<'string'>;

    readonly updatedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    applyAction<OP extends ApplyActionOptions>(
      args: registerFermentationBatch.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<registerFermentationBatch.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 *
 * @param {ActionParam.PrimitiveType<"string">} batchDid
 * @param {ActionParam.PrimitiveType<"string">} batchId
 * @param {ActionParam.PrimitiveType<"string">} batchRkey
 * @param {ActionParam.PrimitiveType<"string">} batchStatus
 * @param {ActionParam.PrimitiveType<"string">} batchType
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"boolean">} irreversibleOneWay
 * @param {ActionParam.PrimitiveType<"string">} localOnlyStorageKey
 * @param {ActionParam.PrimitiveType<"string">} startDate
 * @param {ActionParam.PrimitiveType<"string">} targetEndDate
 * @param {ActionParam.PrimitiveType<"timestamp">} updatedAt
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface registerFermentationBatch extends ActionDefinition<registerFermentationBatch.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'registerFermentationBatch';
    description: '';
    displayName: 'Register Fermentation Batch';
    modifiedEntities: {
      FermentationBatch: {
        created: true;
        modified: false;
      };
    };
    parameters: registerFermentationBatch.ParamsDefinition;
    rid: 'ri.action.register-fermentation-batch';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'register-fermentation-batch';

    signatures: registerFermentationBatch.Signatures;
  };
  apiName: 'registerFermentationBatch';
  type: 'action';
  unsanitizedApiName: 'register-fermentation-batch';
  osdkMetadata: typeof $osdkMetadata;
}

export const registerFermentationBatch: registerFermentationBatch = {
  apiName: 'registerFermentationBatch',
  type: 'action',
  unsanitizedApiName: 'register-fermentation-batch',
  osdkMetadata: $osdkMetadata,
};
