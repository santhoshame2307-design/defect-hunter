export const meta={game:'Quality Detectives',minPlayers:1,maxPlayers:1};
const IDS=[['check','pencils','folder'],['fan','transfer','parcel','indicator','trolley'],['document','tool','binder','status','mug','chair','clock']];
function freshLevel(){return {found:[],misses:[],elapsed:0,feedback:'ready',endedBy:null};}
export function setup(players){return {players:[...players],status:'welcome',index:0,limits:[45000,60000,120000],level:freshLevel(),results:[]};}
export function validateAction(s,p,a){
 if(!s.players.includes(p)||!a||typeof a!=='object'||Array.isArray(a))return {ok:false,error:'Invalid player or action'};
 if(a.type==='home')return {ok:true};
 if(a.type==='session')return !a.limits||(Array.isArray(a.limits)&&a.limits.length===3&&a.limits.every(n=>Number.isFinite(n)&&n>=10000&&n<=600000))?{ok:true}:{ok:false,error:'Three time limits between 10 and 600 seconds required'};
 if(a.type==='begin')return {ok:s.status==='intro',error:'Start from introduction'};
 if(a.type==='next')return {ok:s.status==='complete',error:'Finish current level first'};
 if(a.type==='restart')return {ok:['playing','complete'].includes(s.status),error:'No active level'};
 if(s.status!=='playing')return {ok:false,error:'Level is not active'};
 if(!Number.isFinite(a.elapsed)||a.elapsed<s.level.elapsed)return {ok:false,error:'Invalid elapsed time'};
 if(a.type==='tick')return {ok:true};
 if(a.type==='select'&&typeof a.key==='string'&&a.key.length<=100&&(a.id===null||IDS[s.index].includes(a.id)))return {ok:true};
 return {ok:false,error:'Invalid selection'};
}
export function applyAction(s,p,a){
 if(!validateAction(s,p,a).ok)return s;
 if(a.type==='home')return setup(s.players);
 if(a.type==='session')return {...setup(s.players),limits:a.limits?[...a.limits]:s.limits,status:'intro'};
 if(a.type==='begin'||a.type==='restart')return {...s,status:'playing',level:freshLevel()};
 if(a.type==='next'){
  const l=s.level,attempts=l.found.length+l.misses.length;
  const result={index:s.index,found:[...l.found],score:l.found.length*100,elapsed:l.elapsed,attempts,accuracy:attempts?Math.round(100*l.found.length/attempts):0,endedBy:l.endedBy};
  const results=[...s.results,result];
  return s.index===2?{...s,status:'results',results}:{...s,status:'intro',index:s.index+1,level:freshLevel(),results};
 }
 const elapsed=Math.min(a.elapsed,s.limits[s.index]);
 if(elapsed>=s.limits[s.index])return {...s,status:'complete',level:{...s.level,elapsed,endedBy:'expired',feedback:'expired'}};
 let level={...s.level,elapsed};
 if(a.type==='select'){
  if(a.id){
   if(level.found.includes(a.id))level.feedback='duplicate';
   else{level.found=[...level.found,a.id];level.feedback='correct';}
  }else if(level.misses.includes(a.key))level.feedback='repeat';
  else{level.misses=[...level.misses,a.key];level.feedback='incorrect';}
 }
 if(level.found.length===IDS[s.index].length)return {...s,status:'complete',level:{...level,endedBy:'found'}};
 return {...s,level};
}
export function isGameOver(s){return s.status==='results'?{over:true,winner:s.results.reduce((n,r)=>n+r.score,0)===1500?s.players[0]:null}:{over:false};}
export function viewFor(s,p){
 const l=s.level,attempts=l.found.length+l.misses.length;
 return {status:s.status,index:s.index,level:{...l,found:[...l.found],misses:[...l.misses]},score:l.found.length*100,max:IDS[s.index].length*100,expected:IDS[s.index].length,remaining:Math.max(0,s.limits[s.index]-l.elapsed),accuracy:attempts?Math.round(100*l.found.length/attempts):0,results:s.results.map(r=>({...r,found:[...r.found]})),total:s.results.reduce((n,r)=>n+r.score,0),yourGame:s.players.includes(p)};
}
