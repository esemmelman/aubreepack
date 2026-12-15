"use client"
import {useState,useEffect,useRef} from "react"
import {TentTree,Shirt,BedDouble,Glasses,Snowflake,CloudCheck,Check} from "lucide-react"
const groups=[
 {title:"Camp essentials",icon:BedDouble,note:"No linens provided. Bring your own bedding and towel.",list:["Sleeping bag","Pillow","Towel","Toiletries","Reusable water bottle with your name"]},
 {title:"Clothes & shoes",icon:Shirt,note:"Pack warm layers for chilly evenings and outdoor activities.",list:["Jeans or casual pants","T-shirts","Sweatshirts","Warm outer layer","Comfortable closed-toe shoes","Clothes and shoes that can get dirty"]},
 {title:"Undercover Escape",icon:Glasses,note:"Friday · Little Fun",list:["Spy or detective outfit"],hint:"Try all black, a trench coat, sunglasses or a disguise."},
 {title:"Sweater Weather",icon:Snowflake,note:"Saturday · Big Fun",list:["Cozy winter outfit"],hint:"Pick a festive sweater, fuzzy cardigan, flannel or scarf."}
]
const main=groups.slice(0,2).flatMap(g=>g.list)
export default function Page(){
 const [done,set]=useState<string[]>([]), [status,msg]=useState("Connecting…"),[left,filter]=useState(false)
 const busy=useRef(false), ready=useRef(false)
 async function sync(name?:string){
 if(busy.current){if(!name)return;while(busy.current)await new Promise(r=>setTimeout(r,40))}
 busy.current=true
 const packed=name?!done.includes(name):false
 if(name){msg("Saving…");set(packed?[...done,name]:done.filter(x=>x!==name))}
 try{
 const res=await fetch("/api/items",{cache:"no-store",signal:AbortSignal.timeout(9000),...(name?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name,packed})}:{})})
 if(!res.ok)throw Error()
 const data=await res.json()
 if(!Array.isArray(data))throw Error()
 set(data);ready.current=true;msg("Synced")
 }catch{if(name)set(done);msg(name?"Save failed · Retry":"Offline · Retry")}
 finally{busy.current=false}
 }
 useEffect(()=>{const refresh=()=>{if(!document.hidden)void sync()}
 refresh();const t=setInterval(refresh,5000);window.addEventListener("focus",refresh)
 return ()=>{clearInterval(t);window.removeEventListener("focus",refresh)}},[])
 const count=main.filter(x=>done.includes(x)).length
 function card({title,note,list,icon:Icon,hint}:typeof groups[number]){
 const n=list.filter(x=>done.includes(x)).length
 return <article key={title}>
 <h2><i><Icon size={23}/></i>{title}{!hint&&<small>{n} / {list.length}</small>}</h2>
 <p>{note}</p>
 {list.map(x=>left&&done.includes(x)?null:<label key={x}><input type="checkbox" disabled={!ready.current||status==="Saving…"} checked={done.includes(x)} onChange={()=>sync(x)}/><b><Check size={16}/></b><span>{x}{hint&&<em>{hint}</em>}</span></label>)}
 {left&&n===list.length&&<p>All packed!</p>}
 </article>}
 return <main>
 <nav><TentTree/> WEEKEND RETREAT {status.includes("Retry")?<button onClick={()=>sync()}>{status}</button>:<span role="status"><CloudCheck size={18}/>{status}</span>}</nav>
 <header><h1>Camp packing list</h1>
 <strong>{count===main.length?"All packed!":count+" of "+main.length+" packed"}</strong>
 <progress value={count} max={main.length} aria-label="Packing progress"/></header>
 <section><h2>Checklist</h2><div>{["All items","To pack"].map((x,i)=><button key={x} aria-pressed={left===!!i} onClick={()=>filter(!!i)}>{x}</button>)}</div></section>
 <aside>{groups.slice(0,2).map(card)}</aside>
 <section><h2>Theme nights</h2><small>Optional</small></section>
 <p>Dress up if you like. Bring a warm layer for both nights.</p>
 <aside>{groups.slice(2).map(card)}</aside>
 </main>
}


