import {THREE,clamp,ease,seg,pop,lerp} from './kit.js';
import {buildScenes} from './scenes.js';
import {Post} from './post.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const W=1080,H=1920,out=document.getElementById('out'),ctx=out.getContext('2d');
const [cfg,script,tl]=await Promise.all(['config.json','script.json','timeline.json'].map(f=>fetch(f).then(r=>r.json())));
await Promise.all([document.fonts.load('800 40px Baloo','আমাদের'),document.fonts.load('800 40px Baloo','abc 0')]);
const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(W,H,false);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=.8;const post=new Post(R,W,H);const envMap=new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;
const only=new URLSearchParams(location.search).get('only');
const scenes=buildScenes(cfg,tl,only);scenes.forEach(s=>{if(s){s.scene.environment=envMap;s.scene.environmentIntensity=.3}});

// captions: phrases of a few words, timed inside each spoken sentence
const caps=[];tl.scenes.forEach((s,i)=>{for(const[txt,a,b]of s.marks){const words=txt.split(' '),n=Math.max(1,Math.ceil(words.length/4)),per=Math.ceil(words.length/n);const tot=txt.length;let c=0;
  for(let k=0;k<words.length;k+=per){const w=words.slice(k,k+per).join(' ');const t0=a+(b-a)*c/tot;c+=w.length+1;caps.push({w,t0:s.vo+t0,t1:s.vo+a+(b-a)*Math.min(1,c/tot)+.02})}}});
caps.forEach((c,i)=>{const n=caps[i+1];if(n&&n.t0-c.t1<.5)c.t1=n.t0;else c.t1+=.35});
const HOT=['অর্ডার','দোকান','দোকান!','দোকান,','হাসি!','ন্যায্য','দাম,','জ্যাম!','গরম,','যত্ন','প্যাক','পার্সেল!','ঠিকানা।','একসাথে।','ঘরে'];
function caption(t,cy){const c=caps.find(c=>t>=c.t0&&t<c.t1);if(!c)return;const k=Math.min(1,.82+.18*ease((t-c.t0)/.12));let size=88;ctx.font=`800 ${size}px Baloo`;let w=ctx.measureText(c.w).width;
  const words=c.w.split(' ');let lines=[words];if(w>900){const m=Math.ceil(words.length/2);lines=[words.slice(0,m),words.slice(m)].filter(l=>l.length)}
  ctx.save();ctx.translate(W/2,cy);ctx.scale(k,k);ctx.textAlign='left';ctx.textBaseline='middle';ctx.lineJoin='round';const sp=ctx.measureText(' ').width;
  lines.forEach((l,i)=>{const ws=l.map(x=>ctx.measureText(x).width),tw=ws.reduce((a,b)=>a+b,0)+sp*(l.length-1);let x=-tw/2;const y=(i-(lines.length-1)/2)*112;
    l.forEach((s,j)=>{ctx.strokeStyle='#1b1f3b';ctx.lineWidth=24;ctx.strokeText(s,x,y);x+=ws[j]+sp});x=-tw/2;l.forEach((s,j)=>{ctx.fillStyle=HOT.includes(s)?'#ffd23f':'#fff';ctx.fillText(s,x,y);x+=ws[j]+sp})});ctx.restore()}

// scene change: two-colour diagonal sweep
function wipe(k){const draw=(c,a,b)=>{ctx.fillStyle=c;const s=380,x0=lerp(-s-60,W+60,b),x1=lerp(-s-60,W+60,a);ctx.beginPath();ctx.moveTo(x0+s,0);ctx.lineTo(x1+s,0);ctx.lineTo(x1,H);ctx.lineTo(x0,H);ctx.fill()};
  const f=x=>ease(clamp(x));draw('#ffc83d',f(k*1.9),f(k*1.9-.9));draw('#17a398',f(k*1.9-.12),f(k*1.9-.78))}
window.TOTAL=tl.total;window.FPS=tl.fps;
window.renderAt=t=>{t=Math.min(t,tl.total-1e-4);let i=tl.scenes.findIndex(s=>t<s.start+s.dur);if(i<0)i=tl.scenes.length-1;if(only!==null)i=+only;const S=tl.scenes[i],u=t-S.start,sc=scenes[i];
  const env=S.env[Math.floor((u-S.lead)*tl.fps)]||0;sc.update(u,S,env);post.render(sc.scene,sc.cam,sc.cam.position.length()-(sc.near||0),sc.blur??1);ctx.drawImage(R.domElement,0,0);
  const g=ctx.createRadialGradient(W/2,H*.45,H*.35,W/2,H*.45,H*.72);g.addColorStop(0,'rgba(20,10,40,0)');g.addColorStop(1,'rgba(20,10,40,.28)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  sc.overlay&&sc.overlay(ctx,u,S);if(!(sc.capUntil&&u>sc.capUntil))caption(t,sc.capY||1500);
  const D=.28;tl.scenes.slice(1).forEach(s=>{const d=t-s.start;if(d>-D&&d<D)wipe((d+D)/(2*D))});
  if(t>tl.total-.35){ctx.fillStyle=`rgba(0,0,0,${seg(t,tl.total-.35,tl.total)})`;ctx.fillRect(0,0,W,H)}};
window.ready=true;
