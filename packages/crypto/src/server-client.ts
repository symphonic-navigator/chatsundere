// SPDX-License-Identifier: LGPL-3.0-or-later OR Apache-2.0

import type {
  JoinFinishRequest,
  JoinFinishResponse,
  JoinStartRequest,
  JoinStartResponse,
  LinkPasskeyFinishRequest,
  LinkPasskeyFinishResponse,
  LinkPasskeyStartRequest,
  LinkPasskeyStartResponse,
  OpaqueLoginFinishRequest,
  OpaqueLoginFinishResponse,
  OpaqueLoginStartRequest,
  OpaqueLoginStartResponse,
  PassphraseChangeFinishRequest,
  PassphraseChangeFinishResponse,
  PassphraseChangeStartRequest,
  PassphraseChangeStartResponse,
  PatchMeRequest,
  RecoveryFinishRequest,
  RecoveryFinishResponse,
  RecoveryStartRequest,
  RecoveryStartResponse,
  RecoveryUpdateRequest,
  StepUpFinishRequest,
  StepUpFinishResponse,
  StepUpStartRequest,
  StepUpStartResponse,
} from '@chatsundere/shared-types';

/**
 * Adapter interface implemented by user-client (squash D). The crypto
 * package never opens HTTP itself — callers inject a concrete implementation.
 */
export interface ServerClient {
  joinStart(req: JoinStartRequest, baseUrl: string): Promise<JoinStartResponse>;
  joinFinish(req: JoinFinishRequest, baseUrl: string): Promise<JoinFinishResponse>;
  linkPasskeyStart(
    req: LinkPasskeyStartRequest,
    baseUrl: string,
    accessToken: string,
  ): Promise<LinkPasskeyStartResponse>;
  linkPasskeyFinish(
    req: LinkPasskeyFinishRequest,
    baseUrl: string,
    accessToken: string,
  ): Promise<LinkPasskeyFinishResponse>;
  loginOpaqueStart(
    req: OpaqueLoginStartRequest,
    baseUrl: string,
  ): Promise<OpaqueLoginStartResponse>;
  loginOpaqueFinish(
    req: OpaqueLoginFinishRequest,
    baseUrl: string,
  ): Promise<OpaqueLoginFinishResponse>;
  recoveryStart(req: RecoveryStartRequest, baseUrl: string): Promise<RecoveryStartResponse>;
  recoveryFinish(req: RecoveryFinishRequest, baseUrl: string): Promise<RecoveryFinishResponse>;
  /**
   * Push freshly regenerated recovery material (verifier key + re-wrapped MK)
   * to the server via `POST /api/v1/me/recovery`, so deviceless recovery keeps
   * matching the key the user holds after a rotation.
   */
  updateRecovery(req: RecoveryUpdateRequest, baseUrl: string, accessToken: string): Promise<void>;
  deleteMe(baseUrl: string, accessToken: string): Promise<void>;
  /**
   * Rename the authenticated user via `PATCH /api/v1/me`. Rejects with an error
   * carrying `.status === 409` / `.code === 'username_taken'` when the new name
   * is already registered on the server; the caller surfaces that to the user.
   */
  patchMe(req: PatchMeRequest, baseUrl: string, accessToken: string): Promise<void>;
  passphraseChangeStart(
    req: PassphraseChangeStartRequest,
    baseUrl: string,
    accessToken: string,
  ): Promise<PassphraseChangeStartResponse>;
  passphraseChangeFinish(
    req: PassphraseChangeFinishRequest,
    baseUrl: string,
    accessToken: string,
  ): Promise<PassphraseChangeFinishResponse>;
  stepUpStart(
    req: StepUpStartRequest,
    baseUrl: string,
    accessToken: string,
  ): Promise<StepUpStartResponse>;
  stepUpFinish(req: StepUpFinishRequest, baseUrl: string): Promise<StepUpFinishResponse>;
}
