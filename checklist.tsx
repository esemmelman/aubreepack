"use client"
import {useState,useEffect} from "react"
import {TentTree,Shirt,BedDouble,Glasses,Snowflake,HardDrive,Check} from "lucide-react"
const groups=[
 {title:"Camp essentials",icon:BedDouble,note:"No linens provided. Bring your own bedding and towel.",list:["Sleeping bag","Pillow","Towel","Toiletries","Reusable water bottle with your name"]},
 {title:"Clothes & shoes",icon:Shirt,note:"Pack warm layers for chilly evenings and outdoor activities.",list:["Jeans or casual pants","T-shirts","Sweatshirts","Warm outer layer","Comfortable closed-toe shoes","Clothes and shoes that can get dirty"]},
 {title:"Undercover Escape",icon:Glasses,note:"Friday · Little Fun",list:["Spy or detective outfit"],hint:"Try all black, a trench coat, sunglasses or a disguise."},
 {title:"Sweater Weather",icon:Snowflake,note:"Saturday · Big Fun",list:["Cozy winter outfit"],hint:"Pick a festive sweater, fuzzy cardigan, flannel or scarf."}
]
const main=groups.slice(0,2).flatMap(g=>g.list)

const key="aubreepack:v1"
function Page(){
 const [done,set]=useState<string[]>([]), [status,msg]=useState("Saved in this browser"),[left,filter]=useState(false)
 useEffect(()=>{
   function load(){
     try{
       const items=JSON.parse(localStorage.getItem(key)||"[]")
       set(Array.isArray(items)?items:[])
     }catch{msg("Changes may not be saved")}
   }
   load()
   window.addEventListener("storage",load)
   return ()=>window.removeEventListener("storage",load)
 },[])
 function sync(name:string){
   const next=done.includes(name)?done.filter(x=>x!==name):[...done,name]
   set(next)
   try{localStorage.setItem(key,JSON.stringify(next));msg("Saved in this browser")}
   catch{msg("Changes not saved")}
 }
 const count=main.filter(x=>done.includes(x)).length
 function card({title,note,list,icon:Icon,hint}:typeof groups[number]){
 const n=list.filter(x=>done.includes(x)).length
 return <article key={title}>
 <h2><i><Icon size={23}/></i>{title}{!hint&&<small>{n} / {list.length}</small>}</h2>
 <p>{note}</p>
 {list.map(x=>left&&done.includes(x)?null:<label key={x}><input type="checkbox" checked={done.includes(x)} onChange={()=>sync(x)}/><b><Check size={16}/></b><span>{x}{hint&&<em>{hint}</em>}</span></label>)}
 {left&&n===list.length&&<p>All packed!</p>}
 </article>}
 return <main>
 <nav><TentTree/> WEEKEND RETREAT <span role="status"><HardDrive size={18}/>{status}</span></nav>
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



import {createRoot} from "react-dom/client"
createRoot(document.getElementById("root")!).render(<Page/>)
