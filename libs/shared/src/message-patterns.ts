/**
 * Shared message pattern constants used by both producers (gateway, auth-service)
 * and consumers (auth-service, user-service) over the NestJS TCP transport.
 *
 * Defining these as a shared constant (rather than inline strings) prevents
 * silent mismatches between @MessagePattern decorators and ClientProxy.send() calls.
 */
export const MSG = {
  AUTH_REGISTER: 'auth.register',
  AUTH_LOGIN: 'auth.login',
  AUTH_VALIDATE: 'auth.validate',
  USERS_CREATE: 'users.create',
  USERS_FIND_BY_EMAIL: 'users.find-by-email',
  USERS_FIND_BY_ID: 'users.find-by-id',
  USERS_FIND_ALL: 'users.find-all',
  USERS_UPDATE: 'users.update',
  USERS_DELETE: 'users.delete',
} as const;
