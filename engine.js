/* Original fixed-step pinball engine. No external dependencies. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Pinball = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const W=480,H=300,R=4.3,STEP=1/240;
  const wall=(x1,y1,x2,y2)=>({x1,y1,x2,y2});
  const SHOOTER_X=422, SHOOTER_CLEAR=SHOOTER_X-(R+2)-.012;
  const shooterGate=wall(SHOOTER_X,17,SHOOTER_X,64);
  const walls=[
    wall(18,48,51,15),wall(51,15,420,15),wall(420,15,462,53),
    wall(18,48,18,213),wall(462,53,462,284),wall(422,64,422,284),
    wall(18,213,104,264),wall(104,264,180,264),
    wall(422,213,363,264),wall(363,264,298,264),
    wall(55,125,84,169),wall(84,169,70,197),
    wall(355,73,390,93),wall(390,93,390,134),
    wall(140,211,162,236),wall(335,211,316,236),
    wall(198,168,224,187)
  ];
  const bumpers=[
    {x:121,y:83,r:17,p:300,shape:"octagon"},
    {x:249,y:108,r:21,p:500,shape:"diamond"},
    {x:341,y:171,r:18,p:300,shape:"octagon"},
    {x:107,y:181,r:15,p:200,shape:"square"}
  ];
  const targets=[{x:160,y:35,r:7},{x:197,y:35,r:7},{x:284,y:35,r:7},{x:326,y:35,r:7}];
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const length=(x,y)=>Math.hypot(x,y);
  function flipper(left,angle) {
    const x=left?180:298,y=264,len=48;
    return wall(x,y,x+Math.cos(angle)*len,y+Math.sin(angle)*len);
  }
  function create(names=["Player 1"]) {
    const players=names.slice(0,2).map((n,i)=>({name:String(n||"Player "+(i+1)).slice(0,20),score:0,balls:3,bonus:0}));
    if(!players.length) players.push({name:"Player 1",score:0,balls:3,bonus:0});
    return {version:1,players,turn:0,phase:"ready",entered:false,x:443,y:264,vx:0,vy:0,lit:[],seconds:0};
  }
  function valid(s) {
    return s && s.version===1 && Array.isArray(s.players) && s.players.length>=1 && s.players.length<=2 &&
      s.players.every(p=>typeof p.name==="string" && Number.isInteger(p.score) && p.score>=0 && Number.isInteger(p.balls) && p.balls>=0 && p.balls<=5 && Number.isInteger(p.bonus) && p.bonus>=0 && p.bonus<=2) &&
      Number.isInteger(s.turn) && s.turn>=0 && s.turn<s.players.length && ["ready","playing"].includes(s.phase) && (s.entered===undefined||typeof s.entered==="boolean") &&
      ["x","y","vx","vy","seconds"].every(k=>Number.isFinite(s[k])) && Array.isArray(s.lit) && s.lit.every(i=>Number.isInteger(i)&&i>=0&&i<targets.length);
  }
  class Engine {
    constructor(state=create(),event=()=>{}) {
      this.s=JSON.parse(JSON.stringify(state));
      // Older saves have no gate state; infer it from the current ball position.
      if(this.s.entered===undefined)this.s.entered=this.s.phase==="playing"&&this.s.x<=SHOOTER_CLEAR;
      this.event=event;this.left=false;this.right=false;
      this.la=.30;this.ra=Math.PI-.30;this.cool={};this.t=0;this.slow=0;this.flight=0;
    }
    input(left,right) {
      if(left&&!this.left)this.event("flipper");if(right&&!this.right)this.event("flipper");
      this.left=left;this.right=right;
    }
    launch(power=.6) {
      if(this.s.phase!=="ready")return false;
      Object.assign(this.s,{x:443,y:264,vx:0,vy:-(570+clamp(power,0,1)*280),phase:"playing",entered:false});
      this.slow=0;this.flight=0;this.event("launch");return true;
    }
    score(n){this.s.players[this.s.turn].score+=n;}
    available(key){return this.t>=(this.cool[key]||0);}
    drain() {
      if(this.s.phase!=="playing")return;
      const s=this.s;s.players[s.turn].balls--;
      for(let n=1;n<=s.players.length;n++){
        const i=(s.turn+n)%s.players.length;
        if(s.players[i].balls>0){
          Object.assign(s,{turn:i,phase:"ready",entered:false,x:443,y:264,vx:0,vy:0,lit:[]});
          this.cool={};this.event("drain");return;
        }
      }
      s.phase="finished";s.entered=false;s.vx=s.vy=0;this.event("drain");this.event("finish");
    }
    segment(w,r,rebound) {
      const s=this.s,ax=w.x2-w.x1,ay=w.y2-w.y1;
      const u=clamp(((s.x-w.x1)*ax+(s.y-w.y1)*ay)/(ax*ax+ay*ay||1),0,1);
      let dx=s.x-w.x1-ax*u,dy=s.y-w.y1-ay*u,dist=length(dx,dy);
      if(dist>=r)return false;
      if(dist<1e-5){dx=-ay;dy=ax;dist=length(dx,dy)||1;}
      const nx=dx/dist,ny=dy/dist;
      const overlap=r-dist;
      s.x=w.x1+ax*u+nx*(r+.012);s.y=w.y1+ay*u+ny*(r+.012);
      const dot=s.vx*nx+s.vy*ny;
      if(dot<0){s.vx-=(1+rebound)*dot*nx;s.vy-=(1+rebound)*dot*ny;return true;}
      return false;
    }
    circle(c,rebound,kick) {
      const s=this.s,dx=s.x-c.x,dy=s.y-c.y,d=length(dx,dy),r=c.r+R;
      if(d>=r)return false;
      const nx=d>1e-5?dx/d:0,ny=d>1e-5?dy/d:-1;
      s.x=c.x+nx*(r+.012);s.y=c.y+ny*(r+.012);
      const dot=s.vx*nx+s.vy*ny;
      if(dot<0){s.vx-=(1+rebound)*dot*nx;s.vy-=(1+rebound)*dot*ny;s.vx+=nx*kick;s.vy+=ny*kick;return true;}
      return false;
    }
    step(dt=STEP) {
      this.t+=dt;const s=this.s; const smooth=Math.min(1,dt*55);
      this.la+=((this.left?-.58:.30)-this.la)*smooth;
      this.ra+=((this.right?Math.PI+.58:Math.PI-.30)-this.ra)*smooth;
      if(s.phase!=="finished")s.seconds+=dt;
      if(s.phase!=="playing")return;
      this.flight+=dt;s.vy+=395*dt;
      const speed=length(s.vx,s.vy);if(speed>970){s.vx*=970/speed;s.vy*=970/speed;}
      s.x+=s.vx*dt;s.y+=s.vy*dt;
      for(const w of walls)this.segment(w,R+2,.78);
      bumpers.forEach((b,i)=>{
        if(this.circle(b,1.03,115)&&this.available("b"+i)){this.score(b.p);this.cool["b"+i]=this.t+.15;this.event("bumper",i);}
      });
      targets.forEach((b,i)=>{
        if(this.circle(b,.85,50)&&!s.lit.includes(i)&&this.available("t"+i)){
          s.lit.push(i);this.score(150);this.cool["t"+i]=this.t+.18;this.event("target",i);
          if(s.lit.length===targets.length){
            this.score(1200);s.lit=[];const p=s.players[s.turn];
            if(p.bonus<2){p.balls++;p.bonus++;}this.event("bonus");
          }
        }
      });
      [[true,this.la,this.left],[false,this.ra,this.right]].forEach(([left,angle,down])=>{
        if(this.segment(flipper(left,angle),R+4,down?1:.55)&&down&&this.available(left?"fL":"fR")){
          s.vy=Math.min(s.vy,-310);s.vx+=left?95:-95;this.cool[left?"fL":"fR"]=this.t+.1;
        }
      });
      // Once the entire ball enters the playfield, close the one-way shooter gate.
      // A directional boundary avoids tunneling through the gate or the rail seam.
      if(!s.entered&&s.x<=SHOOTER_CLEAR)s.entered=true;
      if(s.entered&&s.x>SHOOTER_CLEAR&&s.y<284){
        s.x=SHOOTER_CLEAR;
        if(s.vx>0)s.vx*=-.78;
      }
      if(s.x>427&&s.y>=283&&s.vy>0) {
        if(s.entered){this.drain();return;}
        Object.assign(s,{phase:"ready",entered:false,x:443,y:264,vx:0,vy:0});this.event("retry");return;
      }
      if(s.y>H+8||s.x<0||s.x>W||s.y< -8){this.drain();return;}
      if(length(s.vx,s.vy)<23){this.slow+=dt;}else{this.slow=0;}
      if(this.slow>1.2){s.vx=s.x<W/2?105:-105;s.vy=-120;this.slow=0;}
    }
    snapshot(){return JSON.parse(JSON.stringify(this.s));}
  }
  return {W,H,R,STEP,walls,shooterGate,bumpers,targets,flipper,create,valid,Engine};
});
