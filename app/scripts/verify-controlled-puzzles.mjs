import assert from 'node:assert/strict';
import {setup,applyAction,viewFor} from '../src/logic.js';
import {LEVELS} from '../public/config.js';
import {poses,hitAt} from '../public/medium.js';
import {HARD_VARIANTS} from '../src/hard-entry.js';
assert.deepEqual(LEVELS.map(l=>l.count),[3,5,7]);
assert.equal(LEVELS.length,3);
let samples=0;
for(let t=0;t<24;t+=.05){const list=poses(t);assert.equal(list.length,5);assert.equal(new Set(list.map(p=>p.id)).size,5);for(const p of list){const hit=hitAt(t,p.x,p.y);assert.equal(hit.id,p.id);assert.equal(hit.active,p.active);}samples++;}
assert(poses(5).every(p=>p.active));assert.equal(Object.keys(HARD_VARIANTS).length,7);assert(Object.values(HARD_VARIANTS).every(v=>v.a!==v.b));
const p='test';let s=applyAction(setup([p]),p,{type:'session'});
for(const level of LEVELS){s=applyAction(s,p,{type:'begin'});let t=0;for(const diff of level.differences){s=applyAction(s,p,{type:'select',id:diff.id,key:diff.id,elapsed:++t*100});const score=viewFor(s,p).score;s=applyAction(s,p,{type:'select',id:diff.id,key:diff.id,elapsed:t*100});assert.equal(viewFor(s,p).score,score);}assert.equal(s.status,'complete');s=applyAction(s,p,{type:'next'});}
assert.equal(s.status,'results');assert.equal(s.results.length,3);assert.equal(viewFor(s,p).total,1500);
console.log(JSON.stringify({result:'PASS',levelCounts:[3,5,7],sampledFrames:samples,trackedRegionsPerFrame:5,hardVariants:7,fullSessionScore:1500},null,2));
