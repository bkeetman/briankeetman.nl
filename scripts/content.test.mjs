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
const templates = load('web/src/sanity/lib/templates.ts',{'../template-defaults.json':{},'./live':{}});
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
