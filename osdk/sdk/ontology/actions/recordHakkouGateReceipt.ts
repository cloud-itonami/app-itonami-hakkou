import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace recordHakkouGateReceipt {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    actor: {
      displayName: 'Actor';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    dryRunDigest: {
      displayName: 'DryRunDigest';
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
    gateCode: {
      displayName: 'GateCode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    gateId: {
      displayName: 'GateId';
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
    receiptId: {
      displayName: 'ReceiptId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    recordedAt: {
      displayName: 'RecordedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    targetId: {
      displayName: 'TargetId';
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
    verdict: {
      displayName: 'Verdict';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  export interface Params {
    readonly actor: ActionParam.PrimitiveType<'string'>;

    readonly dryRunDigest: ActionParam.PrimitiveType<'string'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly executionPlane: ActionParam.PrimitiveType<'string'>;

    readonly gateCode: ActionParam.PrimitiveType<'string'>;

    readonly gateId: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly receiptId: ActionParam.PrimitiveType<'string'>;

    readonly recordedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly targetId: ActionParam.PrimitiveType<'string'>;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;

    readonly verdict: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    applyAction<OP extends ApplyActionOptions>(
      args: recordHakkouGateReceipt.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<recordHakkouGateReceipt.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 *
 * @param {ActionParam.PrimitiveType<"string">} actor
 * @param {ActionParam.PrimitiveType<"string">} dryRunDigest
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} executionPlane
 * @param {ActionParam.PrimitiveType<"string">} gateCode
 * @param {ActionParam.PrimitiveType<"string">} gateId
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} receiptId
 * @param {ActionParam.PrimitiveType<"timestamp">} recordedAt
 * @param {ActionParam.PrimitiveType<"string">} targetId
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 * @param {ActionParam.PrimitiveType<"string">} verdict
 */
export interface recordHakkouGateReceipt extends ActionDefinition<recordHakkouGateReceipt.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'recordHakkouGateReceipt';
    description: '';
    displayName: 'Record Hakkou Gate Receipt';
    modifiedEntities: {
      HakkouGateReceipt: {
        created: true;
        modified: false;
      };
    };
    parameters: recordHakkouGateReceipt.ParamsDefinition;
    rid: 'ri.action.record-hakkou-gate-receipt';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'record-hakkou-gate-receipt';

    signatures: recordHakkouGateReceipt.Signatures;
  };
  apiName: 'recordHakkouGateReceipt';
  type: 'action';
  unsanitizedApiName: 'record-hakkou-gate-receipt';
  osdkMetadata: typeof $osdkMetadata;
}

export const recordHakkouGateReceipt: recordHakkouGateReceipt = {
  apiName: 'recordHakkouGateReceipt',
  type: 'action',
  unsanitizedApiName: 'record-hakkou-gate-receipt',
  osdkMetadata: $osdkMetadata,
};
