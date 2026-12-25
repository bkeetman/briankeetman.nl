import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import vm from 'node:vm';
import {planMissing} from './content-migration.mjs';
const require = createRequire(new URL('../web/package.json',import.meta.url));
const ts = require('typescript');
function load(path, imports={}) {
  const source = readFileSync(new URL('../'+path,import.meta.url),'utf8');
  const output = ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText;
  const context = {exports:{},require:(id)=>id in imports ? imports[id] : require(id)};
  vm.runInNewContext(output,context);return context.exports;
}
const media = load('web/src/lib/projectThemes.ts');
const templates = load('web/src/sanity/lib/templates.ts',{'../template-defaults.json':{},'./live':{},'./image':{}});
test('missing copy falls back while intentional empty strings remain authoritative',()=>{
 assert.equal(templates.mapTemplateCopy({title:'Original'},null).title,'Original');
 assert.equal(templates.mapTemplateCopy({title:'Original'},{copy:{title:''}}).title,'');
 assert.equal(templates.mapTemplateCopy({title:'Original'},{copy:{title:null}}).title,'Original');
});
test('migration preserves edits, arrays and false values and plans missing leaves only',()=>{
 const result=planMissing({copy:{title:'Edited'},list:[],enabled:false},{copy:{title:'Seed',intro:'Missing'},list:['Seed'],enabled:true});
 assert.equal(result.setIfMissing['copy.intro'],'Missing');
 assert.equal(Object.keys(result.setIfMissing).length,1);
 assert.equal(result.conflicts.length,3);
 assert.equal(Object.keys(planMissing({title:'Same'},{title:'Same'}).setIfMissing).length,0);
});
test('CMS media is authoritative; missing images never create broken screenshot cards',()=>{
 const theme=media.getProjectTheme('folio',{screenshots:[{image:{},hero:true}]});
 assert.equal(theme.screenshots.length,0);
 assert.equal(media.getProjectMedia(theme).hero.length,0);
 assert.equal(media.getProjectTheme('folio').screenshots.length,2);
});
test('hero and gallery deduplicate by source and preserve editorial order',()=>{
 const shot={src:'/one',alt:'First',width:10,height:20,device:'Web'};
 const result=media.getProjectMedia({screenshots:[shot,shot,{...shot,src:'/two'}],hero:['/one','/one','/missing']});
 assert.equal(result.hero.length,1);assert.equal(result.gallery.length,1);assert.equal(result.gallery[0].src,'/two');
});
test('preview fixture: changed CMS text renders in the real homepage template',async()=>{
 const React=require('react');const {renderToStaticMarkup}=require('react-dom/server');
 const defaults=JSON.parse(readFileSync(new URL('../web/src/sanity/template-defaults.json',import.meta.url)));
 const key=Object.keys(defaults.homePage.copy).find(k=>defaults.homePage.copy[k].includes('Ik maak websites'));
 assert.ok(key);
 const stub=()=>null;
 const Home=load('web/src/app/page.tsx',{
 '@/sanity/lib/templates':{getTemplateCopy:async()=>({...defaults.homePage.copy,[key]:'Preview fixture: edited in CMS'}),getTemplateImages:async()=>({})},
 '@/components/contact-form':{ContactForm:stub},'@/components/social-icon':{SocialIcon:stub},
 '@/components/home/arrow':{Arrow:stub},'@/components/home/home-data':{getHomeCards:async()=>({ownApps:[],clientCases:[]})},
 '@/components/platform-badges':{PlatformBadges:stub},'@/components/home/work-gallery':{WorkGallery:stub},
 '@/components/site/site-footer':{LINKEDIN:'https://example.com',SiteFooter:stub},'@/components/site/site-header':{SiteHeader:stub},
 '../../public/home/sunset.jpg':{src:'/fixture.jpg',width:100,height:100},'./home.css':{},
 'next/image':({alt})=>React.createElement('img',{alt}),
 }).default;
 const html=renderToStaticMarkup(await Home());assert.ok(html.includes('Preview fixture: edited in CMS'));assert.ok(!html.includes('Ik maak websites en apps'));
});
test('fallback text contains decoded JSX entities, never literal entity syntax',()=>{
 const defaults=JSON.parse(readFileSync(new URL('../web/src/sanity/template-defaults.json',import.meta.url)));
 for(const document of Object.values(defaults))for(const value of Object.values(document.copy))assert.ok(!/&(apos|nbsp|amp);/.test(value));
});
test('shared navigation retains released destinations without exposing Blog', async () => {
 const React = require('react');
 const {renderToStaticMarkup} = require('react-dom/server');
 const defaults = JSON.parse(readFileSync(new URL('../web/src/sanity/template-defaults.json', import.meta.url)));
 const imports = {
  '@/sanity/lib/templates': {
   getTemplateCopy: async () => ({...defaults.siteSettings.copy, nav0: 'CMS service label'}),
   getTemplateImages: async () => ({}),
  },
  'next/image': ({alt}) => React.createElement('img', {alt}),
  'next/link': ({children, ...props}) => React.createElement('a', props, children),
  '@/components/home/arrow': {Arrow: () => null},
  '@/components/social-icon': {SocialIcon: () => null},
  '../../../public/logo-briankeetman-nl.svg': '/logo.svg',
  './site-chrome.css': {},
 };
 const header = load('web/src/components/site/site-header.tsx', imports);
 assert.equal(JSON.stringify(header.navLinks.map(link => link.href)), JSON.stringify(['/#diensten', '/#werk', '/#producten', '/#over']));
 const html = renderToStaticMarkup(await header.SiteHeader());
 assert.ok(html.includes('CMS service label'));
 assert.ok(html.includes('href="#main"'));
 assert.ok(html.includes('href="/#contact"'));
 assert.ok(!html.includes('href="/blog'));
 const footer = load('web/src/components/site/site-footer.tsx', imports);
 assert.ok(!renderToStaticMarkup(await footer.SiteFooter()).includes('href="/blog'));
});
test('reordered app references retain fixed card identity and missing references fall back', () => {
 const {resolveAppHref} = load('web/src/lib/home-content.ts');
 const refs = [{slug:'sitehome'}, null, {slug:'oddfellows'}, {slug:'folio'}, {slug:'dingetje'}];
 for (const slug of ['oddfellows','sitehome','folio','dingetje']) {
  assert.equal(resolveAppHref(`/projects/${slug}`,refs), `/projects/${slug}`);
 }
 assert.equal(resolveAppHref('/projects/oddfellows', [{slug:'sitehome'}]), '/projects/oddfellows');
});
test('editor blank selection overrides text; deselecting and unsetting restores fallback', () => {
 const fallback = {title:'Released title'};
 assert.equal(templates.mapTemplateCopy(fallback,{copy:{title:'Edited'},blankFields:['title']}).title,'');
 assert.equal(templates.mapTemplateCopy(fallback,{copy:{title:null},blankFields:['title']}).title,'');
 assert.equal(templates.mapTemplateCopy(fallback,{copy:{title:null},blankFields:[]}).title,'Released title');
 assert.equal(templates.mapTemplateCopy(fallback,{copy:{title:'Edited'},blankFields:[]}).title,'Edited');
});
test('independent Studio definitions cover every fallback slot with editor guidance and limits', () => {
 const definitions = JSON.parse(readFileSync(new URL('../studio/schemaTypes/documents/template-fields.json',import.meta.url)));
 const defaults = JSON.parse(readFileSync(new URL('../web/src/sanity/template-defaults.json',import.meta.url)));
 for (const [id,definition] of Object.entries(definitions)) {
  assert.deepEqual(definition.fields.map(field=>field.key).sort(),Object.keys(defaults[id].copy).sort());
  assert.deepEqual(definition.images.map(image=>image.key).sort(),Object.keys(defaults[id].images).sort());
  for(const field of definition.fields) {
   assert.ok(field.title && field.section && field.max > 0);
   assert.ok(field.description.includes('Bewust lege teksten'));
   assert.ok(field.type === 'text' || field.type === 'string');
  }
 }
 const schema = readFileSync(new URL('../studio/schemaTypes/documents/templates.ts',import.meta.url),'utf8');
 assert.ok(!schema.includes('template-defaults'));
 assert.ok(schema.includes('hotspot: true'));
});
test('template image mapping preserves edited alt, crop and hotspot for rendering', async () => {
 const image = {asset:{_ref:'image-one'}, alt:'Bewerkte afbeelding',crop:{left:0.1,right:0,top:0,bottom:0},hotspot:{x:0.25,y:0.75}};
 let calls = 0, received;
 const builder = {width(){return this},height(){return this},fit(){return this},url(){return 'https://cdn.sanity.io/edited-crop.jpg'}};
 const mapped = load('web/src/sanity/lib/templates.ts',{
  '../template-defaults.json':{},
  './live':{sanityFetch: async () => ++calls === 1 ? {sunset:image} : [{_id:'image-one',url:'original.jpg',metadata:{dimensions:{width:100,height:80}}}]},
  './image':{urlFor: (value) => {received=value;return builder}},
 });
 const result = await mapped.getTemplateImages('homePage');
 assert.equal(result.sunset.alt,'Bewerkte afbeelding');
 assert.equal(result.sunset.objectPosition,'25% 75%');
 assert.equal(result.sunset.src,'https://cdn.sanity.io/edited-crop.jpg');
 assert.equal(received.crop.left,0.1);
 assert.equal(received.hotspot.x,0.25);
});
test('curated client selection preserves order, empty selection and never features unselected items', () => {
 const {mapClientCards} = load('web/src/lib/home-content.ts');
 const fallback = [{title:'Original',href:'https://original.example',paper:'#aaaaaa',linkLabel:'Open',external:true}];
 const selected = [{_key:'b',title:'Second',href:'https://second.example'},{_key:'a',title:'First',href:'https://first.example'}];
 const result = mapClientCards(fallback,selected);
 assert.equal(result.map(card=>card.title).join(','),'Second,First');
 assert.equal(result[0].id,'b');
 assert.equal(result[1].href,'https://first.example');
 assert.equal(mapClientCards(fallback,[]).length,0);
 assert.equal(mapClientCards(fallback,null)[0].title,'Original');
});
test('client migration seed contains only the approved four cards in order', () => {
 const seed = JSON.parse(readFileSync(new URL('../scripts/client-cards-seed.json',import.meta.url)));
 assert.deepEqual(seed.map(card=>card.title),['Camping Fiederels','Made by My Brother','Level Developments','De Verkleedkist']);
 assert.equal(new Set(seed.map(card=>card._key)).size,4);
 const result = planMissing({clientCards:[{_key:'custom',title:'Edited'}]},{clientCards:seed});
 assert.equal(Object.keys(result.setIfMissing).length,0);
 assert.deepEqual(result.conflicts,['clientCards']);
});
test('client gallery renders only selected cards and supports zero or fewer than four', () => {
 const React = require('react');
 const {renderToStaticMarkup} = require('react-dom/server');
 const {WorkGallery} = load('web/src/components/home/work-gallery.tsx',{
  'next/image': ({alt}) => React.createElement('img',{alt}), './arrow': {Arrow:()=>null},
 });
 const copy = {galleryTag:'Portfolio',galleryTitle:'Klantwerk'};
 const cards = ['a','b'].map(id=>({id,title:'Same edited title',href:`https://${id}.example`,paper:'#aaaaaa',linkLabel:'Open',external:true}));
 const html = renderToStaticMarkup(React.createElement(WorkGallery,{clientCases:cards,copy}));
 assert.equal((html.match(/<article/g)??[]).length,2);
 assert.equal(renderToStaticMarkup(React.createElement(WorkGallery,{clientCases:[],copy})), '');
});

test('contact email escapes HTML, encodes reply links and preserves a plain-text alternative', () => {
 const {renderContactEmail} = load('web/src/lib/contact-email.ts');
 const result = renderContactEmail({name:'<script>"Eva"</script>\r\nBcc: x',email:'eva+test@example.com',topic:'Website & "app"',message:'<script>alert("x")</script>\nTweede regel & meer',receivedAt:new Date('2026-12-21T09:00:00Z')});
 assert.ok(!result.html.includes('<script>'));
 assert.ok(result.html.includes('&lt;script&gt;&quot;Eva&quot;&lt;/script&gt;'));
 assert.ok(result.html.includes('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;<br>Tweede regel &amp; meer'));
 assert.ok(result.html.includes('mailto:eva%2Btest%40example.com?subject=Re%3A%20Website%20%26%20%22app%22'));
 assert.ok(result.html.includes('21 december 2026 om 10:00'));
 assert.ok(result.text.includes('<script>alert("x")</script>\nTweede regel & meer'));
 assert.ok(!/[\r\n]/.test(result.subject));
 assert.ok(result.subject.startsWith('Nieuw bericht van '));
 const emptyTopic = renderContactEmail({name:'Eva',email:'eva@example.com',topic:'',message:'Hoi',receivedAt:new Date('2026-06-21T09:00:00Z')});
 assert.ok(emptyTopic.subject.endsWith('— Contactformulier'));
 assert.ok(emptyTopic.html.includes('?subject=Re%3A%20Contactformulier'));
 assert.ok(emptyTopic.html.includes('11:00'));
});

// The import tool copies these sources into Sanity, so they must equal what the site renders without CMS data.
const json = (path) => JSON.parse(readFileSync(new URL('../'+path,import.meta.url),'utf8'));
const source = (path) => readFileSync(new URL('../'+path,import.meta.url),'utf8');
const plain = (value) => JSON.parse(JSON.stringify(value));
function homeData() {
 const path = 'web/src/components/home/home-data.ts';
 const images = [...source(path).matchAll(/from '(\.\.\/\.\.\/\.\.\/public(\/[^']+))'/g)].map(([,id,file])=>[id,file]);
 return load(path,{...Object.fromEntries(images),'@/sanity/lib/image':{},'@/lib/home-content':{},'@/sanity/lib/live':{},'@/sanity/lib/templates':{},'@/lib/projectPlatforms':{getProjectPlatforms:()=>[]}});
}
test('import source: project media equals the released project themes', () => {
 const seeds = json('scripts/project-media-seed.json');
 const themes = source('web/src/lib/projectThemes.ts').split('const themes')[1].split('const fallback')[0];
 assert.deepEqual([...themes.matchAll(/^  (\w+): \{$/gm)].map(match=>match[1]).sort(),Object.keys(seeds).sort());
 for (const [slug,seed] of Object.entries(seeds)) {
  const theme = media.getProjectTheme(slug);
  for (const key of ['logo','logoAlt','preview','thumbnail']) assert.equal(seed[key],theme[key],`${slug}.${key}`);
  assert.deepEqual(seed.screenshots.map(({hero,...shot})=>shot),plain(theme.screenshots));
  assert.deepEqual(seed.screenshots.filter(shot=>shot.hero).map(shot=>shot.src),plain(theme.hero));
 }
});
test('import source: homepage cards equal the released cards and copy', () => {
 const {clientCases,ownApps} = homeData();
 const {copy,images} = json('web/src/sanity/template-defaults.json').homePage;
 assert.deepEqual(json('scripts/client-cards-seed.json').map(({_key,_type,...card})=>card),plain(clientCases));
 clientCases.forEach((card,index)=>assert.deepEqual([copy[`client${index}Title`],copy[`client${index}Description`],copy[`client${index}LinkLabel`]],[card.title,card.description,card.linkLabel]));
 ownApps.forEach((app,index)=>assert.deepEqual([copy[`app${index}Title`],copy[`app${index}Description`],copy[`app${index}Status`]],[app.title,app.description,app.status]));
 assert.deepEqual(['campingFiederels','madeByMyBrother','levelDevelopments','verkleedkist'].map(key=>images[key]),plain(clientCases.map(card=>card.image)));
 assert.deepEqual(['oddfellowsIcon','sitehomeIcon','folioIcon','dingetjeIcon'].map(key=>images[key]),plain(ownApps.map(app=>app.icon)));
 assert.ok(source('web/src/app/page.tsx').includes(`public${images.sunset}'`));
});
test('import source: services, logo and contact form fallbacks equal the template defaults', () => {
 const defaults = json('web/src/sanity/template-defaults.json');
 const services = source('web/src/app/diensten/page.tsx');
 for (const [slot,path] of Object.entries(defaults.servicesPage.images)) assert.ok(new RegExp(`images\\.${slot}\\?\\.src \\?\\? ['"]${path}['"]`).test(services),slot);
 for (const file of ['header','footer']) assert.ok(source(`web/src/components/site/site-${file}.tsx`).includes(`public${defaults.siteSettings.images.logo}'`));
 const form = source('web/src/components/contact-form.tsx');
 const errors = [...form.matchAll(/"key": "(\w+)",\s*"fallback": "([^"]+)"/g)];
 assert.ok(errors.length >= 5);
 for (const [,key,text] of errors) assert.equal(defaults.homePage.copy[key],text,key);
 const used = {homePage:[source('web/src/app/page.tsx'),form],servicesPage:[services],siteSettings:['header','footer'].map(name=>source(`web/src/components/site/site-${name}.tsx`)).concat(source('web/src/components/site/contact-band.tsx'))};
 for (const [id,files] of Object.entries(used)) for (const file of files) for (const [,key] of file.matchAll(/\bcopy\.(\w+)/g)) assert.ok(key in defaults[id].copy,`${id}.${key}`);
});
test('import source: every value fits the limits of its Studio field', () => {
 const defaults = json('web/src/sanity/template-defaults.json');
 for (const [id,definition] of Object.entries(json('studio/schemaTypes/documents/template-fields.json'))) {
  for (const field of definition.fields) assert.ok(defaults[id].copy[field.key].length <= field.max,`${id}.${field.key}`);
 }
});
