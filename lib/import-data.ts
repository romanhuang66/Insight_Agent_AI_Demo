import type {Batch, Feedback} from './types';
export type RawRow=Record<string,string>;
export function columnNames(names:string[]){const used=new Set<string>();return names.map((value,i)=>{const base=value.trim()||'列'+(i+1);let name=base,n=2;while(used.has(name))name=base+' ('+(n++)+')';used.add(name);return name})}
export function prepareImport(rawRows:RawRow[],columns:string[],textColumn:string,id:()=>string){
 if(!columns.includes(textColumn))throw new Error('请选择有效的评论列。');
 const rows:Feedback[]=[],excluded:{sourceIndex:number;reason:string}[]=[],seen=new Set<string>();
 rawRows.forEach((raw,sourceIndex)=>{const text=(raw[textColumn]||'').trim().replace(/\s+/g,' ');if(!text){excluded.push({sourceIndex,reason:'评论为空，未参与分析'});return}if(text.length>2000)throw new Error('第'+(sourceIndex+2)+'行评论超过2000字，请缩短后重新导入。');
 // Only identical full records are duplicates. Equal comments with different metadata remain distinct.
 const fingerprint=JSON.stringify(columns.map(c=>raw[c]??''));if(seen.has(fingerprint)){excluded.push({sourceIndex,reason:'整行重复，未重复分析'});return}seen.add(fingerprint);
 const inputId=(raw['评论编号']||raw.id||'').trim();rows.push({id:inputId&&inputId.length<80&&!rows.some(r=>r.id===inputId)?inputId:id(),text,channel:raw['渠道']||raw.channel||'文件导入',date:raw['日期']||raw.date||'',raw:{...raw},sourceIndex});});
 if(!rows.length)throw new Error('所选列没有可分析的评论，请检查列名和内容。');
 return {rows,excluded,removed:excluded.length};
}
export const analysisHeaders=['AI_分析状态','AI_情感','AI_问题标签','AI_用户需求','AI_原文依据','AI_严重程度','AI_分析说明','AI_人工复核'];
export function rawColumns(batch:Batch){return batch.columns?.length?batch.columns:[...new Set(batch.rows.flatMap(r=>Object.keys(r.raw||{})))];}
export function exportMatrix(batch:Batch):string[][]{
 const columns=rawColumns(batch);const hasRaw=!!batch.rawRows?.length;
 const originalColumns=columns.length?columns:['评论编号','反馈内容','渠道','日期'];
 const rawRows=hasRaw?batch.rawRows!:batch.rows.map(r=>r.raw||{'评论编号':r.id,'反馈内容':r.text,'渠道':r.channel,'日期':r.date});
 const lookup=new Map(batch.rows.map((r,i)=>[hasRaw?r.sourceIndex:i,r]));
 const excluded=new Map((batch.excludedRows||[]).map(r=>[r.sourceIndex,r.reason]));
 const heads=columnNames([...originalColumns,...analysisHeaders]);
 const values=rawRows.map((raw,i)=>{const row=lookup.get(i),result=row?.result;return [...originalColumns.map(c=>raw[c]??''),excluded.get(i)||(result?'已分析':row?.error?'分析失败':'待分析'),result?.sentiment||'',result?.tags.join('、')||'',result?.need||'',result?.evidence||'',result?String(result.severity):'',result?.summary||'',row?.reviewed?'已复核':''];});
 return [heads,...values];
}
