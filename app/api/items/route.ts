import {getDb} from "../../../db"
import {items} from "../../../db/schema"
import {eq} from "drizzle-orm"
export async function GET(){
 return Response.json((await getDb().select().from(items)).map(i=>i.name),{headers:{"Cache-Control":"no-store"}})
}
export async function POST(req:Request){
 if(req.headers.get("content-type")!=="application/json")return new Response(null,{status:400})
 const {name,packed}=await req.json()
 if(typeof name!=="string"||name.length>100||typeof packed!=="boolean")return new Response(null,{status:400})
 const db=getDb()
 if(packed)await db.insert(items).values({name}).onConflictDoNothing()
 else await db.delete(items).where(eq(items.name,name))
 return GET()
}
