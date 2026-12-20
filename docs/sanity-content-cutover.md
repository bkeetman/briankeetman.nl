# Fixed template content cutover

The released layout, component ordering, animation, platform verification and store guards remain in code. The temporary, reviewed release copy is in `web/src/sanity/template-defaults.json`; the fixed templates read named CMS fields with null-only fallback. Empty strings are intentional values. There is no page builder. Singleton IDs must equal their type (`homePage`, `siteSettings`, `servicesPage`); the Studio structure opens these exact IDs.

## Authority map

| Content | Previous source | CMS source | Temporary fallback |
| --- | --- | --- | --- |
| Homepage JSX copy | `app/page.tsx` | `homePage.copy` named fields | `template-defaults.json` |
| App/client card title, intro and status/link label | `home/home-data.ts` | `homePage.copy.appN*`, `clientN*` | released arrays |
| Homepage sunset, card icons and client images | static imports | `homePage.images` named slots | static imports |
| Shared header/footer JSX labels and legal text | site components | `siteSettings.copy` | template defaults |
| Header/footer brand logo | static SVG | `siteSettings.images.logo` | static SVG |
| Services JSX text, service/process/stack/card copy | services page | `servicesPage.copy` | template defaults |
| Services hero and portfolio images | services page paths | `servicesPage.images` | released paths |
| Project screenshots, caption/alt, order, hero selection | `projectThemes.ts` | existing `project.media.screenshots` | themes only when collection absent |
| Project logo, preview, thumbnail | `projectThemes.ts` | existing `project.media.logo/preview/thumbnail` | themes when image unavailable |
| Project/post/portfolio main copy and metadata | existing documents | existing fields and queries | unchanged |

Project media uses existing project IDs, never creates duplicate projects. Hero shots are excluded from the gallery and deduplicated by asset URL. Missing screenshot assets are omitted once the CMS collection exists, rather than replaced with old screenshots. Main images, blog rich text and portfolio rich text retain their existing schema. App store and Android guard logic is untouched.

## Read-only migration evidence

Run `node scripts/content-migration.mjs` (equivalent to `--dry-run`). Every other argument is rejected. This stage deliberately contains no upload or mutation API. It reads only project `fzn0qzqj`, dataset `production`. It hashes local files with SHA-1, reuses existing asset hashes and deduplicates planned uploads. The JSON plan includes create/patch/skip/conflict counts and source paths. Existing non-null values, including arrays, empty strings and false, are never replaced. Conflicts are reported. Published documents with a visible draft are skipped as conflicts. Public unauthenticated reads cannot see private drafts: the future approved writer must recheck drafts with authenticated read access.

## Remaining cutover steps

1. Review the plan and resolve each conflict. Review fixed-slot editor labels and fallback behavior with Brian.
2. Deploy schema and Studio only after explicit authorization. Update webhook filtering to include the three singleton types; send `type` and `slug` as before. Asset replacement should trigger the owning document update; cache tags cover the named singleton and project documents.
3. Implement and independently review the live runner (intentionally absent here). Before writing, export an authenticated backup of the affected published and draft documents. Re-read all target revisions and drafts. Upload each missing hash once; use actual returned asset IDs. Create singletons with `createIfNotExists`; patch only missing paths with revision guards and `setIfMissing`. Abort on changed revisions or drafts. Save a private receipt of uploaded asset IDs, exact inserted paths and resulting document revisions.
4. Verify production desktop/mobile and edited-content preview before removing fallbacks. Remove template defaults, local card copy and media constants only when every required field is present and approved. Keep presentation tokens in `projectThemes.ts`.
5. Rollback: restore only inserted paths using the receipt, with guards against the post-migration revisions. Delete newly created documents only if their revisions still match the receipt. Never overwrite subsequent editor changes. Delete uploaded assets only after a reference scan proves no document uses them. Keep backups and receipts outside git.

## Known incomplete coverage

Curated card destinations remain in code alongside the verified platform/store conditions. App cards reference existing projects for their destinations through `homePage.appProjects`; their curated teaser/title copy remains in the singleton. Client cards still need references to existing portfolio documents where matching entries exist. These must be resolved before claiming issue #15 fully complete. Singleton image slots currently support replacement but use template-specific decorative alt text; project screenshots support editable captions/alt. Add authenticated draft planning before any live cutover.

## Production client-reference audit (continuation)

Read-only production query on 2026-12-20 returned exactly two published portfolio entries: Farmtrade (`48f6c2d9-1a2e-4a2e-b8de-66751e5a4ab5`, website `https://farmtrade.app`) and Test (`74b47dab-5225-48c5-8971-873463a56325`, no website). Neither title nor website exactly matches Camping Fiederels, Made by My Brother, Level Developments or De Verkleedkist. No client references were added, no documents were invented and no CMS data was written. These four cards retain their documented released fallback until Brian supplies matching existing documents or authorizes creation in a separate task.

Brian withdrew the Blog navigation request before implementation. Shared header/footer/homepage expose no new `/blog` link. The existing blog index-to-article links, article back link, sitemap entries and Studio presentation links remain identical to main `490d630c`; routes, post schema and published content are untouched.
