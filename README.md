# The Archive v0.1.0 — Foundation

A dependency-free, modular local-first Progressive Web App. Development preview, not a production privacy solution.

## Run
Serve this directory over localhost (or deploy to HTTPS):
```sh
python3 -m http.server 8765
```
Open http://localhost:8765/. Do not double-click index.html; ES modules, IndexedDB and the PWA shell require a served origin. On iPhone, open the HTTPS deployment in Safari and choose Add to Home Screen. Data is local to that browser/origin, so a different deployment URL or clearing browser data creates a different local store. The initial online load is required before offline shell operation. Do not use this build for irreplaceable or sensitive information.

## Implemented in this milestone
- Gold cold-launch shimmer (option to disable), responsive navy/gold layout, two-column home hubs, dashboard hubs, optional starter hub selection.
- Classic nested folders; five entry kinds; metadata, icon/color/description, pin/recent, basic content search, folder view and sort preferences.
- Documents with explicit movable blocks, basic inline rich text, Markdown round-trip (limited and explicitly destructive on applying), checklists, tables, bookmarks and basic local file entries.
- Local IndexedDB persistence with queued writes, save indicator, versioned state and schema guard, basic retired/trash/restore, entry downloads.
- Local app shell service worker and manifest. Desktop document tabs; mobile tab switcher deferred.
- Basic right-click/long-press preview/action menu. Back and forward use browser history.
- Basic data-model tests and a mobile browser workflow test script.

## Limitations / next milestones
- Not deployed; remote sync, credentials, AI permissions, private-folder/app encryption, activity logs, backups, version history, automatic trash retention, advanced search, tags UI, dynamic folders, shortcuts, references, live embeds, custom properties, bulk actions and relationship graph are not implemented yet.
- Attachment previews and cross-device attachments are deferred. Local file size limits enforced. Rich text is a limited initial editor; full Markdown fidelity, tables/images within documents, collapsible sections and drag/reorder polish remain future work. Manual sort currently preserves insertion order; custom manual sorting is not implemented.
- Storage is per-origin IndexedDB without encryption; no recovery guarantee if browser storage is cleared. Avoid simultaneous editing from multiple browser windows (cross-tab sync/conflict control is a future milestone). No automatic backup yet.
- Native iPhone installation/offline behavior and gestures are not verified. Automated browser run was blocked because the environment has Playwright libraries but no installed Chromium binary.
- Current UI is a prototype for review; no user data seeded.

## Test
```sh
npm test
# Optional browser tests, requiring Playwright and installed Chromium:
npm install --no-save playwright
npx playwright install chromium
# serve on port 8765 in another terminal, then:
node tests/browser.cjs
# CHROMIUM_PATH=/path/to/chromium node tests/browser.cjs   # alternative
```
Tested here: model tests pass and JS parses; browser workflow not run successfully due to missing browser binary. 

## v0.2.0 organization update
The Activity Center is accessible from the Home clock icon or Settings; entry revision history is accessible from the document clock icon or entry action menu. Edits are grouped within a 60-second interval with before/after block data; no retrospective history is available. Restoring content creates a new revision but does not move the entry or restore attachment bytes. Global tags and aliases, shortcuts, dynamic folders, reference blocks and backlinks are available. Inline @ autocomplete, rich live embeds, scoped collection tags, remote synchronization and security remain later work. The relation graph is not exposed.

## v0.3.0 connectivity preview
Settings → Connectivity has a local synthetic test; real user data is **not** synchronized. See [Connectivity](docs/CONNECTIVITY.md) for the owner-only gateway, merge protocol, tested AI permission policy and launch gates. The authenticated gateway has been exercised with two synthetic clients in automated tests, not deployed to an external host. Existing local data and schema are unchanged.

### Connected Archive migration preview
In Settings, create an encrypted transfer, copy the separate key, and download the transfer file. Open the private Archive using the Settings link, select Import encrypted transfer, and review before confirming. No data is uploaded by this original app. Do not migrate sensitive or irreplaceable data until production privacy, security, and backup safeguards are ready. Attachments are not supported.

Normal online launches now open the private connected Archive. To bypass the launcher, open https://xwill500.github.io/The-Archive/?local=1 on the original device/browser. Offline launches continue to use local storage. iOS may open a separate browser when navigating between origins.
