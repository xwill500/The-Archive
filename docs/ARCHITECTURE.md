# Architecture — 0.1.0
- index.html / styles.css: public PWA shell, CSS design tokens, responsive layout and reduced-motion behavior.
- js/app.js: navigation, dialogs, controller, user interactions, renderers. View state (desktop tabs, search, selection) is temporary; content state persists.
- js/model.js: stable UUID IDs, schema version, parent relationships, type creation, state transitions, validation, search and copies; pure data services.
- js/store.js: IndexedDB snapshot adapter and serialized transaction queue. Model and UI do not depend on GitHub. Schema guard leaves unknown data untouched. Future work: independent records, migration transactions, revision log and conflict handling; no remote adapter yet.
- js/editor.js: block renderer, sanitizer, basic Markdown conversion and allowed URL schemes.
- js/icons.js: original simple line interface icons.
- sw.js: only public shell asset cache, network-first navigation, offline fallback, versioned cache. No personal data is sent to a service.
- tests/: model regression suite and a Chromium mobile workflow script.

## Security boundary
This release is local-only and data is not encrypted. A future remote gateway must enforce hierarchical access checks, scoped authentication and auditing on primary and derived data, never expose a private data repository to an unrestricted AI connector, and never put tokens in public code. Private folder locks cannot be implemented by visual hiding alone. No app or folder lock is offered in this release.
