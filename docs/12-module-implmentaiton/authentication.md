# Authentication

## Purpose

Authentication covers login, register, social sign-in, account lock handling, and pre-login user checks that decide between password, OTP, or email-code flows.

## Entry points and ownership

- Route shells: `theme/pages/login.jsx`, `theme/pages/register.jsx`
- Login section: `theme/sections/login.jsx`
- Register section: `theme/sections/register.jsx`
- Login hook: `theme/page-layouts/login/useLogin.jsx`
- Register hook: `theme/page-layouts/register/useRegister.jsx`
- Guard logic: `theme/helper/auth-guard.js`

## Data flow and rendering

- Page shells render assigned sections and use auth guards to redirect logged-in users away from login/register.
- `useLogin` reads `PLATFORM_DATA`, `APP_FEATURES`, theme/application context, and social token config.
- Login branches between OTP, password, and email-code logic, and can redirect to edit-profile when a social account does not yet map to a local user.
- Register flow checks required email/mobile fields and may hand off into verification screens before redirecting home.

## State and edge cases

- Social login handles deleted-account cases by redirecting to `/auth/account-locked`.
- Login redirect URLs are localized through `getLocalizedRedirectUrl`.
- Register flow uses `verify_mobile_otp` and `verify_email_otp` flags to decide whether to pause for verification.

## Important files

- `theme/pages/login.jsx`
- `theme/pages/register.jsx`
- `theme/page-layouts/login/useLogin.jsx`
- `theme/page-layouts/login/login-page.jsx`
- `theme/page-layouts/register/useRegister.jsx`
- `theme/queries/authQuery.js`
- `theme/queries/socialLoginQuery.js`

## Constraints and risks

- Logic depends heavily on runtime `PLATFORM_DATA`, not just static theme configuration.
- Login UI has accumulated multiple flows in one feature surface.

## Maintainer summary

Auth behavior is configuration-sensitive. Reproduce the target platform setup before debugging any login or register issue.
