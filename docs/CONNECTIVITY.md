# Connectivity preview (v0.3.0)
The app is still local-only. This milestone starts, but does not complete, the connectivity exit criteria in the product specification.

## Architecture
The public GitHub Pages app never embeds a credential. A separately deployed owner-authenticated gateway handles synchronous archive snapshots. The private data path is outside the public app checkout; a private repository alone does not enforce scoped AI access. The prototype uses a local private file; an alternate durable storage adapter and private data repository can be incorporated after hosting and authorization are selected. The gateway does not implement AI access; never give its owner token to an AI connector.

The owner-sync client pulls a versioned snapshot, compares it with the last common base and local snapshot, merges independent item and block field edits, and submits with the exact remote revision as a precondition. Competing edits return both versions, and never commit a partial merge. A first pairing with different nonempty states stops. A gateway reset or revision rollback stops. Invalid tree structure and attachments fail closed. UI settings currently remain local on merge. Snapshot transfer is a preview, not a scalable delta protocol. Both histories and deletions need further conflict/retention testing, especially before bulk changes.

## Development only
Requires Node 22+. Use a disposable fixture data path and random development token (never commit it). The app does not provide a real connection form yet. Gateway binds only to 127.0.0.1; HTTPS termination, origin, credential lifecycle, backup, rate limiting, authentication, data protection and monitoring must be reviewed prior to external deployment. For a local synthetic test:
```sh
npm test
```
The tests launch a temporary real HTTP gateway using synthetic entries and delete their temporary files. No user data or network service is used. For direct gateway development, set ARCHIVE_OWNER_TOKEN (min 32 chars), ARCHIVE_ORIGIN (exact browser origin), ARCHIVE_DATA_FILE (private absolute path), and optionally PORT; run `node server/gateway.mjs`. HTTP loopback access is for tests only; the adapter otherwise requires HTTPS. The server rejects other origins, unauthenticated requests, invalid/archive attachment snapshots and outdated revisions. It does not encrypt on disk or provide per-user isolation; it is a single-owner prototype.

## Permission foundation
Modes: private, read-only, read/write, full, inherit. Top-level hubs and Inbox entries default to private. Explicit ancestor restrictions cap descendants. Reads deny retired entries unless requested; trash is never accessible. Writes require explicit intent; retirement, trash and bulk also require approval. Permanent deletion and permission changes are denied. The future gateway must enforce these checks server-side at every access path (including both endpoints of moves, shortcut/embedded/linked targets, search, history, backups, attachments and metadata), not merely in UI. No AI endpoint is present now.

## Remaining activation gates
- Choose a private host that can run Node or equivalent, provision HTTPS and authenticated owner account, and review storage and data retention.
- Atomic IndexedDB checkpoint and queue integration, concurrent editing safeguards, explicit initial pairing and conflict resolution UI, sync triggers and retry/backoff; test on a real iPhone.
- Validate/sanitize all inbound content; encrypted private storage, recovery and credential rotation; attachment transport, backup/restore and retention.
- Add least-privilege, audited AI endpoints with inheritance and indirect-leak tests; verify actual ChatGPT/Dot integration without giving it owner credentials.
