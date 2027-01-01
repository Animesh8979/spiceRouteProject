import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Script, runInNewContext} from 'node:vm'
import run from './engine.mjs'
import {createShop} from './server.mjs'
import {once} from 'node:events'

const page = readFileSync(new URL('./index.html',import.meta.url),'utf8')
const scripts = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1])
const empty=()=>Array(8).fill(0)
const server=qty=>run(new URLSearchParams({qty:qty.join(',')}))

// Run the real inline storefront logic with in-memory controls. No browser or network required.
function shop(saved,fetch){
 const nodes = new Map()
 const el=id=>{
  if(!nodes.has(id))nodes.set(id,{
   dataset:{},style:{setProperty(){}},value:'',hidden:false,
   get innerHTML(){return this.html||''},
   set innerHTML(value){
    this.html=value
    if(id==='boxLimit')this.value=value.match(/value="(\d+)" selected/)?.[1]||''
    if(id==='panel')el('title').textContent=value.match(/<h2 id="title">([^<]*)/)?.[1]||''
   },
   showModal(){this.open=true},close(){this.open=false},focus(){},setAttribute(){},
   addEventListener(event,fn){this[event]=fn},
  })
  return nodes.get(id)
 }
 const document={
  getElementById:el,querySelector:el,querySelectorAll:()=>[],
  addEventListener(event,fn){this[event]=fn}
 }
 let now=100
 const env={document,fetch,Date:{now:()=>now},window:{},matchMedia:()=>({matches:true}),
  localStorage:{getItem:()=>JSON.stringify(saved),setItem:(_,json)=>saved=JSON.parse(json)}
 }
 const state=runInNewContext(scripts[0]+
  '\n;({catalog,divideBill,calculateBag,verifiedQuote,tastingBoxes,checkout,receiptText,bag,get receipt(){return receipt}})',env)
 return {...state,el,advance:ms=>now+=ms,other:items=>saved=items,saved:()=>saved,download:()=>state.receipt,
  press:dataset=>document.click({target:{closest:()=>({dataset})}})}
}

test('tasting box constraints agree with exhaustive unconstrained enumeration',()=>{
 const {catalog,tastingBoxes}=shop(empty())
 const bag=empty()
 for(const n of [2,3,4]){
  const all=tastingBoxes(catalog,bag,n)
  for(let a=0;a<8;a++)for(let b=0;b<8;b++)if(a!==b){
    const choices=[];choices[a]='include';choices[b]='omit'
    const wanted=all.filter(x=>x.next[a]&&!x.next[b])
    assert.deepEqual(structuredClone(tastingBoxes(catalog,bag,n,choices)),structuredClone(wanted))
  }
 }
 assert.equal(tastingBoxes(catalog,bag,2,['include','include','include']).length,0)
 bag[1]=20
 assert.equal(tastingBoxes(catalog,bag,4,['any','include']).length,0)
})

test('personal items and shared delivery balance to the paisa for every group size',()=>{
 const {divideBill,calculateBag,catalog}=shop(empty())
 for(let i=0;i<8;i++)for(let j=0;j<8;j++)for(let n=2;n<=8;n++){
  const quantities=empty()
  quantities[i]++;quantities[j]++
  const bag=calculateBag(catalog,quantities)
  const assigned=[];assigned[i]=2
  const shares=divideBill(bag,n,assigned)
  assert.equal(shares[1].own,catalog[i].price*quantities[i]*100)
  assert.equal(shares.reduce((a,x)=>a+x.due,0),bag.total*100)
  assert.ok(shares[0].shared-shares.at(-1).shared<=1)
 }
 const bill=calculateBag(catalog,[1,...empty().slice(1)])
 assert.throws(()=>divideBill(bill,1,[]))
 assert.throws(()=>divideBill(bill,3,[4]))
})

test('both page scripts compile, with one set of controls and no duplicate IDs',()=>{
 assert.equal(scripts.length,2)
 for(const code of scripts)new Script(code)
 const ids=[...page.split('<script>')[0].matchAll(/\bid="([^"]+)"/g)].map(m=>m[1])
 assert.equal(new Set(ids).size,ids.length)
 for(const id of ['tasting','boxLimit','boxInfo','addMix','bagTray'])assert.ok(ids.includes(id))
})

test('all region-distinct boxes agree with the server, even near quantity limits',()=>{
 const s=shop()
 for(const base of [empty(),[1,0,2,0,0,0,1,0],[20,0,20,0,0,0,0,0],Array(8).fill(20)]){
  for(const size of [2,3,4]){
   const results=s.tastingBoxes(s.catalog,base,size)
   const expected=[]
   for(let mask=0;mask<256;mask++){
    const picks=s.catalog.filter((_,i)=>mask&(1<<i))
    if(picks.length!==size||new Set(picks.map(p=>p.region)).size!==size)continue
    const qty=base.map((v,i)=>v+((mask>>i)&1))
    if(qty.every(n=>n<=20))expected.push(qty.join())
   }
   assert.deepEqual(Array.from(results,m=>m.next.join()).sort(),expected.sort())
   for(const mix of results){
    assert.deepEqual(JSON.parse(JSON.stringify(mix.quote)),server(mix.next))
    assert.equal(s.verifiedQuote(s.catalog,mix.next,server(mix.next)),true)
   }
  }
 }
})

test('build, vary, add and undo a box without losing the old bag',()=>{
 const s=shop()
 assert.equal(s.el('addMix').textContent,'Add all 3 · ₹595')
 const initial=s.el('choices').innerHTML
 s.press({do:'shuffle'})
 assert.notEqual(s.el('choices').innerHTML,initial)
 s.press({do:'mix'})
 assert.ok(server(s.saved()).total<=750)
 assert.equal(s.saved().reduce((a,b)=>a+b),3)
 assert.match(s.el('panel').innerHTML,/Tasting box added/)
 s.press({do:'undoMix'})
 assert.deepEqual(s.saved(),empty())
 const base=[0,0,0,1,0,0,0,0]
 const withBag=shop(base)
 assert.equal(withBag.el('addMix').dataset.do,'expand')
 withBag.press(withBag.el('addMix').dataset)
 assert.equal(withBag.el('boxLimit').value,'1000')
 withBag.press({do:'mix'})
 assert.equal(server(withBag.saved()).total,790)
 withBag.press({do:'undoMix'})
 assert.deepEqual(withBag.saved(),base)
})

test('limits are explicit and a cap cannot be exceeded by changing pack count',()=>{
 const s=shop()
 s.el('boxLimit').value='500'
 s.el('boxLimit').change()
 assert.equal(s.el('addMix').dataset.do,'expand')
 s.press({do:'mix'})
 assert.deepEqual(s.saved(),empty())
 s.press({packs:'2'})
 s.press({do:'mix'})
 assert.equal(server(s.saved()).total,410)
 assert.equal(server(s.saved()).shipping,40)
 const full=shop(Array(8).fill(20))
 assert.equal(full.el('addMix').dataset.do,'bag')
 assert.deepEqual(full.saved(),Array(8).fill(20))
 for(const invalid of [null,['a'],Array(8).fill(-1),Array(8).fill(21),Array(8).fill('1')])
  assert.deepEqual(shop(invalid).saved(),empty())
})

test('rejected and mismatched quotes leave quantities untouched',async()=>{
 const original=[0,0,0,0,0,0,2,0]
 for(const key of ['total','shipping','lines','freeAt','subtotal']){
  const quote={...server(original),[key]:0}
  const s=shop(original,async()=>({ok:true,json:async()=>quote}))
  await s.checkout()
  assert.match(s.el('panel').innerHTML,/Could not verify prices/)
  assert.deepEqual(s.saved(),original)
 }
 const quote=server(original)
 quote.lines[0].id=99
 const s=shop()
 assert.equal(s.verifiedQuote(s.catalog,original,quote),false)
})

test('stale failed checkout cannot replace a newer bag view',async()=>{
 let stop
 const s=shop([0,0,0,0,0,0,2,0],()=>new Promise((_,fail)=>stop=fail))
 const waiting=s.checkout()
 s.bag()
 stop(Error('offline'))
 await waiting
 assert.match(s.el('panel').innerHTML,/Your bag/)
})

test('completing a verified demo saves a local itemised receipt and empties the bag',async()=>{
 const qty=[0,0,0,0,0,0,2,0]
 const s=shop(qty,async path=>{
  assert.equal(path,'/api/spice-route?qty='+qty.join())
  return {ok:true,json:async()=>server(qty)}
 })
 await s.checkout()
 assert.match(s.el('panel').innerHTML,/Review your box/)
 s.el('pay').value='UPI'
 s.press({do:'finish'})
 assert.deepEqual(s.saved(),empty())
 assert.match(s.el('panel').innerHTML,/Download demo receipt/)
 assert.match(s.el('panel').innerHTML,/ledgerpulse\/#spice-390"/)
 assert.doesNotMatch(s.el('panel').innerHTML,/href="[^"]*UPI/)
 assert.match(s.download(),/2 × Kerala Banana Chips @ ₹175 = ₹350/)
 assert.match(s.download(),/Total +₹390/)
 assert.match(s.download(),/No payment or order was processed/)
})

test('an expired quote and another tab changing quantities both block completion',async()=>{
 const initial=[0,1,0,0,0,0,0,0], other=[1,1,0,0,0,0,0,0]
 const s=shop(initial,async()=>({ok:true,json:async()=>server(initial)}))
 await s.checkout()
 s.advance(300000)
 s.press({do:'finish'})
 assert.match(s.el('panel').innerHTML,/expired/)
 assert.deepEqual(s.saved(),initial)
 await s.checkout()
 s.other(other)
 s.press({do:'finish'})
 assert.match(s.el('panel').innerHTML,/another tab/)
 assert.deepEqual(s.saved(),other)
 assert.equal(s.download(),'')
})

test('server rejects malformed or empty quantities',()=>{
 for(const qty of ['','1,2','0,0,0,0,0,0,0,0','21,0,0,0,0,0,0,0','1,0,0,-1,0,0,0,0','1,0,0,0,0,1.5,0,0'])
  assert.throws(()=>run(new URLSearchParams({qty})))
})

test('HTTP quote accepts only quantities, never charges and uses current prices',async t=>{
 const shopServer=createShop().listen(0,'127.0.0.1')
 t.after(()=>new Promise(resolve=>shopServer.close(resolve)))
 await once(shopServer,'listening')
 const base='http://127.0.0.1:'+shopServer.address().port
 const quote=base+'/api/spice-route?qty=0,0,0,1,0,1,1,0'
 const page=await (await fetch(base+'/')).text()
 assert.match(page,/The tasting box/)
 const response=await fetch(quote)
 assert.equal(response.status,200)
 assert.equal(response.headers.get('cache-control'),'no-store')
 const order=await response.json()
 assert.equal(order.total,595)
 assert.equal(order.shipping,0)
 assert.equal((await fetch(quote+'&qty=0,0,0,0,0,0,0,0')).status,400)
 assert.equal((await fetch(quote+'&price=1')).status,400)
 assert.equal((await fetch(quote,{method:'POST'})).status,405)
 assert.equal((await fetch(base+'/checkout')).status,404)
})
