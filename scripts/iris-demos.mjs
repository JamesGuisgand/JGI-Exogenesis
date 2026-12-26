import {begin,steps,perform} from '../src/tutorial/engine.ts'
import {encode,restore} from '../src/save.ts'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir=process.argv[2]||'dist/iris-demos'
mkdirSync(dir,{recursive:true})
const g=begin(Date.UTC(2026,11,26))
let n=-1
for(const [chapter,id] of steps){
 if(n!==chapter){
 n=chapter
 const text=encode(g)
 assert.deepEqual(restore(text),g)
 writeFileSync(dir+'/Aurore-'+String(n+1).padStart(2,'0')+'.json',text)
 }
 assert(perform(g,id,0,15,50000))
}
assert.equal(n,9)
