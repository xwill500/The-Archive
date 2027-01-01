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

## 0.3.0 — Connectivity preview
- Added owner-only HTTP gateway prototype with token authentication, origin allowlist, revision preconditions and atomic snapshot replacement; no gateway is deployed.
- Added provider-independent three-way merge and HTTP adapter; independent item/block field edits merge, competing changes preserve both snapshots and stop synchronization.
- Added future AI permission policy (default private; ancestor restrictions; explicit write intent; approved bulk/retire/trash; no permanent deletion). This is a tested policy foundation, not live AI access.
- Added Settings → Connectivity → Test sync with sample data. The sample runs locally and does not inspect the owner's Archive.
- Fixed revision and section link selectors. No data schema change.
- All existing local data remains in IndexedDB. Live pairing, persistent queue/checkpoint integration, conflict resolution UI, attachments, backups, encryption, remote hosting and security review remain prerequisites to a production connection.

## 0.3.1 — Protected transfer
- Create an AES-GCM encrypted one-time transfer of local entries and history, with a separate key.
- Original entries remain local and unchanged. Import requires explicit confirmation on the private gateway.
- Attachment transfer and general export remain unavailable; private preview size limits apply.

## 0.3.2 — Connected Archive launcher
- Normal online launches automatically open the connected owner-only Archive.
- Open `?local=1` to use the original local Archive or launch offline. Original storage and transfer controls are unchanged. No original entries are uploaded by the redirect.
