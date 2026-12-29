# Tasks

Paths are inside `frontend/apps/forkfull-ui` unless noted. The app has no test runner, so behavior is
verified in the browser.

## 1. Look

- [x] 1.1 Set the saffron and teal tokens (light and dark) and the button, chip and note styles in `src/index.css`, and load Nunito; verify the landing and account pages in both themes
- [x] 1.2 Add the cooking pot, message icons and the shared page frame (header panel, title, form); verify phone and laptop layouts in light and dark
- [x] 1.3 Replace the saffron look: teal tokens, flat controls, Besley and Libre Franklin in `src/index.css` and `index.html`; remove the cooking pot and use a food photo in the page frame; verify every page in both themes
- [x] 1.4 Rebuild the landing page in `src/Home.tsx` with an example cook's page and recipe; verify phone and laptop layouts in light and dark

## 2. Sign-up and welcome

- [x] 2.1 Reduce `createAccount` to email, username and password, add `saveProfile` and username suggestions to `accountService`; verify with `bun run typecheck`
- [x] 2.2 Add reserved usernames to the username rules; verify `welcome` is refused in the form
- [x] 2.3 Replace the three steps with the one-page sign-up and remove the unused steps, layout and routes; verify each sign-up scenario in the spec
- [x] 2.4 Add `/welcome`; verify save, skip, failed save and logged-out scenarios

## 3. Log in and out

- [x] 3.1 Move the log-in and trouble pages to the new frame and wording; verify the sign-in scenarios
- [x] 3.2 Send logged-in cooks from `/sign-in` and `/sign-up` to `/`, and open `/sign-in` after logging out; verify both

## 4. Integration

- [x] 4.1 Update the authentication overview and decisions in the knowledge base; verify its build passes
- [x] 4.2 Check the pages at 320, 375, 768 and 1280px in light and dark: no horizontal scroll, sensible focus order
- [x] 4.3 Run `bun run check` from `frontend/`; verify it passes

## Workflow follow-up

- Archive `add-account-access-pages` before this change, because it creates the `account-access` spec.
