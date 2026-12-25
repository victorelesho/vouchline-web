/** What can appear in the history (backend ActivityAction). */
export enum ActivityAction {
  SignIn = 'SIGN_IN',
  InvitationAccepted = 'INVITATION_ACCEPTED',
  PasswordChanged = 'PASSWORD_CHANGED',
  PasswordReset = 'PASSWORD_RESET',
  OrganizationCreated = 'ORGANIZATION_CREATED',
  UserInvited = 'USER_INVITED',
  InvitationResent = 'INVITATION_RESENT',
  InvitationCancelled = 'INVITATION_CANCELLED',
  RoleChanged = 'ROLE_CHANGED',
  UserDeactivated = 'USER_DEACTIVATED',
  UserReactivated = 'USER_REACTIVATED',
}

/** The words shown for each action. `INVITATION_CANCELLED` reads "Removed invitation" (R52). */
export const ACTIVITY_ACTION_LABEL: Record<ActivityAction, string> = {
  [ActivityAction.SignIn]: 'Signed in',
  [ActivityAction.InvitationAccepted]: 'Accepted invitation',
  [ActivityAction.PasswordChanged]: 'Changed password',
  [ActivityAction.PasswordReset]: 'Reset password',
  [ActivityAction.OrganizationCreated]: 'Created organization',
  [ActivityAction.UserInvited]: 'Invited',
  [ActivityAction.InvitationResent]: 'Resent invitation',
  [ActivityAction.InvitationCancelled]: 'Removed invitation',
  [ActivityAction.RoleChanged]: 'Changed role',
  [ActivityAction.UserDeactivated]: 'Deactivated',
  [ActivityAction.UserReactivated]: 'Reactivated',
};
