import test from 'node:test'
import assert from 'node:assert/strict'
import {initial,H,site} from '../src/data.ts'
import {sync,run} from '../src/engine.ts'
import {warehouse} from '../src/ledger.ts'
import {restore,encode} from '../src/save.ts'
test('14 h → 18 h, retour après trois jours, aucune dette temporelle',()=>{
 const t=Date.parse('2026-03-28T14:00:00+01:00'),g=initial(4,0,t)
 g.speed=1;g.deadline=t+4*H
 const h=restore(encode(g));sync(h,t+72*H)
 assert(h.paused);assert.equal(h.t,4*H);sync(h,t+73*H);assert.equal(h.t,4*H)
 h.paused=false;sync(h,t+74*H);assert.equal(h.t,5*H)
})
test('un filtre saturé conserve le CO₂ non traité',()=>{
 const g=initial(4);g.sky.rooms[0].scrubbed=1800000;run(g,H)
 assert.equal(g.sky.rooms[0].air.co2,84*33)
})
test('eau et rejets indépendants des autres réseaux',()=>{
 const g=initial(4);g.cities.push({...g.cities[0],id:'c1'});g.ind.stores.push(warehouse(1));g.sites.push(site(1,1));g.pop=140
 run(g,H);assert(g.sky.rooms[1].dry);assert.equal(g.sky.rooms[0].waste,6000);assert.equal(g.sky.rooms[1].waste,0)
})
