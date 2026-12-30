/* Local completed-game statistics. No network or runtime dependencies. */
(function(root,factory){
  const api=factory();
  if(typeof module==="object"&&module.exports)module.exports=api;
  else root.PinballStats=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
  "use strict";
  const KEY="ckmyapps.pinball.stats.v1",LIMIT=10,RECENT=100;
  const count=n=>Number.isSafeInteger(n)&&n>=0;
  const idOK=id=>typeof id==="string"&&id.length>0&&id.length<=128;
  const scoreOK=p=>p&&typeof p.name==="string"&&p.name.length<=20&&count(p.score);
  const empty=()=>({version:1,games:0,solo:0,duo:0,points:0,top:[],recent:[]});
  function read(raw){
    if(!raw||raw.version!==1||!["games","solo","duo","points"].every(k=>count(raw[k]))||
       raw.games!==raw.solo+raw.duo||!Array.isArray(raw.top)||!Array.isArray(raw.recent))return empty();
    return {version:1,games:raw.games,solo:raw.solo,duo:raw.duo,points:raw.points,
      top:raw.top.filter(p=>scoreOK(p)&&(p.mode===1||p.mode===2))
        .map(p=>({name:p.name,score:p.score,mode:p.mode})).sort((a,b)=>b.score-a.score).slice(0,LIMIT),
      recent:raw.recent.filter(idOK).slice(-RECENT)};
  }
  function record(raw,game){
    const s=read(raw);
    if(!game||game.phase!=="finished"||!idOK(game.statsId)||s.recent.includes(game.statsId)||
       !Array.isArray(game.players)||![1,2].includes(game.players.length)||
       !game.players.every(p=>scoreOK(p)&&p.balls===0))return s;
    const mode=game.players.length;
    s.games++;if(mode===1)s.solo++;else s.duo++;
    for(const p of game.players){
      s.points+=p.score;
      s.top.push({name:p.name,score:p.score,mode});
    }
    s.top.sort((a,b)=>b.score-a.score);s.top=s.top.slice(0,LIMIT);
    s.recent.push(game.statsId);s.recent=s.recent.slice(-RECENT);
    return s;
  }
  function newId(){
    try{if(typeof globalThis.crypto?.randomUUID==="function")return globalThis.crypto.randomUUID();}catch{}
    return Date.now().toString(36)+"-"+Math.random().toString(36).slice(2)+"-"+Math.random().toString(36).slice(2);
  }
  return {KEY,empty,read,record,idOK,newId};
});
