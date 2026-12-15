import {env} from "cloudflare:workers"

const endpoint="https://fgomaujsdblpzxhnnqrg.supabase.co/rest/v1/aubreepack_items"
async function request(method:string,name?:string){
 const config=env as unknown as {PACK_TOKEN:string,PACK_API_KEY:string}
 if(!config.PACK_TOKEN||!config.PACK_API_KEY)throw Error("Missing camp configuration")
 const url=new URL(endpoint)
 if(method==="DELETE")url.searchParams.set("name","eq."+name)
 const response=await fetch(url,{
  method,
  headers:{apikey:config.PACK_API_KEY,"x-pack-token":config.PACK_TOKEN,
   "Content-Type":"application/json",Prefer:method==="POST"?"resolution=ignore-duplicates":"return=minimal"},
  body:method==="POST"?JSON.stringify({name}):undefined
 })
 if(!response.ok)throw Error("Camp storage returned "+response.status)
 return response
}
export async function GET(){
 const rows=await (await request("GET")).json() as {name:string}[]
 return Response.json(rows.map(row=>row.name),{headers:{"Cache-Control":"no-store"}})
}
export async function POST(req:Request){
 if(req.headers.get("content-type")!=="application/json")return new Response(null,{status:400})
 const {name,packed}=await req.json()
 if(typeof name!=="string"||!name.length||name.length>100||typeof packed!=="boolean")return new Response(null,{status:400})
 await request(packed?"POST":"DELETE",name)
 return GET()
}
