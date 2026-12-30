const assert=require("node:assert/strict");
const P=require("../engine.js");
const test=(name,fn)=>{fn();console.log("PASS",name)};
test("eight original table features and valid save",()=>{const s=P.create(["One","Two"]);assert(P.valid(s));assert.equal(s.players.length,2);assert.equal(P.bumpers.length,4);assert.equal(P.targets.length,4);assert(P.walls.length>12)});
test("launcher reaches playfield for a representative power range",()=>{
 for (const power of [0.22,0.5,1]) {
  const e=new P.Engine(P.create());e.launch(power);let reached=false;
  for(let i=0;i<240*6&&e.s.phase==="playing";i++){e.step();if(e.s.x<418&&e.s.y<220)reached=true;}
  assert(reached,"shot never entered playfield at "+power);
 }
});
test("ball moves and remains finite during simulation",()=>{
 const e=new P.Engine(P.create(["Chris","Alex"]));for(let j=0;j<12;j++){
  if(e.s.phase==="finished")break;
  if(e.s.phase==="ready")e.launch(.35+j*.05);
  for(let i=0;i<240;i++){e.input((i%31)<9,(i%47)<12);e.step();assert(Number.isFinite(e.s.x)&&Number.isFinite(e.s.y));}
 }
});
test("bumper awards exact points",()=>{
 const e=new P.Engine(P.create());e.launch(.5);const b=P.bumpers[0];Object.assign(e.s,{x:b.x,y:b.y+b.r+P.R+.1,vx:0,vy:-220});e.step();assert.equal(e.s.players[0].score,b.p);
});
test("four targets grant a bonus and one extra ball",()=>{
 const e=new P.Engine(P.create());e.launch(1);
 P.targets.forEach(b=>{Object.assign(e.s,{x:b.x,y:b.y+b.r+P.R+.1,vx:0,vy:-220});e.step();});
 assert.equal(e.s.players[0].score,4*150+1200);assert.equal(e.s.players[0].balls,4);assert.equal(e.s.lit.length,0);
});
test("flippers press and release independently",()=>{
 const e=new P.Engine();e.input(true,false);for(let i=0;i<100;i++)e.step();assert(e.la<-.50);assert(e.ra<Math.PI);e.input(false,true);for(let i=0;i<100;i++)e.step();assert(e.la>.25);assert(e.ra>Math.PI+.5);
});
test("players alternate, then game ends",()=>{
 const e=new P.Engine(P.create(["A","B"]));for(let i=0;i<6;i++){assert.equal(e.s.turn,i%2);e.launch(.5);e.drain();}assert.equal(e.s.phase,"finished");assert.deepEqual(e.s.players.map(p=>p.balls),[0,0]);
});
test("save roundtrip and invalid saves rejected",()=>{
 const e=new P.Engine(P.create());e.launch(.7);for(let i=0;i<50;i++)e.step();const save=JSON.parse(JSON.stringify(e.snapshot()));assert(P.valid(save));assert.deepEqual(new P.Engine(save).snapshot(),save);assert(!P.valid({...save,turn:8}));assert(!P.valid({...save,x:null}));
});

test("one-way gate prevents the recorded full-power return and all other launch powers",()=>{
 for(let i=0;i<=100;i++){
  const events=[],e=new P.Engine(P.create(),kind=>events.push(kind));e.launch(i/100);
  let entered=false;
  for(let step=0;step<240*90&&e.s.phase==="playing";step++){
   e.step();entered ||= e.s.entered;
   if(e.s.entered)assert(e.s.x<422,"ball escaped into shooter at "+i);
  }
  assert(entered,"launch did not reach playfield at "+i);
  assert(!events.includes("retry"),"free retry after entering at "+i);
  assert.equal(e.s.phase,"ready");
  assert.equal(e.s.players[0].balls,2+e.s.players[0].bonus);
  if(i===100)assert(e.s.players[0].score>0);
 }
});
test("closed gate reflects a fast ball; accepted shots cannot be retried after reload",()=>{
 const e=new P.Engine(P.create());e.launch(1);
 for(let i=0;i<240*6&&!e.s.entered;i++)e.step();assert(e.s.entered);
 const save=e.snapshot();
 assert(P.valid(save));const restored=new P.Engine(save);
 assert(restored.s.entered);
 Object.assign(restored.s,{x:412,y:45,vx:900,vy:0});
 for(let i=0;i<4;i++)restored.step();
 assert(restored.s.x<422);assert(restored.s.vx<0);assert.equal(restored.s.phase,"playing");
 const legacy={...save};delete legacy.entered;assert(P.valid(legacy));assert(new P.Engine(legacy).s.entered);
 assert(!P.valid({...save,entered:"yes"}));
});
test("failed launch is free; a post-entry drain alternates players exactly once",()=>{
 const events=[],e=new P.Engine(P.create(["A","B"]),kind=>events.push(kind));
 e.launch(.22);Object.assign(e.s,{x:443,y:282,vx:0,vy:400});
 e.step();assert.equal(e.s.phase,"ready");assert.equal(e.s.turn,0);assert.equal(e.s.players[0].balls,3);assert(events.includes("retry"));
 e.launch(1);for(let i=0;i<240*6&&!e.s.entered;i++)e.step();assert(e.s.entered);
 Object.assign(e.s,{x:240,y:P.H+9,vx:0,vy:400});
 e.step();assert.equal(e.s.phase,"ready");assert.equal(e.s.turn,1);assert.deepEqual(e.s.players.map(p=>p.balls),[2,3]);assert.equal(e.s.entered,false);
 assert.equal(events.filter(k=>k==="drain").length,1);
});
