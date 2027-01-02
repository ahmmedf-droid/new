import {THREE,V,clamp,lerp,ease,seg,pop,back,rng,mat,glow,put,box,cyl,sph,cap,tor,lathe,grp,texture,fitText,sign,lights,wood,planks,print,bladeSign,pole,wire,bulbs,soft,skyDome,mina,uncle,rider,COL,product,parcel,phone,tree,building,wheel,car,cng,bus,scooter} from './kit.js';
const camera=(fov=36)=>new THREE.PerspectiveCamera(fov,9/16,.1,120);
const aim=(c,p,l)=>{c.position.set(...p);c.lookAt(...l)};
const mix=(a,b,k)=>a.map((x,i)=>lerp(x,b[i],k));
function pill(x,txt,cx,cy,k,bg='#17a398',fg='#fff',size=68){if(k<=.01)return;x.save();x.translate(cx,cy);x.scale(k,k);x.font=`800 ${size}px Baloo`;const w=x.measureText(txt).width+size*1.3,h=size*1.75;
  x.shadowColor='rgba(20,10,40,.35)';x.shadowBlur=30;x.shadowOffsetY=12;x.fillStyle=bg;x.beginPath();x.roundRect(-w/2,-h/2,w,h,h/2);x.fill();x.shadowColor='transparent';x.lineWidth=8;x.strokeStyle='#fff';x.stroke();x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';x.fillText(txt,0,size*.07);x.restore()}
const plane=(w,d,c,par,p=[0,0,0])=>{const m=put(new THREE.PlaneGeometry(w,d),c,p,[-Math.PI/2,0,0],1,par);m.castShadow=false;return m};
const hopY=(t,f=2)=>Math.abs(Math.sin(t*Math.PI*f));
function cloud(par,p,s){const g=grp(p,par);g.scale.setScalar(s);const m=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:.35});for(const[x,y,r]of[[0,0,.6],[.6,-.08,.45],[-.6,-.1,.42],[.25,.28,.42],[-.28,.22,.38]]){sph(r,m,[x,y,0],g).castShadow=false}return g}
function confettiSys(par,n,seed,o){const r=rng(seed),cs=[0xffc83d,0xf0523d,0x17a398,0x3d7bff,0xff8fb1,0x8b5cf6].map(c=>mat(c,{side:2,roughness:.4}));const a=[];for(let i=0;i<n;i++){const m=put(new THREE.PlaneGeometry(.07,.11),cs[i%6],[0,0,0],[0,0,0],1,par);m.castShadow=false;const an=r()*6.28,sp=.6+r()*1.5;a.push({m,vx:Math.cos(an)*sp*.8,vz:Math.sin(an)*sp*.6,vy:3.6+r()*3,w:r()*10-5,d:r()*.25})}
  return(t,t0)=>{for(const c of a){const u=t-t0-c.d;c.m.visible=u>0;if(u<=0)continue;const k=1-Math.exp(-u*1.6);c.m.position.set(o[0]+c.vx*k*1.3+Math.sin(u*3+c.w)*.08,o[1]+c.vy*(1-Math.exp(-u*2.2))/2.2*1.35-.42*u*u*.9,o[2]+c.vz*k);c.m.rotation.set(u*c.w,u*c.w*.7,u*2)}}}

// ---------- shared sets ----------
function room(sc){
  plane(12,10,planks(0xd9964f,2.4,2),sc);
  const wall=box(12,7,.2,print(0xffdcae,0xfbcd98,'flower',17,10),[0,3.5,-2.6],sc,.01);box(12,.28,.1,0xffffff,[0,.14,-2.46],sc,.02);box(12,1.15,.06,0xf7b27a,[0,.85,-2.48],sc,.01);box(12,.07,.1,0xffffff,[0,1.45,-2.46],sc,.02);
  const w=grp([1.25,2.75,-2.45],sc);box(1.5,1.7,.12,0xffffff,[0,0,0],w,.04);const sky=box(1.28,1.48,.06,new THREE.MeshStandardMaterial({color:0x9fdcf7,emissive:0x9fdcf7,emissiveIntensity:.55}),[0,0,.05],w,.02);sph(.2,new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:.6}),[.2,.25,.06],w,[1.6,.7,.1]);box(.06,1.5,.08,0xffffff,[0,0,.09],w,.01);box(1.3,.06,.08,0xffffff,[0,.1,.09],w,.01);
  for(const s of[1,-1])for(let i=0;i<3;i++)cap(.075,1.75,0xf0725d,[s*(.72+i*.12),-.02,.14+(i%2)*.04],w);cyl(.03,.03,2.3,0x8a5a3a,[0,.95,.16],w,[0,0,Math.PI/2]);
  const ck=grp([-1.3,2.5,-2.44],sc);cyl(.42,.42,.08,0x17a398,[0,0,0],ck,[Math.PI/2,0,0],40);cyl(.35,.35,.03,0xfffaf0,[0,0,.05],ck,[Math.PI/2,0,0],40);for(let i=0;i<12;i++)box(.025,i%3?.04:.08,.02,0x3b2b28,[Math.sin(i*Math.PI/6)*.29,Math.cos(i*Math.PI/6)*.29,.07],ck,.005,[0,0,-i*Math.PI/6]);
  const hh=grp([0,0,.085],ck),mh=grp([0,0,.095],ck);box(.035,.2,.015,0x3b2b28,[0,.09,0],hh,.005);box(.025,.28,.015,0xf0523d,[0,.13,0],mh,.005);sph(.03,0x3b2b28,[0,0,.1],ck);
  const f=grp([-2.0,0,-1.6],sc);cyl(.26,.2,.45,0xe07a4a,[0,.22,0],f);for(let i=0;i<9;i++){const a=i/9*6.28;sph(.3,i%2?0x3fa34d:0x58bd66,[Math.cos(a)*.24,.85+(i%3)*.25,Math.sin(a)*.2],f,[.35,1.35,.16],[Math.sin(a)*.6,-a,-Math.cos(a)*.6])}
  put(new THREE.CylinderGeometry(1.75,1.75,.03,60),0xf6efe2,[0,.015,.2],[0,0,0],1,sc);put(new THREE.CylinderGeometry(1.5,1.5,.03,60),0x36b3a8,[0,.022,.2],[0,0,0],1,sc);{const al=texture(1024,1024,(x,W)=>{x.fillStyle='#d8432f';x.fillRect(0,0,W,W);x.translate(W/2,W/2);x.fillStyle=x.strokeStyle='#fff4dd';x.lineWidth=9;const pet=(n,r,l,w,f)=>{for(let i=0;i<n;i++){x.save();x.rotate(i/n*6.283);x.beginPath();x.moveTo(r,0);x.quadraticCurveTo(r+l/2,w,r+l,0);x.quadraticCurveTo(r+l/2,-w,r,0);f?x.fill():x.stroke();x.restore()}};const ring=(n,r,s)=>{for(let i=0;i<n;i++){const a=i/n*6.283;x.beginPath();x.arc(Math.cos(a)*r,Math.sin(a)*r,s,0,7);x.fill()}};
    for(const r of[500,470,330,165]){x.beginPath();x.arc(0,0,r,0,7);x.stroke()}pet(8,30,125,44,true);pet(16,175,140,38,false);pet(16,195,90,16,true);x.fillStyle='#ffc83d';ring(32,350,11);x.fillStyle='#fff4dd';pet(28,368,88,22,true);ring(1,0,20);ring(56,486,8)});
    const r=put(new THREE.CircleGeometry(1.72,70),soft(new THREE.MeshStandardMaterial({map:al,roughness:.95})),[0,.046,.2],[-Math.PI/2,0,0],1,sc);r.castShadow=false}
  const fr=(x,y,w,h,d)=>{const g=grp([x,y,-2.44],sc);box(w+.14,h+.14,.07,wood(0xa8683a,1,1),[0,0,0],g,.03);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:texture(256,Math.round(256*h/w),d),roughness:.6}));m.position.z=.045;m.receiveShadow=true;g.add(m)};
  fr(-.1,3.78,.72,.52,(x,W,H)=>{x.fillStyle='#aee3f5';x.fillRect(0,0,W,H);x.fillStyle='#ffd166';x.beginPath();x.arc(W*.72,H*.3,22,0,7);x.fill();x.fillStyle='#5fb96b';x.fillRect(0,H*.62,W,H);x.fillStyle='#3f86d8';x.fillRect(0,H*.78,W,H);x.fillStyle='#8a4b2a';x.beginPath();x.moveTo(W*.25,H*.82);x.quadraticCurveTo(W*.45,H*1.0,W*.68,H*.82);x.fill();x.fillStyle='#fff';x.fillRect(W*.44,H*.5,W*.14,H*.32)});
  fr(-1.28,3.72,.5,.62,(x,W,H)=>{x.fillStyle='#fff1d6';x.fillRect(0,0,W,H);x.fillStyle='#f0523d';for(let i=0;i<6;i++){x.save();x.translate(W/2,H*.4);x.rotate(i);x.beginPath();x.ellipse(0,-46,22,44,0,0,7);x.fill();x.restore()}x.fillStyle='#ffc83d';x.beginPath();x.arc(W/2,H*.4,24,0,7);x.fill();x.fillStyle='#3fa34d';x.fillRect(W/2-5,H*.55,10,H*.4)});
  {const l=grp([1.95,0,-1.75],sc);cyl(.2,.24,.06,0x7a4a2c,[0,.03,0],l);cyl(.025,.025,1.9,0x7a4a2c,[0,.95,0],l);put(new THREE.CylinderGeometry(.2,.34,.42,40,1,true),new THREE.MeshStandardMaterial({color:0xfff0c4,emissive:0xffcf70,emissiveIntensity:.95,side:2}),[0,2.0,0],[0,0,0],1,l)}
  return{ck:hh,mk:mh}}
function sofa(sc,p){const g=grp(p,sc),c=mat(0x3f8fd2),d=mat(0x4fa0e2);box(2.7,.42,1,c,[0,.36,0],g,.14);box(2.7,1.0,.34,c,[0,.85,-.42],g,.16);for(const s of[1,-1]){box(.36,.78,1.05,c,[s*1.3,.5,.02],g,.16);box(1.1,.2,.84,d,[s*.57,.62,.06],g,.09)}box(.5,.5,.16,print(0xffc83d,0xfff3d0,'flower',2,2),[.85,.92,-.12],g,.08,[-.25,-.2,.15]);box(.46,.46,.16,print(0xf0725d,0xffd9c9,'dots',3,3),[-.9,.9,-.12],g,.08,[-.25,.2,-.1]);return g}
function city(sc,r,z0=-14,z1=3,gap=4.15){const cs=[0xffb26b,0x7cc6fe,0xff8a80,0xa5dc86,0xfcd667,0xc5a3ff,0x8fe3cf];let k=0;const all=[];for(const s of[1,-1]){let z=z1;while(z>z0){const w=2+r()*.9,h=3.6+r()*3.4,b=building(w,h,cs[k++%7],r);b.position.set(s*gap,0,z-w/2);b.rotation.y=-s*Math.PI/2;sc.add(b);all.push(b);z-=w+.12}}return all}
function shopFront(cfg){const g=new THREE.Group();box(4.4,3.9,1.6,print(0xffe6ba,0xf8d59c,'block',5,4.6),[0,1.95,-.8],g,.08);box(4.6,.2,1.8,0x17a398,[0,3.95,-.8],g,.06);
  const s=sign(cfg.shopName,3.9,.86,'#17a398','#ffffff',{border:'#ffc83d',size:.6,glow:.35});s.position.set(0,3.28,.17);box(4.1,1.02,.14,0xffc83d,[0,3.28,.06],g,.05);g.add(s);
  for(let i=0;i<9;i++)box(.475,.06,.95,i%2?0xffffff:0xf0523d,[(i-4)*.475,2.5,.42],g,.02,[.42,0,0]);for(let i=0;i<9;i++)sph(.237,i%2?0xffffff:0xf0523d,[(i-4)*.475,2.31,.85],g,[1,.6,.12]);
  box(1.05,2.05,.08,wood(0x9a6138,1,1),[0,1.02,.02],g,.03);box(.85,1.75,.06,mat(0xbfe9f7,{roughness:.15}),[0,1.08,.05],g,.03);sph(.05,COL.sun,[.36,1,.12],g);
  for(const x of[1.42,-1.42]){box(1.35,1.45,.08,0xffffff,[x,1.25,.02],g,.04);box(1.2,1.3,.06,new THREE.MeshStandardMaterial({color:0xfff0c8,emissive:0xffdf9a,emissiveIntensity:.45}),[x,1.25,.045],g,.03);box(1.5,.1,.35,0x8a5a3a,[x,.52,.16],g,.03);const ids=x>0?[0,3,5]:[1,4,2];ids.forEach((k,i)=>{const p=product(k);p.scale.setScalar(.82);p.position.set(x+(i-1)*.43,.82,.22);p.rotation.y=(i-1)*-.25;g.add(p)})}
  return g}

export function buildScenes(cfg,tl,only){
const T=i=>tl.scenes[i];
const defs=[
()=>{ // 1. traffic + heat
  const scene=new THREE.Scene(),cam=camera(36);skyDome(scene,'#ff9d4d','#ffeccb');scene.fog=new THREE.Fog(0xffe3bd,12,30);const r=rng(7);
  lights(scene,{pos:[3.5,8,6],sun:0xffecc8,power:2.9,sky:0xfff6e6,hemi:1.75,rim:0xffb066,ext:7});
  plane(5.2,40,print(0x777b8e,0x9a9db0,'road',5,38),scene,[0,0,-10]);plane(40,60,0xd8c7a8,scene,[0,-.02,-10]);for(const s of[1,-1])box(.9,.14,40,0xe9dcc4,[s*3,.05,-10],scene,.04);for(let i=0;i<14;i++)box(.1,.01,.9,0xffffff,[0,.01,2-i*1.9],scene,.004);
  city(scene,r);const sun=sph(1.25,new THREE.MeshBasicMaterial({color:0xfff6c9,toneMapped:false,fog:false}),[1.9,8.3,-16],scene);sun.castShadow=false;const halo=sph(1.9,new THREE.MeshBasicMaterial({color:0xffe27a,transparent:true,opacity:.4,fog:false}),[1.9,8.3,-16.5],scene);halo.castShadow=false;
  const vs=[];const add=(m,x,z)=>{m.position.set(x,0,z);scene.add(m);vs.push({m,z,x,p:r()*6})};
  [['চা ঘর',-1.95,3.0,-1.6,0xf0523d],['ফার্মেসি',1.95,3.1,-2.3,0x17a398],['বই ঘর',-1.95,3.35,-4.6,0x3d7bff],['মিষ্টি ঘর',1.95,3.5,-5.6,0xe94f9a],['জুতা ঘর',-1.95,3.7,-8,0xff8a1f]].forEach(([s,x,y,z,c])=>{const b=bladeSign(s,c);b.position.set(x,y,z);scene.add(b);box(.9,.05,.05,0x5a5f6e,[x+Math.sign(x)*.8,y+.1,z-.02],scene,.01)});
  [-1,-7,-13].forEach((z,i)=>{const p=pole();p.position.set(-2.72,0,z);scene.add(p);if(i<2)for(const x of[-.5,0,.5])wire([-2.72+x,4.84,z],[-2.72+x,4.84,z-6],.35,scene)});for(const x of[-.3,.2])wire([-2.7+x,4.8,-1],[3.2,5.2+x,-6],.5,scene);
  add(cng(),-1.55,-.4);add(bus(0xe8453c),1.45,-3.2);add(car(0x3d7bff),-1.4,-3.3);add(car(0xffc83d),-1.4,-6.2);add(car(0xf5f5f5),1.35,-7);add(cng(),.1,-5);add(bus(0x17a398),-1.4,-10);add(car(0xe94f64),1.35,-9.8);add(cng(),.1,-8);
  const m=mina();m.g.position.set(.12,.0,2.3);scene.add(m.g);const bag=product(0);bag.scale.setScalar(.85);m.g.add(bag);
  const drops=[0,1,2,3,4].map(i=>{const d=sph(.05,new THREE.MeshStandardMaterial({color:0x6fd3ff,roughness:.1,emissive:0x3aa9e0,emissiveIntensity:.35}),[0,0,0],m.g,[.75,1.2,.75]);return d});
  return{scene,cam,update(t,S,env){const k=t/S.dur;vs.forEach((v,i)=>{v.m.position.z=v.z+ease((t-1.2-i*.15)/1)*.25;v.m.position.y=Math.abs(Math.sin(t*15+v.p))*.012;v.m.rotation.z=Math.sin(t*17+v.p)*.006});halo.scale.setScalar(1+.06*Math.sin(t*4));
      const no=seg(t,3,3.4),wp=seg(t,.9,1.4)*(1-seg(t,2.5,2.9)),w=Math.sin(t*9)*.08;
      m.pose({t,bob:-.01,lean:.04,tilt:Math.sin(t*1.3)*.03,head:[.06-.04*no,no*Math.sin((t-3)*7)*.22,.07],L:mix([.42,.55,.14],[.7+w*.6,1.66+w*.5,.36],wp),R:[-.46,.6,.12],smile:-.55,open:env*.95,worry:1,brow:.2,lid:.28,look:[.1*Math.sin(t*2),wp*.4]});bag.position.set(-.48,.36,.14);bag.rotation.z=Math.sin(t*3)*.08;
      drops.forEach((d,i)=>{const u=((t*.9+i*.37)%1.15)/1.15,s=i%2?1:-1;d.position.set(s*(.5+u*.42),2.3+Math.sin(u*3.1)*.28-u*.55+i*.05,.28);d.scale.set(.8*(1-u*.6),1.2*(1-u*.6),.8)});
      aim(cam,mix([.5,1.75,9.3],[-.1,1.8,7.0],ease(k)),mix([.1,2.1,0],[.1,1.75,0],ease(k)))},
    overlay(x,t){pill(x,'বাজার মানেই ঝামেলা?',540,300,pop(t,.35),'#f0523d','#fff',76)}}},
()=>{ // 2. at home, shopping list
  const scene=new THREE.Scene(),cam=camera(36);scene.background=new THREE.Color(0xffd9a8);lights(scene,{pos:[3,7,6],power:2.3,hemi:1.5,ground:0xffc890});const ck=room(scene);sofa(scene,[0,0,-.9]);
  const m=mina();m.g.position.set(0,.34,-.62);scene.add(m.g);
  const items=[[1,-.98,3.12],[4,-.37,3.62],[0,.37,3.62],[2,.98,3.12]].map(([k,x,y],i)=>{const g=grp([x,y,.1],scene);const b=sph(.34,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.3}),[0,0,-.2],g,[1,1,.35]);b.castShadow=false;const p=product(k);p.scale.setScalar(.72);p.position.z=.12;g.add(p);const q=grp([0,0,0],g);return{g,p,x,y,i}});
  return{scene,cam,update(t,S){const k=t/S.dur;ck.ck.rotation.z=-t*.9;ck.mk.rotation.z=-t*6;const sigh=seg(t,2.7,3.2),what=seg(t,5.3,5.7);const no=sigh*(1-what);
      m.pose({t,pin:false,bob:0,lean:.07*sigh*(1-what),head:[lerp(-.12,.16,no)-.12*what,no*Math.sin((t-3)*6)*.2,.1*Math.sin(t*1.5)+.1*what],L:mix(mix([.3,.72,.42],[.2,1.42,.5],no),[.72,1.38,.3],what),R:mix(mix([-.3,.72,.42],[-.2,1.42,.5],no),[-.72,1.38,.3],what),FL:[.17,.06,.55],FR:[-.17,.06,.55],smile:lerp(.05,-.6,sigh),open:what*.35,worry:sigh*.9,brow:.5,look:[Math.sin(t*2.2)*.7*(1-sigh),lerp(.9,-.3,sigh)+what*.3],lid:sigh*.15});
      items.forEach((o,i)=>{const s=pop(t,.5+i*.42);o.g.scale.setScalar(s);o.g.position.y=o.y+Math.sin(t*2+i)*.05;o.p.rotation.y=Math.sin(t*1.5+i)*.5});
      aim(cam,mix([-.5,2.15,7.6],[.3,2.1,6.7],ease(k)),[0,2.0,-.3])}}},
()=>{ // 3. discovers the shop on her phone
  const scene=new THREE.Scene(),cam=camera(36);scene.background=new THREE.Color(0xffd9a8);lights(scene,{pos:[3,7,6],power:2.2,hemi:1.4,ground:0xffc890});room(scene);sofa(scene,[0,0,-.9]);
  const m=mina();m.g.position.set(0,.34,-.62);scene.add(m.g);const ph=phone(.3);m.g.add(ph);const L=new THREE.PointLight(0x7ff5e6,0,3);scene.add(L);
  const shop=grp([0,0,0],scene);const sf=shopFront(cfg);shop.add(sf);
  const rays=grp([0,0,0],scene);for(let i=0;i<14;i++){const a=i/14*Math.PI*2;const g=new THREE.BufferGeometry().setFromPoints([V(0,0,0),V(Math.cos(a)*3.4,Math.sin(a)*3.4,0),V(Math.cos(a+.2)*3.4,Math.sin(a+.2)*3.4,0)]);rays.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xfff2b0,transparent:true,opacity:.55,side:2,depthWrite:false})))}
  const sp=[...Array(14)].map((_,i)=>{const g=put(new THREE.OctahedronGeometry(.07),glow(i%2?0xffe066:0xffffff,.9),[0,0,0],[0,0,0],1,scene);g.castShadow=false;return g});
  return{scene,cam,update(t,S){const w=seg(t,.55,.9),up=seg(t,1.25,2.0);const wow=seg(t,1.3,1.6);
      m.pose({t,pin:false,tilt:Math.sin(t*3)*.02*wow,sq:wow*.02*Math.sin(t*9),head:[lerp(.2,-.1,wow),.06,.03],L:[.16,1.02,.56],R:mix([-.16,1.02,.56],[-.55,1.62,.35],wow),FL:[.17,.06,.55],FR:[-.17,.06,.55],smile:lerp(-.1,1,w),open:wow*.75*(.8+.2*Math.sin(t*5)),brow:lerp(0,1,w),look:[.1,lerp(-.9,.8,wow)]});
      ph.position.set(.1,1.16,.64);ph.rotation.set(-.55,Math.PI,0);L.position.set(0,2.0,.5);L.intensity=w*1.2;
      const s=back(up)*.4+.0001;shop.visible=up>.01;shop.scale.setScalar(s);shop.position.set(0,lerp(1.5,2.98,ease(up))+Math.sin(t*2.4)*.03*up,lerp(.2,.45,up));shop.rotation.y=(1-up)*-1.6+Math.sin(t*1.5)*.14;
      rays.position.set(0,3.6,-1.5);rays.scale.setScalar(Math.max(.001,up));rays.rotation.z=t*.35;
      sp.forEach((p,i)=>{const a=i/14*6.28+t*.5,rr=(1.15+.28*Math.sin(t*2+i*2))*up;p.position.set(Math.cos(a)*rr,3.65+Math.sin(a)*rr*1.0,.6);p.scale.setScalar(Math.max(.001,up*(.6+.5*Math.sin(t*6+i*1.7))));p.rotation.y=t*3});
      aim(cam,mix([0,2.0,6.3],[0,2.45,8.0],seg(t,1.0,2.1)),mix([0,1.85,0],[0,2.55,0],seg(t,1.0,2.1)))}}},
()=>{ // 4. ordering on a giant phone
  const scene=new THREE.Scene(),cam=camera(34);skyDome(scene,'#1fb8ab','#8be8d4');lights(scene,{pos:[3,6,8],power:2.1,hemi:1.7,ground:0xbff5ea,ext:5});
  for(let i=0;i<16;i++){const b=sph(.25+(i%4)*.16,new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.16}),[((i*37)%70)/10-3.5,((i*53)%90)/10-3.5,-3-(i%3)],scene);b.castShadow=false}
  const ids=[0,2,1,3,4,7];const P=phone(2.3);P.position.set(0,.55,0);scene.add(P);const cells=ids.map((k,i)=>{const x=(i%2-.5)*1.0,y=1.08-Math.floor(i/2)*1.03;const g=grp([x,y+.55-.18,.28],scene);const p=product(k);p.scale.setScalar(.95);g.add(p);return{g,p,x,y:y+.37}});
  const cart=grp([0,0,0],scene);
  const hand=grp([0,0,0],scene);const sk=mat(0xe8ae84);cap(.1,.42,sk,[0,-.3,0],hand);sph(.25,sk,[.1,-.78,0],hand,[1.05,1,.6]);for(let i=0;i<3;i++)cap(.085,.12,sk,[.14+i*.13,-.58-.03*i,.06],hand,[.5,0,0]);cap(.085,.2,sk,[-.16,-.68,.06],hand,[0,0,.6]);cap(.19,.7,sk,[.2,-1.35,-.05],hand,[0,0,.15]);cap(.27,.7,0xf0523d,[.36,-2.05,-.08],hand,[0,0,.15]);tor(.25,.05,0xffc83d,[.26,-1.62,-.07],hand,[Math.PI/2,.15,0]);hand.scale.setScalar(.95);
  const ck=grp([0,1.0,.9],scene);cyl(.72,.72,.16,0x2dbd6e,[0,0,0],ck,[Math.PI/2,0,0],50);tor(.72,.06,0xffffff,[0,0,.05],ck);box(.16,.42,.12,0xffffff,[-.2,-.1,.12],ck,.05,[0,0,.78]);box(.16,.78,.12,0xffffff,[.14,.05,.12],ck,.05,[0,0,-.66]);const cf=confettiSys(scene,70,11,[0,.4,1.0]);
  let last='';const taps=[2.9,3.75],buy=5.3;
  const ui=(n,done,press)=>(x,W,H)=>{x.fillStyle='#f4fbfa';x.fillRect(0,0,W,H);x.fillStyle='#17a398';x.fillRect(0,0,W,150);x.fillStyle='#fff';fitText(x,cfg.shopShort,200,90,300,58);x.fillStyle='#ffc83d';x.beginPath();x.arc(435,84,42,0,7);x.fill();x.fillStyle='#1b1f3b';x.font='800 48px Baloo';x.textAlign='center';x.textBaseline='middle';x.fillText('০১২'[n],435,90);
    for(let i=0;i<6;i++){const a=i%2,b=Math.floor(i/2),X=22+a*240,Y=172+b*232,sel=(n>0&&i==0)||(n>1&&i==3);x.fillStyle=sel?'#fff3cf':'#fff';x.strokeStyle=sel?'#ffc83d':'#d5ebe8';x.lineWidth=sel?10:4;x.beginPath();x.roundRect(X,Y,228,218,26);x.fill();x.stroke()}
    x.fillStyle=press?'#c93a27':'#f0523d';x.beginPath();x.roundRect(40,886,432,106,53);x.fill();x.fillStyle='#fff';fitText(x,'অর্ডার দিন',256,944,380,64)};
  return{scene,cam,capY:1625,update(t,S){const n=taps.filter(a=>t>a).length,pr=t>buy&&t<buy+.22,done=t>buy+.35;const key=n+'|'+pr;if(key!==last){P.redraw(ui(n,done,pr));last=key}
      const inn=back(seg(t,.1,.8));P.rotation.y=(1-inn)*1.2+Math.sin(t*1.1)*.05;P.position.y=.55;
      cells.forEach((c,i)=>{const s=pop(t,.7+i*.13);const sel=(i==0&&n>0)?pop(t,taps[0],.3):(i==3&&n>1)?pop(t,taps[1],.3):0;c.g.scale.setScalar(s*(.82+.0*i)*(1+.16*sel));c.g.position.set(c.x,c.y,.3+.16*sel);c.p.rotation.y=Math.sin(t*1.6+i)*.45+sel*Math.PI*2*ease(t-(i?taps[1]:taps[0]))});
      const pts=[[1.6,-3.2,1.2,0],[-.34,1.12,.95,2.5],[-.34,1.12,.95,3.05],[.66,.1,.95,3.5],[.66,.1,.95,3.95],[.15,-1.52,.8,5.0],[.15,-1.52,.8,5.5],[1.8,-3.6,1.4,6.1]];let a=pts[0],b=pts[0];for(let i=0;i<pts.length-1;i++)if(t>=pts[i][3]){a=pts[i];b=pts[i+1]}const kk=b===a?0:seg(t,Math.max(a[3],b[3]-.55),b[3]-.05);const p=mix(a.slice(0,3),b.slice(0,3),t>=pts[7][3]?1:kk);const tp=[...taps,buy].reduce((m,x)=>Math.max(m,1-Math.abs(t-x)/.14),0);hand.position.set(p[0]+.05,p[1],p[2]-.18*clamp(tp));hand.rotation.set(-.35-.15*clamp(tp),0,.28);
      const cs=pop(t,buy+.45,.5);ck.scale.setScalar(cs);ck.rotation.z=Math.sin(t*3)*.06;cf(t,buy+.45);
      aim(cam,mix([.9,.3,10.3],[-.25,.1,9.9],ease(t/S.dur)),[0,.0,0])},
    overlay(x,t){pill(x,'অর্ডার সম্পন্ন!',540,1010,pop(t,buy+.6),'#2dbd6e','#fff',84)}}},
()=>{ // 5. packing in the shop
  const scene=new THREE.Scene(),cam=camera(36);scene.background=new THREE.Color(0xfff0cf);lights(scene,{pos:[3,7,6],power:2.3,hemi:1.5,ground:0xffd8a0});
  plane(12,10,planks(0xc98b56,2,2),scene);box(10,6,.2,print(0xa6e6dc,0x8fdacd,'flower',15,9),[0,3,-1.9],scene,.01);const wd=wood(0xb0703e,2,.3);const bl1=bulbs([-2.3,4.05,.2],[2.3,4.05,.2],13,.75,scene);const r=rng(5);
  for(let y=0;y<4;y++){box(5,.09,.55,wd,[0,.95+y*.78,-1.55],scene,.02);for(let i=0;i<8;i++){const p=product([3,5,0,4,1,2,6,7][(i*3+y*5)%8]);p.scale.setScalar(.95);p.position.set((i-3.5)*.56,1.27+y*.78,-1.5);p.rotation.y=(r()-.5)*.5;scene.add(p)}}
  for(const x of[-2.45,2.45])box(.1,4.4,.55,0x9c6238,[x,2.1,-1.55],scene,.02);
  const s=sign(cfg.shopShort,2.5,.55,'#f0523d','#fff',{border:'#ffc83d',size:.66,glow:.4});s.position.set(0,4.16,-1.1);scene.add(s);box(2.62,.66,.08,0xffc83d,[0,4.16,-1.16],scene,.05);
  box(4.6,.95,.95,wood(0xe8994a,2,1),[0,.47,1.0],scene,.05);box(4.75,.1,1.1,wood(0xffe2b4,2,.5),[0,1.0,1.0],scene,.04);for(let i=0;i<6;i++){box(.66,.62,.04,wood(0xf3ab5e,1,1),[(i-2.5)*.76,.47,1.48],scene,.04);sph(.045,COL.sun,[(i-2.5)*.76,.68,1.53],scene)}
  const u=uncle();u.g.position.set(0,.4,.0);scene.add(u.g);const bx=parcel(.85,.46,.6);bx.position.set(0,1.05,1.05);scene.add(bx);
  const its=[3,1,0].map((k,i)=>{const p=product(k);p.scale.setScalar(.8);scene.add(p);return{p,t0:.55+i*.95,s:i%2?1:-1}});const heart=grp([0,0,0],scene);{const sh=new THREE.Shape();sh.moveTo(0,-.35);sh.bezierCurveTo(-.55,.05,-.35,.42,0,.17);sh.bezierCurveTo(.35,.42,.55,.05,0,-.35);const g=new THREE.ExtrudeGeometry(sh,{depth:.1,bevelEnabled:true,bevelSize:.04,bevelThickness:.04,bevelSegments:4});put(g,mat(0xff4d6d,{roughness:.3}),[0,0,0],[0,0,0],1,heart)}
  return{scene,cam,update(t,S){bl1(t);const close=seg(t,3.55,4.2),joy=seg(t,4.5,4.8);bx.setOpen(1-close);
      let L=[.34,1.12,.62],R=[-.34,1.12,.62];its.forEach(o=>{const k=clamp((t-o.t0)/.85);const a=[o.s*1.15,1.36,.98],top=[o.s*.35,2.12,1.0],b=[0,1.28,1.05];const e=ease(k);const q=mix(mix(a,top,e),mix(top,b,e),e);o.p.position.set(...q);o.p.rotation.set(0,k*3*o.s,0);o.p.visible=k<1||close<.3;o.p.scale.setScalar(k>=1?.55:.8);if(k>0&&k<1){const h=[q[0]-0,q[1]-.3,q[2]-.12];if(o.s>0)L=h;else R=h}});
      if(t>3.5&&joy<1){L=mix([.55,1.7,.62],[.25,1.46,.72],close);R=mix([-.55,1.7,.62],[-.25,1.46,.72],close)}if(joy>0){L=mix(L,[.3,1.4,.6],joy);R=mix(R,[-.66,1.55,.42],joy);R[1]+=Math.sin(t*10)*.05*joy}
      u.pose({t,bob:-hopY(t,1.1)*.03,tilt:Math.sin(t*3.4)*.03,head:[.14*(1-joy),Math.sin(t*2)*.12,Math.sin(t*3.4)*.05],L,R,smile:.9,open:joy*.5,brow:.5,look:[Math.sin(t*2)*.3,-.5*(1-joy)]});
      heart.scale.setScalar(pop(t,4.35)*.75);heart.position.set(.95,2.75+Math.sin(t*3)*.05,.9);heart.rotation.y=Math.sin(t*2.5)*.4;bx.scale.set(1,1+.05*Math.sin(clamp((t-4.15)/.3)*Math.PI),1);
      aim(cam,mix([.7,2.35,8.1],[-.3,2.2,7.2],ease(t/S.dur)),[0,1.95,0])}}},
()=>{ // 6. delivery ride
  const scene=new THREE.Scene(),cam=camera(38);skyDome(scene,'#49b6f2','#d5f3ff');scene.fog=new THREE.Fog(0xd5f3ff,15,34);const r=rng(21);const sl=lights(scene,{pos:[4,8,7],power:2.8,hemi:1.5,ext:6});
  plane(5,80,print(0x737891,0x9599b2,'road',5,76),scene,[0,0,-15]);plane(60,90,0x93d67a,scene,[0,-.02,-15]);for(const s of[1,-1])box(.8,.14,80,0xf0e6d2,[s*2.85,.05,-15],scene,.04);
  const strip=grp([0,0,0],scene);for(let i=0;i<30;i++)box(.11,.01,1,0xffffff,[0,.012,8-i*2],strip,.004);const bl=city(scene,r,-32,6,4.1);const tr=[...Array(14)].map((_,i)=>{const g=tree(1.5+r()*.5,i%2?0x4fb05a:0x6cc24a);scene.add(g);return{g,s:i%2?1:-1,z:-i*2.6}});
  const cl=[cloud(scene,[-2.5,8.6,-22],1.3),cloud(scene,[2.8,9.6,-24],1.6)];
  const g=grp([0,0,.6],scene),sc=scooter();g.add(sc);const d=rider();d.g.position.set(0,.34,-.3);g.add(d.g);
  const jam=[[car(0xe94f64),-1.7,-4],[cng(),1.75,-7],[car(0xffc83d),-1.7,-10],[bus(0x3d7bff),1.7,-13]];jam.forEach(a=>scene.add(a[0]));
  const lines=[...Array(16)].map((_,i)=>{const m=box(.02,.02,1.3,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7}),[0,0,0],scene,.005);m.castShadow=false;return{m,x:(r()*2-1)*2.1,y:.3+r()*3.1,z:r()*16}});
  const pin=grp([0,3.2,-.1],scene);sph(.3,COL.coral,[0,.2,0],pin);cyl(.27,0,.5,COL.coral,[0,-.14,0],pin);sph(.13,0xffffff,[0,.22,.2],pin);
  return{scene,cam,update(t,S){const D=t*9;strip.position.z=D%2;bl.forEach(b=>{b.userData.z??=b.position.z;b.position.z=((b.userData.z+D*1+34)%38)-32});tr.forEach(o=>o.g.position.set(o.s*2.85,.1,((o.z+D+32)%38)-30));jam.forEach(([m,x,z],i)=>{m.position.set(x,0,z+t*4.6);m.w&&m.w.forEach(w=>w.rotation.x=t*5)});cl.forEach((c,i)=>c.position.x+=0);
      const sway=Math.sin(t*2.1);g.position.x=sway*.32;g.rotation.z=-Math.cos(t*2.1)*.075;g.rotation.y=Math.cos(t*2.1)*.09;g.position.y=Math.abs(Math.sin(t*11))*.018;sc.w.forEach(w=>w.rotation.x=t*24);
      const wv=seg(t,2.6,2.9)*(1-seg(t,4.1,4.4));d.pose({t,pin:false,lean:.1,head:[-.08,0,-sway*.05],L:mix([.3,1.0,.76],[.78,1.85+Math.sin(t*13)*.06,.3],wv),R:[-.3,1.0,.76],FL:[.16,.12,.44],FR:[-.16,.12,.44],smile:1,open:.3+.25*wv,brow:.4,look:[sway*.3,0]});
      lines.forEach(l=>{l.m.position.set(l.x+(l.x>0?1.15:-1.15),l.y,((l.z+t*26)%15)-10)});const ps=pop(t,.5);pin.scale.setScalar(ps*.55);pin.position.x=g.position.x;pin.position.y=3.08+hopY(t,1.3)*.09;
      aim(cam,mix([1.7,1.75,7.6],[-1.3,2.0,7.0],ease(t/S.dur)),[0,1.75,0])},
    overlay(x,t){pill(x,'আসছে আপনার অর্ডার!',540,215,pop(t,1.0),'#ff6a2b','#fff',70)}}},
()=>{ // 7. at the door
  const scene=new THREE.Scene(),cam=camera(36);skyDome(scene,'#49b6f2','#d5f3ff');lights(scene,{pos:[3.5,7,6],power:2.7,hemi:1.5});
  plane(20,20,0x93d67a,scene);plane(3.4,9,print(0xecd9b6,0xd9c299,'paver',5,13),scene,[0,.01,2]);box(8,6.5,.3,print(0xffc096,0xf5ab7e,'block',7,6),[0,3.25,-1.2],scene,.02);const bl2=bulbs([-2.2,4.5,-.7],[2.3,4.5,-.7],11,.7,scene);{const h=sign('১২',.5,.36,'#17a398','#fff',{size:.75});h.position.set(1.66,2.35,-1.02);scene.add(h);box(.58,.44,.05,0xffffff,[1.66,2.35,-1.05],scene,.03);const l=grp([-.95,2.75,-.95],scene);box(.1,.1,.2,0x3b3f4e,[0,.18,0],l,.02);cyl(.12,.09,.26,glow(0xffdf8f,1.3),[0,0,.08],l)};box(8,.5,.36,0xe58a5c,[0,.25,-1.18],scene,.02);
  box(1.95,3.25,.3,0xffffff,[.42,1.62,-1.1],scene,.05);const inside=box(1.6,2.95,.06,new THREE.MeshStandardMaterial({color:0xffe0a0,emissive:0xffc870,emissiveIntensity:.5}),[.42,1.52,-.95],scene,.02);box(2.4,.16,1.3,0xd8c4a0,[.42,.08,-.55],scene,.04);
  const dg=grp([-.38,0,-.88],scene);const dr=box(1.6,2.92,.09,wood(0x1aa79b,1,1),[.8,1.5,0],dg,.03);for(const y of[.85,2.1])box(1.15,.95,.04,0x128a80,[.8,y,.05],dg,.04);sph(.07,COL.sun,[1.42,1.45,.1],dg);
  for(const x of[-1.75]){const w=grp([x,2.35,-1.0],scene);box(1.0,1.3,.1,0xffffff,[0,0,0],w,.04);box(.82,1.12,.06,mat(0xaee5fa,{roughness:.15}),[0,0,.04],w,.03);box(.05,1.1,.05,0xffffff,[0,0,.08],w,.01);box(1.15,.24,.3,0xa0623a,[0,-.78,.15],w,.04);for(let i=0;i<6;i++)sph(.11,[0xff5d73,0xffc83d,0xffffff][i%3],[(i-2.5)*.18,-.58+(i%2)*.06,.18],w)}
  for(const s of[[-2.1,.6],[2.15,.3]]){const t=tree(1.3,0x5cc46a);t.position.set(s[0],0,s[1]);scene.add(t)}box(1.2,.03,.6,0xa0523d,[.42,.17,-.35],scene,.01);
  const m=mina(),d=rider();scene.add(m.g,d.g);const bx=parcel(.62,.46,.5);scene.add(bx);const cf=confettiSys(scene,40,4,[0,1.7,.6]);
  return{scene,cam,update(t,S){bl2(t);const op=seg(t,.7,1.15),give=seg(t,1.7,2.35);dg.rotation.y=-op*1.75;const walk=seg(t,0,.7);
      const dx=lerp(-2.1,-.84,walk);d.g.position.set(dx,0,.75);d.g.rotation.y=lerp(1.2,.72,walk);const st=Math.sin(t*16)*.16*(1-walk);
      const px=lerp(-.38,.1,give),pz=lerp(1.12,.88,give);
      const loc=(g,x,y,z)=>{g.updateMatrixWorld(true);const v=g.worldToLocal(V(x,y,z));return[v.x,v.y,v.z]};bx.position.set(lerp(dx+.45,px,walk),.9+Math.sin(t*16)*.02*(1-walk),pz);bx.rotation.y=lerp(.72,-.1,give);
      m.g.position.set(.84,.16,lerp(-.75,.25,seg(t,1.0,1.5)));m.g.rotation.y=-.5;
      const B=bx.position,bye=seg(t,2.7,3.0);const dl=mix(loc(d.g,B.x-.02,1.08,B.z+.2),[.66,1.72+Math.sin(t*14)*.08,.25],bye),dr2=mix(loc(d.g,B.x-.25,1.03,B.z-.1),[-.42,.62,.08],bye);
      d.pose({t,bob:hopY(t,3)*.05*(1-walk),head:[0,.1,.04*Math.sin(t*3)],L:dl,R:dr2,FL:[.15,.07+Math.max(0,st),.02+st],FR:[-.15,.07+Math.max(0,-st),.02-st],smile:1,open:.3+.3*bye,brow:.5,look:[.4,0]});
      const g2=seg(t,1.5,2.0);m.pose({t,bob:seg(t,2.4,2.6)*hopY(t,1.7)*.1,head:[0,-.1,-.06*Math.sin(t*3)],L:mix([.5,1.0,.3],loc(m.g,B.x+.3,1.03,B.z-.05),g2),R:mix([-.5,1.0,.3],loc(m.g,B.x+.02,1.03,B.z+.22),g2),smile:1,open:.35+.35*seg(t,1.2,1.6),brow:.9*op,look:[-.4,-.2]});if(t>2.4)bx.position.y+=hopY(t,1.7)*.1*seg(t,2.4,2.6);cf(t,2.35);
      aim(cam,mix([-.4,1.95,9.3],[.1,1.9,8.4],ease(t/S.dur)),[0,1.85,0])},
    overlay(x,t){pill(x,'পার্সেল এসে গেছে!',540,370,pop(t,1.6),'#17a398','#fff',76)}}},
()=>{ // 8. unboxing
  const scene=new THREE.Scene(),cam=camera(36);scene.background=new THREE.Color(0xffd9a8);lights(scene,{pos:[3,7,6],power:2.4,hemi:1.5,ground:0xffc890});room(scene);sofa(scene,[0,0,-1.25]);
  cyl(.95,.95,.1,wood(0xf0c48c,1.5,1.5),[0,.72,1.0],scene,[0,0,0],50);cyl(.1,.14,.7,0xa0623a,[0,.35,1.0],scene);cyl(.5,.55,.06,0xa0623a,[0,.03,1.0],scene);
  const m=mina();m.g.position.set(0,0,.0);scene.add(m.g);const bx=parcel(.95,.55,.7);bx.position.set(0,.77,1.05);scene.add(bx);const gl=new THREE.PointLight(0xffe08a,0,4);gl.position.set(0,1.5,1.2);scene.add(gl);
  const fly=[[0,-.98,2.55],[1,.98,2.6],[2,-.72,3.45],[3,.72,3.5]].map(([k,x,y],i)=>{const p=product(k);scene.add(p);return{p,x,y,i}});const cfa=[-1.05,1.05].map((x,i)=>confettiSys(scene,55,9+i*5,[x,1.5,.35]));const cf=(t,a)=>cfa.forEach(f=>f(t,a));const cf2=confettiSys(scene,70,29,[0,2.6,-.6]);
  const stars=[...Array(5)].map((_,i)=>{const sh=new THREE.Shape();for(let k=0;k<10;k++){const a=k/10*6.283+Math.PI/2,r=k%2?.1:.23;sh[k?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}const g=new THREE.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:3});return put(g,new THREE.MeshStandardMaterial({color:0xffc83d,roughness:.25,emissive:0xff9d00,emissiveIntensity:.25}),[0,0,0],[0,0,0],1,scene)});
  return{scene,cam,update(t,S){const op=seg(t,.45,.85),j=seg(t,.85,1.1);bx.setOpen(op);gl.intensity=op*5;const hop=j*hopY(t-.9,1.35)*.2;
      m.pose({t,bob:hop,y:0,sq:-.03*j*(1-hopY(t-.9,1.35)),head:[lerp(.25,-.08,j),Math.sin(t*2.4)*.1,Math.sin(t*4.2)*.06*j],L:mix([.36,1.3,.72],[.62,1.85+Math.sin(t*8.5)*.08,.3],j),R:mix([-.36,1.3,.72],[-.62,1.85+Math.cos(t*8.5)*.08,.3],j),smile:1,open:lerp(.15,.85,j),brow:1*j,look:[Math.sin(t*2)*.4,lerp(-.9,.35,j)],lid:0,tailZ:Math.sin(t*8)*.15*j});
      fly.forEach(o=>{const k=clamp((t-.85-o.i*.1)/.8),e=back(k);o.p.visible=k>0;o.p.position.set(o.x*e,lerp(1.2,o.y,e)+Math.sin(t*2.3+o.i)*.06,lerp(1.05,.7,k));o.p.scale.setScalar(Math.max(.001,1.05*ease(k*1.5)));o.p.rotation.y=(1-k)*5+Math.sin(t*1.8+o.i)*.45});cf(t,.85);cf2(t,3.3);
      stars.forEach((s,i)=>{s.scale.setScalar(pop(t,2.3+i*.16)*1.05);s.position.set((i-2)*.5,4.12-Math.abs(i-2)*.07+Math.sin(t*3+i)*.03,.5);s.rotation.y=Math.sin(t*2+i*.5)*.4});
      aim(cam,mix([.3,2.1,7.4],[-.2,2.35,8.5],seg(t,.7,2)),mix([0,1.9,0],[0,2.25,0],seg(t,.7,2)))}}},
()=>{ // 9. call to action
  const scene=new THREE.Scene(),cam=camera(36);skyDome(scene,'#37aaf0','#dff6ff');lights(scene,{pos:[3.5,8,8],power:2.7,hemi:1.55,ext:7});plane(30,30,0x93d67a,scene);plane(8,12,print(0xf0dfbe,0xddc79f,'paver',11,16),scene,[0,.01,4]);const bl3=bulbs([-2.5,3.0,.35],[2.5,3.0,.35],17,.22,scene);for(const x of[-2.15,2.15]){const g=grp([x,0,.9],scene);cyl(.24,.18,.4,0xe07a4a,[0,.2,0],g);for(let i=0;i<9;i++){const a=i*2.4;sph(.13,0x4fb05a,[Math.cos(a)*.14,.5+(i%3)*.07,Math.sin(a)*.14],g);if(i%2)sph(.07,[0xff5d73,0xffc83d,0xffffff][i%3],[Math.cos(a)*.2,.62+(i%3)*.06,Math.sin(a)*.2+.05],g)}};
  const sf=shopFront(cfg);sf.position.set(0,0,-.9);scene.add(sf);const tr=[[-3,-1.6],[3,-1.6],[-2.75,.2],[2.75,.2]].map(([x,z])=>{const t=tree(1.9);t.position.set(x,0,z);scene.add(t);return t});cloud(scene,[-2.3,7.2,-9],1.1);cloud(scene,[2.5,8.3,-10],1.3);
  for(let i=0;i<13;i++){const x=(i-6)*.5;const f=put(new THREE.ConeGeometry(.13,.26,3),[0xffc83d,0xf0523d,0x3d7bff,0xffffff][i%4],[x,4.95-.28*(1-(x/3)**2),.15],[0,0,Math.PI],[1,1,.2],scene)}
  const m=mina(),u=uncle(),d=rider();u.g.position.set(0,.34,.1);cyl(.7,.75,.34,0xffc83d,[0,.17,.1],scene,[0,0,0],44);m.g.position.set(-1.12,0,1.0);d.g.position.set(1.12,0,1.0);m.g.rotation.y=.16;d.g.rotation.y=-.16;scene.add(m.g,u.g,d.g);const bx=parcel(.5,.4,.42);d.g.add(bx);const bag=product(0);bag.scale.setScalar(.8);m.g.add(bag);const cfs=[-1.95,1.95].map((x,i)=>confettiSys(scene,60,13+i*8,[x,2.3,.5]));
  return{scene,cam,capUntil:3.75,update(t,S){bl3(t);const w=Math.sin(t*9)*.09;
      u.pose({t,bob:hopY(t,1.1)*.05,head:[0,0,Math.sin(t*3)*.06],L:mix([.6,1.72+w,.36],[.62,1.25,.42],seg(t,2.9,3.3)),R:[-.6,1.72-w,.36],smile:1,open:.45,brow:.7});
      m.pose({t,bob:hopY(t+.25,1.1)*.09,head:[0,.05,-.07+Math.sin(t*3.2)*.05],R:[-.58,1.82+w,.3],L:[.34,.66,.24],smile:1,open:.55,brow:.8});bag.position.set(.34,.4+hopY(t+.25,1.1)*.09,.26);
      d.pose({t,bob:hopY(t+.5,1.1)*.07,head:[0,-.05,.07+Math.sin(t*2.8)*.05],L:[.24,.98,.44],R:[-.24,.98,.44],smile:1,open:.35,brow:.6});bx.position.set(0,.98+hopY(t+.5,1.1)*.07,.52);
      cfs.forEach(f=>f(t,.35));const e=seg(t,0,3.4);aim(cam,mix([0,2.1,10.6],[0,1.6,11.9],e),mix([0,1.75,0],[0,1.15,0],e))},
    overlay(x,t,S){const k=pop(t,3.7,.5);if(k<=.01)return;const pu=1+.035*Math.sin(t*6);
      x.save();x.translate(540,1430);x.scale(k,k);x.translate(-540,-1430);
      x.shadowColor='rgba(20,10,40,.4)';x.shadowBlur=40;x.shadowOffsetY=14;x.fillStyle='#fff';x.beginPath();x.roundRect(110,1305,860,250,60);x.fill();x.shadowColor='transparent';
      x.fillStyle='#17a398';fitText(x,cfg.tagline,540,1367,760,62);x.fillStyle='#1b1f3b';fitText(x,cfg.phone,540,1481,760,112);x.restore();
      pill(x,cfg.cta,540,1655,pop(t,4.2)*pu,'#f0523d','#fff',82)}}},
];
return defs.map((f,i)=>only!==null&&+only!==i?null:f())}
