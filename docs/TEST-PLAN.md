# Acceptance test plan
## Verified by automated model tests
- Nested folder creation and count; invalid Inbox folder move and circular hierarchy rejected.
- Parent retirement excludes descendants from active search and restoration restores eligibility.
- Permanent deletion restricted to explicit Trash; cascade within trashed hierarchy.
- Stable IDs; copy structure does not duplicate original content; unknown schema rejected.
## Browser workflow (script ready, pending browser binary)
- Onboarding, hub/folder creation, document editing and rearrangement, persistence on reload, pin, search, retirement/restore, service worker offline reload.
## Manual device validation
- iPhone Safari installation and cold start, no startup animation on background resume, home cards equal width, safe areas, correct swipe navigation, long press preview and native keyboard.
- Checklist and table edits, bookmark link safety, file size enforcement/download, editor format commands and keyboard scroll; test small and large screens.
- Storage failure and private tab limitations; verify local-only behavior before using real data.
- Desktop document tabs, keyboard access, contrast, reduced motion, PWA updates.
## Future regression gates
See product specification for backup, permissions, revisions, references, search, conflict recovery, attachment integrity and migration cases. Do not release real private data to a remote provider before authorization and privacy tests pass.

## v0.3 preview regression tests
Run `npm test` to verify the existing model tests plus three-way merge, conflict preservation, invalid hierarchy and attachment rejection, fail-closed AI permissions, authenticated HTTP, origin rejection, stale revision rejection, first-pairing refusal, offline independent edits and durable restart using synthetic entries. Live device pairing, persistent queue, conflict resolution, encryption and actual AI access remain unverified.
