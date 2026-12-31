# Changelog
## 0.1.0 — Foundation prototype
- Built mobile-first Archive shell, home, hub dashboard, nested folders and local entries.
- Added optional hub onboarding, pin/recent, classic views, basic search, retire/restore/trash.
- Added initial rich text blocks, Markdown, checklist, table, bookmark, file type, local entry download.
- Added IndexedDB persistence, PWA manifest and offline shell cache.
- Added model regression tests and browser workflow test.
- Known limitations: see README. Remote services not connected; browser tests blocked by unavailable Chromium.

## 0.2.0 — Organization and activity
- Added Activity Center (Home clock and Settings); hub activity now shows actual changes.
- Added grouped per-entry revisions, before/after block previews, jump to existing block, and content restoration as a new revision.
- Added stable shortcuts, global tags, aliases, dynamic folder filters, reference blocks with optional live text previews and backlinks. Relationship edge model is not exposed.
- Migrates schema 1 to schema 2 without altering existing content. History starts with this version, no retrospective edits inferred.
- Known limitations: no remote synchronization, AI attribution, folder locks, attachment version restoration, inline @ autocomplete or rich live embeddings. Section references target heading blocks; global tags only. Activity UI shows latest 500; no retention implemented.
