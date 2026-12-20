/** Read-only migration planner. No mutations or upload calls exist in this script. */
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const require = createRequire(new URL('../web/package.json', import.meta.url));
const root = new URL('../', import.meta.url);

export function planMissing(existing, seed, path = '') {
  const setIfMissing = {}, conflicts = [];
  for (const [key, value] of Object.entries(seed)) {
    if (key.startsWith('_')) continue;
    const field = path ? `${path}.${key}` : key;
    const current = existing?.[key];
    if (current === undefined || current === null) setIfMissing[field] = value;
    else if (value && typeof value === 'object' && !Array.isArray(value) && typeof current === 'object' && !Array.isArray(current)) {
      const nested = planMissing(current, value, field);
      Object.assign(setIfMissing, nested.setIfMissing); conflicts.push(...nested.conflicts);
    } else if (JSON.stringify(current) !== JSON.stringify(value)) conflicts.push(field);
  }
  return {setIfMissing, conflicts};
}

export async function dryRun() {
  if (process.argv.slice(2).some((arg) => arg !== '--dry-run')) throw new Error('Only --dry-run is supported; live migration requires a separately reviewed runner.');
  const query = '*[_type in ["homePage","siteSettings","servicesPage","project","portfolio","sanity.imageAsset"]]';
  const response = await fetch('https://fzn0qzqj.api.sanity.io/v2025-02-19/data/query/production?query=' + encodeURIComponent(query));
  if (!response.ok) throw new Error(`Read-only Sanity query failed: ${response.status}`);
  const documents = (await response.json()).result;
  const defaults = JSON.parse(await readFile(new URL('web/src/sanity/template-defaults.json',root)));
  const clientSeeds = JSON.parse(await readFile(new URL('scripts/client-cards-seed.json',root)));
  const projects = JSON.parse(await readFile(new URL('scripts/project-media-seed.json',root)));
  const sharp = require('sharp');
  const assets = new Map(), plans = [];
  async function image(path, alt) {
    if (!path) return undefined;
    const bytes = await readFile(new URL('web/public' + path, root));
    const sha1 = createHash('sha1').update(bytes).digest('hex');
    let asset = assets.get(sha1);
    if (!asset) {
      const existing = documents.find((doc) => doc._type === 'sanity.imageAsset' && doc.sha1hash === sha1);
      const {width,height,format} = await sharp(bytes).metadata();
      asset = {path, sha1, action: existing ? 'reuse' : 'upload', ref: existing?._id ?? `image-${sha1}-${width}x${height}-${format === 'jpeg' ? 'jpg' : format}`};
      assets.set(sha1,asset);
    }
    return {_type:'image',asset:{_type:'reference',_ref:asset.ref},...(alt ? {alt} : {})};
  }
  function plan(seed) {
    const existing = documents.find((doc) => doc._id === seed._id);
    const draft = documents.find((doc) => doc._id === 'drafts.' + seed._id);
    if (draft) { plans.push({id:seed._id,action:'conflict',conflicts:['Existing draft: resolve before migration']}); return; }
    const patch = planMissing(existing,seed);
    plans.push({id:seed._id,action:!existing ? 'create' : Object.keys(patch.setIfMissing).length ? 'patch' : 'skip',...patch, ...(existing ? {revision:existing._rev} : {document:seed})});
  }
  for (const [id,value] of Object.entries(defaults)) {
    const images = {};
    for (const [slot,path] of Object.entries(value.images)) images[slot] = await image(path);
    const appProjects = id === 'homePage' ? ['oddfellows','sitehome','folio','dingetje'].flatMap((slug,index) => {
      const doc = documents.find((doc) => doc._type === 'project' && doc.slug?.current === slug && !doc._id.startsWith('drafts.'));
      return doc ? [{_key: `app${index}`, _type: 'reference', _ref: doc._id}] : [];
    }) : undefined;
    const clientCards = id === 'homePage' ? await Promise.all(clientSeeds.map(async (card) => {
      const matches = documents.filter((doc) => doc._type === 'portfolio' && !doc._id.startsWith('drafts.') && doc.title === card.title && doc.website === card.href);
      return {...card, image: await image(card.image), ...(matches.length === 1 ? {portfolio:{_type:'reference',_ref:matches[0]._id}} : {})};
    })) : undefined;
    plan({_id:id,_type:id,copy:value.copy,images,...(clientCards ? {clientCards} : {}),...(appProjects?.length === 4 ? {appProjects} : {})});
  }
  for (const [slug,seed] of Object.entries(projects)) {
    const matches = documents.filter((doc) => doc._type === 'project' && doc.slug?.current === slug && !doc._id.startsWith('drafts.'));
    if (matches.length !== 1) {plans.push({id:slug,action:'conflict',conflicts:['Expected exactly one existing project']});continue;}
    const media = {screenshots:[]};
    for (const name of ['logo','preview','thumbnail']) if (seed[name]) media[name] = await image(seed[name],seed.logoAlt);
    for (const [index,shot] of seed.screenshots.entries()) media.screenshots.push({_key:`shot${index}`, _type:'object',image:await image(shot.src),alt:shot.alt,device:shot.device,hero:shot.hero});
    plan({_id:matches[0]._id,_type:'project',media});
  }
  const counts = {create:0,patch:0,skip:0,conflict:0};
  for (const plan of plans) {counts[plan.action]++;if(plan.action !== 'conflict' && plan.conflicts?.length)counts.conflict++;}
  return {dryRun:true,projectId:'fzn0qzqj',dataset:'production',counts,assets:[...assets.values()],plans};
}
if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(JSON.stringify(await dryRun(),null,2));
