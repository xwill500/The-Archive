# The Archive — Master Product Specification
**Baseline:** 1.0 design specification · 31 December 2026  
**Product owner:** Archive owner · **Development partner:** Kronos  
**Status:** 75/75 questionnaire decisions addressed; implementation not yet started.  
**Target:** An installable, local-first personal organization and knowledge system, with authorized ChatGPT and Dot access. This is the baseline source of truth; future changes should be recorded explicitly.

## Product direction
A hybrid filing cabinet and personal wiki, allowing structured organization, shortcuts, cross-references and contextual knowledge retrieval. The largest Kronos application project to date. Prioritize simplicity in daily use, progressive disclosure, privacy, durable data, and a modular architecture. Not a task manager or calendar. One Archive per user, not multiple independent archives.

## Visual identity
- Midnight Navy #101824; Deep Slate #1C2633; Charcoal #292E36; Antique Gold #C3A36A; Muted Gold #8D754E; Ivory #E8E3D8. Use gold selectively for brand and active/important controls; maintain contrast and accessible sizing.
- Home reference: a clean header and search bar, large equally sized two-column hub cards on mobile, with icon, name and entry count. Below: Pinned, Recently opened, Inbox, Retired Items, Trash, in that order. Settings accessible without crowding the screen. Example hub names are illustrative.
- Future appearance framework: background color/artwork, accents, text colors, fonts/styles, surface colors, opacity, radius and density. Initial UI exposes only deliberate, tested settings.
- Cold launch: gold THE ARCHIVE wordmark with dramatic, bright metallic sweep and subtle scale/fade (~1.8s proposed); immediate background resume. Respect reduced-motion settings.
- Mobile-first responsive PWA, desktop-specific layout, tablet and Android compatibility; desktop tabs, mobile switching deferred until prototype testing. Native-feeling forward/back navigation where platform permits.

## Confirmed decisions (all 75)
### Phase 1 — Core organization
1. Main categories are top-level hubs (e.g., Personal, Work, Household); each may have unlimited nested folders.
2. One universal Archive.
3. Hubs/folders have customizable names, icons, colors and descriptions.
4. Optional broad onboarding organization templates; never force sample content.
5. A single canonical location per entry, with unlimited shortcuts.
6. Shortcuts to folders and hubs as well as entries.
7. Global tags; hub/collection tags must have unique names.
8. User chooses classic or dynamic folder at creation; dynamic folders are saved queries, not physical containers.
9. Sort alphabetically, created, modified, last accessed, manual order, or entry type; reversible where applicable.
10. Dedicated top-level Inbox (To Be Sorted/TBS), separate from normal hubs, with entries only: no subfolders or shortcuts.
11. Active, Retired and Trash states. Retire is the action, Retired Items the destination, Reactivate restores the original location where possible. Retired content is searchable only in Retired Items; exclude from regular search. Trash likewise separate.
12. Entries, subfolders and shortcuts can coexist freely within hubs and folders.

### Phase 2 — Entries and content
13. Five entry types: Document (includes quick notes), Checklist, Table, Bookmark, File.
14. Rich-text editor with optional Markdown: headings, paragraphs, bold/italic/underline/strike, lists, checkboxes, tables, quotations, code, dividers, images, internal and external links, collapsible sections. Toolbar collapsible.
15. Movable content blocks with normally hidden handles: natural document editing, early usability testing required.
16. Track title, description, created/modified/accessed timestamps, author, last editor, tags, original location, related entries and icon. Most hidden in details panel.
17. Typed user-defined properties (text, number, currency, date, rating, checkbox, dropdown, internal reference, etc.). Intuitive labels and field types, flexible definitions, preview and validation; avoid arbitrary/confusing UI without restricting legitimate combinations.
18. Reuse structures via Duplicate entry, Copy structure, and Create from clipboard. Copy structure preserves headings, empty blocks, formatting and property definitions, not content or private values. Dedicated template library not required unless later useful.
19. Optional customizable entry statuses, disabled by default.
20. Common attachments with sizing limits and previews where supported.
21. Revision Center: author/time, grouped edits, highlights for additions/removals, tap a revision to navigate to changed content; restore whole revisions or individual changes where safe, optional named checkpoints and unread indicator. Separate suggestions from applied edits. Desktop side panel/mobile expandable panel. Inspired by change-tracking concepts, visually distinct.
22. Autosave locally, synchronize in background, manual save; indicate local vs remote save state. Prevent loss when leaving document.

### Phase 3 — References and shortcuts
23. Inline @ mentions of entries, folders or hubs with searchable autocomplete.
24. Reference specific document sections, without long paths cluttering the link.
25. Automatic backlinks in collapsible References panel.
26. Reference previews via native-feeling long-press on mobile/hover on desktop, with title/description/snippet.
27. Live read-only embedded content, linked back to source; updates follow original.
28. Permanent IDs preserve links across renames/moves; show retired/trashed/unavailable targets rather than failing silently. Avoid disclosure of restricted targets.
29. Shortcuts resemble original, with prominent shortcut indicator. Optional custom name from prior recommendation, to validate.
30. Implement relationship graph foundations but keep feature inaccessible initially (interpreted from owner's final instruction to phase 3; confirm if needed).

### Phase 4 — Navigation and appearance
31. Proposed primary destinations: Home, Browse, contextual Create, Search, Settings; validate redundancy and final navigation in v0.1, prioritizing referenced home design.
32. Home: search, two equal-width large hub cards per row, pinned items, recently opened, Inbox, Retired Items, Trash. Example earlier home screenshot is design reference; do not prioritize recent edits or AI activity above specified sections.
33. Dashboard-style hubs: folder grid, direct documents, pinned and recent activity sections, with customization where useful.
34. Grid (default), list and compact folder views, remember per folder.
35. Back/forward history across references and destinations, support native-like mobile swipes without conflicting with browser/system gestures.
36. Multiple desktop document tabs; mobile document switcher unresolved/deferred for prototype testing.
37. Universal search across titles, content, aliases, tags, properties, types, hub/folder, created/modified dates, author; simple default, advanced filters behind control. Retired and Trash excluded.
38. Long press/right click shows content preview and contextual actions (open, rename, pin, move, copy, shortcut, details, retire, trash).
39. Future theme customization framework for backgrounds/artwork, accents, text color and lettering style, plus surface/density tokens.
40. Short cold-launch gold wordmark animation with dramatic light sweep; no long waits on daily resume.

### Phase 5 — AI integration
41. Granular AI capabilities: read/search/create/edit/create folder/move allowed under explicit instructions and permitted scope; retire/trash require approval; AI permanent deletion prohibited.
42. Every hub, folder and file supports Full access, Read & write, Read only, Private. Inheritance and override semantics must be defined and enforced by actual authentication/access policy; a restricted ancestor cannot be bypassed accidentally. Full access includes permitted organization/administration, read-write permits content changes, read-only none, Private excluded.
43. Direct changes only on explicit instruction. Tentative language means suggestion; uncertain intent requires approval. Suggestions never silently modify source. Bulk and sensitive approvals remain mandatory even if explicitly requested.
44. Search appropriate existing destination for new information; use Inbox if none found; avoid needless folders.
45. Search for duplicates before creating; update authorized existing entry when requested/appropriate.
46. Dedicated AI activity panel or Settings link; record operations and link edits to revisions. No claims of access logs for pathways that cannot be audited.
47. Retired content accessible to AI only on explicit request and within permission scope.
48. AI may propose bulk organization (Inbox, duplicate detection, tags, references, outdated info, folder restructuring); require approval before committing bulk changes.
49. Provenance metadata: conversation, existing entry, uploaded file, external source or direct user input; distinguish user facts from AI inference, capture source links when available.
50. Use ChatGPT or Dot externally initially; built-in AI deferred. Dot capability and authorized read/write path must be tested, not assumed.

### Phase 6 — Storage, privacy and synchronization
51. Local-first with authenticated shared remote source; separate app and data repositories; storage adapters for eventual NAS. Technical implementation delegated.
52. Optional whole-app and individual private-folder locks via numeric PIN, password and supported device biometrics. Remote authentication is distinct; local privacy must not depend on a cosmetic lock. Use secure encryption/key management and platform-supported authentication; define recovery and auto-lock behavior.
53. Sync on launch, foreground resume, shortly after edits, periodically while active, and on manual request. Nonintrusive; do not promise unrestricted background sync on iOS.
54. Automatically merge nonconflicting changes; preserve both versions and present safe manual conflict resolution instead of silent overwrites.
55. Text, structure, tags and references available offline; files cached on demand or explicitly retained; persistent offline edit queue.
56. Automatic backups when connected and accumulated change-size threshold is met, manual backups, confirmed restoration, retention policy. Build full-Archive export framework but do not expose export yet.
57. Future exports: JSON, Markdown, HTML, PDF, CSV and ZIP where applicable; revisit before enabling.
58. Trash retention defaults to one year; selectable 365, 180, 90, 60, 30 days; manual empty with confirmation. Automatic purge must be system/user policy, never AI-initiated. Define behavior of remote history/backup copies separately.
59. Initial limits: images 10 MB, documents/audio/other files 20 MB, video 25 MB. Validate against actual backend constraints and enforce before upload; external reference for larger files.
60. Advanced maintenance section for broken refs, missing attachments, duplicate IDs, conflicts, orphaned entries, corruption, pending uploads and backups.

### Phase 7 — Advanced organization
61. Dedicated bulk-selection mode: move, copy, tag, retire, trash, change AI permissions; apply safety and confirmation rules.
62. Shared property schemas and optional database folder view, each row representing an entry, not an independent table row.
63. Quick creation allows choosing entry type, no required tag or destination; absent destination means Inbox.
64. No in-app reminders. Kronos may set reminders externally via ChatGPT when requested.
65. No dedicated review-date feature; external reminders if desired.
66. Prepare architecture for sharing/collaborators in future; initially individual entry download and user shares from device. Not full-Archive export.
67. Future external import of Markdown, text, folder trees, CSV, bookmarks and exported notes, with preview for bulk imports.
68. Search and reference autocomplete support entry aliases.
69. Optional statistics dashboard in Settings (entry counts, references, storage, AI revisions, distribution by hub).
70. Standardized extension interfaces for external apps/modules, local AI and NAS; do not build those modules now.

### Phase 8 — Release and development
71. Milestone-based development toward v1.0. Owner may not thoroughly test every milestone; automated regression and acceptance tests are required regardless.
72. Standalone public The-Archive application repository and private The-Archive-Data repository. Never include personal data or credentials in the public repo; validate secure authorization architecture before integrating actual personal data.
73. iPhone Home Screen PWA prioritized; desktop-specific responsive UI, tablets and Android supported.
74. Labs under Settings for sufficiently functional experimental features; hide unfinished features, especially relationship map initially.
75. Maintain permanent master specification, architecture, changelog, known issues/future improvements, schema/migrations, AI permissions/integration and test checklist alongside eventual code.

## Proposed technical architecture (design, not yet implemented)
- Modular PWA: app shell and service worker cache only public assets; local IndexedDB for structured content and pending writes, with versioned migrations. Do not cache protected remote API content indiscriminately. Explicit offline/error/sync state; local-first reads.
- Domain model: stable IDs for hubs, folders, entries, content blocks, tags, aliases, shortcuts, references, property definitions, attachments, revisions, permissions and activity. Track parent IDs and state; validate tree acyclicity and referential integrity. Prevent shortcut/embedding cycles; render unavailable targets gracefully without leaking private metadata.
- Separate core services for repository, search/index, permission checks, editor, revision/diff, synchronization, backup/restore, attachment storage, and integration APIs. UI uses services rather than direct provider calls. Store schema version and migration history.
- One private GitHub repository may be useful for portable, versioned data, but unrestricted repository access cannot enforce entry-level AI permissions. The public PWA must not ship a token; a PIN alone is not a secure authorization layer. Prefer an owner-authenticated gateway with scoped, auditable AI access. If the AI integration can only use repo-wide permissions, expose only separately authorized data or defer integration until a mediated connection is available. Do not grant ChatGPT/Dot direct access to a full private-data repository containing private entries. Confirm provider limits, version retention/deletion semantics, costs and auth design before v0.3.
- Use optimistic revision checks and common-base merge; block-level IDs support targeted comparison, references and independent merges. Preserve conflicting writes and render a resolution UI. Each accepted change has author, operation, timestamp, base revision and new revision; group keystrokes.
- Security tests must cover inherited permissions, search indexes, backlinks, live embeds, shortcut previews, revisions, backups, cache, exports and activity logs, ensuring no leakage through secondary surfaces. Private local data requires genuine encrypted storage/key design if offered; distinguish device lock from cryptographic confidentiality. Biometrics use supported device-mediated mechanisms rather than accessing biometric data.
- Backup snapshots separate from sync; detect accumulated changes and verify restore integrity, including attachments. Restoring must avoid accidental overwrite of unsynced work. Set threshold and retention after measuring actual data sizes.
- No hardcoded credentials, unsafe public data, or irreversible AI deletes. Validate inputs and sanitize rich content/URLs. Accessibility, keyboard navigation, reduced motion, responsive layout.

## Roadmap
| Milestone | Focus | Exit criteria |
|---|---|---|
| v0.1 | Foundation | Installable shell; home/hubs/folders/entries; editor and local persistence; initial schema; mobile/desktop layout; early content-block testing. |
| v0.2 | Organization | Shortcuts, references/backlinks, tags, dynamic folders, search, pinned/recent, Inbox, Retired/Trash, integrity checks. |
| v0.3 | Connectivity | Validated secure remote adapter and authentication; permission enforcement design; reliable sync/conflicts/offline queue; no real sensitive data until verified. |
| v0.4 | Kronos integration | Demonstrated authorized read/write and deny tests; explicit instruction/approval policies; revisions and activity; Dot test if supported. |
| v0.5 | Advanced functionality | Typed properties/database views, backup/restore, attachments, maintenance and analytics; individual entry download. |
| v0.9 | Release candidate | Performance, security, accessibility, migration and end-to-end testing across target devices, UI refinement. |
| v1.0 | Official release | Stable, integrated tested system; documented limitations, recoverability and update path. |

Milestones are proposed sequencing, not promises of exact delivery dates; revise responsibly without dropping requirements. Tests should include reload/offline persistence, create/move/rename/retire/reactivate/restore, dangling/cyclic references, dynamic filters, copy structure, autosave, conflicts, denied access, attachment limits, backup integrity and migration durability. Real iPhone PWA testing remains needed for native gestures, installability and device auth.

## Deferred / unresolved before implementation
- Mobile document switching: evaluate in prototype; do not force a persistent tab strip.
- Relationship map: code foundation only; hidden initially.
- Full Archive exports, external imports, collaboration, built-in AI and extensive theme editor: deferred.
- Precise backup threshold/retention, authentication recovery, individual download formats, revision retention and deletion semantics, property schema inheritance, and exact navigation layout: engineering choices to validate.
- Remote authorization/gateway, secure private storage and Dot connectivity require proof before enabled. A private repository alone cannot provide granular AI permissions.
- Owner's screenshot guides home UI; no production data or code has been created as part of this specification.

## Change control
Maintain a changelog of version, date, decision/issue, rationale and status (proposed, accepted, implemented, verified). Keep design decisions distinct from implementation and tests. Do not alter accepted behavior without owner authorization; record necessary technical tradeoffs and limitations.
