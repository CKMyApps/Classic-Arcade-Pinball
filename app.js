"use strict";
const P=window.Pinball,S=window.PinballStats,$=id=>document.getElementById(id);
const SAVE="ckmyapps.pinball.save.v1",PREF="ckmyapps.pinball.prefs.v1";
const colors=[
  ["purple","#9261e9","Purple","Μωβ"],["red","#ed5555","Red","Κόκκινο"],["green","#53da72","Green","Πράσινο"],["blue","#5384ff","Blue","Μπλε"],
  ["yellow","#f5d75b","Yellow","Κίτρινο"],["cyan","#38d5e9","Cyan","Κυανό"],["magenta","#f05bd5","Magenta","Ματζέντα"],["white","#ececf1","White","Λευκό"]
];
const en={new:"NEW GAME",load:"LOAD GAME",help:"INSTRUCTIONS",settings:"SETTINGS",back:"← MENU",pause:"PAUSE",resume:"RESUME",player:"PLAYER",score:"SCORE",balls:"BALLS",left:"◀ LEFT",launch:"LAUNCH",right:"RIGHT ▶",keyboard:"← / A • SPACE • D / →",players:"Players",solo:"1 • Solo",duo:"2 • Local two-player",name1:"Player 1 name",name2:"Player 2 name",replace:"Starting a new game will replace the existing saved game.",start:"START GAME",sounds:"Sounds",language:"Language",colors:"Obstacle color",donate:"DONATE",credits:"CREDITS",support:"SUPPORT CK MY APPS",donateText:"Enjoy the game for free. If you're having fun, you can support future CK My Apps projects with a voluntary donation.",skip:"SKIP • PLAY FREE",gameover:"GAME OVER",how1:"Hold Space or LAUNCH to charge the plunger, then release. You can also drag downward in the right-side shooter lane.",how2:"Use Left Arrow / A and Right Arrow / D, or touch the left and right halves of the table. Both fingers can operate the flippers.",how3:"Hit the bumpers to score their displayed values. Light all four golden targets for 1,200 bonus points plus an extra ball, up to two extra balls per player.",how4:"Each player starts with three balls. Two players alternate when a ball drains. Highest total wins. Load Game restores the last saved local game in this browser. Press P or Pause to pause.",ready:"HOLD LAUNCH / SPACE AND RELEASE",playing:"KEEP THE BALL IN PLAY",paused:"PAUSED",bonus:"BONUS +1200",winner:"WINNER: ",tie:"TIE GAME",p1:"Player 1",p2:"Player 2",storage:"Saving is unavailable in this browser.",statistics:"STATISTICS",bestScore:"HIGH SCORE",completed:"COMPLETED GAMES",totalPoints:"TOTAL POINTS",soloGames:"SOLO GAMES",duoGames:"TWO-PLAYER GAMES",topScores:"TOP 10 SCORES",statsLocal:"Completed games only. Scores are saved on this device.",noScores:"No completed games yet.",modeSolo:"Solo",modeDuo:"Two-player"};
const el={new:"ΝΕΟ ΠΑΙΧΝΙΔΙ",load:"ΦΟΡΤΩΣΗ",help:"ΟΔΗΓΙΕΣ",settings:"ΡΥΘΜΙΣΕΙΣ",back:"← ΜΕΝΟΥ",pause:"ΠΑΥΣΗ",resume:"ΣΥΝΕΧΕΙΑ",player:"ΠΑΙΚΤΗΣ",score:"ΣΚΟΡ",balls:"ΜΠΑΛΕΣ",left:"◀ ΑΡΙΣΤΕΡΑ",launch:"ΕΚΤΟΞΕΥΣΗ",right:"ΔΕΞΙΑ ▶",keyboard:"← / A • SPACE • D / →",players:"Παίκτες",solo:"1 • Μονό",duo:"2 • Τοπικό διπλό",name1:"Όνομα παίκτη 1",name2:"Όνομα παίκτη 2",replace:"Η έναρξη νέου παιχνιδιού θα αντικαταστήσει την υπάρχουσα αποθήκευση.",start:"ΕΝΑΡΞΗ",sounds:"Ήχοι",language:"Γλώσσα",colors:"Χρώμα εμποδίων",donate:"ΔΩΡΕΑ",credits:"ΔΗΜΙΟΥΡΓΟΙ",support:"ΣΤΗΡΙΞΕ ΤΟ CK MY APPS",donateText:"Απόλαυσε δωρεάν το παιχνίδι. Αν σου αρέσει, μπορείς προαιρετικά να στηρίξεις τις επόμενες δημιουργίες του CK My Apps.",skip:"ΠΑΡΑΛΕΙΨΗ • ΔΩΡΕΑΝ ΠΑΙΧΝΙΔΙ",gameover:"ΤΕΛΟΣ ΠΑΙΧΝΙΔΙΟΥ",how1:"Κράτησε πατημένο το Space ή την ΕΚΤΟΞΕΥΣΗ και άφησε για να πετάξεις την μπάλα. Μπορείς επίσης να σύρεις προς τα κάτω στη δεξιά λωρίδα.",how2:"Χρησιμοποίησε τα βελάκια ή A και D, ή άγγιξε το αριστερό και δεξί μισό του τραπεζιού. Μπορείς να χειριστείς και τις δύο ρακέτες μαζί.",how3:"Χτύπησε τους προσκρουστήρες για τους αναγραφόμενους πόντους. Φώτισε και τους τέσσερις χρυσούς στόχους για μπόνους 1.200 πόντων και μία extra μπάλα (έως δύο ανά παίκτη).",how4:"Κάθε παίκτης ξεκινά με τρεις μπάλες. Στο διπλό η σειρά αλλάζει όταν χαθεί η μπάλα. Κερδίζει το μεγαλύτερο σκορ. Η Φόρτωση επαναφέρει την τελευταία παρτίδα στον ίδιο browser. Με P ή ΠΑΥΣΗ σταματάς προσωρινά.",ready:"ΚΡΑΤΗΣΕ ΕΚΤΟΞΕΥΣΗ Ή SPACE ΚΑΙ ΑΦΗΣΕ",playing:"ΚΡΑΤΗΣΕ ΤΗΝ ΜΠΑΛΑ ΣΤΟ ΠΑΙΧΝΙΔΙ",paused:"ΠΑΥΣΗ",bonus:"ΜΠΟΝΟΥΣ +1200",winner:"ΝΙΚΗΤΗΣ: ",tie:"ΙΣΟΠΑΛΙΑ",p1:"Παίκτης 1",p2:"Παίκτης 2",storage:"Η αποθήκευση δεν είναι διαθέσιμη.",statistics:"ΣΤΑΤΙΣΤΙΚΑ",bestScore:"ΡΕΚΟΡ ΣΚΟΡ",completed:"ΟΛΟΚΛΗΡΩΜΕΝΕΣ ΠΑΡΤΙΔΕΣ",totalPoints:"ΣΥΝΟΛΟ ΠΟΝΤΩΝ",soloGames:"ΜΟΝΕΣ ΠΑΡΤΙΔΕΣ",duoGames:"ΔΙΠΛΕΣ ΠΑΡΤΙΔΕΣ",topScores:"10 ΚΑΛΥΤΕΡΑ ΣΚΟΡ",statsLocal:"Μόνο ολοκληρωμένες παρτίδες. Τα σκορ αποθηκεύονται στη συσκευή.",noScores:"Δεν υπάρχει ακόμη ολοκληρωμένη παρτίδα.",modeSolo:"Μονό",modeDuo:"Διπλό"};
const get=(k)=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
const remove=(k)=>{try{localStorage.removeItem(k)}catch{}};
const old=get(PREF)||{};
const prefs={sound:old.sound!==false,language:old.language==="el"?"el":"en",color:colors.some(c=>c[0]===old.color)?old.color:"purple"};
const t=k=>(prefs.language==="el"?el:en)[k]||k;
const screens=["menu","game","setup","instructions","options","creditPage","statsPage"];
let engine=null,screen="menu",paused=false,charge=null,flash={},noticeUntil=0,acc=0,last=0,lastSave=0,storageOk=true;
let keyLeft=false,keyRight=false,statsWriteFailed=false;
const pointerRoles=new Map();
const tableCanvas=$("table");
const ctx=tableCanvas.getContext("2d",{alpha:false});ctx.imageSmoothingEnabled=false;
// Keep the table pixelated, but render the ball independently as a true circle.
// The percentage diameter matches the physics radius at every viewport scale.
const pinball=document.createElement("span");
pinball.id="pinball-sphere";
pinball.setAttribute("aria-hidden","true");
Object.assign(pinball.style,{
 position:"absolute",display:"block",width:(2*P.R/P.W*100)+"%",aspectRatio:"1 / 1",
 borderRadius:"50%",transform:"translate(-50%, -50%)",pointerEvents:"none",
 background:"radial-gradient(circle at 31% 27%, #ffffff 0%, #f7f9ff 20%, #c6d0df 48%, #7d899e 80%, #b5becd 100%)"
});
tableCanvas.insertAdjacentElement("afterend",pinball);
let audio=null;
function unlock(){if(!prefs.sound)return;try{const A=window.AudioContext||window.webkitAudioContext;if(!audio&&A)audio=new A();if(audio?.state==="suspended")audio.resume().catch(()=>{});}catch{}}
function tone(kind){
 if(!prefs.sound||!audio||audio.state!=="running")return;
 const def={launch:[210,540,.14],flipper:[130,85,.045],bumper:[410,900,.12],target:[700,1100,.16],bonus:[510,1450,.32],drain:[300,80,.28],finish:[230,90,.55]};
 if(!def[kind])return;
 try{const [a,b,d]=def[kind],o=audio.createOscillator(),g=audio.createGain(),n=audio.currentTime;o.type=kind==="flipper"?"triangle":"square";o.frequency.setValueAtTime(a,n);o.frequency.exponentialRampToValueAtTime(b,n+d);g.gain.setValueAtTime(.035,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g).connect(audio.destination);o.start(n);o.stop(n+d);}catch{}
}
function show(id){screens.forEach(x=>$(x).hidden=x!==id);screen=id;clearInput();last=0;acc=0;if(id==="menu")refreshLoad();if(id==="statsPage")renderStatistics();}
function refreshLoad(){ $("load").disabled=!P.valid(get(SAVE));}
function save(){if(engine&&engine.s.phase!=="finished"){storageOk=put(SAVE,engine.snapshot());}}
function prefSave(){put(PREF,prefs);}
function clearInput(){keyLeft=keyRight=false;pointerRoles.clear();charge=null;engine?.input(false,false);["flipL","flipR","shoot"].forEach(id=>$(id).classList.remove("active"));}
function translate(){
 document.documentElement.lang=prefs.language;document.querySelectorAll("[data-i18n]").forEach(e=>e.textContent=t(e.dataset.i18n));
 $("name1").placeholder=t("p1");$("name2").placeholder=t("p2");$("language").value=prefs.language;$("sounds").checked=prefs.sound;
 $("pause").textContent=t(paused?"resume":"pause");renderSwatches();hud();if(screen==="statsPage")renderStatistics();
}
function renderSwatches(){
 $("swatches").replaceChildren();
 colors.forEach(c=>{const b=document.createElement("button");b.className="swatch";b.type="button";b.setAttribute("aria-pressed",String(prefs.color===c[0]));const chip=document.createElement("i");chip.style.background=c[1];b.append(chip,document.createTextNode(c[prefs.language==="el"?3:2]));b.addEventListener("click",()=>{prefs.color=c[0];prefSave();renderSwatches();draw();});$("swatches").append(b);});
}
function openGame(s){
 // Assign an identity once, including when a pre-statistics save is loaded.
 if(!S.idOK(s.statsId))s={...s,statsId:S.newId()};
 engine=new P.Engine(s,gameEvent);paused=false;noticeUntil=0;flash={};show("game");$("pause").textContent=t("pause");$("banner").hidden=true;save();hud();draw();
}
function gameEvent(kind,i){
 tone(kind);
 if(kind==="bumper")flash[i]=performance.now()+150;
 if(kind==="bonus"){noticeUntil=performance.now()+1200;$("banner").textContent=t("bonus");}
 if(["drain","retry","launch","bonus"].includes(kind))save();
 if(kind==="finish"){statsWriteFailed=!put(S.KEY,S.record(get(S.KEY),engine.snapshot()));remove(SAVE);clearInput();paused=true;finish();}
}
function renderStatistics(){
 const s=S.read(get(S.KEY)),number=n=>n.toLocaleString(prefs.language==="el"?"el-GR":"en-US");
 $("statsBest").textContent=number(s.top[0]?.score||0);
 $("statsGames").textContent=number(s.games);$("statsPoints").textContent=number(s.points);
 $("statsSolo").textContent=number(s.solo);$("statsDuo").textContent=number(s.duo);
 $("statsWarning").hidden=!statsWriteFailed;
 const list=$("leaderboard");list.replaceChildren();
 if(!s.top.length){const p=document.createElement("p");p.className="stats-empty";p.textContent=t("noScores");list.append(p);return;}
 s.top.forEach((entry,i)=>{
  const row=document.createElement("div"),rank=document.createElement("span"),who=document.createElement("div"),name=document.createElement("strong"),mode=document.createElement("small"),score=document.createElement("strong");
  row.className="leader-row";rank.className="leader-rank";rank.textContent=String(i+1);who.className="leader-who";name.textContent=entry.name;mode.textContent=t(entry.mode===1?"modeSolo":"modeDuo");score.className="leader-score";score.textContent=number(entry.score);
  who.append(name,mode);row.append(rank,who,score);list.append(row);
 });
}
function finish(){
 const rows=$("finalScores");rows.replaceChildren();
 for(const p of engine.s.players){const row=document.createElement("div");row.className="scoreRow";const name=document.createElement("strong");name.textContent=p.name;const score=document.createElement("span");score.textContent=String(p.score);row.append(name,score);rows.append(row);}
 const a=engine.s.players;
 $("winner").textContent=a.length===1?"":a[0].score===a[1].score?t("tie"):t("winner")+(a[0].score>a[1].score?a[0].name:a[1].name);
 $("finishModal").hidden=false;$("app").inert=true;$("finishMenu").focus();
}
function togglePause(force){
 if(screen!=="game"||!engine||engine.s.phase==="finished")return;
 paused=typeof force==="boolean"?force:!paused;clearInput();acc=0;last=0;
 $("pause").textContent=t(paused?"resume":"pause");if(paused){save();$("banner").textContent=t("paused");$("banner").hidden=false;}else{$("banner").hidden=true;}
 hud();
}
function inputUpdate(){
 if(!engine||paused||screen!=="game")return;
 const roles=[...pointerRoles.values()].map(r=>r.kind);
 const l=keyLeft||roles.includes("left"),r=keyRight||roles.includes("right");
 engine.input(l,r);$("flipL").classList.toggle("active",l);$("flipR").classList.toggle("active",r);
}
function startCharge(id,y=null){if(engine?.s.phase!=="ready"||paused||charge)return;charge={id,start:performance.now(),y,power:0.22};$("shoot").classList.add("active");}
function powerNow(){if(!charge)return 0.2;const time=Math.min(1,.22+(performance.now()-charge.start)/1050);return Math.max(time,charge.power);}
function releaseCharge(id){if(charge?.id!==id)return;const power=powerNow();charge=null;$("shoot").classList.remove("active");if(!paused)engine?.launch(power);}
function activatePointer(el,kind){
 el.addEventListener("pointerdown",e=>{if(screen!=="game"||paused||!e.isPrimary&&e.pointerType==="mouse")return;e.preventDefault();unlock();try{el.setPointerCapture(e.pointerId)}catch{}pointerRoles.set(e.pointerId,{kind});if(kind==="shoot")startCharge(e.pointerId);inputUpdate();});
 const stop=(e,cancel=false)=>{const role=pointerRoles.get(e.pointerId);pointerRoles.delete(e.pointerId);if(role?.kind==="shoot"){if(cancel){if(charge?.id===e.pointerId)charge=null;$("shoot").classList.remove("active");}else releaseCharge(e.pointerId);}inputUpdate();};
 el.addEventListener("pointerup",stop);el.addEventListener("pointercancel",e=>stop(e,true));el.addEventListener("lostpointercapture",e=>stop(e,true));
}
activatePointer($("flipL"),"left");activatePointer($("flipR"),"right");activatePointer($("shoot"),"shoot");
function point(e){const r=$("table").getBoundingClientRect();return{x:(e.clientX-r.left)*P.W/r.width,y:(e.clientY-r.top)*P.H/r.height};}
$("table").addEventListener("pointerdown",e=>{
 if(screen!=="game"||paused)return;e.preventDefault();unlock();try{$("table").setPointerCapture(e.pointerId)}catch{}
 const p=point(e),kind=engine.s.phase==="ready"&&p.x>420&&p.y>160?"shoot":p.x<P.W/2?"left":"right";
 pointerRoles.set(e.pointerId,{kind,y:p.y});if(kind==="shoot")startCharge(e.pointerId,p.y);inputUpdate();
});
$("table").addEventListener("pointermove",e=>{const r=pointerRoles.get(e.pointerId);if(r?.kind==="shoot"&&charge?.id===e.pointerId){charge.power=Math.max(.22,Math.min(1,.22+(point(e).y-r.y)/65));}});
function canvasEnd(e,cancel){let r=pointerRoles.get(e.pointerId);pointerRoles.delete(e.pointerId);if(r?.kind==="shoot"){if(cancel){if(charge?.id===e.pointerId)charge=null;$("shoot").classList.remove("active");}else releaseCharge(e.pointerId);}inputUpdate();}
$("table").addEventListener("pointerup",e=>canvasEnd(e,false));$("table").addEventListener("pointercancel",e=>canvasEnd(e,true));$("table").addEventListener("lostpointercapture",e=>canvasEnd(e,true));
window.addEventListener("keydown",e=>{
 if(screen!=="game"||!$("finishModal").hidden||!$("donateModal").hidden)return;
 const k=e.key.toLowerCase();if(["arrowleft","arrowright","a","d"," ","p","escape"].includes(k))e.preventDefault();else return;
 if(k==="p"||k==="escape"){if(!e.repeat)togglePause();return;}
 if(paused)return;unlock();if(k==="arrowleft"||k==="a")keyLeft=true;if(k==="arrowright"||k==="d")keyRight=true;if(k===" "&&!e.repeat)startCharge("space");inputUpdate();
});
window.addEventListener("keyup",e=>{
 if(screen!=="game")return;const k=e.key.toLowerCase();if(["arrowleft","arrowright","a","d"," "].includes(k))e.preventDefault();
 if(k==="arrowleft"||k==="a")keyLeft=false;if(k==="arrowright"||k==="d")keyRight=false;if(k===" ")releaseCharge("space");inputUpdate();
});
window.addEventListener("blur",()=>{if(screen==="game"&&!paused)togglePause(true);});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&screen==="game"&&!paused)togglePause(true);});
window.addEventListener("pagehide",()=>{if(screen==="game")save();});
$("new").onclick=()=>{unlock();$("replaceNote").hidden=!P.valid(get(SAVE));show("setup");};
$("load").onclick=()=>{unlock();const s=get(SAVE);if(P.valid(s))openGame(s);else refreshLoad();};
$("statistics").onclick=()=>show("statsPage");$("help").onclick=()=>show("instructions");$("settings").onclick=()=>show("options");
document.querySelectorAll(".return").forEach(b=>b.onclick=()=>show("menu"));
$("players").onchange=()=>$("name2row").hidden=$("players").value!=="2";
$("start").onclick=()=>{unlock();const a=$("name1").value.trim()||t("p1"),b=$("name2").value.trim()||t("p2");openGame(P.create($("players").value==="2"?[a,b]:[a]));};
$("back").onclick=()=>{save();show("menu");};
$("pause").onclick=()=>togglePause();
$("sounds").onchange=()=>{prefs.sound=$("sounds").checked;prefSave();unlock();};
$("language").onchange=()=>{prefs.language=$("language").value;prefSave();translate();};
$("credits").onclick=()=>show("creditPage");$("creditsBack").onclick=()=>show("options");
function donateOpen(){ $("donateModal").hidden=false;$("app").inert=true;$("skipDonate").focus();}
function donateClose(){ $("donateModal").hidden=true;$("app").inert=false;unlock();(screen==="options"?$("donateSettings"):$("new")).focus();}
$("donateSettings").onclick=donateOpen;$("skipDonate").onclick=donateClose;
$("paypal").onclick=()=>{donateClose();};
$("finishMenu").onclick=()=>{$("finishModal").hidden=true;$("app").inert=false;engine=null;show("menu");};
$("fullscreen").onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else if(document.documentElement.webkitRequestFullscreen)document.documentElement.webkitRequestFullscreen();else $("fullscreen").title="Use Add to Home Screen for full screen on this device.";}catch{}};
if(!document.documentElement.requestFullscreen&&!document.documentElement.webkitRequestFullscreen)$("fullscreen").hidden=true;
// Pixel-rendered original table: canvas 480x300, nearest-neighbor scaled.
const digits={0:["111","101","101","101","111"],1:["010","110","010","010","111"],2:["111","001","111","100","111"],3:["111","001","111","001","111"],4:["101","101","111","001","001"],5:["111","100","111","001","111"],6:["111","100","111","101","111"],7:["111","001","010","010","010"],8:["111","101","111","101","111"],9:["111","101","111","001","111"]};
function pixelNumber(n,x,y,scale,color){const txt=String(n);const w=(txt.length*4-1)*scale;let xx=Math.round(x-w/2),yy=Math.round(y-2.5*scale);ctx.fillStyle=color;for(const c of txt){digits[c]?.forEach((r,i)=>[...r].forEach((on,j)=>{if(on==="1")ctx.fillRect(xx+j*scale,yy+i*scale,scale,scale);}));xx+=4*scale;}}
function line(w,width,color){const dx=w.x2-w.x1,dy=w.y2-w.y1,n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/2);ctx.fillStyle=color;for(let i=0;i<=n;i++){const u=n?i/n:0;ctx.fillRect(Math.round(w.x1+dx*u-width/2),Math.round(w.y1+dy*u-width/2),width,width);}}
function poly(points,color){ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(Math.round(x),Math.round(y)):ctx.moveTo(Math.round(x),Math.round(y)));ctx.closePath();ctx.fill();}
function bumperShape(b,r,color){const {x,y}=b;if(b.shape==="diamond")poly([[x,y-r],[x+r,y],[x,y+r],[x-r,y]],color);else if(b.shape==="square"){ctx.fillStyle=color;ctx.fillRect(x-r,y-r,r*2,r*2);}else{const k=Math.round(r*.55);poly([[x-k,y-r],[x+k,y-r],[x+r,y-k],[x+r,y+k],[x+k,y+r],[x-k,y+r],[x-r,y+k],[x-r,y-k]],color);}}
function draw(){
 const s=engine?.s||P.create(),c=colors.find(c=>c[0]===prefs.color)[1],gold="#f8d76a";
 ctx.fillStyle="#000";ctx.fillRect(0,0,P.W,P.H);
 // Asymmetric table shape, stepped rails and bumper geometry.
 for(const w of P.walls)line(w,7,c);
 // The visible gate closes after the ball leaves the shooter lane.
 if(s.phase==="playing"&&s.entered)line(P.shooterGate,3,c);
 // Top shooter gate and lower flipper return lanes.
 ctx.fillStyle=c;ctx.fillRect(18,209,8,54);ctx.fillRect(422,258,7,26);
 for(const [i,b] of P.bumpers.entries()){
   bumperShape(b,b.r+2,flash[i]>performance.now()?"#fff":c);
   bumperShape(b,b.r-5,"#000");pixelNumber(b.p,b.x,b.y,2,gold);
 }
 P.targets.forEach((b,i)=>{poly([[b.x,b.y-8],[b.x+8,b.y],[b.x,b.y+8],[b.x-8,b.y]],s.lit.includes(i)?gold:c);poly([[b.x,b.y-4],[b.x+4,b.y],[b.x,b.y+4],[b.x-4,b.y]],s.lit.includes(i)?"#fff":"#000");});
 // Slingshot guides occupy their own space, not copied from any original playfield.
 poly([[140,211],[162,236],[142,236]],c);poly([[335,211],[316,236],[336,236]],c);
 // Flippers and their pivot pixels.
 line(P.flipper(true,engine?.la??.30),7,"#f4f4ff");line(P.flipper(false,engine?.ra??Math.PI-.30),7,"#f4f4ff");
 ctx.fillStyle=gold;ctx.fillRect(438,277-Math.round(powerNow()*32),9,Math.round(powerNow()*32));ctx.fillStyle="#fff";ctx.fillRect(433,278,19,5);
 // The smooth silver sphere is independent of the canvas scanlines and pixel scaling.
 pinball.hidden=s.phase==="finished";
 if(!pinball.hidden){
   pinball.style.left=(s.x/P.W*100)+"%";
   pinball.style.top=(s.y/P.H*100)+"%";
 }
 // Restrained scanline texture: no expensive CSS overlay or cloned graphics.
 ctx.fillStyle="rgba(0,0,0,.10)";for(let y=1;y<P.H;y+=3)ctx.fillRect(0,y,P.W,1);
}
function hud(){
 if(!engine)return;const s=engine.s,p=s.players[s.turn];$("player").textContent=p.name;$("score").textContent=String(p.score).padStart(7,"0");$("balls").textContent=p.balls;
 $("shoot").disabled=s.phase!=="ready"||paused;
 const txt=!storageOk?t("storage"):paused?t("paused"):s.phase==="ready"?t("ready"):t("playing");if($("status").textContent!==txt)$("status").textContent=txt;
}
function frame(now){
 if(screen==="game"&&engine){
  if(!paused&&engine.s.phase!=="finished"){
   if(last)acc+=Math.min(.05,(now-last)/1000);let steps=0;
   while(acc>=P.STEP&&steps<20&&!paused){engine.step(P.STEP);acc-=P.STEP;steps++;}
   if(now-lastSave>1000){save();lastSave=now;}
  }
  last=now;draw();hud();if(!paused){$("banner").hidden=now>=noticeUntil;}
 }else{last=0;acc=0;}
 requestAnimationFrame(frame);
}
document.addEventListener("keydown",e=>{
 const modal=!$("donateModal").hidden?$("donateModal"):!$("finishModal").hidden?$("finishModal"):null;
 if(!modal)return;
 if(e.key==="Escape"&&modal===$("donateModal")){e.preventDefault();donateClose();return;}
 if(e.key==="Tab"){
  const focusables=[...modal.querySelectorAll("a[href],button:not([disabled])")];if(!focusables.length)return;
  const first=focusables[0],last=focusables[focusables.length-1];
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
 }
});
translate();refreshLoad();draw();requestAnimationFrame(frame);
// Startup donation prompt, once for each actual document launch. New Game never opens it.
if (!['reload','back_forward'].includes(performance.getEntriesByType?.('navigation')[0]?.type)) donateOpen();
if("serviceWorker" in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register("sw.js").catch(()=>{});
