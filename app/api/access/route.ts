import {accessConfigured,accessSession,unlock} from '@/lib/access';
export const runtime='nodejs';
export async function GET(){return Response.json({configured:accessConfigured(),unlocked:!!await accessSession()},{headers:{'Cache-Control':'no-store'}})}
export async function POST(request:Request){try{if(new URL(request.url).origin!==request.headers.get('origin'))return Response.json({error:'请求来源无效'},{status:403});const raw=await request.text();if(raw.length>1000)return Response.json({error:'请求过长'},{status:400});const {code}=JSON.parse(raw);await unlock(code,request.headers.get('x-vercel-forwarded-for')||request.headers.get('x-real-ip')||'local');return Response.json({ok:true})}catch(e){return Response.json({error:(e as Error).message},{status:401})}}
