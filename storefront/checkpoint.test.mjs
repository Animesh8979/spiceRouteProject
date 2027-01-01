import test from 'node:test'
import assert from 'node:assert/strict'
import checkpoint from './checkpoint.mjs'
import run from './engine.mjs'
const items=[0,0,0,0,0,0,2,0]
test('current catalogue determines price and delivery on restore',()=>{
 const saved=checkpoint({items,total:1,shipping:0,payment:'demo'})
 assert.deepEqual(saved,{items})
 assert.equal(run(new URLSearchParams({qty:saved.items.join(',')})).total,390)
})
test('bag requires eight bounded quantities and a nonempty purchase',()=>{
 for(const items of [null,[1],Array(8).fill(0),Array(8).fill(21),Array(8).fill(1.3),Array(8).fill('1')])assert.throws(()=>checkpoint({items}))
})
