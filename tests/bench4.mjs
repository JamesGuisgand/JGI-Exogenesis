import {initial,H,site} from '../src/data.ts'
import {run} from '../src/engine.ts'
import {encode,restore} from '../src/save.ts'
import {forecast} from '../src/forecast.ts'
import assert from 'node:assert/strict'
for(const n of [7,500]){
 const g=initial(4,0,0)
 while(g.sites.length<n)g.sites.push(site(g.sites.length%2?0:4,0))
 const t=performance.now();run(g,H*24*30)
 console.log(n,'sites, 720 h (ms)',Math.round(performance.now()-t),'save bytes',Buffer.byteLength(encode(g)))
 assert.equal(g.t,H*720);assert.equal(restore(encode(g)).sites.length,n)
}
const g=initial(4,0,0),raw=encode(g),v=forecast(g,1,0,0)
assert.equal(encode(g),raw);run(g,24*H);assert.deepEqual(g.climate.regions,v.regions)
console.log("Forecast 24h OK")
