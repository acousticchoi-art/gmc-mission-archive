# GMC Mission Archive — frontend work

GMC is a practical mission-resource archive and member/administration tool. Refine the existing Korean interface; keep the navy and muted gold visual identity, navigation, labels, access rules and data flows intact. Favor legibility, efficient scans, responsive layouts and accessible controls over decoration. Treat login, archive search and admin workflows as distinct surfaces. Do not redesign or touch unrelated code without a request.

## Impeccable design review (project scope)

Use the upstream Impeccable Codex skill for requested UI reviews and refinements. The verified baseline is `pbakaus/impeccable` version 4.13.21, commit 6e77654 (Apache-2.0). In a fresh checkout, install the official skill in `.agents/skills/impeccable` if it is missing; see https://impeccable.style/docs/impeccable/. Keep the installation local to this project. Do not enable automatic hooks or user-wide installation without approval.

Before changing UI, inspect the current implementation and read the relevant Impeccable audit/polish guidance. For the first pass and after targeted fixes, use:

```sh
.agents/skills/impeccable/scripts/impeccable detect --json index.html assets/gmc-app.css assets/gmc-app.js admin-manual.html user-manual.html
```

Exit 2 means findings, not a scanner error. Verify findings in context rather than blindly applying stylistic suggestions. Prioritize contrast, labels, focus, responsive layout and functional text; preserve purposeful incumbent design. Confirm the rendered login and affected screen sizes; do not claim authenticated-page verification unless actually performed. Keep tool caches and skill files out of the static website deployment.
