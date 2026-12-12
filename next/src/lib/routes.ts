/**
 * URL paths. Never hand-write these elsewhere (Laravel rule: route() instead of literals).
 * The admin prefix comes from ADMIN_PATH so it can be changed without touching code.
 */
export const adminPath = (): string => (process.env.ADMIN_PATH ?? "control-panel").replace(/^\/+|\/+$/g, "");

export const paths = {
  home: () => "/",
  login: () => "/auth/access",
  loginCode: () => "/auth/code",
  loginCodeVerify: () => "/auth/code/verify",
  loginGoogle: () => "/auth/google",
  loginGoogleCallback: () => "/auth/google/callback",
  loginApple: () => "/auth/apple",
  loginAppleCallback: () => "/auth/apple/callback",
  register: () => "/register",
  forgotPassword: () => "/forgot-password",
  resetPassword: (token: string) => `/reset-password/${token}`,
  verifyEmail: (token: string) => `/verify-email/${token}`,
  clientDashboard: () => "/dashboard",
  consultantDashboard: () => "/consultant/dashboard",
  adminDashboard: () => `/${adminPath()}`,
} as const;
