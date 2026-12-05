import test from 'node:test';
import assert from 'node:assert/strict';
import {normalize,discover} from './discover.mjs';
test('normalizes and deduplicates untrusted leads',()=>{const rows=normalize({rows:[{pid:123,s:'Question?'},{pid:123,s:'duplicate'},{pid:'../x',s:'bad'},{pid:124,s:''}]});assert.equal(rows.length,1);assert.equal(rows[0].status,'unverified');assert.equal(rows[0].approvalRequired,true);});
test('rejects invalid payload',()=>assert.throws(()=>normalize({})));
test('read only discovery preserves restriction',async()=>{const result=await discover(async(url,options)=>{assert.equal(options.method,'GET');assert.equal(options.redirect,'error');return new Response(JSON.stringify({wall:{free:1},rows:[{pid:123,s:'Question?'}]}),{headers:{'content-type':'application/json'}})});assert.equal(result.restricted,true);assert.equal(result.leads.length,1);});
test('fails closed on HTTP error',async()=>assert.rejects(discover(async()=>new Response('',{status:429}))));
