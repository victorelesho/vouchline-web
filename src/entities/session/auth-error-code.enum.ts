/** Codes the sign-in and password routes send (backend AuthErrorCode). */
export enum AuthErrorCode {
  InvalidCredentials = 'INVALID_CREDENTIALS',
  InvalidOrExpiredCode = 'INVALID_OR_EXPIRED_CODE',
  InvalidCurrentPassword = 'INVALID_CURRENT_PASSWORD',
  PasswordChangeConflict = 'PASSWORD_CHANGE_CONFLICT',
}
