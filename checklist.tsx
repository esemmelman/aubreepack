import {useState,useEffect,useRef} from "react"
import {createRoot} from "react-dom/client"
import {Check,Pencil,Trash2,Tag,Plus} from "lucide-react"

import pluralize from 'pluralize'

type Item={quantity:number,id:string,name:string,category:string,packed:boolean}
const api="https://fgomaujsdblpzxhnnqrg.supabase.co/rest/v1/aubreepack_shared"
async function request(method="GET",id="",data?:Partial<Item>){
 const response=await fetch(api+(id?"?id=eq."+id:method==="GET"?"?order=created_at,id":""),
 {method,cache:"no-store",signal:AbortSignal.timeout(12000),
 headers:{apikey:"sb_publishable_JOUqLZDnfGu_yCa6k6FVDQ_AYwpr72i","Content-Type":"application/json",Prefer:"return=representation"},
 body:JSON.stringify(data)})
 if(!response.ok) throw Error()
 return await response.json() as Item[]
}
function description({quantity,name}:Item){
 const [head,...notes]=name.split(/(?= (?:of |for |with |that |labeled |\()|, )/i)
 if(!/^pairs? of /i.test(name)&&/\b(pajamas|pyjamas|socks|shoes|sneakers|gloves|pants|shorts|leggings|sandals|jeans|underwear|sunglasses)$/i.test(head))
   return quantity+" "+pluralize("pair",quantity)+" of "+name
 const noun=head.split(/ or /i).map(part=>pluralize(part,quantity)).join(" or ")
 return quantity+" "+noun+notes.join("")
}
const alphabet=new Intl.Collator("en",{sensitivity:"base",numeric:true})
function sortName(item:Item){
 // Sort by the contents of a container or unit, before any usage notes.
 const name=item.name.trim().replace(/^\d+\s+/,"")
 const [main]=name.split(/\s+(?:for|with|that|labeled)\s+|[,(]/i)
 return main.split(/\s+of\s+/i).pop()?.trim() || name
}
function Page(){
 const [items,set]=useState<Item[]>([]),[status,msg]=useState("Connecting…")
 const [name,N]=useState(""),[category,C]=useState(""),[edit,E]=useState("")
 const [quantity,Q]=useState("1")
 const [busy,B]=useState(false),[left,L]=useState(false),[error,warn]=useState("")
 const input=useRef<HTMLInputElement>(null),version=useRef(0),saving=useRef(false)
 async function refresh(){
  if(saving.current||document.hidden)return
  const v=version.current
  try{const rows=await request()
   if(v===version.current){set(rows);msg("Synced")}
  }catch{if(v===version.current)msg("Offline · Retrying")}
 }
 useEffect(()=>{
  refresh()
  const timer=setInterval(refresh,5000)
  window.addEventListener("focus",refresh)
  return ()=>{clearInterval(timer);window.removeEventListener("focus",refresh)}
 },[])
 function reset(){Q("1");E("");N("");C("");warn("")}
 async function save(method:string,id:string,data?:Partial<Item>,form=false){
  if(saving.current)return
  saving.current=true;version.current++;B(true);warn("")
  try{
   const [row]=await request(method,id,data)
   if(!row){warn("That item was removed on another device.");return}
   set(old=>method==="POST"?[...old,row]:method==="DELETE"?old.filter(x=>x.id!==id):old.map(x=>x.id===id?row:x))
   if(form||method==="DELETE"&&edit===id)reset()
  }catch{warn("Could not confirm the change. Check the list before retrying.")}
  finally{saving.current=false;B(false);refresh()}
 }
 const count=items.filter(x=>x.packed).length
 const categories=[...new Set(items.map(x=>x.category))].sort(alphabet.compare)
 return <main>
 <h1>Camp Packing List</h1>
 <form onSubmit={e=>{e.preventDefault();save(edit?"PATCH":"POST",edit,{quantity:Number(quantity),name:name.trim(),category:category.trim()},true)}}>
 <fieldset disabled={busy}>
 <label>Item<input required pattern=".*\S.*" maxLength={100} ref={input} value={name} onChange={e=>N(e.target.value)} placeholder="Item name"/></label>
 <label className="quantity">Quantity<input type="number" inputMode="numeric" min="1" max="2147483647" step="1" required value={quantity} onChange={e=>Q(e.target.value)}/></label>
 <label>Category<input required pattern=".*\S.*" maxLength={50} list="categories" value={category} onChange={e=>C(e.target.value)} placeholder="Choose or enter a category"/></label>
 <datalist id="categories">{categories.map(c=><option key={c} value={c}/>)}</datalist>
 <button className="primary">{edit?<Check size={18}/>:<Plus size={18}/>}{edit?"Save changes":"Add item"}</button>
 {edit&&<button type="button" onClick={reset}>Cancel</button>}
 </fieldset></form>
 {items.length>0&&status!=="Synced"&&<p role="status">{status}</p>}
 {error&&<p role="alert">{error}</p>}
 <section><h2>Checklist</h2><div>{["All items","To pack"].map((x,i)=><button key={x} aria-pressed={left===!!i} onClick={()=>L(!!i)}>{x}</button>)}</div></section>
 {!items.length?<article>{status==="Synced"?"Your list is empty. Add your first item above.":status}</article>:left&&count===items.length?<article>All packed!</article>:null}
 <aside>{categories.map(c=>{
 const group=items.filter(x=>x.category===c).sort((a,b)=>alphabet.compare(sortName(a),sortName(b)))
 const remaining=group.filter(x=>!x.packed)
 if(left&&!remaining.length)return null
 return <article key={c}><h2><i><Tag size={20}/></i>{c}<small>{group.length-remaining.length} / {group.length}</small></h2>
 {(left?remaining:group).map(x=><div className="row" key={x.id}>
 <label><input type="checkbox" checked={x.packed} disabled={busy} onChange={()=>save("PATCH",x.id,{packed:!x.packed})}/><b><Check size={16}/></b><span>{description(x)}</span></label>
 <button disabled={busy} aria-label={"Edit "+description(x)} onClick={()=>{E(x.id);Q(String(x.quantity));N(x.name);C(c);input.current?.focus()}}><Pencil size={17}/></button>
 <button disabled={busy} aria-label={"Delete "+description(x)} onClick={()=>{if(confirm("Delete "+description(x)+" from the shared list?"))save("DELETE",x.id)}}><Trash2 size={17}/></button>
 </div>)}</article>})}</aside></main>
}
createRoot(document.getElementById("root")!).render(<Page/>)
