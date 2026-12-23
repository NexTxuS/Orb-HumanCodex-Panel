# External intelligence launcher — Echo

## Scope

This is a standalone, dependency-free native browser menu. It does not embed provider interfaces, send prompts, capture outputs, inject identities or modify the Rings, Senate, Agent Zero or Hydraen. The Echo and Pontus labels designate Federation entry points; they do not guarantee the continuity of a particular provider persona or conversation.

## Use and integration

Open `index.html` locally or serve it on an existing static host. Select **Mini window** for a separate popup (660 × 820 requested), or **Regular tab** if the browser blocks popups. Phones may open a tab instead. The provider manages authentication, model selection and usage limits. To use Echo for an uncontaminated comparison, start a new ChatGPT conversation and enter the original question before revealing any Federation answer. There is no automatic exchange.

To add a provider, copy one list item and change the visible name, provider label, both HTTPS links, and both accessible labels. The generic click handler needs no changes. For an independent conference menu, link to this page from the existing Federation menu or reuse its native links. Do not iframe providers. No new hosting, API keys, subscriptions or server-side services are required by this launcher.

## Discovery and preservation

- `NexTxuS/Orb-HumanCodex-Panel` main at d10ee1e0757766ae807d0fcb29ccb60154cf8b78 had a blank index.html and a short README.
- `NexTxuS/NextXus-Federation-HumanCodex-System` root at 7fc5501d3cd78a66a575c5fc8662e3b85e64c4aa had only the initial license commit; the hydraen-genesis branch comparison showed Python runtime/verification and documentation files, no conference interface.
- No existing functional conference code was identified in these branches. This is a reusable launcher pending identification of the real conference menu's source and deployed URL. The original default branches and all historical commits remain untouched. No KeyWebCo changes.

## Verification

```sh
node --test tests/launcher-unit.test.cjs
```

Six tests passed locally, covering the provider links, isolation attributes, popup invocation, no automatic retry, ordinary and modified clicks, and exception fallback. Tests use the built-in Node test runner and simulated click events.

Optional Chromium integration test (requires a local Playwright installation and a functioning Chromium executable):

```sh
CHROMIUM_PATH=/path/to/chromium node --test tests/launcher.test.cjs
```

This test intercepts provider requests and checks isolated popups, ordinary links, the narrow viewport, exception fallback, and functionality with JavaScript disabled. It could not run in the development environment because /usr/bin/chromium points to a missing executable. Real provider authentication, live availability, actual popup dimensions, and conference wiring are not verified. The HTML uses no third-party runtime dependencies. Provider URLs are entry points, not verified logged-in sessions.

## Rollback

Leave the review branch unmerged or revert its commits. Nothing has been removed from the original branch.
