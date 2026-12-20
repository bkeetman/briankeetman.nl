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

## Review fixes: editor contract and value retirement

The Studio contract now lives in `studio/schemaTypes/documents/template-fields.json`, independent of fallback values. Its keys, Dutch labels, sections, descriptions, types and limits are permanent schema definitions. Keep this file and the schema builder when retiring fallbacks. Retirement means removing fallback VALUES and refactoring the frontend loader's fallback/type dependency, never deleting the editor contract. The image fields support alt text, crop and hotspot; the frontend passes crop to Sanity's URL builder and hotspot to image positioning. Alt text overrides the existing accessible text when supplied.

Clearing a text box unsets its CMS value and uses the released fallback. To deliberately show no text, select its readable label in “Bewust lege teksten”; this overrides even an existing text value. Deselect to resume the entered text, or the fallback if unset. Literal empty strings remain supported for interoperability. Image alt text follows the same null-versus-empty convention; the “Decoratieve afbeelding” checkbox explicitly selects an empty alt. Before value retirement, audit intentional-blank selections as well as populated text/image slots.

App cards retain their approved fixed order: OddFellows, SiteHome, Folio, Dingetje. Project references are matched by slug, never by array index; dragging the reference list cannot swap destinations. Duplicate editable titles no longer control homepage card/gallery React keys. Template copy still uses stega:false: use the sectioned Studio forms; Presentation click-to-edit for these copy fields is not implemented.

## Curated homepage cards and document naming (review clarification)

`homePage.clientCards` is now the sole authority once that array is present: editors select up to four cards, drag to order, and edit each title, description, image/alt/hotspot, destination and link label. The optional portfolio reference is editorial context and supplies missing title/destination only when explicitly selected. No portfolio list is automatically featured; there are no title, slug or ID exclusions. An absent array uses the released four-card fallback; `[]` intentionally hides the gallery. The dry-run seeds those four approved cards from `scripts/client-cards-seed.json`, reusing assets by hash and adding a reference only for a unique exact title AND website match. No portfolio document is created. Existing arrays are preserved, with conflicts reported. After migration, old `clientN*` copy/image slots are fallback-only and should be retired in the separately reviewed value-removal step.

Document metadata is named for the website, also visible to schema consumers such as SiteHome: `homePage` → Homepage (`/`); `siteSettings` → Website-instellingen (shared header/footer/contact/SEO); `servicesPage` → Diensten (`/diensten`); `portfolio` → Klantwerk (`/portfolio` and project detail); `project` → Eigen apps (`/projects` and app detail); `post` → Blog (`/blog` and article detail). Type/field names, existing IDs/slugs and SiteHome application code are unchanged. Blog exposure remains unchanged.

Public configuration audit: Studio config and CLI both import `studio/sanity.env.ts`, whose defaults are `fzn0qzqj` / `production`. Frontend requires NEXT_PUBLIC_SANITY_PROJECT_ID / NEXT_PUBLIC_SANITY_DATASET; the established main checkout's `.env.local` and `.env.preview` contain exactly those same public values. This worker checkout has no environment file; no secrets were read or copied for this audit. Actual remote deployment environment was not fetched.

Cutover is still preparatory: deploy the reviewed schema only when authorized; authenticate draft/revision checks, implement/review the live writer and rollback receipts, run the migration, then verify actual edited cards and images at desktop/mobile sizes before retiring fallback values. No live writer, draft detection or fallback removal is included in this round.
