// A bag is a list of quantities. Availability and prices belong to checkout.
export default function checkpoint(data){
 const items=data?.items
 if(!Array.isArray(items)||items.length!==8||!items.some(Boolean)||
   !items.every(n=>Number.isInteger(n)&&n>=0&&n<=20))throw Error('Add a snack first. The limit is 20 packs per product.')
 return {items:[...items]}
}
