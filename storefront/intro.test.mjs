// Test the intro controller from the actual page with deterministic display frames.
// DOM layout and frame timing are separate browser checks.
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { test } from 'node:test'
import assert from 'node:assert/strict'

const sources = ['./index.html']

function fixture(html, reduced=false) {
  const start=html.indexOf('let timer,back,playing=false')
  const end=html.indexOf('reduce.onchange=finish',start)
  assert.ok(start>0 && end>start)
  const events={}, queue=new Map(), timers=new Map()
  const listen=(key,fn)=>{events[key]=fn}
  const classList=()=>({all:new Set(),add(k){this.all.add(k)},remove(k){this.all.delete(k)}})
  const document={hidden:false,documentElement:{classList:classList()},addEventListener:listen}
  const replay={focused:false,focus(){this.focused=true}}
  const reduce={matches:reduced}
  const photo={decode:()=>new Promise(()=>{})}
  const film={hidden:true,addEventListener:listen,classList:classList(),
    querySelector:()=>({focus(){}}),querySelectorAll:()=>[photo,photo,photo]}
  let token=0
  const requestAnimationFrame=fn=>{queue.set(++token,fn);return token}
  const setTimeout=(fn,ms)=>{timers.set(++token,{fn,ms});return token}
  function tick(){
    const batch=[...queue.values()]
    queue.clear()
    for(const f of batch)f()
  }
  const release=async()=>{
    for(const {fn,ms} of timers.values())if(ms===220)fn()
    await new Promise(resolve=>setImmediate(resolve))
  }
  const api={document,film,replay,reduce,addEventListener:listen,requestAnimationFrame,setTimeout,
    cancelAnimationFrame:id=>queue.delete(id),clearTimeout:id=>timers.delete(id)}
  runInNewContext(html.slice(start,end)+'reduce.onchange=finish;play(false)',api)
  return {film,document,events,replay,reduce,tick,queue,release,preparing:()=>film.classList.all.has('preparing')}
}

for(const path of sources){
 const html=readFileSync(new URL(path,import.meta.url),'utf8')
 const shop=html.includes('const cities=')
 test(path+' · autoplay, priming, slow photos and animation completion',async()=>{
  const ctx=fixture(html)
  assert.equal(ctx.film.hidden,false)
  ctx.tick();ctx.tick()
  assert.equal(ctx.preparing(),true)
  if(shop){
    ctx.tick()
    assert.equal(ctx.preparing(),true)
    await ctx.release()
  }
  ctx.tick()
  assert.equal(ctx.preparing(),false)
  ctx.events.animationend({target:ctx.film,animationName:'bloom'})
  assert.equal(ctx.film.hidden,false)
  ctx.events.animationend({target:ctx.film,animationName:'curtain'})
  assert.equal(ctx.film.hidden,true)
  assert.equal(ctx.document.documentElement.classList.all.size,0)
 })
 test(path+' · skip, replay, focus and visibility changes',async()=>{
   const ctx=fixture(html)
   ctx.tick()
   ctx.film.onclick()
   assert.equal(ctx.film.hidden,true)
   assert.equal(ctx.queue.size,0)
   ctx.replay.onclick()
   ctx.events.keydown({key:'Escape',preventDefault(){}})
   assert.equal(ctx.replay.focused,true)
   ctx.replay.onclick()
   ctx.document.hidden=true
   ctx.events.visibilitychange()
   await ctx.release()
   ctx.tick()
   assert.equal(ctx.queue.size,0)
   assert.equal(ctx.film.hidden,true)
   assert.equal(ctx.preparing(),false)
 })
 test(path+' · respect reduced motion on entry and during playback',()=>{
   const blocked=fixture(html,true)
   blocked.replay.onclick()
   assert.equal(blocked.film.hidden,true)
   assert.equal(blocked.queue.size,0)
   const live=fixture(html)
   live.reduce.matches=true
   live.reduce.onchange()
   assert.equal(live.film.hidden,true)
   assert.equal(live.queue.size,0)
 })
}
