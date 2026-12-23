// Igelschleuder – Tipp: sucht für den jetzigen Stand einen Schuss, der wirklich trifft und kleine Zielfehler verzeiht.
// Läuft im Spiel als Worker (damit nichts ruckelt) und im Prüf-Rechner (Node).
(function(root){
const node=typeof module!=='undefined'&&module.exports;
if(!node&&typeof importScripts==='function')importScripts('../lib/planck.min.js','igel-kern.js'+(root.location.search||''));
const K=node?require('./igel-kern.js'):root.IgelKern,D=Math.PI/180,DT=K.DT,lebt=u=>!u.dead&&!u.dying;

// Stand einer laufenden Partie festhalten und in einer frischen Welt wieder aufbauen
function stand(s){return s.us.slice(0,s.L.blocks.length+s.L.tnt.length+s.L.rac.length).map(u=>{if(!lebt(u))return{tot:1};const p=u.b.getPosition(),v=u.b.getLinearVelocity();return{x:p.x,y:p.y,a:u.b.getAngle(),vx:v.x,vy:v.y,w:u.b.getAngularVelocity(),hp:u.hp}})}
function aufbau(L,st){const s=new K.Sim(L);s.armed=true;st.forEach((o,i)=>{const u=s.us[i];if(o.tot){u.dying=1;s.removeU(u,true);return}
 u.b.setTransform({x:o.x,y:o.y},o.a);u.b.setLinearVelocity({x:o.vx,y:o.vy});u.b.setAngularVelocity(o.w);u.hp=o.hp;u.x=u.px=o.x;u.y=u.py=o.y;u.a=u.pa=o.a});return s}

// Was liegt an dieser Stelle?
function dort(s,x,y,r){
 for(const h of s.L.hills)if(x>h.x0-r&&x<h.x1+r){const t=Math.max(0,Math.min(1,(x-h.x0)/(h.x1-h.x0))),o=h.hl+(h.hr-h.hl)*t;if(y<o+r&&y>h.bot-r)return{kind:'boden'}}
 for(const u of s.us){if(!lebt(u)||u.kind==='hedge')continue;if(u.kind==='rac'){if(Math.hypot(x-u.x,y-u.y)<u.r+r)return u}
  else{const c=Math.cos(u.a),d=Math.sin(u.a),dx=x-u.x,dy=y-u.y;if(Math.abs(dx*c+dy*d)<u.w/2+r&&Math.abs(dy*c-dx*d)<u.h/2+r)return u}}
 return y<r?{kind:'boden'}:null}

// Vorauswahl: Bögen, die nahe bei einem Waschbären oder einer Knallkiste ankommen
function wuerfe(s,type){const R=s.us.filter(u=>u.kind==='rac'&&lebt(u)),B=[];
 for(let ad=-8;ad<=76;ad+=3)for(const p of [.6,.7,.8,.9,1]){const a=ad*D,q=K.pullPos(p,a),P=[];let x=q.x,y=q.y,vx=Math.cos(a)*p*K.VMAX,vy=Math.sin(a)*p*K.VMAX,hit=null,i=0;
  for(;i<300&&!hit;i++){vy-=K.G*DT;x+=vx*DT;y+=vy*DT;P.push([x,y]);if(i>8&&i%2===0)hit=dort(s,x,y,.3)}
  const t=i*DT,nah=Math.min(...R.map(u=>Math.hypot(u.x-x,u.y-y)));let v=hit&&hit.kind==='rac'?4:hit&&hit.kind==='tnt'?3:hit&&(hit.round||hit.pin)?2.5:2-nah*.6-(hit&&hit.kind==='boden'?.6:0);
  const neu=(taps,w)=>B.push({a,p,taps,v:w});
  if(type==='drei')neu([Math.max(.3,t-.3)],v);else if(type==='stachel')neu([Math.max(.25,t-.2)],v);else if(type==='puste'){neu([],v);neu([.5,1.7],v-1.2)}
  else if(type==='kastanie'){neu([],v-.5);for(let j=20;j<P.length;j+=5){const [X,Y]=P[j],u=R.find(u=>Math.abs(u.x-X)<.35&&u.y<Y-1);if(u)neu([j*DT],3)}}
  else neu([],v)}
 return B.sort((x,y)=>y.v-x.v)}

function wurf(L,st,type,c,spur){const s=aufbau(L,st);s.launch(type,c.p,c.a);let k=0,ende=false,vx=null;
 while(!s.done()&&s.shot.t<8){if(k<c.taps.length&&s.shot.t>=c.taps[k]){const m=s.shot.main;if(spur&&!ende&&m)spur.tipp.push([m.x,m.y]);s.special();k++;vx=null}
  s.step();const m=s.shot.main;if(spur&&!ende){if(!m||m.dead){ende=true;continue}const v=m.b.getLinearVelocity();if(vx!==null&&Math.abs(v.x-vx)>.5)ende=true;else{vx=v.x;spur.bahn.push([m.x,m.y])}}}
 s.endShot();for(let i=0;i<30;i++)s.step(true);
 let w=0;s.us.slice(0,st.length).forEach(u=>{if(u.kind==='rac')w+=lebt(u)?3*(1-Math.max(0,u.hp)/u.hp0):10;else if(!lebt(u))w+=.05});return w}

// typen: der Igel in der Schleuder zuerst, dann die wartenden Sorten. ms: Rechenzeit
function suche(L,st,typen,ms){const s=aufbau(L,st),t0=Date.now(),A=[],basis=st.reduce((n,o,i)=>n+(o.tot&&s.us[i].kind==='rac'?10:0),0);
 const W=typen.map(t=>wuerfe(s,t).filter((c,i,a)=>a.findIndex(d=>Math.abs(d.a-c.a)<.06&&Math.abs(d.p-c.p)<.05&&Math.abs((d.taps[0]||0)-(c.taps[0]||0))<.12)===i));
 for(let i=0;i<30&&Date.now()-t0<ms*.65;i++)typen.forEach((t,j)=>{const c=W[j][i];if(c)A.push({...c,type:t,j,w:wurf(L,st,t,c)-basis})});
 A.sort((x,y)=>y.w-x.w);let B=null;
 for(const c of A.slice(0,8)){let m=c.w;for(const [da,dp,dt] of [[-1.5,-.02,-.05],[1.5,.02,.05],[-1.5,.02,.03],[1.5,-.02,-.03]])m+=wurf(L,st,c.type,{p:Math.min(1,c.p*(1+dp)),a:c.a+da*D,taps:c.taps.map(x=>x+dt)})-basis;
  c.m=m/5-(c.j?2:0);if(!B||c.m>B.m)B=c;if(Date.now()-t0>ms)break}
 if(!B)return null;const spur={bahn:[],tipp:[]};wurf(L,st,B.type,B,spur);return{type:B.type,p:B.p,a:B.a,taps:B.taps,wert:B.m,...spur}}

const api={stand,aufbau,wurf,suche};
if(node)module.exports=api;
else if(typeof importScripts==='function')root.onmessage=e=>{const d=e.data;let r=null;try{r=suche(d.frei?K.freeLevel(d.n,d.frei):K.level(d.n),d.st,d.typen,d.ms)}catch(x){}root.postMessage({id:d.id,r})};
else root.IgelTipp=api;
})(typeof self!=='undefined'?self:globalThis);
