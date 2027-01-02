// Building blocks: materials, primitives, characters, props
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { THREE };
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
export const seg=(t,a,b)=>ease((t-a)/(b-a));
export const back=t=>{t=clamp(t);const c=1.9;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
export const pop=(t,a,d=.45)=>t<=a?0.0001:Math.max(.0001,back((t-a)/d));
export const rng=s=>()=>{s=(s*16807)%2147483647;return s/2147483647};
const softEdge=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
  {float fr=pow(1.-saturate(dot(normalize(vViewPosition),normal)),2.6);totalEmissiveRadiance+=(diffuseColor.rgb*.42+.03)*fr;}`)};
export const soft=m=>{m.onBeforeCompile=softEdge;m.customProgramCacheKey=()=>'soft';return m};
export const mat=(c,o={})=>soft(new THREE.MeshStandardMaterial({color:c,roughness:.62,metalness:0,...o}));
// ---------- procedural surfaces ----------
const cache={};const tile=(k,w,h,d,rx=1,ry=1,srgb=true)=>{const t=texture(w,h,d);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);if(!srgb)t.colorSpace=THREE.NoColorSpace;return t};
const hex=c=>'#'+new THREE.Color(c).getHexString();
export function wood(c,rx=1,ry=1,o={}){const r=rng(77);const t=tile('w',512,512,(x,W,H)=>{x.fillStyle=hex(c);x.fillRect(0,0,W,H);for(let i=0;i<110;i++){const y=r()*H,a=.04+r()*.12;x.strokeStyle=r()<.6?`rgba(70,28,8,${a})`:`rgba(255,225,170,${a})`;x.lineWidth=1+r()*4;x.beginPath();const k=r()*6;for(let u=0;u<=W;u+=32)x.lineTo(u,y+Math.sin(u/W*6.283+k)*7);x.stroke()}},rx,ry);return mat(0xffffff,{map:t,roughness:.48,...o})}
export function planks(c,rx,ry){const r=rng(31);const t=tile('p',1024,1024,(x,W,H)=>{for(let i=0;i<6;i++){const X=i*W/6,C=new THREE.Color(c).offsetHSL((r()-.5)*.012,0,(r()-.5)*.07);x.fillStyle='#'+C.getHexString();x.fillRect(X,0,W/6,H);for(let j=0;j<16;j++){x.strokeStyle=r()<.6?`rgba(80,32,8,${.05+r()*.1})`:`rgba(255,230,180,${.05+r()*.1})`;x.lineWidth=1+r()*4;x.beginPath();const q=X+6+r()*(W/6-12),k=r()*6;for(let u=0;u<=H;u+=32)x.lineTo(q+Math.sin(u/H*6.283+k)*5,u);x.stroke()}x.fillStyle='rgba(60,25,5,.55)';x.fillRect(X,0,4,H);x.fillRect(X,(i*397)%H,W/6,5)}},rx,ry);return mat(0xffffff,{map:t,roughness:.42})}
export function print(bg,fg,kind,rx,ry,o={}){const t=tile('f',256,256,(x,W,H)=>{x.fillStyle=hex(bg);x.fillRect(0,0,W,H);x.fillStyle=hex(fg);const fl=(X,Y,s)=>{for(let i=0;i<5;i++){const a=i/5*6.283-1.57;x.beginPath();x.arc(X+Math.cos(a)*s,Y+Math.sin(a)*s,s*.62,0,7);x.fill()}x.save();x.fillStyle=hex(bg);x.beginPath();x.arc(X,Y,s*.45,0,7);x.fill();x.restore()};
  if(kind==='flower'){fl(64,64,17);fl(192,192,17);x.beginPath();x.arc(192,64,7,0,7);x.arc(64,192,7,0,7);x.fill()}
  if(kind==='dots'){for(const[a,b]of[[64,64],[192,192]]){x.beginPath();x.arc(a,b,15,0,7);x.fill()}}
  if(kind==='hem'){x.lineWidth=12;x.strokeStyle=hex(fg);x.beginPath();x.moveTo(0,22);x.lineTo(W,22);x.moveTo(0,H-22);x.lineTo(W,H-22);x.stroke();fl(128,128,26);for(const q of[0,256]){x.beginPath();x.arc(q,128,20,0,7);x.fill()}}
  if(kind==='road'){const r=rng(3);for(let i=0;i<900;i++){x.globalAlpha=.1+r()*.35;x.fillRect(r()*W,r()*H,1.5+r()*2,1.5+r()*2)}x.globalAlpha=1}
  if(kind==='stripe'){x.fillRect(0,0,W*.5,H)}
  if(kind==='block'){for(let i=0;i<4;i++)for(let j=0;j<2;j++){x.strokeStyle=hex(fg);x.lineWidth=5;x.strokeRect(j*128+(i%2)*64,i*64,128,64)}}
  if(kind==='paver'){x.strokeStyle=hex(fg);x.lineWidth=7;x.strokeRect(0,0,128,128);x.strokeRect(128,128,128,128);x.strokeRect(0,0,256,256)}},rx,ry);return mat(0xffffff,{map:t,roughness:.75,...o})}
let hairT;const hairMat=(c,o={})=>{if(!hairT){const r=rng(9);hairT=tile('h',1024,64,(x,W,H)=>{for(let i=0;i<W;i+=3){const v=90+r()*165|0;x.fillStyle=`rgb(${v},${v},${v})`;x.fillRect(i,0,3,H)}},1,1,false)}return mat(c,{roughness:.38,bumpMap:hairT,bumpScale:1.1,...o})};
let skinN=0;const irisTex=c=>texture(256,256,(x,W)=>{const C=new THREE.Color(c),g=x.createRadialGradient(128,150,10,128,128,128);g.addColorStop(0,'#'+C.clone().offsetHSL(.02,.1,.1).getHexString());g.addColorStop(.62,'#'+C.clone().offsetHSL(0,0,-.03).getHexString());g.addColorStop(.9,'#'+C.clone().multiplyScalar(.35).getHexString());g.addColorStop(1,'#120805');x.fillStyle=g;x.fillRect(0,0,W,W);x.strokeStyle='rgba(255,210,150,.22)';x.lineWidth=3;for(let i=0;i<40;i++){const a=i/40*6.283;x.beginPath();x.moveTo(128+Math.cos(a)*62,128+Math.sin(a)*62);x.lineTo(128+Math.cos(a)*102,128+Math.sin(a)*102);x.stroke()}x.fillStyle='#070303';x.beginPath();x.arc(128,128,60,0,7);x.fill()});
export const glow=(c,i=1)=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:i,roughness:.5});
const mm=c=>c&&c.isMaterial?c:mat(c);
export function put(geo,c,p=[0,0,0],r=[0,0,0],s=1,parent){const m=new THREE.Mesh(geo,mm(c));m.position.set(...p);m.rotation.set(...r);
  Array.isArray(s)?m.scale.set(...s):m.scale.setScalar(s);m.castShadow=m.receiveShadow=true;parent&&parent.add(m);return m}
export const box=(w,h,d,c,p,par,rad=.06,r=[0,0,0])=>put(new RoundedBoxGeometry(w,h,d,4,Math.min(rad,w/2.01,h/2.01,d/2.01)),c,p,r,1,par);
export const cyl=(a,b,h,c,p,par,r=[0,0,0],n=32)=>put(new THREE.CylinderGeometry(a,b,h,n),c,p,r,1,par);
export const sph=(rad,c,p,par,s=1,r=[0,0,0])=>put(new THREE.SphereGeometry(rad,36,26),c,p,r,s,par);
export const cap=(rad,len,c,p,par,r=[0,0,0])=>put(new THREE.CapsuleGeometry(rad,len,8,20),c,p,r,1,par);
export const tor=(R,r,c,p,par,rot=[0,0,0],arc=Math.PI*2)=>put(new THREE.TorusGeometry(R,r,14,40,arc),c,p,rot,1,par);
export const lathe=(pts,c,p,par)=>put(new THREE.LatheGeometry(pts.map(a=>new THREE.Vector2(...a)),44),mat(c,{side:2}),p,[0,0,0],1,par);
export const latheS=(pts,m,par)=>{const c=new THREE.CatmullRomCurve3(pts.map(p=>V(p[0],p[1],0)),false,'centripetal');return put(new THREE.LatheGeometry(c.getSpacedPoints(46).map(p=>new THREE.Vector2(Math.max(0,p.x),p.y)),56),m,[0,0,0],[0,0,0],1,par)};
// tapered, flattened strand used to sculpt hair
function lock(par,pts,r,m,o={}){const c=new THREE.CatmullRomCurve3(pts),n=30,k=12,g=new THREE.TubeGeometry(c,n,1,k),p=g.attributes.position,uv=g.attributes.uv,P=V(),v=V(),N=V();
  for(let i=0;i<=n;i++){const u=i/n;c.getPointAt(u,P);N.copy(P).sub(o.center||V(0,.03,-.04)).normalize();const rad=r*Math.pow(Math.sin(Math.PI*(.16+.8*u)),o.pow||.7)*(o.tip!==undefined?lerp(1,o.tip,u):1);
    for(let j=0;j<=k;j++){const q=i*(k+1)+j;v.fromBufferAttribute(p,q).sub(P);const d=v.dot(N);v.addScaledVector(N,-d*(1-(o.flat??.55)));v.multiplyScalar(rad).add(P);p.setXYZ(q,v.x,v.y,v.z);uv.setXY(q,j/k*.22+r*3,u)}}
  g.computeVertexNormals();return put(g,m,[0,0,0],[0,0,0],1,par)}
// pleated cloth swept along a path around the body
function drape(par,pts,w0,w1,m,o={}){const c=new THREE.CatmullRomCurve3(pts),n=90,k=40,pos=[],uv=[],ix=[],P=V(),T=V(),N=V(),B=V();
  for(let i=0;i<=n;i++){const u=i/n,e=Math.abs(u-.5)*2;c.getPointAt(u,P);c.getTangentAt(u,T);N.set(P.x*1.0,Math.max(0,P.y-1.16)*1.9,P.z).normalize();N.addScaledVector(T,-N.dot(T)).normalize();B.crossVectors(T,N);const w=lerp(w0,w1,Math.pow(e,2.2));
    for(let j=0;j<=k;j++){const v=j/k-.5,f=Math.sin(v*Math.PI*2*(o.folds||3.5)+Math.sin(u*5)*.6)*(o.amp||.017)*(1-.35*e);const bow=-v*v*w*.5;const q=P.clone().addScaledVector(B,v*w).addScaledVector(N,f+bow+.012);pos.push(q.x,q.y,q.z);uv.push(u*(o.ru||9),v*(o.rv||1.6))}}
  for(let i=0;i<n;i++)for(let j=0;j<k;j++){const a=i*(k+1)+j,b=a+k+1;ix.push(a,b,a+1,b,b+1,a+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return put(g,m,[0,0,0],[0,0,0],1,par)}
function pleat(mesh,n,amp,y0,y1){const g=mesh.geometry,p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=Math.pow(clamp((y0-y)/(y0-y1)),1.25),a=Math.atan2(z,x),s=1+amp*k*(Math.sin(a*n)+.35*Math.sin(a*n*2+1));p.setXYZ(i,x*s,y,z*s)}g.computeVertexNormals();return mesh}
export const grp=(p=[0,0,0],par,r=[0,0,0])=>{const g=new THREE.Group();g.position.set(...p);g.rotation.set(...r);par&&par.add(g);return g};

export function texture(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');draw(x,w,h);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.ctx=x;return t}
export function fitText(x,s,cx,cy,maxW,size,weight=800){do{x.font=`${weight} ${size}px Baloo`;size-=2}while(x.measureText(s).width>maxW&&size>12);x.textAlign='center';x.textBaseline='middle';x.fillText(s,cx,cy)}
export function sign(text,w,h,bg,fg,o={}){const t=texture(1024,Math.round(1024*h/w),(x,W,H)=>{x.fillStyle=bg;x.fillRect(0,0,W,H);
  if(o.border){x.strokeStyle=o.border;x.lineWidth=18;x.strokeRect(20,20,W-40,H-40)}x.fillStyle=fg;fitText(x,text,W/2,H/2+H*.05,W*.86,H*(o.size||.62))});
  return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:.6,emissive:0xffffff,emissiveMap:t,emissiveIntensity:o.glow??.12}))}

export function lights(sc,o={}){
  sc.add(new THREE.HemisphereLight(o.sky||0xeaf5ff,o.ground||0xe8b48a,(o.hemi??1.5)*.72));
  const d=new THREE.DirectionalLight(o.sun||0xfff0d2,(o.power??2.6)*1.25);d.position.set(...(o.pos||[4,8,6]));d.castShadow=true;
  d.shadow.mapSize.set(2048,2048);const c=d.shadow.camera,e=o.ext||6;c.left=-e;c.right=e;c.top=e;c.bottom=-e;c.far=40;d.shadow.bias=-.0004;d.shadow.normalBias=.03;d.shadow.radius=7;sc.add(d,d.target);
  const r=new THREE.DirectionalLight(o.rim||0x9fd0ff,o.rimPower??1.7);r.position.set(-4,5,-6);sc.add(r);sc.userData.sun=d;return d}
export function skyDome(sc,top,bot){const t=texture(16,512,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,top);g.addColorStop(.62,bot);g.addColorStop(1,bot);x.fillStyle=g;x.fillRect(0,0,w,h)});sc.background=t}

// ---------- characters ----------
const UP=V(0,1,0),q=new THREE.Quaternion();
function between(m,a,b,base){const d=b.clone().sub(a),L=d.length();m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(UP,d.normalize());m.scale.y=L/base}
class Limb{ // two-bone IK
  constructor(par,root,l1,l2,r,c1,c2,handC,pole,isLeg){this.root=V(...root);this.l1=l1;this.l2=l2;this.pole=V(...pole);this.isLeg=isLeg;
    const mk=(rad,L,c)=>{const m=put(new THREE.CapsuleGeometry(rad,L,8,18),c,[0,0,0],[0,0,0],1,par);m.userData.L=L;return m};
    this.a=mk(r*1.12,l1,c1);this.b=mk(r,l2,c2);this.h=grp([0,0,0],par);
    if(isLeg){sph(r*1.55,handC,[0,-r*.1,r*.9],this.h,[1,.72,1.6])}
    else{const s=pole[0]>0?1:-1;cap(r*.62,r*.7,handC,[0,r*.1,0],this.h);sph(r*1.18,handC,[0,r*1.0,0],this.h,[1.02,1.05,.66]);for(let i=0;i<4;i++){const u=(i-1.5);cap(r*.29,r*(.85-.13*Math.abs(u-.3)),handC,[u*r*.53,r*2.3-Math.abs(u)*r*.1,r*.12],this.h,[.32,0,-u*.1]);}cap(r*.3,r*.6,handC,[-s*r*1.15,r*1.2,r*.2],this.h,[.2,0,s*.72]);if(c2!==handC){cyl(r*1.16,r*1.06,r*.85,c2,[0,-r*.25,0],this.h);this.bangle=tor(r*1.1,r*.13,mat(0xffc83d,{metalness:.35,roughness:.35}),[0,r*.17,0],this.h,[Math.PI/2,0,0])}}
  }
  to(x,y,z){const T=V(x,y,z),S=this.root,d=T.clone().sub(S);let L=d.length(),max=(this.l1+this.l2)*.998;if(L>max){d.multiplyScalar(max/L);L=max;T.copy(S).add(d)}
    const n=d.clone().normalize(),k=(this.l1**2-this.l2**2+L*L)/(2*L),h=Math.sqrt(Math.max(0,this.l1**2-k*k));
    const p=this.pole.clone().addScaledVector(n,-this.pole.dot(n)).normalize(),E=S.clone().addScaledVector(n,k).addScaledVector(p,h);
    if(!this.isLeg)T.addScaledVector(T.clone().sub(E).normalize(),-.085);between(this.a,S,E,this.a.userData.L);between(this.b,E,T,this.b.userData.L);this.h.position.copy(T);
    if(!this.isLeg){this.h.quaternion.setFromUnitVectors(UP,T.clone().sub(E).normalize())}}
}
const HR=[.56,.58,.54];
const jaw=y=>{const k=clamp(-y/HR[1]);return 1+.07*Math.exp(-((y+.14)**2)/.022)-.2*k*k-.03*clamp(y/HR[1])};
const onFace=(x,y,o=.006)=>V(x,y,HR[2]*Math.sqrt(Math.max(.02,1-(x/HR[0]/jaw(y))**2-(y/HR[1])**2))+o);
function headGeo(){const g=new THREE.SphereGeometry(1,64,48),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)*HR[1];p.setXYZ(i,p.getX(i)*HR[0]*jaw(y),y,p.getZ(i)*HR[2])}g.computeVertexNormals();return g}
function strip(n){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array((n+1)*2*3),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array((n+1)*2*3).map((_,i)=>i%3==2?1:0),3));
  const ix=[];for(let i=0;i<n;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}g.setIndex(ix);return g}
function setStrip(m,w,up,lo,cy,o){const p=m.geometry.attributes.position,n=p.count/2-1;for(let i=0;i<=n;i++){const u=i/n*2-1,x=u*w;const a=onFace(x,cy+up(u),o),b=onFace(x,cy+lo(u),o);p.setXYZ(i*2,a.x,a.y,a.z);p.setXYZ(i*2+1,b.x,b.y,b.z)}p.needsUpdate=true}

export class Char{
  constructor(o){this.o=o;const g=this.g=new THREE.Group(),b=this.body=grp([0,0,0],g);const skin=mat(o.skin||0xe2a57a,{roughness:.5,emissive:0xff6a3c,emissiveIntensity:.055});this.seed=o.seed||1;
    const sleeve=mat(o.top),leg=mat(o.bottom);
    if(o.type==='mina'){
      const km=print(o.top,0xffb63d,'flower',9,7,{side:2,roughness:.7});pleat(latheS([[.02,1.37],[.12,1.355],[.23,1.28],[.27,1.12],[.235,.93],[.29,.75],[.37,.55],[.43,.4]],km,b),11,.055,.95,.4);const bm=print(0x8f1a2c,0xffc83d,'hem',13,1,{side:2});pleat(latheS([[.383,.535],[.412,.465],[.444,.392]],bm,b),11,.055,.95,.4);pleat(latheS([[.236,1.0],[.24,.965],[.243,.93]],bm,b),11,0,.95,.4)
            const od=print(o.trim,0xf0743d,'dots',3,5,{side:2});drape(b,[V(.3,.56,-.34),V(.27,.9,-.29),V(.25,1.2,-.2),V(.23,1.345,-.02),V(.18,1.25,.2),V(0,1.1,.3),V(-.18,1.25,.2),V(-.23,1.345,-.02),V(-.25,1.2,-.2),V(-.27,.9,-.29),V(-.3,.56,-.34)],.2,.34,od,{ru:16,rv:1.7});
    }else{const f=o.belly||1;
      latheS([[.02,1.385],[.13,1.37],[.27,1.29],[.325*f,1.1],[.345*f,.88],[.34*f,.66],[.33*f,o.long?.42:.56],[.0,o.long?.41:.55]],o.long?print(o.top,0xe9dcc0,'stripe',34,1,{roughness:.8}):mat(o.top,{roughness:.7}),b);if(o.long){for(let i=0;i<2;i++)sph(.02,o.trim,[0,1.3-i*.07,.2+i*.055],b)}else{tor(.155,.035,0x128a80,[0,1.355,0],b,[Math.PI/2,0,0]);const bd=sph(.075,0xffffff,[.15,1.1,.285*f],b,[1,1,.3]);bd.rotation.y=.45}
      if(o.apron){const ap=mat(o.apron);const m=lathe([[.36*f,1.08],[.372*f,.88],[.362*f,.66],[.37*f,.46]],o.apron,[0,0,0],b);m.geometry.dispose();m.geometry=new THREE.LatheGeometry([[.348*f,1.1],[.366*f,.88],[.362*f,.66],[.375*f,.44]].map(a=>new THREE.Vector2(...a)),30,-1.05,2.1);
        box(.05,.34,.03,ap,[.15,1.2,.29],b,.01,[-.35,0,0]);box(.05,.34,.03,ap,[-.15,1.2,.29],b,.01,[-.35,0,0]);box(.26,.16,.03,o.trim,[0,.78,.37*f],b,.03)}
      if(o.stripe)cyl(.352*f,.352*f,.11,o.stripe,[0,.9,0],b);
    }
    cyl(.11,.13,.2,skin,[0,1.4,0],b);
    this.armL=new Limb(b,[.27,1.22,0],.36,.34,.078,sleeve,o.sleeve==='short'?skin:sleeve,skin,[.8,-.55,-.35]);
    this.armR=new Limb(b,[-.27,1.22,0],.36,.34,.078,sleeve,o.sleeve==='short'?skin:sleeve,skin,[-.8,-.55,-.35]);
    if(o.type!=='mina')for(const q of[this.armL,this.armR])if(q.bangle)q.bangle.visible=false;
    this.legL=new Limb(b,[.14,.58,0],.27,.27,.095,leg,leg,mat(o.shoe||0x5b3a29),[0,.1,1],true);
    this.legR=new Limb(b,[-.14,.58,0],.27,.27,.095,leg,leg,mat(o.shoe||0x5b3a29),[0,.1,1],true);
    const H=this.head=grp([0,1.45,0],b),F=this.face=grp([0,.47,.02],H);
    put(headGeo(),skin,[0,0,0],[0,0,0],1,F);for(const s of[1,-1]){sph(.1,skin,[s*.55,-.04,-.02],F,[.6,1,.8])}
    sph(.066,skin,[0,-.085,.532],F,[.95,.8,.95]);for(const s of[1,-1])sph(.036,skin,[s*.042,-.1,.53],F,[1,.8,.9]);
    this.eyes=[1,-1].map(s=>{const e=grp([0,0,0],F);const p=onFace(s*.2,.05,-.045);e.position.copy(p);e.rotation.y=s*.3;
      sph(.128,mat(0xffffff,{roughness:.25}),[0,0,0],e,[.9,1.14,.55]);const pu=grp([0,0,0],e);
      const ig=new THREE.RingGeometry(0,.094,40,10),ip=ig.attributes.position;for(let i=0;i<ip.count;i++){const X=ip.getX(i),Y=ip.getY(i);ip.setZ(i,.079-(X*X+Y*Y)*2.6)}const im=put(ig,new THREE.MeshStandardMaterial({map:irisTex(o.iris||0x6b3a1a),roughness:.12,emissive:0x000000}),[0,0,0],[0,0,0],[.95,1.08,1],pu);im.castShadow=false;
      sph(.027,glow(0xffffff),[.032,.044,.076],pu,[1,1.1,.5]);sph(.013,glow(0xffffff),[-.03,-.036,.075],pu,[1,1,.5]);
      const lid=sph(.137,o.type==='mina'?mat(new THREE.Color(o.skin).lerp(new THREE.Color(0xc0604a),.32),{roughness:.45}):skin,[0,0,0],e,[.95,1.15,.62]);lid.geometry=new THREE.SphereGeometry(.137,36,18,0,Math.PI*2,0,Math.PI/2);lid.castShadow=false;{const lm=mat(0x1d100c,{roughness:.5}),w=o.type==='mina'?.0125:.007;tor(.1375,w,lm,[0,0,0],lid,[Math.PI/2,0,0],Math.PI).castShadow=false;if(o.type==='mina')for(const[a,l]of[[.18,.085],[.48,.078],[.78,.06]]){const c=put(new THREE.ConeGeometry(.0135,l,10),lm,[s*.137*Math.cos(a)+s*l*.36*Math.cos(a),.018,.137*Math.sin(a)+l*.3*Math.sin(a)],[0,0,0],1,lid);c.quaternion.setFromUnitVectors(UP,V(s*Math.cos(a),.75,Math.sin(a)*.9).normalize());c.castShadow=false}}
      const lash=null;
      return{e,pu,lid,lash}});
    this.brows=[1,-1].map(s=>{const g=grp([0,0,0],F);const p=onFace(s*.2,.25,.012);g.position.copy(p);g.rotation.y=s*.3;g.rotation.x=-.35;const m=lock(g,[V(-s*.085,-.012,0),V(0,.02,.012),V(s*.1,-.006,-.006)],o.type==='mina'?.019:.031,mat(o.hair),{flat:.7,pow:.45,tip:.55,center:V(0,0,-1)});return{g,m,y:p.y,s}});
    const bt=texture(128,128,(x)=>{const g=x.createRadialGradient(64,64,2,64,64,63);g.addColorStop(0,'rgba(255,92,80,1)');g.addColorStop(.45,'rgba(255,92,80,.55)');g.addColorStop(1,'rgba(255,92,80,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});const cm=new THREE.MeshStandardMaterial({map:bt,transparent:true,opacity:o.type==='mina'?.62:.34,roughness:.8,depthWrite:false});
    for(const s of[1,-1]){const g=new THREE.RingGeometry(0,.145,32,6),q=g.attributes.position;for(let i=0;i<q.count;i++){const v=onFace(s*.315+q.getX(i),-.14+q.getY(i)*.8,.004);q.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();const c=put(g,cm,[0,0,0],[0,0,0],1,F);c.castShadow=false}
    const mk=c=>{const m=new THREE.Mesh(strip(28),new THREE.MeshStandardMaterial({color:c,side:2,roughness:.6}));m.frustumCulled=false;F.add(m);return m};
    this.mOut=mk(o.type==='mina'?0xc2483f:0x9a4a38);this.mIn=mk(0x521414);this.mTongue=mk(0xe8696b);this.mTeeth=mk(0xffffff);
    this.hair(o,F);H.scale.setScalar(.9);this.pose({})}
  hair(o,F){const h=hairMat(o.hair);const capGeo=(r,th)=>new THREE.SphereGeometry(r,44,26,0,Math.PI*2,0,th);
    if(o.type==='mina'){const c=put(capGeo(1,1.62),hairMat(o.hair,{side:2}),[0,.035,-.045],[-.62,0,0],[.615,.625,.6],F);
      sph(.5,h,[0,-.08,-.2],F,[1.08,1.12,.78]);
      const on=(x,y,z,k=1)=>{const d=V(x,y,z).normalize();return V(d.x*.605*k,d.y*.625*k+.03,d.z*.595*k-.035)};
      for(const s of[1,-1]){for(let i=0;i<13;i++){const f=i/12,a=lerp(.5,-1.3,f),ph=lerp(.86,-1.15,f),A=[s*.03,Math.cos(ph),Math.sin(ph)],E=[s*Math.cos(a),lerp(-.34,-.5,f),Math.sin(a)];
          const m1=[A[0]*.6+E[0]*.42,A[1]*.78+.06,A[2]*.72+E[2]*.34+.07*(1-f)],m2=[E[0]*.86,.36,A[2]*.3+E[2]*.74+.05*(1-f)];
          lock(F,[on(...A,1.0),on(...m1,1.045),on(...m2,1.05),on(...E,1.02)],.088+.012*Math.sin(i*2.1),h,{flat:.5,pow:.55})}
        lock(F,[on(s*.3,.74,.62,1.04),on(s*.72,.3,.66,1.05),on(s*.93,-.2,.42,1.05),V(s*.555,-.36,.2)],.045,h,{flat:.8,tip:.5})}
      {const fw=grp([.47,.36,.3],F,[-.35,.85,0]);const pm=mat(0xff5d73,{roughness:.5});for(let i=0;i<6;i++){const a=i/6*6.283;sph(.058,pm,[Math.cos(a)*.066,Math.sin(a)*.066,0],fw,[1,1,.45])}sph(.036,0xffd23f,[0,0,.022],fw)}
      this.tail=grp([0,.0,-.55],F);for(let i=0;i<6;i++)sph(.17-.014*i,h,[Math.sin(i*1.2)*.02,-.12-i*.2,-.03-.012*i],this.tail,[1,.86,.9]);
      tor(.1,.04,o.trim,[0,-1.1,-.09],this.tail,[Math.PI/2,0,0]);sph(.1,h,[0,-1.22,-.09],this.tail,[.8,1.4,.8]);
      const gd=mat(0xffc040,{metalness:.55,roughness:.28});for(const s of[1,-1]){sph(.026,gd,[s*.56,-.2,.1],F);put(new THREE.SphereGeometry(.055,24,12,0,Math.PI*2,0,Math.PI/2),gd,[s*.565,-.29,.1],[0,0,0],1,F);tor(.052,.01,gd,[s*.565,-.29,.1],F,[Math.PI/2,0,0]);for(let i=0;i<6;i++){const a=i/6*6.283;sph(.013,0xffffff,[s*.565+Math.cos(a)*.048,-.31,.1+Math.sin(a)*.048],F)}}
    }else if(o.type==='uncle'){
      put(capGeo(1,1.5),hairMat(o.hair,{side:2}),[0,.03,-.06],[-.72,0,0],[.6,.61,.585],F);for(let i=0;i<9;i++){const f=i/8;lock(F,[V(-.34+f*.03,.42+.04*f,lerp(.3,-.38,f)),V(-.12,.62+.05*Math.sin(f*3),lerp(.42,-.36,f)),V(.2,.6+.04*Math.sin(f*3),lerp(.4,-.36,f)),V(.46,.36,lerp(.24,-.34,f))],.105,h,{flat:.62,pow:.6})}for(const s of[1,-1])sph(.1,mat(0x8d8480),[s*.53,.0,.1],F,[.35,1.5,.9]);
      for(const s of[1,-1]){const p=onFace(s*.12,-.175,.03);lock(F,[V(s*.005,p.y+.035,.575),V(s*.1,p.y+.012,.575),V(s*.2,p.y-.045,.535),V(s*.275,p.y-.02,.49)],.062,h,{flat:.75,tip:.3,pow:.5});}
      const gm=mat(0x2c2c34,{roughness:.3,metalness:.3});for(const s of[1,-1]){const p=onFace(s*.2,.05,.06);tor(.165,.017,gm,[p.x,p.y,p.z+.0],F,[0,s*.28,0]);cap(.011,.42,gm,[s*.47,.08,.33],F,[Math.PI/2,0,s*.0]).rotation.set(Math.PI/2,0,s*-.42)}
      cap(.014,.05,gm,[0,.07,.62],F,[0,0,Math.PI/2]);
    }else{ // rider
      const hm=mat(o.helmet,{roughness:.22});put(capGeo(1,1.63),new THREE.MeshStandardMaterial({color:o.helmet,roughness:.22,side:2}),[0,.06,-.03],[-.38,0,0],[.645,.655,.64],F);
      box(.2,.05,.9,0xffffff,[0,.0,0],grp([0,.3,-.06],F),.02).visible=false;
      const br=put(new THREE.CylinderGeometry(.47,.53,.05,40,1,false,-1.0,2.0),hm,[0,.32,.19],[.22,0,0],1,F);
      tor(.565,.03,0xffffff,[0,.29,-.03],F,[Math.PI/2-.38,0,0]);
      for(const s of[1,-1])cap(.018,.5,0x333333,[s*.5,-.27,.12],F,[.15,0,s*-.42]);
      sph(.2,h,[.14,.33,.4],F,[1,.35,.5],[.5,.2,-.3]);}
  }
  pose(p){const t=p.t||0,s=this.seed;const br=Math.sin(t*2.6+s)*.5+.5;
    this.body.position.y=(p.bob||0)+(p.y||0);this.body.rotation.set(p.lean||0,p.turn||0,p.tilt||0);this.body.scale.set(1+br*.008,1-br*.006+(p.sq||0),1+br*.008);
    const h=p.head||[0,0,0];this.head.rotation.set(h[0]+Math.sin(t*1.7+s)*.018,h[1]+Math.sin(t*1.1+s)*.03,h[2]+Math.sin(t*1.4+s*2)*.02);
    const L=p.L||[.42,.62,.08],R=p.R||[-.42,.62,.08];this.armL.to(...L);this.armR.to(...R);
    const fl=p.FL||[.15,.07,.02],fr=p.FR||[-.15,.07,.02],y=(p.bob||0);this.legL.to(fl[0],fl[1]-(p.pin===false?0:y),fl[2]);this.legR.to(fr[0],fr[1]-(p.pin===false?0:y),fr[2]);
    let bl=p.lid??0;const c=(t+s*.77)%3.1;if(c<.16)bl=Math.max(bl,Math.sin(c/.16*Math.PI));
    const look=p.look||[0,0];for(const e of this.eyes){e.pu.position.set(clamp(look[0],-1,1)*.035,clamp(look[1],-1,1)*.045,0);e.lid.rotation.x=lerp(-.98-.16*(p.brow||0),.62,bl);}
    const b=p.brow||0,w=p.worry||0;for(const k of this.brows){k.g.position.y=k.y+b*.06;k.g.rotation.z=-k.s*w*.45}
    const sm=p.smile??.6,op=clamp(p.open||0),W=(p.w||.17)*(1-op*.12*(sm<.3?1:0)),cy=-.255+(this.o.type==='uncle'?-.035:0);
    const up=u=>sm*.075*(u*u-.35),d=u=>Math.pow(1-Math.min(1,u*u),.55),lo=u=>up(u)-.02*Math.pow(1-u**4,.5)-op*.17*d(u);
    setStrip(this.mOut,W*1.035,u=>up(u)+.007*d(u),u=>lo(u)-.013*d(u),cy,.004);setStrip(this.mIn,W*.96,u=>up(u)-.006,u=>op>.05?lo(u)+.005*d(u):up(u)-.008,cy,.008);
    const T=op>.12;this.mTongue.visible=this.mTeeth.visible=T;if(T){setStrip(this.mTeeth,W*.84,u=>up(u)-.008,u=>up(u)-.008-Math.min(.034,op*.08)*d(u),cy,.012);setStrip(this.mTongue,W*.52,u=>lo(u*.54)+.012+op*.07*Math.sqrt(Math.max(0,1-u*u)),u=>lo(u*.54)+.01,cy,.011)}
    if(this.tail)this.tail.rotation.set(-.05+Math.sin(t*2+s)*.05+(p.tailX||0),0,Math.sin(t*1.6)*.08+(p.tailZ||0))}
}
export const mina=()=>new Char({type:'mina',seed:1,skin:0xe8ae84,hair:0x2a1712,top:0xf0523d,trim:0xffc83d,bottom:0xffc83d,shoe:0x9b2d1f});
export const uncle=()=>new Char({type:'uncle',seed:2.3,skin:0xd9976a,hair:0x3a2b28,top:0xfaf3e3,bottom:0x6c5748,apron:0x17a398,trim:0xffc83d,belly:1.12,long:true,iris:0x3b2415});
export const rider=()=>new Char({type:'rider',seed:3.9,skin:0xcf8d60,hair:0x21150f,top:0x17a398,bottom:0x2f3e63,stripe:0xffc83d,helmet:0xff6a2b,sleeve:'short',shoe:0xf4f4f4});

// ---------- props ----------
export const COL={teal:0x17a398,sun:0xffc83d,coral:0xf0523d,cream:0xfff3dc,box:0xd9a066};
export function product(k){const g=new THREE.Group();
  if(k===0){ // handbag
    box(.5,.38,.22,0xe94f64,[0,0,0],g,.1);tor(.15,.025,0xb8324a,[0,.19,0],g,[0,0,0],Math.PI);box(.1,.08,.03,COL.sun,[0,.03,.12],g,.02)}
  if(k===1){const c=mat(0xc98a4b),d=mat(0xf0c792);sph(.2,c,[0,-.1,0],g,[1,1.05,.9]);sph(.17,c,[0,.18,.02],g);for(const s of[1,-1]){sph(.065,c,[s*.13,.32,0],g);sph(.07,c,[s*.2,-.02,.08],g,[.8,1.4,.8],[0,0,s*.6]);sph(.085,c,[s*.13,-.25,.1],g);sph(.02,0x1c110b,[s*.06,.21,.175],g)}sph(.07,d,[0,.13,.15],g,[1,.8,.7]);sph(.025,0x1c110b,[0,.155,.205],g);sph(.13,d,[0,-.1,.11],g,[1,1.1,.6])}
  if(k===2){const m=mat(0x3d7bff,{roughness:.3});tor(.2,.035,m,[0,.05,0],g,[0,0,0],Math.PI);for(const s of[1,-1]){cyl(.1,.1,.09,m,[s*.2,-.03,0],g,[0,0,Math.PI/2]);cyl(.085,.085,.05,0x22304f,[s*.15,-.03,0],g,[0,0,Math.PI/2])}}
  if(k===3){const m=mat(0xfff7ea,{roughness:.3});cyl(.16,.14,.3,m,[0,0,0],g);tor(.09,.028,m,[.18,0,0],g,[0,0,-Math.PI/2],Math.PI);cyl(.163,.155,.08,COL.coral,[0,-.02,0],g);cyl(.145,.145,.01,0x6b3a1e,[0,.15,0],g)}
  if(k===4){cyl(.15,.11,.2,0xe07a4a,[0,-.13,0],g);cyl(.165,.165,.05,0xc96539,[0,-.03,0],g);for(let i=0;i<7;i++){const a=i/7*6.28;sph(.1,i%2?0x3fa34d:0x5cc46a,[Math.cos(a)*.09,.11+(i%3)*.05,Math.sin(a)*.09],g,[.6,1.7,.35],[Math.sin(a)*.5,-a,-Math.cos(a)*.5])}}
  if(k===5){box(.34,.34,.34,0x8b5cf6,[0,-.03,0],g,.03);box(.07,.35,.35,COL.sun,[0,-.03,0],g,.01);box(.35,.35,.07,COL.sun,[0,-.03,0],g,.01);for(const s of[1,-1])tor(.07,.025,COL.sun,[s*.07,.19,0],g,[0,0,s*.3])}
  if(k===6){const m=mat(0x2ec4b6);box(.36,.4,.1,m,[0,-.03,0],g,.05);for(const s of[1,-1])box(.17,.15,.095,m,[s*.21,.08,0],g,.04,[0,0,s*-.7]);tor(.07,.02,0xffffff,[0,.16,.03],g,[.4,0,Math.PI],Math.PI);box(.14,.1,.02,0xffffff,[0,0,.05],g,.02)}
  if(k===7){box(.5,.13,.19,0xffffff,[0,-.1,0],g,.05);sph(.16,0xff6a2b,[-.06,0,0],g,[1.35,.75,.6]);sph(.11,0xff6a2b,[.15,-.03,0],g,[1.1,.8,.8]);for(let i=0;i<3;i++)box(.02,.02,.14,0xffffff,[.02+i*.055,.09-i*.02,0],g,.008)}
  return g}
export function parcel(w=.7,h=.5,d=.55,open=true){const g=new THREE.Group(),c=mat(COL.box),c2=mat(0xc78b50);const th=.03;
  box(w,th,d,c2,[0,th/2,0],g,.01);box(w,h,th,c,[0,h/2,d/2],g,.01);box(w,h,th,c,[0,h/2,-d/2],g,.01);box(th,h,d,c,[w/2,h/2,0],g,.01);box(th,h,d,c,[-w/2,h/2,0],g,.01);
  const mk=(s)=>{const f=grp([s*w/2,h,0],g);box(w/2,th,d,mat(0xe3ad74),[-s*w/4,0,0],f,.01);return f};g.flaps=[mk(1),mk(-1)];
  const tape=box(w*1.005,.012,.1,COL.teal,[0,h+.02,0],g,.004);g.tape=tape;
  const t=texture(256,256,(x)=>{x.fillStyle='#17a398';x.beginPath();x.arc(128,128,118,0,7);x.fill();x.strokeStyle='#fff';x.lineWidth=20;x.lineCap='round';x.beginPath();x.arc(128,110,52,.25,Math.PI-.25);x.stroke();x.fillStyle='#fff';x.beginPath();x.arc(98,88,13,0,7);x.arc(158,88,13,0,7);x.fill()});
  const l=new THREE.Mesh(new THREE.PlaneGeometry(h*.55,h*.55),new THREE.MeshStandardMaterial({map:t,transparent:true}));l.position.set(0,h/2,d/2+.02);g.add(l);
  g.setOpen=k=>{g.flaps[0].rotation.z=-k*2.3;g.flaps[1].rotation.z=k*2.3;tape.visible=k<.02};g.setOpen(0);return g}
export function phone(w=.5,draw){const h=w*2,g=new THREE.Group();box(w,h,w*.1,0x1e2235,[0,0,0],g,w*.045);
  const t=texture(512,1024,draw||((x,W,H)=>{x.fillStyle='#17a398';x.fillRect(0,0,W,H)}));
  const s=new THREE.Mesh(new THREE.PlaneGeometry(w*.92,h*.95),new THREE.MeshBasicMaterial({map:t,color:new THREE.Color(1.2,1.2,1.2)}));s.position.z=w*.052;g.add(s);box(w*.3,w*.3,.02,0x39405c,[w*.24,h*.38,-w*.055],g,.02);for(const q of[-1,1])cyl(w*.05,w*.05,.02,0x0b0d16,[w*.24+q*w*.06,h*.38+q*w*.06,-w*.055-.012],g,[Math.PI/2,0,0]);{const e=sph(w*.13,COL.sun,[0,0,-w*.05],g,[1,1,.12])};g.tex=t;g.redraw=f=>{f(t.ctx,512,1024);t.needsUpdate=true};return g}
export function tree(h=1.6,c=0x4fb05a){const g=new THREE.Group();cyl(.08,.12,h*.6,0x8a5a3a,[0,h*.3,0],g);sph(.5,c,[0,h*.85,0],g,[1,.95,1]);sph(.36,new THREE.Color(c).offsetHSL(0,0,.05),[.3,h*.72,.15],g);sph(.34,new THREE.Color(c).offsetHSL(0,0,-.03),[-.3,h*.75,.05],g);return g}
export function building(w,h,c,r,shop){const g=new THREE.Group();box(w,h,1.6,c,[0,h/2,0],g,.06);box(w+.12,.14,1.72,0xffffff,[0,h,0],g,.04);
  if(h>3)box(w*.4,.3,.5,0xded6c8,[-w*.18,h+.2,0],g,.04);{const bm=print(c,new THREE.Color(c).offsetHSL(0,0,-.045),'block',w/1.1,h/1.1);g.children[0].material=bm}const n=Math.max(2,Math.round(w/.75)),lit=mat(0xbfe6f5,{roughness:.2}),fr=mat(0xffffff);for(let y=1.75;y<h-.5;y+=.95)for(let i=0;i<n;i++){const x=(i-(n-1)/2)*(w/n);box(.42,.55,.06,fr,[x,y,.8],g,.03);box(.34,.46,.06,lit,[x,y,.82],g,.02);if(r()<.35)box(.5,.06,.2,0xe07a4a,[x,y-.3,.88],g,.02)}
  if(shop!==0){const k=[0xf0523d,0x3d7bff,0x17a398,0xffa62b][Math.floor(r()*4)];box(w*.86,.85,.1,new THREE.MeshStandardMaterial({color:0xffdf9c,emissive:0xffc262,emissiveIntensity:.45}),[0,.48,.78],g,.03);for(let i=0;i<4;i++)box(.3,.34,.08,[0xe07a4a,0x17a398,0xf0523d,0x5b7cfa][i],[(i-1.5)*.4,.3,.84],g,.05);for(let i=0;i<6;i++)box(w*.9/6-.01,.07,.55,i%2?0xffffff:k,[(i-2.5)*w*.9/6,1.12,1.02],g,.02,[.42,0,0])}return g}
export function bladeSign(txt,c,fg='#fff'){const g=new THREE.Group();for(const s of[1]){const m=sign(txt,1.25,.5,hex(c),fg,{size:.66,glow:.3});m.position.z=.06;g.add(m)}box(1.35,.6,.09,0xffffff,[0,0,0],g,.05);return g}
export function pole(){const g=new THREE.Group();cyl(.045,.06,5.2,0x6a6f7d,[0,2.6,0],g);box(1.3,.07,.07,0x6a6f7d,[0,4.75,0],g,.02);for(const x of[-.5,0,.5])sph(.05,0xffffff,[x,4.84,0],g);box(.3,.45,.25,0x8a90a0,[.2,4.15,0],g,.05);return g}
export function wire(a,b,sag,par){const m=V((a[0]+b[0])/2,(a[1]+b[1])/2-sag,(a[2]+b[2])/2);const c=new THREE.QuadraticBezierCurve3(V(...a),m,V(...b));const w=put(new THREE.TubeGeometry(c,24,.014,6),0x2b2f3d,[0,0,0],[0,0,0],1,par);w.castShadow=false;return c}
export function bulbs(a,b,n,sag,par){const c=wire(a,b,sag,par),ms=[0xffe08a,0xff9f8a,0x9ff0df].map(k=>glow(k,1.6)),o=[];for(let i=0;i<n;i++){const p=c.getPoint((i+.5)/n);const s=sph(.055,ms[i%3],[p.x,p.y-.07,p.z],par,[1,1.25,1]);s.castShadow=false;o.push(s)}return t=>o.forEach((s,i)=>s.scale.setScalar(.9+.25*Math.sin(t*4+i*1.9)))}
export function wheel(r,par,p,w=.14){const g=grp(p,par);tor(r*.78,r*.25,0x2b2b33,[0,0,0],g,[0,Math.PI/2,0]);cyl(r*.55,r*.55,w*.7,0xd8dde6,[0,0,0],g,[0,0,Math.PI/2]);for(let i=0;i<4;i++)box(w*.75,r*1.0,r*.14,0x9aa3b2,[0,0,0],g,.01,[i*Math.PI/4,0,0]);return g}
export function car(c){const g=new THREE.Group();g.w=[];box(1.1,.48,2.1,c,[0,.48,0],g,.18);box(.94,.46,1.15,c,[0,.88,-.1],g,.17);const gl=mat(0xaee0f2,{roughness:.12});box(.82,.32,.06,gl,[0,.9,.47],g,.05,[-.12,0,0]);box(.97,.29,.85,gl,[0,.9,-.1],g,.06);box(.82,.3,.06,gl,[0,.9,-.67],g,.05);
  for(const s of[1,-1]){sph(.11,glow(0xfff3c4,.6),[s*.36,.52,1.03],g,[1,1,.4]);box(.16,.08,.04,0xd62828,[s*.38,.55,-1.05],g,.02);for(const z of[.65,-.65])g.w.push(wheel(.24,g,[s*.5,.25,z]))}box(.5,.13,.06,0x333a48,[0,.42,1.04],g,.03);for(const s of[1,-1]){tor(.115,.02,mat(0xe8edf5,{metalness:.7,roughness:.25}),[s*.36,.52,1.045],g);box(.1,.09,.13,c,[s*.6,.78,.42],g,.03)}box(1.0,.1,.1,0xe8edf5,[0,.3,1.05],g,.04);{const n=sign('ঢাকা-১২',.34,.1,'#fff','#222',{size:.8});n.position.set(0,.31,1.11);g.add(n)}return g}
export function cng(){const g=new THREE.Group();const c=mat(0x1f9d55);g.w=[];box(1.05,.5,1.5,c,[0,.5,-.1],g,.16);box(.6,.42,.5,c,[0,.5,.72],g,.18);box(1.12,.1,1.5,c,[0,1.5,-.15],g,.05);box(1.02,.75,.1,c,[0,1.08,-.82],g,.05);for(const s of[1,-1]){cyl(.03,.03,.8,c,[s*.48,1.1,.52],g);box(.06,.55,.5,c,[s*.5,1.1,-.6],g,.02)}
  box(.94,.55,.04,mat(0xbfe9f7,{roughness:.1,transparent:true,opacity:.55}),[0,1.15,.56],g,.02);sph(.12,glow(0xfff3c4,.6),[0,.62,.98],g,[1,1,.4]);g.w.push(wheel(.21,g,[0,.22,.75]),wheel(.21,g,[.46,.22,-.55]),wheel(.21,g,[-.46,.22,-.55]));box(.5,.14,.03,COL.sun,[0,1.5,.62],g,.02);{const n=sign('সিএনজি',.46,.12,'#ffc83d','#1b2030',{size:.8});n.position.set(0,1.5,.64);g.add(n)}tor(.13,.02,mat(0xe8edf5,{metalness:.7,roughness:.25}),[0,.62,1.0],g);return g}
export function bus(c){const g=new THREE.Group();g.w=[];box(1.5,1.9,3.4,c,[0,1.3,0],g,.16);box(1.53,.16,3.43,0xffffff,[0,.85,0],g,.04);const gl=mat(0xaee0f2,{roughness:.12});box(1.3,.75,.06,gl,[0,1.6,1.7],g,.06);for(const s of[1,-1])for(let i=0;i<4;i++)box(.05,.55,.62,gl,[s*.75,1.6,1.15-i*.76],g,.04);
  for(const s of[1,-1]){sph(.13,glow(0xfff3c4,.6),[s*.5,.72,1.7],g,[1,1,.4]);for(const z of[1,-1])g.w.push(wheel(.32,g,[s*.68,.32,z]))}box(1.16,.24,.04,0x222838,[0,2.1,1.71],g,.03);{const n=sign('মিরপুর – মতিঝিল',1.1,.2,'#1b2030','#ffd23f',{size:.72,glow:.8});n.position.set(0,2.1,1.736);g.add(n)}for(const s of[1,-1]){tor(.14,.025,mat(0xe8edf5,{metalness:.7,roughness:.25}),[s*.5,.72,1.72],g);cap(.012,.4,0x1b2030,[s*.25,1.42,1.75],g,[0,0,s*1.0]);box(.09,.32,.06,0x1b2030,[s*.86,1.65,1.72],g,.03)}for(let i=0;i<4;i++)box(.62,.028,.04,0x8b1c16,[0,.58+i*.065,1.71],g,.01);box(1.52,.16,.12,0x3a4050,[0,.42,1.7],g,.05);return g}
export function scooter(){const g=new THREE.Group();const c=mat(0xff6a2b,{roughness:.3}),d=mat(0x2c3242);g.w=[wheel(.27,g,[0,.28,.82]),wheel(.27,g,[0,.28,-.62])];
  box(.36,.1,.75,d,[0,.34,.12],g,.04);box(.42,.5,.85,c,[0,.55,-.5],g,.2);box(.36,.14,.72,d,[0,.84,-.42],g,.07);box(.46,.78,.12,c,[0,.72,.58],g,.08,[-.22,0,0]);box(.2,.2,.42,c,[0,.5,.84],g,.09);
  cyl(.035,.035,.5,d,[0,1.12,.5],g,[-.22,0,0]);box(.3,.22,.2,c,[0,1.2,.5],g,.08);cap(.032,.62,d,[0,1.3,.42],g,[0,0,Math.PI/2]);sph(.09,glow(0xfff3c4,.9),[0,1.2,.6],g,[1,1,.5]);
  for(const s of[1,-1]){cyl(.012,.012,.25,d,[s*.3,1.42,.44],g,[0,0,s*-.3]);sph(.07,d,[s*.34,1.55,.44],g,[1,.8,.3])}
  const b=box(.68,.62,.58,COL.teal,[0,1.25,-.95],g,.06);box(.7,.07,.6,COL.sun,[0,1.5,-.95],g,.03);g.boxM=b;return g}
