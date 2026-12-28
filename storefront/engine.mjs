const prices=[495,245,375,195,445,225,175,215]
export default function run(q){
 if(q.getAll('qty').length!==1 || [...q.keys()].some(key=>key!=='qty'))throw Error('Provide one quantity list')
 const raw=q.get('qty')||''
 if(!/^\d{1,2}(,\d{1,2}){7}$/.test(raw))throw Error('Invalid quantities')
 const qty=raw.split(',').map(Number)
 if(qty.some(n=>n>20)||!qty.some(Boolean))throw Error('Check your bag')
 const lines=prices.map((price,id)=>({id,price,qty:qty[id],total:price*qty[id]})).filter(p=>p.qty)
 const subtotal=lines.reduce((sum,p)=>sum+p.total,0)
 const shipping=subtotal<500?40:0
 return {lines,subtotal,shipping,total:subtotal+shipping,freeAt:500}
}
