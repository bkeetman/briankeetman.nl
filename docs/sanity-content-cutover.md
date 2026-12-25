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

## Import tool

`scripts/content-migration.mjs` plans and, only with `--apply`, writes. `scripts/content-apply.mjs` holds the write path, `scripts/sanity-http.mjs` all network access. The target is locked to project `fzn0qzqj`, dataset `production`; any other value in an argument or environment variable is refused.

| Command | Effect |
| --- | --- |
| `node scripts/content-migration.mjs` | Dry-run (default, same as `--dry-run`). Prints per document what would change. Sends read requests only. |
| `node scripts/content-migration.mjs --json` | The same plan as JSON. |
| `node scripts/content-migration.mjs --apply` | Backup, uploads and one transaction. Needs the token. |
| `--backup-dir=PATH` | Where backup and receipt go. Default `~/sanity-backups/briankeetman.nl`. A path inside a git repository is refused. |

Plan results per document:

- `CREATE`: the singleton does not exist yet. Only `homePage`, `siteSettings` and `servicesPage` can be created. Projects and portfolio items are never created.
- `PATCH`: missing fields (`+`) are filled in. A document can have kept fields (`=`) at the same time.
- `UNCHANGED`: Sanity already holds the released content.
- `CONFLICT`: nothing is written, because every difference is an existing value, or because the document is skipped (`!`): it has a draft or a copy in a content release, or there is not exactly one published project with that slug.

Only an absent or null field counts as missing. `""`, `false`, `[]` and a replaced or emptied image are kept and reported. To import a kept field after all, clear it in the Studio, publish, and run again.

Without a token the dry-run uses the public read, which cannot see drafts. With the token it can.

## Cutover steps for Brian

1. **Check the webhook.** In sanity.io/manage, open the project, then API, then Webhooks. The filter of the revalidation webhook must include `homePage`, `siteSettings`, `servicesPage` and `project`, and send `type` and `slug`, with the secret in the `x-sanity-secret` header. The README still describes an older setup with only `post` and `portfolio` and the secret in the body. Pages are cached until this webhook fires, so without it the import stays invisible on the site.
2. **Create the token.** In sanity.io/manage, open project `fzn0qzqj`, then API, then Tokens, then Add API token. Name it `content-import` and choose the role **Editor**: it can read drafts, change documents and upload images. Viewer cannot write; Administrator is more than needed. The token is shown once.
3. **Set it for this terminal only.** Do not put it in a file or in a command:
   ```sh
   read -rs SANITY_IMPORT_TOKEN && export SANITY_IMPORT_TOKEN
   ```
   Paste the token and press Enter. `SANITY_IMPORT_TOKEN` is the only variable the tool reads a token from.
4. **Dry-run.** From the repository root, after `npm ci` in `web/`:
   ```sh
   node scripts/content-migration.mjs | tee /tmp/content-import-plan.txt
   ```
   Check that it says `Read: authenticated`.
5. **Review.** Publish or discard every draft it reports as skipped, decide on each kept field, and repeat step 4 until the plan is right.
6. **Apply.** Ask editors to stay out of these documents for a minute.
   ```sh
   node scripts/content-migration.mjs --apply
   ```
   Exit code 0 and `Applied and verified` mean success. Note the backup and receipt paths.
7. **Verify.** Run step 4 again: it must report no `CREATE` or `PATCH`. Then check the homepage, `/diensten`, `/projects` and the four app pages on desktop and mobile. Edit one text in the Studio, check that it appears on the site, and change it back.
8. **Revoke the token.** Delete `content-import` in sanity.io/manage under API, Tokens, and run `unset SANITY_IMPORT_TOKEN`. Do this after a failed or cancelled run as well.

### What happens during `--apply`

1. Read all target documents with the token. Stop if any document or draft may not be read.
2. Write the current state of all target documents, drafts and release copies included, to `<run>-backup.json`; read the file back and compare it. Write `<run>-receipt.json`. If any of this fails, nothing is sent to Sanity.
3. Upload each image whose hash is not in Sanity yet, once. Add each returned asset ID to the receipt.
4. Read all targets again. Stop if a planned document changed or got a draft.
5. Send one transaction with `createIfNotExists` and `setIfMissing` patches, each patch guarded by `ifRevisionID`. Sanity applies all of it or none of it.
6. Read again, compare, and complete the receipt with inserted paths and resulting revisions.

One gap cannot be closed by a revision guard: a draft created in the moment between steps 4 and 5. The import then still only fills missing published fields, and the draft stays untouched. Publishing that draft afterwards replaces the published version, imported fields included; run the dry-run again to see this.

### When something fails

| Receipt status | Meaning | What to do |
| --- | --- | --- |
| no receipt | The backup failed. Nothing was written. | Fix the cause, run again. |
| `failed-upload` | Some images are uploaded, no document changed. | Run again. Uploaded images are found by hash and reused. |
| `aborted` | A document changed during the run. Images may be uploaded, no document changed. | Dry-run, review, run again. |
| `rejected` | Sanity refused the transaction, for example a revision conflict. No document changed. | Dry-run, review, run again. |
| `unknown` | The connection failed during the transaction and the result could not be read. | Dry-run: it shows what is missing. Running again is safe. |
| `committed-unverified` | Applied, but the check afterwards failed. | Dry-run. |
| `committed-with-differences` | Applied, but a listed field differs, for example because somebody edited it, or because Sanity stores an explicit `null` there, which `setIfMissing` may leave alone. | Check the listed fields; fill in a `null` field in the Studio. |
| `committed` | Applied and verified. | Continue with step 7. |

An interrupted run leaves the last saved status (`started`, `uploading` or `committing`). Treat it as `unknown`. Images left unused by a failed run do no harm.

### Rollback

The tool never deletes or overwrites, so rollback is manual, with the receipt as the guide. As long as the code fallbacks exist, removing an imported value restores the released content.

1. For each document in the receipt, compare its current revision (Studio, Inspect, `_rev`) with `revisionAfter`. If it differs, somebody edited it later: undo single fields only and keep their changes.
2. `action: patch` with a matching revision: open the document history in the Studio and restore the version from before the import, or clear only the `insertedPaths`.
3. `action: create` with a matching revision: delete the document in the Studio. The site then uses the fallbacks again.
4. Leave uploaded images in place. If they must go, delete them in the Studio media browser only after it shows no document uses them.
5. Never restore the backup file over newer edits. It is the reference for the original values.

Keep the backup and receipt outside git. They can contain unpublished text.

## Code fallbacks after a successful import

None are removed yet. Remove them in a separate change, after step 7, and only when the dry-run reports `UNCHANGED` or knowingly kept fields for every document. After that, a cleared field renders empty.

### Can be removed

| File | What |
| --- | --- |
| `web/src/sanity/template-defaults.json` | All `copy` and `images` values. The keys must first move elsewhere, see below. |
| `web/src/sanity/lib/templates.ts` | The fallback in `mapTemplateCopy` and the import of the values. |
| `web/src/components/home/home-data.ts` | `clientCases`; `title`, `description`, `status` and `icon` in `ownApps`; all eight image imports; the `clientN*` mapping. |
| `web/src/app/page.tsx` | The `sunset` import and `?? sunset`. |
| `web/src/app/diensten/page.tsx` | The four `?? '/...'` image paths. |
| `web/src/components/site/site-header.tsx` | The `logo` import, `?? logo`, and the `label` values in `navLinks`. |
| `web/src/components/site/site-footer.tsx` | The `logo` import and `?? logo`. |
| `web/src/lib/projectThemes.ts` | `logo`, `logoAlt`, `preview`, `screenshots`, `hero` and `thumbnail` of the four apps. |
| `web/public/` | The imported files that no code uses any more. Check with a search first. |
| `scripts/` | The import tool, both seed files and their tests, in the same change as `template-defaults.json`, which they read. |

### Must stay

| File | What and why |
| --- | --- |
| `studio/schemaTypes/documents/template-fields.json` | The editor contract. Not a fallback. |
| `web/src/sanity/lib/templates.ts` | The loaders, `blankFields` handling and image mapping. They take their keys and types from `template-defaults.json` today, so give them another source of keys first. |
| `web/src/components/home/home-data.ts` | App order, `href`, platforms and the icon slot mapping. |
| `web/src/lib/home-content.ts` | Destination matching and card mapping, including the defaults for incomplete cards. |
| `web/src/lib/projectThemes.ts` | Colours, fonts, the neutral `fallback` theme, `getProjectTheme` and `getProjectMedia`. |
| `web/src/lib/projectPlatforms.ts` | Verified platform and store data. |
| `web/src/app/diensten/page.tsx` | Client links, card colours and image position. |
| `web/src/components/site/site-header.tsx`, `site-footer.tsx`, `contact-band.tsx`, `web/src/app/page.tsx` | Link targets, `LINKEDIN` and `MAIL`. These are not read from Sanity everywhere. |
| `web/src/components/contact-form.tsx`, `web/src/app/api/contact/route.ts` | Error messages. A visitor must see why sending failed, also when content is missing. |
| `web/public/home/sunset.jpg` | Also the blog hero. |
| `web/public/portfolio/client-sites/level-developments.jpg` | Also used on `/style`. |

## Known incomplete coverage

These texts have no field in the current schema, so the tool does not import them: the heroes and metadata of `/projects`, `/portfolio` and `/blog`, the topic buttons of the contact form, and the headings on the detail pages. Client links and technology order on `/diensten` are also in code. Card destinations for the apps stay in code next to the verified platform data.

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
