# Design

## Context

See proposal.md for why. The approved screens are on the owner's private design canvas; the parts needed
here are repeated in the spec and below. There is no backend, so `accountService` still reports "not
connected" for every call.

## Goals / Non-Goals

**Goals:** reuse the existing form helpers and field components; show the product on the landing page.

**Non-Goals:** the signed-in home. Logged-in cooks still see the landing page, without its sign-up buttons.

## Decisions

- **One set of tokens for the whole app.** The look lives in `:root` in `index.css`, light and dark. It was
  first scoped to the account screens; the owner then chose it for every page, so the scope was removed.
- **Dark mode is deep teal, not darkened saffron,** which turns brown. Saffron is a small accent only.
- **The example cook and recipe on the landing page are made up** and live in `Home.tsx`.
- **One local form for sign-up.** With a single step, the layout that kept the form alive between routes
  and its request context are removed.
- **Creating the account decides.** The username check is a hint while typing. Submitting does not wait
  for it, because the server's answer at creation is final.
- **Reserved usernames are a client-side list** next to the other username rules. The API must have its own.
- **`/welcome` needs a signed-in cook.** Creating an account signs the cook in and opens it. The name
  falls back to the username until one is given.
- **After a failed log in, focus goes to the password,** as today, and the message is announced by a live
  region. The canvas suggested focusing the message; the field is where the cook acts next.
- **The logged-out message uses the existing toast** rather than a box in the form.
- **`/welcome` does not mention a confirmation email yet,** because nothing sends one. It is added with the
  confirm-email page.

## Risks / Trade-offs

- [Client and server reserved lists can drift] → the API's answer wins; the page shows "taken" for it.
- [`/welcome` cannot be reached without a backend] → verify it by replacing the service calls in the
  browser during testing. No demo mode ships.
