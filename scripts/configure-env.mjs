import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
const env=Object.fromEntries(readFileSync('.env.local','utf8').split(/\r?\n/).filter(s=>s.includes('=')).map(s=>{const i=s.indexOf('=');return [s.slice(0,i),s.slice(i+1)]}));
for(const k of ['DEEPSEEK_API_KEY','DEEPSEEK_MODEL','ANALYSIS_ACCESS_CODE']){const r=spawnSync('npx',['--yes','vercel@65.9.0','env','add',k,'--environment','production','--type',k==='DEEPSEEK_MODEL'?'config':'secret','--force','--yes'],{input:env[k]+'\n',encoding:'utf8',env:{...process.env,HTTPS_PROXY:'http://127.0.0.1:7891',HTTP_PROXY:'http://127.0.0.1:7891'}});if(r.status!==0){console.log('FAILED: '+k+' (raw logs hidden)');process.exit(1)}console.log('Configured '+k+' (value hidden)')}
