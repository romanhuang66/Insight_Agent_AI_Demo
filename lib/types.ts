export type Sentiment='正向'|'中性'|'负向';
export type Result={sentiment:Sentiment;tags:string[];need:string;evidence:string;severity:1|2|3;summary:string};
export type Feedback={id:string;text:string;channel:string;date:string;result?:Result;error?:string;reviewed?:boolean;originalResult?:Result};
export type Batch={id:string;name:string;created:string;source:'demo'|'live';storage?:'browser'|'cloud';simulated?:boolean;rows:Feedback[];removed:number;report?:string;reportSource?:'demo'|'live';reportSignature?:string};
export const TAGS=['推荐准确性','价格与优惠','对话记忆','响应速度','交互体验','订单与售后','功能需求','隐私与安全','其他'];
export function groups(rows:Feedback[]){const map=new Map<string,Feedback[]>();for(const row of rows)if(row.result)for(const t of new Set(row.result.tags)){const a=map.get(t)||[];a.push(row);map.set(t,a)}return [...map].map(([tag,items])=>{const negative=items.filter(r=>r.result?.sentiment==='负向').length;const severity=Math.max(...items.map(r=>r.result?.severity||1));const score=negative*2+severity*3;return {tag,items,negative,severity,score,priority:score>=20?'高':score>=10?'中':'低'}}).sort((a,b)=>b.score-a.score)}
export function signature(rows:Feedback[]){return JSON.stringify(rows.map(r=>[r.id,r.result]))}
export function stats(rows:Feedback[]){const done=rows.filter(r=>r.result);return {total:rows.length,done:done.length,positive:done.filter(r=>r.result?.sentiment==='正向').length,neutral:done.filter(r=>r.result?.sentiment==='中性').length,negative:done.filter(r=>r.result?.sentiment==='负向').length}}
