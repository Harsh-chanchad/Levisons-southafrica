# Authentication

## Required setup

- Login and register routes are `theme/pages/login.jsx` and `theme/pages/register.jsx`.
- Assign the `login` and `register` sections to the corresponding pages if those pages are managed through sections.
- Runtime requirements come from `PLATFORM_DATA`: enabled login modes, required fields, and configured social tokens.
- Social sign-in requires provider app IDs in `platformData.social_tokens` for Google, Facebook, and Apple.

## Platform and theme dependencies

- Auth mutations are defined in `theme/queries/authQuery.js` and `theme/queries/socialLoginQuery.js`.
- Guard behavior comes from `theme/helper/auth-guard.js`.
- Register flow depends on platform-required email/mobile verification rules; `theme/page-layouts/register/useRegister.jsx` checks `platformData.required_fields`.

## Validation checklist

- Login page and register page render their assigned sections.
- Platform login configuration allows the intended methods: OTP, password, and optionally social.
- Redirects for logged-in users and post-auth return URLs behave correctly.
- Account-locked, forgot-password, and verification routes are reachable.

## Caveats

- Social login behavior depends on external provider setup not defined in this repo.
- Login and register flows branch based on platform configuration, so QA must cover both password and OTP cases when enabled.
