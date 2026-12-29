import test from 'node:test';
import assert from 'node:assert/strict';
import {employerPages} from '../employer-pages.js';
test('verified seeds survive failed discovery and closed employer is not published',async()=>{
 const get=async(url)=>{if(url.includes('capheroasters'))return 'not hiring at the moment';if(url.includes('/search/'))throw Error('search unavailable');throw Error('unexpected')};
 const inspect=async(url)=>({html:url.includes('Dilworth')?'<h1>PT Barista | PHL | Dilworth</h1><div>Date: Dec 8, 2026</div>':'<h1>Barista | Philadelphia</h1>',records:[]});
 const {jobs,logs}=await employerPages(get,inspect);
 assert.ok(jobs.some(j=>j.title==='PT Barista | PHL | Dilworth'&&j.date==='2026-12-08T00:00:00.000Z'));
 assert.ok(!jobs.some(j=>j.company==='Càphê Roasters'));
 assert.ok(logs.some(j=>j.source==='La Colombe employer search'&&!j.ok));
});
