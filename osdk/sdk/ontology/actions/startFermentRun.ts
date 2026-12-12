import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace startFermentRun {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    agentDid: {
      displayName: 'AgentDid';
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
    egressPermitted: {
      displayName: 'EgressPermitted';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    errorReason: {
      displayName: 'ErrorReason';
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
    fermentDid: {
      displayName: 'FermentDid';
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
    fermentRkey: {
      displayName: 'FermentRkey';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    fermentStatus: {
      displayName: 'FermentStatus';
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
    inputKind: {
      displayName: 'InputKind';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    inputRef: {
      displayName: 'InputRef';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    outputKind: {
      displayName: 'OutputKind';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    resultRef: {
      displayName: 'ResultRef';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    sourceFixationDid: {
      displayName: 'SourceFixationDid';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    startedAt: {
      displayName: 'StartedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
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
    writeOnlyIrreversible: {
      displayName: 'WriteOnlyIrreversible';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
  };

  export interface Params {
    readonly agentDid: ActionParam.PrimitiveType<'string'>;

    readonly batchId: ActionParam.PrimitiveType<'string'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly errorReason: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly fermentDid: ActionParam.PrimitiveType<'string'>;

    readonly fermentId: ActionParam.PrimitiveType<'string'>;

    readonly fermentRkey: ActionParam.PrimitiveType<'string'>;

    readonly fermentStatus: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly inputKind: ActionParam.PrimitiveType<'string'>;

    readonly inputRef: ActionParam.PrimitiveType<'string'>;

    readonly outputKind: ActionParam.PrimitiveType<'string'>;

    readonly resultRef: ActionParam.PrimitiveType<'string'>;

    readonly sourceFixationDid: ActionParam.PrimitiveType<'string'>;

    readonly startedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly updatedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;

    readonly writeOnlyIrreversible: ActionParam.PrimitiveType<'boolean'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    applyAction<OP extends ApplyActionOptions>(
      args: startFermentRun.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<startFermentRun.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 *
 * @param {ActionParam.PrimitiveType<"string">} agentDid
 * @param {ActionParam.PrimitiveType<"string">} batchId
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} errorReason
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} fermentDid
 * @param {ActionParam.PrimitiveType<"string">} fermentId
 * @param {ActionParam.PrimitiveType<"string">} fermentRkey
 * @param {ActionParam.PrimitiveType<"string">} fermentStatus
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} inputKind
 * @param {ActionParam.PrimitiveType<"string">} inputRef
 * @param {ActionParam.PrimitiveType<"string">} outputKind
 * @param {ActionParam.PrimitiveType<"string">} resultRef
 * @param {ActionParam.PrimitiveType<"string">} sourceFixationDid
 * @param {ActionParam.PrimitiveType<"timestamp">} startedAt
 * @param {ActionParam.PrimitiveType<"timestamp">} updatedAt
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 * @param {ActionParam.PrimitiveType<"boolean">} writeOnlyIrreversible
 */
export interface startFermentRun extends ActionDefinition<startFermentRun.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'startFermentRun';
    description: '';
    displayName: 'Start Ferment Run';
    modifiedEntities: {
      FermentRun: {
        created: true;
        modified: false;
      };
    };
    parameters: startFermentRun.ParamsDefinition;
    rid: 'ri.action.start-ferment-run';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'start-ferment-run';

    signatures: startFermentRun.Signatures;
  };
  apiName: 'startFermentRun';
  type: 'action';
  unsanitizedApiName: 'start-ferment-run';
  osdkMetadata: typeof $osdkMetadata;
}

export const startFermentRun: startFermentRun = {
  apiName: 'startFermentRun',
  type: 'action',
  unsanitizedApiName: 'start-ferment-run',
  osdkMetadata: $osdkMetadata,
};
