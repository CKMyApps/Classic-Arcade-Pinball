/* DOM contract test using an isolated VM with the real app script and Canvas rasterizer.
 * Tests handlers and persistent state, not browser layout / actual touch hardware.
 * Optional dependency: @napi-rs/canvas for rendering PNG. */
const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const P=require("../engine.js"),S=require("../stats.js"),{createCanvas}=require("@napi-rs/canvas");
const html=fs.readFileSync("index.html","utf8");
const canvas=createCanvas(P.W,P.H),map=new Map(),listeners={},docListeners={},translated=[],returns=[],storage=new Map(),frames=[];
let clock=100;
class El {
 constructor(id=""){this.id=id;this.hidden=false;this.disabled=false;this.inert=false;this.checked=false;this.value="";this.textContent="";this.dataset={};this.children=[];this.style={};this.attributes={};this.events={};const classes=new Set();this.classList={toggle:(c,on)=>on?classes.add(c):classes.delete(c),add:c=>classes.add(c),remove:c=>classes.delete(c),contains:c=>classes.has(c)};}
 addEventListener(n,fn){(this.events[n]??=[]).push(fn)}
 dispatch(n,extra={}){const e={preventDefault(){},pointerId:1,isPrimary:true,pointerType:"touch",...extra};for(const fn of this.events[n]||[])fn(e);}
 append(...children){this.children.push(...children)}
 replaceChildren(...children){this.children=children;}
 setAttribute(k,v){this.attributes[k]=v;}
 focus(){document.activeElement=this;}
 getContext(){return canvas.getContext("2d");}
 getBoundingClientRect(){return {left:0,top:0,width:P.W,height:P.H}}
 setPointerCapture(){}
 insertAdjacentElement(where,element){assert.equal(where,"afterend");this.adjacent=element;}
 querySelectorAll(){return [];}
}
for(const m of html.matchAll(/<([a-z]+)\b([^>]*?)>/g)){
 const attrs=m[2],id=attrs.match(/\bid="([^"]+)"/)?.[1],tr=attrs.match(/data-i18n="([^"]+)"/)?.[1],isReturn=attrs.match(/class="return main-btn"/);
 if(id||tr||isReturn){const e=new El(id||"");e.hidden=/\bhidden\b/.test(attrs);if(id)map.set(id,e);if(tr){e.dataset.i18n=tr;translated.push(e);}if(isReturn)returns.push(e);}
}
const el=id=>{assert(map.has(id),"missing HTML element "+id);return map.get(id);};
el("players").value="1";
const document={documentElement:{},activeElement:null,hidden:false,getElementById:el,querySelectorAll:q=>q==="[data-i18n]"?translated:q===".return"?returns:[],createElement:()=>new El(),createTextNode:s=>s,addEventListener:(n,fn)=>(docListeners[n]??=[]).push(fn)};
const window={Pinball:P,PinballStats:S,addEventListener:(n,fn)=>(listeners[n]??=[]).push(fn)};
const context={window,document,navigator:{},location:{protocol:"file:"},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},performance:{now:()=>clock},requestAnimationFrame:f=>frames.push(f),console};
vm.createContext(context);vm.runInContext(fs.readFileSync("app.js","utf8"),context);
const click=id=>el(id).onclick();
const emit=(event,k,extra={})=>{for(const fn of listeners[event]||[])fn({key:k,preventDefault(){},repeat:false,...extra});};
const tick=(ms=16)=>{clock+=ms;frames.shift()?.(clock);};
const saved=()=>JSON.parse(storage.get("ckmyapps.pinball.save.v1"));
assert.equal(el("donateModal").hidden,false);assert.equal(el("app").inert,true);
click("skipDonate");assert.equal(el("donateModal").hidden,true);assert.equal(el("app").inert,false);assert.equal(el("load").disabled,true);
click("statistics");assert.equal(el("statsPage").hidden,false);assert.equal(el("statsGames").textContent,"0");assert.equal(el("leaderboard").children[0].textContent,"No completed games yet.");returns[0].onclick();
click("settings");assert.equal(el("swatches").children.length,8);
el("swatches").children[1].events.click[0]();assert.equal(el("swatches").children[1].attributes["aria-pressed"],"true");
el("language").value="el";el("language").onchange();assert.equal(el("new").textContent,"ΝΕΟ ΠΑΙΧΝΙΔΙ");
returns[0].onclick();click("statistics");assert.equal(el("statistics").textContent,"ΣΤΑΤΙΣΤΙΚΑ");assert.equal(el("leaderboard").children[0].textContent,"Δεν υπάρχει ακόμη ολοκληρωμένη παρτίδα.");returns[0].onclick();click("settings");
el("language").value="en";el("language").onchange();el("swatches").children[0].events.click[0]();
click("donateSettings");click("skipDonate");click("credits");assert.equal(el("creditPage").hidden,false);click("creditsBack");
returns[0].onclick();click("new");assert.equal(el("donateModal").hidden,true);
el("players").value="2";el("players").onchange();el("name1").value="Chris";el("name2").value="Alex";click("start");
assert.equal(el("game").hidden,false);
const sphere=el("table").adjacent;
assert.equal(sphere.id,"pinball-sphere");
assert.equal(sphere.style.borderRadius,"50%");
assert.equal(sphere.style.aspectRatio,"1 / 1");
assert.equal(sphere.style.pointerEvents,"none");
assert.equal(parseFloat(sphere.style.width),2*P.R/P.W*100);
assert.equal(parseFloat(sphere.style.left),443/P.W*100);
assert.equal(parseFloat(sphere.style.top),264/P.H*100);
assert.equal(sphere.hidden,false);assert.equal(el("donateModal").hidden,true);assert.equal(saved().players[0].name,"Chris");assert.equal(saved().players[1].name,"Alex");
fs.writeFileSync("tests/playfield.png",canvas.toBuffer("image/png"));
emit("keydown"," ");clock+=500;emit("keyup"," ");assert.equal(saved().phase,"playing");tick();tick(16);
assert.notEqual(parseFloat(sphere.style.top),264/P.H*100);
emit("keydown","ArrowLeft");emit("keydown","ArrowRight");assert(el("flipL").classList.contains("active")&&el("flipR").classList.contains("active"));
emit("keyup","ArrowLeft");emit("keyup","ArrowRight");click("pause");assert.equal(el("banner").textContent,"PAUSED");
click("back");assert.equal(el("load").disabled,false);click("load");assert.equal(el("player").textContent,"Chris");
click("back");click("new");assert.equal(el("replaceNote").hidden,false);assert.equal(el("donateModal").hidden,true);
// Touch event launches and handles multitouch controls.
click("start");el("shoot").dispatch("pointerdown",{pointerId:2});clock+=350;el("shoot").dispatch("pointerup",{pointerId:2});assert.equal(saved().phase,"playing");
el("table").dispatch("pointerdown",{pointerId:3,clientX:100,clientY:200});el("table").dispatch("pointerdown",{pointerId:4,clientX:380,clientY:200});
assert(el("flipL").classList.contains("active")&&el("flipR").classList.contains("active"));
el("table").dispatch("pointerup",{pointerId:3});assert(!el("flipL").classList.contains("active")&&el("flipR").classList.contains("active"));
el("table").dispatch("pointercancel",{pointerId:4});assert(!el("flipR").classList.contains("active"));
console.log("PASS DOM contract: startup donate, skip, menu, 8 colors, language, credits, new game, save/load, replacement warning, launch, pause, keyboard and simulated multitouch handlers, circular ball geometry and position updates");

// Completing a game through the actual engine and event handler writes statistics once.
const statsSaved=()=>JSON.parse(storage.get(S.KEY)||"null");
assert.equal(statsSaved(),null,"an unfinished or replaced game must not count");
const activeId=saved().statsId;assert(S.idOK(activeId));
click("back");click("load");assert.equal(saved().statsId,activeId);
vm.runInContext('engine.s.players[0].score=2600;engine.s.players[1].score=900;while(engine.s.phase!=="finished"){if(engine.s.phase==="ready")engine.launch(.5);engine.drain();}',context);
assert.equal(el("finishModal").hidden,false);assert.equal(statsSaved().games,1);assert.equal(statsSaved().duo,1);assert.equal(statsSaved().points,3500);assert.equal(statsSaved().top[0].score,2600);
vm.runInContext('gameEvent("finish")',context);assert.equal(statsSaved().games,1,"duplicate completion must not count");
click("finishMenu");click("statistics");assert.equal(el("statsGames").textContent,"1");assert.equal(el("statsBest").textContent,"2,600");assert.equal(el("statsPoints").textContent,"3,500");assert.equal(el("statsDuo").textContent,"1");assert.equal(el("leaderboard").children.length,2);
returns[0].onclick();click("new");el("players").value="1";el("players").onchange();click("start");
const olderSave=saved();delete olderSave.statsId;
storage.set("ckmyapps.pinball.save.v1",JSON.stringify(olderSave));click("back");
storage.set("ckmyapps.pinball.save.v1",JSON.stringify(olderSave));click("load");assert(S.idOK(saved().statsId));assert.notEqual(saved().statsId,activeId);
vm.runInContext('engine.s.players[0].score=4300;while(engine.s.phase!=="finished"){if(engine.s.phase==="ready")engine.launch(.5);engine.drain();}',context);
click("finishMenu");click("statistics");assert.equal(el("statsGames").textContent,"2");assert.equal(el("statsSolo").textContent,"1");assert.equal(el("statsDuo").textContent,"1");assert.equal(el("statsBest").textContent,"4,300");assert.equal(el("statsPoints").textContent,"7,800");assert.equal(el("leaderboard").children.length,3);
assert.equal(el("leaderboard").children[0].children[1].children[1].textContent,"Solo");
returns[0].onclick();click("settings");el("language").value="el";el("language").onchange();returns[0].onclick();click("statistics");
assert.equal(el("statsBest").textContent,"4.300");assert.equal(el("leaderboard").children[0].children[1].children[1].textContent,"Μονό");
console.log("PASS statistics UI: bilingual empty state, unfinished game excluded, Save/Load identity, completed solo and duo games, legacy save, top score/total/leaderboard and duplicate completion");
