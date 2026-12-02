const calls=new Map<string,{count:number;until:number}>();
export function accessConfigured(){return !!process.env.DEEPSEEK_API_KEY}
export async function previewAuthorized(request:Request){
 if(!accessConfigured())throw new Error('尚未配置真实模型密钥。');
 const origin=request.headers.get('origin');
 if(origin){const source=new URL(origin);const host=request.headers.get('host')||new URL(request.url).host;if(source.host!==host)throw new Error('请求来源无效。');}
 const ip=(request.headers.get('x-vercel-forwarded-for')||request.headers.get('x-real-ip')||request.headers.get('x-forwarded-for')||'local').split(',')[0].trim();
 const now=Date.now();
 for(const [key,value] of calls)if(value.until<=now)calls.delete(key);
 const a=calls.get(ip);
 if(a&&a.count>=60)throw new Error('本小时分析请求已达上限，请稍后重试。');
 calls.set(ip,{count:(a?.count||0)+1,until:a?.until||now+3600000});
 return true;
}
