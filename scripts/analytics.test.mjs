import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import vm from 'node:vm';
const require = createRequire(new URL('../web/package.json',import.meta.url));
const ts = require('typescript');
const {createElement} = require('react');
const {renderToStaticMarkup} = require('react-dom/server');
const env = {};
function load(path, imports={}) {
  const source = readFileSync(new URL('../'+path,import.meta.url),'utf8');
  const output = ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText;
  const context = {exports:{},process:{env},require:(id)=>id in imports ? imports[id] : require(id)};
  vm.runInNewContext(output,context);return context.exports;
}
const analytics = load('web/src/lib/analytics.ts');
const {UmamiAnalytics} = load('web/src/components/umami-analytics.tsx',{'@/lib/analytics':analytics});
const render = (id) => {
  if (id === undefined) delete env.NEXT_PUBLIC_UMAMI_WEBSITE_ID; else env.NEXT_PUBLIC_UMAMI_WEBSITE_ID = id;
  return renderToStaticMarkup(createElement(UmamiAnalytics));
};
test('no Umami script without a website ID',()=>{
  for (const id of [undefined,'','  ']) assert.equal(render(id),'');
});
test('one deferred Umami script that respects Do Not Track when the ID is set',()=>{
  const id = '00000000-0000-4000-8000-000000000000';
  const html = render(` ${id} `);
  assert.equal(html.match(/<script/g).length,1);
  assert.match(html,/ src="https:\/\/cloud\.umami\.is\/script\.js"/);
  assert.match(html,/ defer=""/);
  assert.ok(html.includes(`data-website-id="${id}"`));
  assert.ok(html.includes('data-do-not-track="true"'));
});
test('the root layout renders the Umami component',()=>{
  assert.match(readFileSync(new URL('../web/src/app/layout.tsx',import.meta.url),'utf8'),/<UmamiAnalytics \/>/);
});
