// Film look: ambient occlusion, depth of field, bloom, grade
import * as THREE from 'three';
const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const tri=new THREE.Mesh(new THREE.PlaneGeometry(2,2));const oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);tri.frustumCulled=false;
const pass=(R,m,t)=>{tri.material=m;R.setRenderTarget(t);R.render(tri,oc)};
const LIN='uniform float near,far;float lin(float d){return near*far/(far-d*(far-near));}';
export class Post{
  constructor(R,W,H){this.R=R;const o={type:THREE.HalfFloatType};this.a=new THREE.WebGLRenderTarget(W,H,{...o,samples:4});this.a.depthTexture=new THREE.DepthTexture(W,H,THREE.UnsignedIntType);
    this.ao=new THREE.WebGLRenderTarget(W/2,H/2);this.b1=new THREE.WebGLRenderTarget(W/4,H/4,o);this.b2=new THREE.WebGLRenderTarget(W/4,H/4,o);
    const mk=(u,f,x={})=>new THREE.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:f,depthTest:false,depthWrite:false,toneMapped:false,...x});const D={value:this.a.depthTexture},n={value:.1},fr={value:120};this.n=n;this.fr=fr;this.tf={value:new THREE.Vector2()};
    this.mAO=mk({d:D,near:n,far:fr,tf:this.tf},`varying vec2 v;uniform sampler2D d;uniform vec2 tf;${LIN}
      vec3 P(vec2 u){float z=lin(texture2D(d,u).x);return vec3((u*2.-1.)*tf*z,-z);}
      void main(){vec3 p=P(v);if(-p.z>40.){gl_FragColor=vec4(1.);return;}vec2 e=vec2(1./540.,1./960.);
        vec3 r=P(v+vec2(e.x,0.))-p,l=p-P(v-vec2(e.x,0.)),t=P(v+vec2(0.,e.y))-p,b=p-P(v-vec2(0.,e.y));
        vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));
        float a=0.,R0=.42,ph=6.2831*fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))));
        for(int i=0;i<9;i++){float k=(float(i)+.5)/9.,an=ph+float(i)*2.4;vec2 o=vec2(cos(an),sin(an))*k*R0/(tf*-p.z)*.5;vec3 q=P(v+o)-p;float L=length(q);a+=max(0.,dot(q/L,n)-.12)*smoothstep(R0*1.5,R0*.3,L);}
        gl_FragColor=vec4(vec3(clamp(1.-a/9.*2.3,0.,1.)),1.);}`);
    this.mB=mk({t:{value:null}},'varying vec2 v;uniform sampler2D t;void main(){vec3 c=texture2D(t,v).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(min(c,vec3(3.))*smoothstep(1.15,2.2,l),1.);}');
    this.mG=mk({t:{value:null},s:{value:new THREE.Vector2()}},'varying vec2 v;uniform sampler2D t;uniform vec2 s;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-8;i<=8;i++){float g=exp(-float(i*i)/26.);c+=texture2D(t,v+s*float(i)*1.5).rgb*g;w+=g;}gl_FragColor=vec4(c/w,1.);}');
    this.foc={value:8};this.blur={value:1};
    this.mC=mk({t:{value:this.a.texture},d:D,ao:{value:this.ao.texture},bl:{value:this.b1.texture},near:n,far:fr,foc:this.foc,blur:this.blur},`varying vec2 v;uniform sampler2D t,d,ao,bl;uniform float foc,blur;${LIN}
      float coc(float z){return clamp((z-foc-1.1)/(z+2.)*2.1,0.,1.)*9.*blur;}
      void main(){vec2 px=vec2(1./1080.,1./1920.);float z=lin(texture2D(d,v).x),c0=coc(z);vec3 c=texture2D(t,v).rgb;
        if(c0>.6){float w=1.;for(int i=0;i<18;i++){float k=sqrt((float(i)+.5)/18.)*c0,a=float(i)*2.39996;vec2 u=v+vec2(cos(a),sin(a))*k*px;float cs=coc(lin(texture2D(d,u).x));float g=smoothstep(k-2.,k+.5,cs+.01);vec3 s=texture2D(t,u).rgb;c+=s*g;w+=g;}c/=w;}
        float A=0.;for(int x=-1;x<=2;x++)for(int y=-1;y<=2;y++)A+=texture2D(ao,v+(vec2(x,y)-.5)*px*2.).r;A/=16.;
        vec3 tint=mix(vec3(.5,.27,.3),vec3(1.),A);c*=mix(tint,vec3(1.),smoothstep(14.,30.,z));c+=texture2D(bl,v).rgb*.14;
        float l=dot(c,vec3(.25,.6,.15));c=max(vec3(0.),mix(vec3(l),c,1.12));gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,{toneMapped:true});}
  render(sc,cam,foc,blur=1){const R=this.R;this.n.value=cam.near;this.fr.value=cam.far;const h=Math.tan(cam.fov*Math.PI/360);this.tf.value.set(h*cam.aspect,h);this.foc.value=foc;this.blur.value=blur;
    R.setRenderTarget(this.a);R.render(sc,cam);pass(R,this.mAO,this.ao);this.mB.uniforms.t.value=this.a.texture;pass(R,this.mB,this.b1);
    const g=this.mG.uniforms;for(let k=1;k<=2;k++){g.t.value=this.b1.texture;g.s.value.set(k/270,0);pass(R,this.mG,this.b2);g.t.value=this.b2.texture;g.s.value.set(0,k/480);pass(R,this.mG,this.b1)}
    pass(R,this.mC,null)}
}
