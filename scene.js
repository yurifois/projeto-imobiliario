import { createWalker } from './walk.js';
import * as T from './assets/vendor/three.module.min.js';
import { HOUSE, UPPER, GROUND_FURNISHINGS } from './model.js';
import { HDRLoader } from './assets/vendor/HDRLoader.js';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const smooth=(a,b,x)=>{const q=clamp((x-a)/(b-a));return q*q*(3-2*q)};
const mix=(a,b,t)=>a+(b-a)*t;

function texture(kind){
 const c=document.createElement('canvas');c.width=512;c.height=512;const ctx=c.getContext('2d');let s=51;
 const rand=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
 ctx.fillStyle=kind==='wood'?'#ad7950':'#c4c2b6';ctx.fillRect(0,0,512,512);
 if(kind==='wood'){
  for(let i=0;i<1600;i++){ctx.strokeStyle=`rgba(${rand()>.5?'67,31,14':'234,196,137'},${rand()*.2})`;ctx.lineWidth=rand()*2;ctx.beginPath();const y=rand()*512;ctx.moveTo(0,y);ctx.bezierCurveTo(150,y+rand()*8,300,y-rand()*8,512,y+rand()*12);ctx.stroke()}
  for(let y=0;y<512;y+=64){ctx.fillStyle='#51332355';ctx.fillRect(0,y,512,2)}
 }else{
  for(let i=0;i<40000;i++){const v=Math.floor(120+rand()*115);ctx.fillStyle=`rgba(${v},${v},${v-8},.1)`;ctx.fillRect(rand()*512,rand()*512,rand()*3+1,rand()*3+1)}
  ctx.strokeStyle='#6f75671a';ctx.lineWidth=1;for(let y=0;y<512;y+=128){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(512,y);ctx.stroke()}
 }
 const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;tex.repeat.set(kind==='wood'?2:2,kind==='wood'?2:2);tex.anisotropy=4;return tex;
}

export function createHouseView(container,{dark=false,staticFinal=false,reduced=false,tour=false}={}){
 let renderer;
 try{renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'})}catch(err){container.dataset.fallback='webgl';return null}
 renderer.setPixelRatio(Math.min(devicePixelRatio,tour?1.48:1.7));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.95;
 renderer.shadowMap.autoUpdate=!staticFinal;
 renderer.shadowMap.needsUpdate=true;
 renderer.transmissionResolutionScale=tour?.75:.84;
 renderer.setClearColor(dark?0x17201e:0xf3f2ed,0);container.append(renderer.domElement);
 const scene=new T.Scene();const camera=new T.PerspectiveCamera(tour?65:35,1,tour?.045:.1,180);
 if(tour){
  const sky=new T.Mesh(new T.SphereGeometry(105,32,16),new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,
   vertexShader:'varying vec3 vSky; void main(){vSky=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec3 vSky; void main(){vec3 dir=normalize(vSky);float blend=smoothstep(-.06,.65,dir.y);gl_FragColor=vec4(mix(vec3(.86,.89,.85),vec3(.40,.64,.80),blend),1.);}'
  }));
  scene.add(sky);
 }
 const pmrem=new T.PMREMGenerator(renderer);let environment;
 new HDRLoader().load('assets/pbr/venice_sunset-hdri.hdr',hdr=>{hdr.mapping=T.EquirectangularReflectionMapping;environment=pmrem.fromEquirectangular(hdr);scene.environment=environment.texture;scene.environmentIntensity=.65;hdr.dispose();pmrem.dispose();container.dataset.lighting='hdr';},undefined,()=>{container.dataset.lighting='fallback'});
 const hemi=new T.HemisphereLight(0xf3f5e5,0x778576,2.7);scene.add(hemi);
 const sun=new T.DirectionalLight(0xffeed7,4);sun.position.set(-9,17,9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-20,right:20,top:20,bottom:-20,near:1,far:65});sun.shadow.bias=-.001;sun.shadow.normalBias=.025;sun.shadow.radius=4;scene.add(sun);
 const fill=new T.DirectionalLight(0xaac6dc,1.5);fill.position.set(8,10,-10);scene.add(fill);
 const house=new T.Group();scene.add(house);
 const loader=new T.TextureLoader();
 function photo(path,color=false,repeat=1){const t=loader.load(path);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeat,repeat);t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());if(color)t.colorSpace=T.SRGBColorSpace;return t}
 const concreteMap=photo('assets/pbr/concrete_layers_02-Diffuse.jpg',true),woodMap=photo('assets/pbr/brown_planks_03-Diffuse.jpg',true);
 const concreteNormal=photo('assets/pbr/concrete_layers_02-nor_gl.jpg'),woodNormal=photo('assets/pbr/brown_planks_03-nor_gl.jpg');
 const concreteRough=photo('assets/pbr/concrete_layers_02-Rough.jpg'),woodRough=photo('assets/pbr/brown_planks_03-Rough.jpg');
 const concrete=new T.MeshStandardMaterial({color:0xe8e7e2,map:concreteMap,normalMap:concreteNormal,normalScale:new T.Vector2(.34,.34),roughnessMap:concreteRough,roughness:.92});
 const raw=new T.Color(0xbfc0b8),finish=new T.Color(0xf3f1ec);
 const wood=new T.MeshStandardMaterial({map:woodMap,color:0xf6e7d0,normalMap:woodNormal,normalScale:new T.Vector2(.2,.2),roughnessMap:woodRough,roughness:.72});
 const frame=new T.MeshStandardMaterial({color:0x2a312d,roughness:.52,metalness:.35});
 const stone=new T.MeshStandardMaterial({color:0xf0ede0,roughness:.84,map:concreteMap,normalMap:concreteNormal,normalScale:new T.Vector2(.08,.08)});
 const glassMat=new T.MeshPhysicalMaterial({color:0xd7e5dd,transmission:.92,thickness:.035,ior:1.5,roughness:.055,metalness:0,envMapIntensity:1.1,transparent:true,opacity:1});
 const soil=new T.MeshStandardMaterial({color:0x989b86,roughness:1});
 const grass=new T.MeshStandardMaterial({color:0x819372,roughness:1});
 const foundation=new T.Group(),structure=new T.Group(),walls=new T.Group(),roof=new T.Group(),glazing=new T.Group(),details=new T.Group(),landscape=new T.Group(),furniture=new T.Group(),drawing=new T.Group();
 const stair=new T.Group(), garageCanopy=new T.Group(), upper=new T.Group(), upperCover=new T.Group();
 const terrace=new T.Group(), terraceFinish=new T.Group(), upperGlazing=new T.Group(), upperFurniture=new T.Group();
 house.add(foundation,structure,walls,roof,glazing,details,landscape,furniture,drawing,stair,garageCanopy,upper,upperCover,terrace,terraceFinish);
 upper.add(upperGlazing,upperFurniture);
 function box(parent,w,h,d,x,y,z,mat=concrete){const geo=new T.BoxGeometry(w,h,d),uv=geo.attributes.uv,pos=geo.attributes.position,normal=geo.attributes.normal;for(let i=0;i<uv.count;i++){const nx=Math.abs(normal.getX(i)),ny=Math.abs(normal.getY(i));uv.setXY(i,(nx>.5?pos.getZ(i)+z:pos.getX(i)+x)*.45,(ny>.5?pos.getZ(i)+z:pos.getY(i)+y)*.45)}const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
 function line(parent,points,color=0x8b9e7c,opacity=1){const mat=new T.LineBasicMaterial({color,transparent:opacity<1,opacity});const m=new T.Line(new T.BufferGeometry().setFromPoints(points.map(v=>new T.Vector3(...v))),mat);parent.add(m);return m}
 const site=box(house,24,.08,23,0,-.55,0,soil);site.castShadow=false;
 if(tour){
  const distantGround=box(house,155,.12,155,0,-.67,0,new T.MeshStandardMaterial({color:0x748458,roughness:1}));
  distantGround.castShadow=false;
  const lamps=[
   [2.2,2.8,-1.2],[4.3,2.85,-4.6],[-5.7,2.83,-3.5],
   [-5,6.03,-3.85],[-.7,6.04,-4.65],[2.56,6.02,-4.1],[-.58,5.94,.52],[-7.02,2.79,.03],[-.78,2.79,-4.64]
  ];
  for(const [x,y,z] of lamps){
   const lamp=new T.PointLight(0xffdeae,10,5.1,2);
   lamp.position.set(x,y,z);
   scene.add(lamp);
  }
 }
 const grassMap=photo('assets/pbr/grass_ground-Diffuse.jpg',true,.8),grassNormal=photo('assets/pbr/grass_ground-nor_gl.jpg',false,.8);
 soil.map=grassMap;soil.normalMap=grassNormal;soil.normalScale=new T.Vector2(.35,.35);
 const shadowPlane=new T.Mesh(new T.PlaneGeometry(200,200),new T.ShadowMaterial({opacity:dark?.12:.1}));shadowPlane.rotation.x=-Math.PI/2;shadowPlane.position.y=-.701;shadowPlane.receiveShadow=true;scene.add(shadowPlane);
 // Dois volumes; as mesmas dimensões na planta e em todas as etapas.
 for(const v of HOUSE.volumes){
  box(foundation,v.w,.24,v.d,v.x,-.06,v.z,concrete);
  box(foundation,v.w,.16,.3,v.x,-.28,v.z-v.d/2,concrete);box(foundation,v.w,.16,.3,v.x,-.28,v.z+v.d/2,concrete);
  box(foundation,.3,.16,v.d,v.x-v.w/2,-.28,v.z,concrete);box(foundation,.3,.16,v.d,v.x+v.w/2,-.28,v.z,concrete);
  const pts=[[v.x-v.w/2,.2,v.z-v.d/2],[v.x+v.w/2,.2,v.z-v.d/2],[v.x+v.w/2,.2,v.z+v.d/2],[v.x-v.w/2,.2,v.z+v.d/2],[v.x-v.w/2,.2,v.z-v.d/2]];line(drawing,pts,0xc4d3ab);
  box(details,v.w-.2,.035,v.d-.2,v.x,.085,v.z,stone);
 }
 HOUSE.walls.forEach(v=>{
  const h=v.h??(v.low?1:HOUSE.height);box(walls,v.w,h,v.d,v.x,(v.bottom??.12)+h/2,v.z,concrete);
  line(drawing,[[v.x-v.w/2,.21,v.z-v.d/2],[v.x+v.w/2,.21,v.z+v.d/2]],0xb4c89c);
 });
 // Door lintels preserve circulation openings in the plan.
 for(const v of HOUSE.doors)box(walls,v.axis==='x'?v.w:.12,.95,v.axis==='z'?v.w:.12,v.x,2.845,v.z,concrete);
 HOUSE.columns.forEach(([x,z])=>{box(structure,.22,3.3,.22,x,1.73,z,concrete);box(foundation,.7,.3,.7,x,-.33,z,concrete)});
 box(structure,16.2,.28,.24,0,3.31,-6);box(structure,16.2,.28,.24,0,3.31,1);box(structure,.24,.28,12.2,-8,3.31,0);box(structure,.24,.28,5,-2,3.31,3.5);box(structure,6,.28,.24,-5,3.31,6);
 function addWindow(group,v){
  const h=v.h??2.95,bottom=v.bottom??.145;box(group,v.w,h,v.d,v.x,bottom+h/2,v.z,glassMat);
  const horizontal=v.w>v.d;const length=horizontal?v.w:v.d;
  for(let i=0;i<=Math.ceil(length/1.5);i++){
   const a=-length/2+length*i/Math.ceil(length/1.5);
   box(group,.055,h+.08,.055,v.x+(horizontal?a:0),bottom+h/2,v.z+(horizontal?0:a),frame);
  }
  box(group,horizontal?length:.07,.065,horizontal?.07:length,v.x,bottom,v.z,frame);box(group,horizontal?length:.07,.065,horizontal?.07:length,v.x,bottom+h,v.z,frame);
 }
 HOUSE.glass.forEach(pane=>addWindow(glazing,pane));
 for(const entry of [HOUSE.entrance,HOUSE.stairEntrance]){
  box(walls,entry.w,.22,.16,entry.x,3.21,entry.z,concrete);
  box(glazing,entry.w,.045,.08,entry.x,.15,entry.z,frame);
 }

 // Timber panels: rear service band and private-wing brise-soleil.
 for(let i=0;i<33;i++)box(details,.07,2.95,.10,.1+i*.24,1.61,-5.88,wood);
 for(let i=0;i<8;i++)box(details,.08,3.05,.12,-7.6+i*.24,1.65,6.12,wood);
 for(const v of HOUSE.doors){const hinge=new T.Group();hinge.position.set(v.x,.12,v.z-v.w/2);details.add(hinge);box(hinge,.04,2.2,v.w,0,1.1,v.w/2,wood);hinge.rotation.y=v.axis==='z'?-Math.PI/3:Math.PI/6}
 // Terrace, stepping stones and pool share the same coordinates as the plan.
 box(details,10.3,.18,5.5,3.15,-.05,3.8,stone);
 const grout=new T.MeshStandardMaterial({color:0x9c9b8e,roughness:1});
 for(let i=0;i<11;i++)box(details,.009,.003,5.5,-1.9+i*1.02,.042,3.8,grout);
 for(let i=0;i<6;i++)box(details,10.3,.003,.009,3.15,.042,1.1+i*1.08,grout);
 const warmLight=new T.MeshStandardMaterial({color:0xffe1aa,emissive:0xffc875,emissiveIntensity:1.5,roughness:.5});
 for(let i=0;i<5;i++){const light=new T.Mesh(new T.CylinderGeometry(.055,.055,.025,12),warmLight);light.position.set(-1+i*1.9,3.36,.55);roof.add(light)}
 for(let i=0;i<5;i++)box(details,1.2,.08,.65,6.4,.01,7.5+i*.95,stone);
 const p=HOUSE.pool;box(landscape,p.w+.3,.18,p.d+.3,p.x,.04,p.z,stone);box(landscape,p.w,.12,p.d,p.x,.142,p.z,new T.MeshStandardMaterial({color:0x205a50,roughness:.3}));
 const waterUniforms={time:{value:0},pointer:{value:new T.Vector2(.5,.5)},rippleAt:{value:-100}};
 const waterMaterial=new T.MeshPhysicalMaterial({color:0x4c8d80,roughness:.1,metalness:.08,transmission:.25,thickness:.32,ior:1.333,envMapIntensity:1.3});
 waterMaterial.onBeforeCompile=shader=>{Object.assign(shader.uniforms,waterUniforms);shader.vertexShader='varying vec2 vWaterUv;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvWaterUv=uv;');shader.fragmentShader='uniform float time;uniform vec2 pointer;uniform float rippleAt;varying vec2 vWaterUv;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nfloat age=time-rippleAt;float d=length((vWaterUv-pointer)*vec2(2.6,1.));float r=sin(d*65.-age*8.)*exp(-d*3.)*exp(-max(age,0.)*.8)*step(0.,age);normal=normalize(normal+vec3(sin(vWaterUv.x*90.+time*.6)*.055+r*.07,cos(vWaterUv.y*65.-time*.5)*.06,0.));')};
 const water=new T.Mesh(new T.PlaneGeometry(p.w-.05,p.d-.05),waterMaterial);water.rotation.x=-Math.PI/2;water.position.set(p.x,.212,p.z);landscape.add(water);
 // Furniture remains inside the rooms of the canonical floor plan.
 const fabric=new T.MeshStandardMaterial({color:0xd6d0b7,roughness:1});
 const chrome=new T.MeshStandardMaterial({color:0xa5a9aa,metalness:.76,roughness:.27});

 function garagePlan(){
  const {x,z,w,d}=HOUSE.garage;
  box(foundation,w,.19,d,x,-.055,z,concrete);
  box(structure,.2,2.72,.2,x+w/2-.15,1.39,z+d/2-.14,frame);
  box(structure,.2,2.72,.2,x-w/2+.15,1.39,z+d/2-.14,frame);
  box(walls,w,2.65,.18,x,1.4,z-d/2,concrete);
  box(garageCanopy,w+.23,.22,d+.25,x,2.79,z,concrete);
  box(details,w-.12,.04,d-.15,x,.055,z,stone);
  box(details,w-.12,.09,9.3,x,-.06,5.02,stone);
  for(let row=0;row<18;row++){
   box(details,w-.14,.006,.017,x,-.012,.48+row*.5,grout);
  }
  line(drawing,[[x-w/2,.2,z-d/2],[x+w/2,.2,z-d/2],[x+w/2,.2,z+d/2],[x-w/2,.2,z+d/2],[x-w/2,.2,z-d/2]],0xc4d3ab);
 }
 garagePlan();

 // A laje deixa o vão livre para a escada e sustenta o terraço em L.
 const opening = UPPER.stair;
 const left=opening.x-opening.w/2, right=opening.x+opening.w/2;
 const rear=opening.z-opening.d/2, front=opening.z+opening.d/2;
 function deckSection(x0,x1,z0,z1){
  box(roof,x1-x0,.25,z1-z0,(x0+x1)/2,3.55,(z0+z1)/2,concrete);
 }
 deckSection(-8.5,left,-6.5,1.5);
 deckSection(right,8.5,-6.5,1.5);
 deckSection(left,right,-6.5,rear);
 deckSection(left,right,front,1.5);
 deckSection(-8.5,-1.5,1.5,6.5);
 box(roof,16.7,.045,.36,0,3.403,1.18,wood);
 box(roof,.36,.045,4.9,-1.69,3.403,3.93,wood);
 for(let i=0;i<14;i++)box(terraceFinish,.015,.006,7.5,-.05+i*.6,.003,-2.48,grout);
 for(let i=0;i<13;i++)box(terraceFinish,8.45,.006,.015,4.11,.003,-6.3+i*.59,grout);

 const stepCount=20;
 const firstStep=.12, rise=(UPPER.base-firstStep)/stepCount, tread=opening.d/stepCount;
 for(let i=0;i<stepCount;i++){
  const h=rise*(i+1);
  box(stair,opening.w-.16,h,tread+.002,opening.x,firstStep+h/2,front-(i+.5)*tread,wood);
 }
 for(const sign of [-1,1]){
  const x=opening.x+sign*(opening.w*.5-.035);
  for(let i=0;i<stepCount;i+=3){
   box(stair,.027,.88,.027,x,firstStep+rise*(i+1)+.44,front-(i+.5)*tread,frame);
  }
  const rail=box(stair,.036,.036,Math.hypot(opening.d,UPPER.base-firstStep),x,2.77,opening.z,frame);
  rail.rotation.x=Math.atan2(UPPER.base-firstStep,opening.d);
 }

 const upperBase=UPPER.base;
 upper.position.y=upperBase;
 upperCover.position.y=upperBase;
 terrace.position.y=upperBase;
 terraceFinish.position.y=upperBase;
 for(const wall of UPPER.walls){
  box(upper,wall.w,UPPER.height,wall.d,wall.x,UPPER.height/2,wall.z,concrete);
 }
 for(const pane of UPPER.glass){
  const isHorizontal=pane.w>pane.d;
  const thickness=.17;
  if(pane.bottom>0)box(upper,isHorizontal?pane.w:thickness,pane.bottom,isHorizontal?thickness:pane.d,pane.x,pane.bottom/2,pane.z,concrete);
  const lintel=UPPER.height-pane.bottom-pane.h;
  if(lintel>.001)box(upper,isHorizontal?pane.w:thickness,lintel,isHorizontal?thickness:pane.d,pane.x,UPPER.height-lintel/2,pane.z,concrete);
  addWindow(upperGlazing,pane);
 }
 for(const door of UPPER.doorways){box(upper,door.w,.39,door.d,door.x,2.455,door.z,concrete)}
 const roomVolume=UPPER.enclosure;
 box(upperCover,roomVolume.w+.54,.22,roomVolume.d+.49,roomVolume.x,2.72,roomVolume.z,concrete);
 box(upperCover,roomVolume.w+.3,.035,roomVolume.d+.28,roomVolume.x,2.594,roomVolume.z,wood);
 const protectedHall=UPPER.stairHall;
 const hallRoofFront=protectedHall.z+protectedHall.d/2+.17;
 const mainRoofFront=roomVolume.z+(roomVolume.d+.49)/2;
 box(upperCover,protectedHall.w+.32,.22,hallRoofFront-mainRoofFront,protectedHall.x,2.72,(hallRoofFront+mainRoofFront)/2,concrete);
 box(upperCover,protectedHall.w+.18,.055,protectedHall.d,protectedHall.x,2.593,protectedHall.z,wood);
 const terraceDoor=UPPER.terraceDoor;
 if(!tour){
  addWindow(upperGlazing,{...terraceDoor,w:.046,bottom:.035,h:2.225});
 }else{
  addWindow(upperGlazing,{...terraceDoor,w:.046,z:terraceDoor.z-terraceDoor.d,bottom:.035,h:2.225});
 }
 for(const x of [left+.035,right-.035]){
  box(upper,.04,.045,opening.d,x,1.03,opening.z,frame);
  for(let i=0;i<7;i++)box(upper,.032,1.03,.032,x,.515,rear+.09+i*.55,frame);
 }
 for(const z of [front-.04])box(upper,opening.w,.045,.04,opening.x,1.03,z,frame);

 for(let i=1;i<UPPER.edge.length;i++){
  const [x1,z1]=UPPER.edge[i-1], [x2,z2]=UPPER.edge[i];
  const horizontal=z1===z2;
  const x=(x1+x2)/2, z=(z1+z2)/2;
  const w=horizontal?Math.abs(x2-x1):.17, d=horizontal?.17:Math.abs(z2-z1);
  box(terrace,w,.9,d,x,.45,z,concrete);
  box(terrace,w+.025,.05,d+.025,x,.925,z,stone);
 }
 const planterSoil=new T.MeshStandardMaterial({color:0x493a29,roughness:1});
 for(const planter of UPPER.planters){
  const {x,z,w,d}=planter;
  box(terrace,w,.51,d,x,.255,z,concrete);
  box(terrace,w-.08,.025,d-.08,x,.516,z,planterSoil);
 }

 const ceramic=new T.MeshPhysicalMaterial({color:0xf1ece0,roughness:.18,clearcoat:.45});
 const linenDark=new T.MeshStandardMaterial({color:0xa9977e,roughness:.96});
 const rug=new T.MeshStandardMaterial({color:0x977d5e,roughness:.98,bumpMap:woodMap,bumpScale:.012});
 const bathroomTile=new T.MeshStandardMaterial({color:0xd7cbb7,roughness:.64,normalMap:concreteNormal,normalScale:new T.Vector2(.2,.2)});
 const mirror=new T.MeshStandardMaterial({color:0xcdd9d6,metalness:.96,roughness:.09});
 const plantGreen=new T.MeshStandardMaterial({color:0x356047,roughness:.77});
 const porcelainShade=new T.MeshStandardMaterial({color:0x8c9b91,roughness:.31});
 function upholsteredBox(group,w,h,d,x,y,z,material){
  const radius=Math.min(.085,w/4,d/4);
  const left=-w/2, right=w/2, bottom=-d/2, top=d/2;
  const shape=new T.Shape();
  shape.moveTo(left+radius,bottom);
  shape.lineTo(right-radius,bottom);
  shape.quadraticCurveTo(right,bottom,right,bottom+radius);
  shape.lineTo(right,top-radius);
  shape.quadraticCurveTo(right,top,right-radius,top);
  shape.lineTo(left+radius,top);
  shape.quadraticCurveTo(left,top,left,top-radius);
  shape.lineTo(left,bottom+radius);
  shape.quadraticCurveTo(left,bottom,left+radius,bottom);
  const bevel=Math.min(.025,h*.22);
  const geometry=new T.ExtrudeGeometry(shape,{
   depth:h-2*bevel,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,
   bevelSegments:3,curveSegments:5,steps:1
  });
  geometry.rotateX(-Math.PI/2);
  const piece=new T.Mesh(geometry,material);
  piece.position.set(x,y-h/2+bevel,z);
  piece.castShadow=true;
  piece.receiveShadow=true;
  group.add(piece);
  return piece;
 }
 function oval(group,radius,x,y,z,scales,material){
  const piece=new T.Mesh(new T.SphereGeometry(radius,20,12),material);
  piece.position.set(x,y,z);
  piece.scale.set(...scales);
  piece.castShadow=true;
  piece.receiveShadow=true;
  group.add(piece);
  return piece;
 }
 function cylinder(group,top,bottom,height,x,y,z,material){
  const piece=new T.Mesh(new T.CylinderGeometry(top,bottom,height,24),material);
  piece.position.set(x,y,z);
  piece.castShadow=true;
  piece.receiveShadow=true;
  group.add(piece);
  return piece;
 }
 function pottedPlant(group,x,y,z,size){
  cylinder(group,.2*size,.14*size,.32*size,x,y+.16*size,z,ceramic);
  for(let i=0;i<7;i++){
   const a=i*2.39996;
   const leaf=oval(group,1,x+Math.cos(a)*.16*size,y+(.5+i*.055)*size,z+Math.sin(a)*.16*size,[.082*size,.24*size,.024*size],plantGreen);
   leaf.rotation.set(Math.cos(a)*.58,a,Math.sin(a)*.58);
  }
 }
 // Suíte: cama queen, circulação dos dois lados, banco e espaço de leitura.
 box(upperFurniture,3.1,.015,3.33,-5.02,.018,-4.27,rug);
 box(upperFurniture,1.68,.29,2.08,-5.02,.22,-4.48,wood);
 upholsteredBox(upperFurniture,1.63,.235,2.01,-5.02,.461,-4.48,fabric);
 upholsteredBox(upperFurniture,1.61,.05,1.17,-5.02,.595,-4.1,fabric);
 upholsteredBox(upperFurniture,1.67,.045,.55,-5.02,.64,-3.78,linenDark);
 box(upperFurniture,2.42,.98,.09,-5.02,.58,-5.56,wood);
 for(let i=0;i<23;i++)box(upperFurniture,.026,.91,.027,-6.15+i*.1,.58,-5.503,wood);
 for(const sign of [-1,1]){
  const x=-5.02+sign*.425;
  upholsteredBox(upperFurniture,.69,.135,.37,x,.648,-5.17,fabric).rotation.z=sign*.04;
  upholsteredBox(upperFurniture,.43,.14,.28,x,.693,-4.92,linenDark).rotation.x=-.17;
  const table=-5.02+sign*1.23;
  box(upperFurniture,.48,.46,.39,table,.25,-5.12,wood);
  cylinder(upperFurniture,.042,.07,.27,table,.59,-5.12,frame);
  cylinder(upperFurniture,.09,.17,.2,table,.78,-5.12,warmLight);
 }
 box(upperFurniture,1.36,.12,.42,-5.02,.42,-3.01,linenDark);
 for(const x of [-5.56,-4.48])box(upperFurniture,.055,.41,.37,x,.207,-3.01,wood);
 box(upperFurniture,1.45,.07,.48,-6.4,.78,-1.67,wood);
 box(upperFurniture,.07,.75,.46,-6.96,.39,-1.67,wood);
 box(upperFurniture,.07,.75,.46,-5.84,.39,-1.67,wood);
 pottedPlant(upperFurniture,-7.03,0,-2.48,1.25);
 const artPaper=new T.MeshStandardMaterial({color:0xe6d8c2,roughness:.94});
 const artTerracotta=new T.MeshStandardMaterial({color:0x99705a,roughness:.9});
 for(const z of [-3.85,-3.06]){
  box(upperFurniture,.055,1.02,.67,-7.385,1.55,z,wood);
  box(upperFurniture,.012,.95,.60,-7.35,1.55,z,artPaper);
  oval(upperFurniture,1,-7.337,1.56,z-.023,[.008,.31,.147],artTerracotta);
 }
 for(const edge of [-7,-3.66]){
  for(let i=0;i<7;i++){
   const drape=box(upperFurniture,.048,2.35,.055,edge+(edge<-6?i:-i)*.057,1.19,-1.045,linenDark);
   drape.rotation.y=(i%2?.12:-.12);
  }
 }
 // Closet com prateleiras, gavetas, cabideiro e roupas visíveis.
 for(const x of [-1.79,.31]){
  box(upperFurniture,.09,2.3,1.8,x,1.15,-4.91,wood);
  for(const y of [.12,1.42,1.92,2.25])box(upperFurniture,.58,.045,1.78,x+(x<0?.27:-.27),y,-4.91,wood);
 }
 for(let i=0;i<6;i++){
  const coat=new T.MeshStandardMaterial({color:[0xb09883,0xe4dbcc,0x5d6c69,0x807564,0xc5b7a3,0x858e91][i],roughness:.97});
  box(upperFurniture,.4,.64,.066,-1.49,1.02,-4.3-i*.205,coat);
  box(upperFurniture,.42,.12,.078,-1.49,1.33,-4.3-i*.205,coat);
 }
 for(let i=0;i<4;i++)box(upperFurniture,.49,.065,.32,.11,1.5+i*.077,-5.34,i%2?fabric:linenDark);
 box(upperFurniture,.05,.05,1.52,-1.49,1.415,-4.92,chrome);
 box(upperFurniture,.73,.62,.44,-.56,.32,-5.64,wood);
 box(upperFurniture,.65,1.03,.025,-.56,1.23,-5.861,mirror);

 // Banheiro: hidro oval com cuba vazada, vaso, bancada e box.
 box(upperFurniture,2.77,.023,4.87,2.125,.016,-3.425,bathroomTile);
 for(let i=0;i<8;i++)box(upperFurniture,2.76,.007,.014,2.125,.031,-1.2-i*.62,grout);
 const basinProfile=[
  [.04,.07],[.46,.07],[.58,.14],[.66,.26],[.69,.48],[.69,.55],[.63,.57],[.60,.52],[.57,.38],[.47,.23],[.06,.20]
 ].map(([r,y])=>new T.Vector2(r,y));
 const hydro=new T.Mesh(new T.LatheGeometry(basinProfile,64),ceramic);
 hydro.scale.set(1.24,1,.76);
 hydro.position.set(1.9,.025,-5.04);
 hydro.castShadow=true;
 hydro.receiveShadow=true;
 upperFurniture.add(hydro);
 cylinder(upperFurniture,.55,.55,.011,1.9,.296,-5.04,new T.MeshPhysicalMaterial({color:0x87b7ab,metalness:.12,roughness:.13,clearcoat:1})).scale.set(1.24,1,.76);
 for(let i=0;i<6;i++){
  const a=.32+i*Math.PI/3;
  oval(upperFurniture,1,1.9+Math.sin(a)*.665,.395,-5.04+Math.cos(a)*.435,[.024,.014,.02],chrome);
 }
 cylinder(upperFurniture,.027,.034,.7,2.87,.36,-5.27,chrome);
 box(upperFurniture,.18,.036,.032,2.81,.712,-5.27,chrome);
 box(upperFurniture,.49,.46,.28,3.27,.51,-2.72,ceramic);
 oval(upperFurniture,1,3.065,.33,-2.72,[.35,.148,.217],ceramic);
 oval(upperFurniture,1,3.005,.473,-2.72,[.176,.01,.132],porcelainShade);
 const toiletSeat=new T.Mesh(new T.TorusGeometry(.2,.029,12,32),ceramic);
 toiletSeat.rotation.x=-Math.PI/2;
 toiletSeat.scale.x=1.32;
 toiletSeat.position.set(3.005,.485,-2.72);
 upperFurniture.add(toiletSeat);
 box(upperFurniture,.55,.5,1.27,3.25,.57,-1.62,wood);
 box(upperFurniture,.58,.075,1.32,3.25,.855,-1.62,ceramic);
 oval(upperFurniture,1,3.19,.911,-1.61,[.177,.058,.251],ceramic);
 cylinder(upperFurniture,.022,.024,.15,3.44,.97,-1.61,chrome);
 box(upperFurniture,.025,.77,1.17,3.494,1.52,-1.6,mirror);
 box(upperFurniture,.022,.035,1.21,3.472,1.93,-1.6,warmLight);
 box(upperFurniture,1.02,.043,1.05,2.97,.05,-4.04,bathroomTile);
 const showerGlass=glassMat.clone();
 showerGlass.thickness=.013;
 box(upperFurniture,1.0,2,.022,2.99,1.046,-3.54,showerGlass);
 box(upperFurniture,.032,1.72,.036,3.47,1.01,-4.06,chrome);
 cylinder(upperFurniture,.14,.14,.022,3.15,1.89,-4.07,chrome);
 box(upperFurniture,.47,.042,.39,1.7,.042,-3.62,linenDark);
 box(upperFurniture,.45,.047,.23,1.84,.079,-4.33,rug);
 pottedPlant(upperFurniture,3.24,0,-5.65,.66);


 for(let i=0;i<13;i++)box(terraceFinish,.045,.009,2.65,1.9+i*.32,.007,-2.63,wood);
 box(terraceFinish,2.65,.28,.88,4.3,.34,-3.23,wood);
 box(terraceFinish,2.53,.15,.84,4.3,.55,-3.23,fabric);
 box(terraceFinish,2.62,.42,.18,4.3,.78,-3.59,fabric);
 box(terraceFinish,1.45,.13,.58,4.3,.38,-2.08,wood);
 for(const x of [3.77,4.83])box(terraceFinish,.08,.32,.48,x,.17,-2.08,frame);

 // Veículo de referência para ler a escala de uma vaga.
 const carPaint=new T.MeshPhysicalMaterial({color:0x78888b,metalness:.64,roughness:.26,clearcoat:.9});
 const carGlass=new T.MeshPhysicalMaterial({color:0x172326,metalness:.32,roughness:.17,clearcoat:1});
 const rubber=new T.MeshStandardMaterial({color:0x121614,roughness:.94});
 const headlight=new T.MeshStandardMaterial({color:0xe6eee9,emissive:0xe6eee9,emissiveIntensity:.45});
 const taillight=new T.MeshStandardMaterial({color:0x7d1b16,emissive:0xda2522,emissiveIntensity:.35});
 function carPart(points,width,material){
  const profile=new T.Shape();
  points.forEach(([z,y],i)=>i?profile.lineTo(-z,y):profile.moveTo(-z,y));
  const geo=new T.ExtrudeGeometry(profile,{depth:width,bevelEnabled:true,bevelThickness:.065,bevelSize:.062,bevelSegments:3,steps:1});
  geo.rotateY(Math.PI/2);
  const mesh=new T.Mesh(geo,material);
  mesh.position.set(HOUSE.garage.x-width/2,.09,HOUSE.garage.z);
  mesh.castShadow=true;
  mesh.receiveShadow=true;
  furniture.add(mesh);
 }
 carPart([[-2.08,.34],[-2.04,.7],[-1.46,.85],[.83,.83],[1.82,.76],[2.08,.62],[2.08,.35]],1.7,carPaint);
 carPart([[-1.51,.82],[-1.08,1.39],[.38,1.39],[1.02,.84]],1.43,carGlass);
 box(furniture,1.47,.07,1.54,HOUSE.garage.x,1.52,HOUSE.garage.z-.39,carPaint);
 for(const sign of [-1,1]){
  for(const z of [-1.3,1.34]){
   for(const [radius,width,material,offset] of [[.34,.22,rubber,.78],[.2,.024,chrome,.897]]){
    const wheel=new T.Mesh(new T.CylinderGeometry(radius,radius,width,20),material);
    wheel.rotation.z=Math.PI/2;
    wheel.position.set(HOUSE.garage.x+sign*offset,.38,HOUSE.garage.z+z);
    wheel.castShadow=true;
    furniture.add(wheel);
   }
  }
  box(furniture,.42,.09,.027,HOUSE.garage.x+sign*.61,.718,HOUSE.garage.z+2.135,headlight);
  box(furniture,.39,.087,.027,HOUSE.garage.x+sign*.61,.718,HOUSE.garage.z-2.135,taillight);
 }
 box(furniture,.72,.15,.029,HOUSE.garage.x,.567,HOUSE.garage.z+2.144,frame);


 box(furniture,3.1,.38,1.05,2.7,.38,-.65,fabric);box(furniture,3.1,.5,.22,2.7,.72,-1.08,fabric);box(furniture,.22,.4,1.05,1.26,.6,-.65,fabric);box(furniture,.22,.4,1.05,4.14,.6,-.65,fabric);
 box(furniture,1.8,.15,.85,2.7,.4,.7,wood);box(furniture,2.6,.09,1.2,5.6,.88,-3.2,wood);
 for(const x of [4.6,5.6,6.6])for(const z of [-4.1,-2.3]){box(furniture,.48,.48,.48,x,.35,z,wood);box(furniture,.48,.35,.06,x,.74,z+(z<-3?-.2:.2),wood)}
 box(furniture,5.8,.9,.75,4.65,.56,-5.4,wood);box(furniture,3.4,.12,.82,4.6,1.04,-5.4,stone);
 box(furniture,3.8,.02,1.5,2.72,.125,.12,rug);
 for(let i=0;i<3;i++){
  const x=1.72+i*.96;
  oval(furniture,1,x,.74,-.87,[.45,.24,.105],fabric);
  box(furniture,.9,.1,.81,x,.61,-.54,fabric);
 }
 for(const [x,y,z] of [[1.64,.83,-.8],[3.69,.84,-.8],[3.27,.8,-.82]]){
  const cushion=oval(furniture,1,x,y,z,[.19,.21,.085],linenDark);
  cushion.rotation.z=.19;
 }
 for(const x of [2.08,3.32])box(furniture,.072,.26,.5,x,.245,.7,wood);
 for(const x of [4.51,6.62])for(const z of [-3.65,-2.75])box(furniture,.085,.68,.085,x,.465,z,wood);
 for(const x of [4.6,5.6,6.6])for(const z of [-4.1,-2.3]){
  for(const dx of [-.168,.168])for(const dz of [-.159,.159])box(furniture,.044,.25,.05,x+dx,.19,z+dz,frame);
 }
 for(const x of [4.83,6.37]){
  cylinder(furniture,.012,.012,1.02,x,2.88,-3.2,frame);
  cylinder(furniture,.11,.26,.23,x,2.32,-3.2,linenDark);
  cylinder(furniture,.135,.135,.018,x,2.215,-3.2,warmLight);
 }
 for(let i=0;i<6;i++){
  const x=2.24+i*.88;
  box(furniture,.84,.73,.039,x,.62,-5.004,wood);
  box(furniture,.19,.024,.049,x,.90,-4.97,frame);
 }
 box(furniture,.53,.027,.43,4.81,1.113,-5.31,chrome);
 cylinder(furniture,.024,.031,.255,4.82,1.24,-5.61,chrome);
 box(furniture,.032,.03,.174,4.82,1.35,-5.54,chrome);
 box(furniture,.65,.029,.49,6.11,1.114,-5.33,frame);
 for(const x of [5.98,6.24])for(const z of [-5.22,-5.44])cylinder(furniture,.087,.087,.013,x,1.135,z,chrome);
 for(let i=0;i<3;i++)box(furniture,.24,.025,.17,2.31,.492+i*.027,.68,i===1?fabric:linenDark);
 pottedPlant(furniture,3.38,.477,.69,.51);
 pottedPlant(furniture,7.55,.13,.35,1.34);
 pottedPlant(terraceFinish,1.74,0,-1.88,.94);
 pottedPlant(terraceFinish,6.59,0,-3.27,1.22);
 for(const {x,z,w,d} of GROUND_FURNISHINGS.beds){box(furniture,w,.25,d,x,.32,z,wood);upholsteredBox(furniture,w-.04,.18,d-.04,x,.54,z,fabric);box(furniture,w,.7,.12,x,.54,z-d/2,wood);upholsteredBox(furniture,w*.76,.12,.45,x,.7,z-d/2+.3,fabric);}

 function builtInWardrobe(item,index){
  const {x,z,w,d}=item;
  const frontSign=index===0||index===4?-1:1;
  const frontX=x+frontSign*w/2;
  const height=2.52, base=.12;
  box(furniture,w,height,d,x,base+height/2,z,wood);
  const fronts=new T.MeshStandardMaterial({color:0xa48e72,map:woodMap,roughness:.74,normalMap:woodNormal,normalScale:new T.Vector2(.09,.09)});
  const sections=index===4?2:3;
  for(let panel=0;panel<sections;panel++){
   const center=z-d/2+(panel+.5)*d/sections;
   box(furniture,.035,2.27,d/sections-.012,frontX,base+1.235,center,fronts);
   box(furniture,.04,.23,.027,frontX+frontSign*.029,base+1.34,center+d/sections*.29,frame);
  }
  box(furniture,.025,.13,d-.05,frontX,base+.083,z,frame);
 }
 GROUND_FURNISHINGS.wardrobes.forEach(builtInWardrobe);
 for(const room of GROUND_FURNISHINGS.bathrooms){
  const {fixture,sign,vanity,shower}=room;
  const {x,z}=fixture;
  box(furniture,.39,.55,.164,x,.598,z-sign*.219,ceramic);
  oval(furniture,1,x,.386,z+sign*.055,[.216,.17,.29],ceramic);
  oval(furniture,1,x,.535,z+sign*.067,[.167,.016,.218],porcelainShade);
  const seat=new T.Mesh(new T.TorusGeometry(.174,.024,12,32),ceramic);
  seat.rotation.x=-Math.PI/2;
  seat.scale.y=1.28;
  seat.position.set(x,.548,z+sign*.067);
  furniture.add(seat);
  box(furniture,vanity.w,.51,vanity.d,vanity.x,.52,vanity.z,wood);
  box(furniture,vanity.w+.025,.07,vanity.d+.025,vanity.x,.805,vanity.z,bathroomTile);
  oval(furniture,1,vanity.x,.861,vanity.z,[.18,.06,.202],ceramic);
  cylinder(furniture,.02,.027,.205,vanity.x,.916,vanity.z-.23,chrome);
  box(furniture,.027,.028,.15,vanity.x,.998,vanity.z-.163,chrome);
  const mirrorX=x<-4?vanity.x-vanity.w/2:vanity.x+vanity.w/2;
  box(furniture,.022,.72,vanity.d*.83,mirrorX,1.47,vanity.z,mirror);
  box(furniture,shower.w,.035,shower.d,shower.x,.137,shower.z,bathroomTile);
  box(furniture,.025,1.97,shower.d*.67,shower.x-shower.w/2,.12+.985,shower.z+shower.d*.145,showerGlass);
  cylinder(furniture,.13,.13,.023,shower.x,2.13,shower.z+.17,chrome);
  box(furniture,.025,.04,.3,shower.x,2.144,shower.z+.31,chrome);
 }
 for(const [x,z,height] of [[-6.85,-3.7,.49],[-4.33,2.03,.4],[-4.33,4.53,.4]]){
  box(furniture,.43,height,.43,x,.12+height/2,z,wood);
  cylinder(furniture,.035,.059,.2,x,.12+height+.09,z,frame);
  cylinder(furniture,.105,.16,.17,x,.12+height+.204,z,warmLight);
 }
 // Painel do estar, estante e marcenaria de cozinha com volumes e ferragens.
 box(furniture,2.13,.42,.39,2.53,.363,-2.44,wood);
 box(furniture,1.42,.78,.053,2.54,1.34,-2.63,frame);
 box(furniture,1.37,.72,.015,2.54,1.34,-2.594,carGlass);
 for(const x of [1.49,3.56])box(furniture,.058,1.87,.31,x,1.06,-2.64,wood);
 for(const y of [.68,1.13,1.58,1.98])box(furniture,2.07,.044,.34,2.525,y,-2.65,wood);
 for(let i=0;i<8;i++)box(furniture,.052,.14+(i%3)*.029,.16,1.65+i*.066,1.69,-2.63,i%2?linenDark:artTerracotta);
 for(const x of [3.08,3.28])oval(furniture,1,x,.815,-2.635,[.075,.12,.061],ceramic);
 for(let i=0;i<4;i++){
  const x=2.47+i*1.13;
  box(furniture,1.08,.63,.34,x,2.39,-5.735,wood);
  box(furniture,.24,.024,.025,x,2.129,-5.546,frame);
 }
 box(furniture,.77,1.98,.7,7.43,1.11,-5.45,chrome);
 box(furniture,.67,.019,.019,7.43,.78,-5.08,frame);
 box(furniture,.031,.295,.05,7.72,1.14,-5.06,frame);
 pottedPlant(furniture,1.54,.589,-2.46,.49);


 // Botanical silhouettes: branches and instanced leaves replace polygon spheres.
 const leafShape=new T.Shape();leafShape.moveTo(0,-.16);leafShape.quadraticCurveTo(.12,0,0,.2);leafShape.quadraticCurveTo(-.12,0,0,-.16);
 const leafGeometry=new T.ShapeGeometry(leafShape,3),leafMaterial=new T.MeshStandardMaterial({color:0xffffff,roughness:.88,side:T.DoubleSide});
 let plantSeed=304;
 function nextPlantValue(){
  plantSeed=(plantSeed*1664525+1013904223)>>>0;
  return plantSeed/4294967296;
 }
 const leavesPerPlanter=390;
 const garden=new T.InstancedMesh(leafGeometry,leafMaterial,leavesPerPlanter*UPPER.planters.length);
 const leafPose=new T.Object3D();
 for(const [index,planter] of UPPER.planters.entries()){
  const alongX=planter.w>planter.d;
  const edgeSign=planter.x>7?1:planter.z>0?1:-1;
  for(let i=0;i<leavesPerPlanter;i++){
   const run=(nextPlantValue()-.5)*Math.max(planter.w,planter.d)*.96;
   const offset=(nextPlantValue()-.5)*.44;
   const trail=i%4===0;
   const spread=trail?edgeSign*(.29+nextPlantValue()*.27):offset;
   leafPose.position.set(planter.x+(alongX?run:spread),trail?.44+nextPlantValue()*.64:.92+nextPlantValue()*.54,planter.z+(alongX?spread:run));
   leafPose.rotation.set(nextPlantValue()*2.7,nextPlantValue()*6.28,nextPlantValue()*2.4);
   leafPose.scale.set(.45+nextPlantValue()*.52,.6+nextPlantValue()*.9,.65);
   leafPose.updateMatrix();
   const position=index*leavesPerPlanter+i;
   garden.setMatrixAt(position,leafPose.matrix);
   garden.setColorAt(position,new T.Color().setHSL(.19+nextPlantValue()*.15,.5,.18+nextPlantValue()*.19).convertSRGBToLinear());
  }
 }
 garden.castShadow=true;
 garden.receiveShadow=true;
 terraceFinish.add(garden);
 const bark=new T.MeshStandardMaterial({color:0x67523b,roughness:.93,map:woodMap});
 function tree(x,z,scale,index){
  const g=new T.Group();g.position.set(x,-.5,z);g.scale.setScalar(scale);landscape.add(g);let seed=91+index*577;
  const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
  function branch(from,to,r1,r2){const direction=new T.Vector3().subVectors(to,from);const m=new T.Mesh(new T.CylinderGeometry(r2,r1,direction.length(),7),bark);m.position.copy(from).add(to).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),direction.normalize());m.castShadow=true;g.add(m)}
  branch(new T.Vector3(0,0,0),new T.Vector3(.12,2.4,.05),.16,.08);
  const crowns=[];
  for(let j=0;j<9;j++){const angle=j*2.399+index;const center=new T.Vector3(Math.cos(angle)*(.5+rand()*.65),2.6+rand()*.9,Math.sin(angle)*(.5+rand()*.65));branch(new T.Vector3(.08,1.5+rand()*.5,0),center,.055,.012);crowns.push(center)}
  const count=index>=20?680:1500,leaves=new T.InstancedMesh(leafGeometry,leafMaterial,count),dummy=new T.Object3D();
  for(let i=0;i<count;i++){const c=crowns[i%crowns.length],az=rand()*Math.PI*2,u=rand()*2-1,r=Math.cbrt(rand())*.9;dummy.position.set(c.x+Math.sqrt(1-u*u)*Math.cos(az)*r,c.y+u*r*.8,c.z+Math.sqrt(1-u*u)*Math.sin(az)*r);dummy.rotation.set(rand()*Math.PI,rand()*Math.PI,rand()*Math.PI);dummy.scale.setScalar(.65+rand()*.75);dummy.updateMatrix();leaves.setMatrixAt(i,dummy.matrix);leaves.setColorAt(i,new T.Color().setHSL(.22+rand()*.06,.42+rand()*.16,.18+rand()*.16).convertSRGBToLinear())}
  leaves.castShadow=index<20;leaves.receiveShadow=true;g.add(leaves);return g;
 }
 [[-10,-7.5,1.1],[10.4,-8.15,1.15],[-10,4,.85],[7.7,6.7,.75],[-6,9,.85],[1,9,.9]].forEach(([x,z,sc],i)=>tree(x,z,sc,i));
 if(tour){
  const backdrop=[[-15,-12,1.8],[-10,-17,2.3],[-4,-19,1.8],[2,-18,2.1],[8,-18,1.65],[14,-14,2.2],[17,-7,1.75],[18,.4,1.6],[-16,3,1.75],[-17,9,1.5]];
  backdrop.forEach(([x,z,scale],i)=>tree(x,z,scale,i+20));
 }
 const shrubCount=700,shrubs=new T.InstancedMesh(leafGeometry,leafMaterial,shrubCount),shrubDummy=new T.Object3D();
 for(let i=0;i<shrubCount;i++){const a=i*2.399, row=i%2;shrubDummy.position.set(-9.3+Math.sin(a)*.4,-.25+Math.abs(Math.cos(a*2))*.45,-5.5+(i%31)*.38);shrubDummy.rotation.set(a,a*.7,a*.3);shrubDummy.scale.setScalar(1);shrubDummy.updateMatrix();shrubs.setMatrixAt(i,shrubDummy.matrix);shrubs.setColorAt(i,new T.Color().setHSL(.23,.3,.18+(i%5)*.025))}shrubs.castShadow=true;landscape.add(shrubs);
 // Floor-plan lines and room outlines animate into the 3D scene.
 HOUSE.rooms.forEach(v=>line(drawing,[[v.x-v.w/2,.215,v.z-v.d/2],[v.x+v.w/2,.215,v.z-v.d/2],[v.x+v.w/2,.215,v.z+v.d/2],[v.x-v.w/2,.215,v.z+v.d/2],[v.x-v.w/2,.215,v.z-v.d/2]],0x8a9d78,.7));
 for(let i=-12;i<=12;i+=2){line(drawing,[[i,-.495,-10],[i,-.495,10]],0x647760,.25);line(drawing,[[-12,-.495,i],[12,-.495,i]],0x647760,.25)}
 line(drawing,[[-8,.22,-7.1],[8,.22,-7.1]],0xc0d3a5);line(drawing,[[9.2,.22,-6],[9.2,.22,6]],0xc0d3a5);
 for(const x of [-8,8])line(drawing,[[x,.22,-7.4],[x,.22,-6.8]],0xc0d3a5);
 for(const z of [-6,6])line(drawing,[[8.9,.22,z],[9.5,.22,z]],0xc0d3a5);
 if(!dark)drawing.traverse(o=>{if(o.material?.color)o.material.color.set(0x355340)});
 // Same mesh, two treatments: architectural chalk lines become finished surfaces.
 // The finish advances along world X rather than swapping unrelated pictures.
 const paint={value:0};
 for(const material of [concrete,wood,stone,frame,fabric]){
  const mineral=material===concrete||material===stone;
  material.onBeforeCompile=shader=>{
   shader.uniforms.finishPaint=paint;
   shader.vertexShader='varying float vPaintX;\n'+shader.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvPaintX=(modelMatrix*vec4(transformed,1.0)).x;');
   shader.fragmentShader='uniform float finishPaint; varying float vPaintX;\n'+shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+(mineral?'float mineralTone=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));diffuseColor.rgb=vec3(.265,.235,.191)+vec3(mineralTone*.86);\n':'')+'float painted=smoothstep(vPaintX-0.5,vPaintX+0.5,mix(-10.0,10.0,finishPaint)); diffuseColor.rgb=mix(vec3(0.81,0.84,0.76),diffuseColor.rgb,painted);');
  };
  material.customProgramCacheKey=()=> 'limiar-finish-wipe-v2-'+mineral;
 }
 const edgeMaterials=[];
 for(const group of [foundation,structure,walls,roof,upper,upperCover,terrace,garageCanopy,stair]){
  const meshes=[];group.traverse(o=>{if(o.isMesh)meshes.push(o)});
  meshes.forEach(mesh=>{const mat=new T.LineBasicMaterial({color:dark?0xc9dac0:0x51674f,transparent:true,opacity:.45});const edge=new T.LineSegments(new T.EdgesGeometry(mesh.geometry,32),mat);mesh.add(edge);edgeMaterials.push(mat)});
 }
 const ray=new T.Raycaster(),pointer=new T.Vector2();let cut=0,evening=false,progress=staticFinal?1:0,active=true,last=-1,frameCount=0;
 let yaw=0,pitch=0,targetYaw=0,targetPitch=0,zoom=1,targetZoom=1,tourStop=null;
 let floorView='house';
 const walker=tour?createWalker(HOUSE,UPPER,GROUND_FURNISHINGS):null;
 let walkInput={forward:0,side:0,turn:0};
 function stepWalk(seconds){
  if(!tourStop)return;
  targetYaw+=walkInput.turn*seconds*1.85;
  walker.move(walkInput.forward,walkInput.side,tourStop.direction+targetYaw,seconds);
  const {x,y,z,level,stairs}=walker.state;
  container.dataset.position=[x,y,z].map(value=>value.toFixed(3)).join(',');
  container.dataset.floor=stairs?'stairs':String(level);
 }

 const canOrbit=()=>staticFinal||progress>=.999;
 const canZoom=()=>!tour&&canOrbit();
 const orbitSurface=container.querySelector('.orbit-surface')??container;
 const pointers=new Map();
 const minPitch=tour?-1.35:-.2;
 const maxPitch=tour?1.35:.65;
 function publishView(){
  container.dataset.azimuth=String(Math.round((.78+targetYaw)*180/Math.PI));
  if(!tour)container.dataset.zoom=targetZoom.toFixed(3);
 }
 function updateOrbitAvailability(){
  const enabled=canOrbit();
  container.classList.toggle('orbit-ready',enabled);
  container.dataset.orbitEnabled=String(enabled);
  if(!tour)container.tabIndex=enabled?0:-1;
  if(!enabled&&pointers.size){
   const captured=[...pointers.keys()];
   pointers.clear();
   container.classList.remove('dragging');
   for(const id of captured)if(orbitSurface.hasPointerCapture(id))orbitSurface.releasePointerCapture(id);
  }
 }
 function setZoom(value){
  if(!canZoom())return;
  targetZoom=clamp(value,.72,3.1);
  publishView();
 }
 function changeZoom(direction){setZoom(targetZoom*(direction==='in'?1.24:1/1.24))}
 function pinchSpan(){
  const [first,second]=pointers.values();
  return Math.hypot(first.x-second.x,first.y-second.y);
 }
 updateOrbitAvailability();
 if(!tour)publishView();
 const obs=new IntersectionObserver(entries=>{active=entries[0].isIntersecting},{rootMargin:'100px'});obs.observe(container);
 if(tour)container.style.touchAction='pan-y';
 orbitSurface.addEventListener('pointerdown',e=>{
  if(!canOrbit()||e.button!==0||pointers.size>=(tour?1:2))return;
  if(pointers.size&&e.pointerType!=='touch')return;
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  orbitSurface.setPointerCapture(e.pointerId);
  container.classList.add('dragging');
  container.focus({preventScroll:true});
  if(e.pointerType!=='touch')e.preventDefault();
 });
 orbitSurface.addEventListener('pointermove',e=>{
  const position=pointers.get(e.pointerId);
  if(!position)return;
  const deltaX=e.clientX-position.x,deltaY=e.clientY-position.y;
  const previousSpan=pointers.size===2?pinchSpan():0;
  position.x=e.clientX;
  position.y=e.clientY;
  if(previousSpan>0){
   setZoom(targetZoom*pinchSpan()/previousSpan);
   return;
  }
  if(pointers.size!==1)return;
  targetYaw-=deltaX*.009;
  targetPitch=clamp(targetPitch+deltaY*.003,minPitch,maxPitch);
  publishView();
 });
 function releasePointer(e){
  if(pointers.delete(e.pointerId)&&!pointers.size)container.classList.remove('dragging');
 }
 for(const event of ['pointerup','pointercancel','lostpointercapture'])orbitSurface.addEventListener(event,releasePointer);
 if(!tour)orbitSurface.addEventListener('wheel',e=>{
  if(!canZoom()||e.ctrlKey||!e.deltaY)return;
  e.preventDefault();
  const unit=e.deltaMode===1?16:e.deltaMode===2?container.clientHeight:1;
  setZoom(targetZoom*Math.exp(-clamp(e.deltaY*unit,-120,120)*.0025));
 },{passive:false});
 container.addEventListener('pointermove',e=>{
  if(reduced||e.pointerType!=='mouse'||pointers.size||floorView==='upper')return;
  const r=container.getBoundingClientRect();
  pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);
  ray.setFromCamera(pointer,camera);
  const hit=ray.intersectObject(water)[0];
  if(hit&&hit.uv){waterUniforms.pointer.value.copy(hit.uv);waterUniforms.rippleAt.value=waterUniforms.time.value}
 });
 function setView(view){
  if(!canOrbit())return;
  targetPitch=0;
  if(view==='reset'){
   targetYaw=0;
   setZoom(1);
  }else{
   const angle=view==='back'?Math.PI:0;
   const delta=angle-(.78+targetYaw);
   targetYaw+=Math.atan2(Math.sin(delta),Math.cos(delta));
  }
  publishView();
 }
 function setFloorView(view){
  floorView=view;
  container.dataset.floorView=view;
  setView('reset');
  renderer.shadowMap.needsUpdate=true;
 }
 container.addEventListener('keydown',e=>{
  if(!canOrbit()||e.altKey||e.metaKey||e.ctrlKey)return;
  if(tour&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
  if(e.key==='ArrowLeft')targetYaw-=Math.PI/12;
  else if(e.key==='ArrowRight')targetYaw+=Math.PI/12;
  else if(e.key==='ArrowUp')targetPitch=clamp(targetPitch+.1,minPitch,maxPitch);
  else if(e.key==='ArrowDown')targetPitch=clamp(targetPitch-.1,minPitch,maxPitch);
  else if(e.key==='Home')setView('reset');
  else if(canZoom()&&['+','=','-','−'].includes(e.key))changeZoom(e.key==='+'||e.key==='='?'in':'out');
  else return;
  e.preventDefault();
  publishView();
 });
 const resize=new ResizeObserver(()=>{const r=container.getBoundingClientRect();if(!r.width||!r.height)return;renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix()});resize.observe(container);
 function grow(group,a,b,p){const v=smooth(a,b,p);group.visible=v>.001;group.scale.y=Math.max(.001,v);return v}
 const aim=new T.Vector3();let disposed=false;
 function draw(ms){
  if(disposed)return;requestAnimationFrame(draw);if(!active||document.hidden)return;
  // Render at ~30 fps; pointer response and scroll still update on the next frame.
  if(ms-last<(tour?21:31))return;
  const elapsed=Math.min(.06,Math.max(.01,(ms-last)/1000));
  last=ms;frameCount++;
  const p=progress;
  const viewingUpper=floorView==='upper';
  const viewingGround=floorView==='ground';
  grow(foundation,.03,.17,p);grow(structure,.18,.34,p);grow(walls,.35,.53,p);
  const slab=smooth(.49,.58,p);
  roof.visible=slab>.001&&cut!==2&&!viewingGround;
  roof.position.y=(1-slab)*1.4;
  garageCanopy.visible=slab>.001&&cut!==2&&!viewingGround&&!viewingUpper;
  garageCanopy.position.y=(1-slab)*1.2;
  grow(stair,.47,.6,p);
  grow(upper,.54,.69,p);
  grow(upperGlazing,.67,.81,p);
  grow(upperFurniture,.8,.94,p);
  grow(upperCover,.63,.75,p);
  grow(terrace,.61,.77,p);
  grow(terraceFinish,.77,.96,p);
  if(cut===1||viewingUpper)upperCover.visible=false;
  if(cut===2||viewingGround){
   upper.visible=false;
   upperCover.visible=false;
   terrace.visible=false;
   terraceFinish.visible=false;
  }
  const finishP=smooth(.71,.88,p);
  concrete.color.copy(raw).lerp(finish,finishP);
  grow(glazing,.68,.81,p);
  grow(details,.72,.91,p);
  grow(furniture,.83,.96,p);
  grow(landscape,.85,1,p);
  paint.value=finishP;edgeMaterials.forEach(m=>m.opacity=(1-finishP)*.45);
  drawing.visible=p<.4;drawing.children.forEach(o=>{o.material.opacity=(o.material.userData.base??(o.material.userData.base=o.material.opacity))*(1-smooth(.2,.4,p));o.material.transparent=true});
  const siteMap=finishP>.01?grassMap:null;if(site.material.map!==siteMap){site.material.map=siteMap;site.material.needsUpdate=true}site.material.color.set(dark?0x546250:0xdde1d5).lerp(new T.Color(0xdceac1),finishP);site.material.roughness=1;
  site.visible=!viewingUpper;
  if(viewingUpper){
   for(const group of [foundation,structure,walls,glazing,details,furniture,landscape,stair])group.visible=false;
  }
  if(tourStop)stepWalk(elapsed);
  const cameraP=staticFinal?1:smooth(.02,.8,p);
  if(!canOrbit()){yaw=pitch=targetYaw=targetPitch=0;zoom=targetZoom=1}
  const easing=reduced?1:.2;
  yaw=mix(yaw,targetYaw,easing);
  pitch=mix(pitch,targetPitch,easing);
  zoom=mix(zoom,targetZoom,easing);
  const theta=mix(.02,.78,cameraP)+yaw;
  const baseElevation=floorView==='house'?.43:.75;
  const elevation=clamp(mix(1.47,baseElevation,cameraP)+pitch,.14,1.47);
  const fit=Math.max(1,1.23/camera.aspect);
  const distance=mix(46,viewingUpper?32:48,cameraP)*fit/zoom;
  const radius=distance*Math.cos(elevation);
  aim.set(viewingUpper?-.6:.55,viewingUpper?4.35:mix(.5,viewingGround?1.35:2.15,cameraP),viewingUpper?-1.04:-.25);
  camera.position.set(aim.x+Math.sin(theta)*radius,aim.y+distance*Math.sin(elevation),aim.z+Math.cos(theta)*radius);
  camera.lookAt(aim);
  camera.updateMatrixWorld();
  if(tourStop){
   const {x,y,z}=walker.state;
   const heading=tourStop.direction+yaw;
   camera.position.set(x,y,z);
   aim.set(x+Math.sin(heading)*Math.cos(pitch),y+Math.sin(pitch),z+Math.cos(heading)*Math.cos(pitch));
   camera.lookAt(aim);
   camera.updateMatrixWorld();
  }
  if(evening){sun.color.set(0xffbb80);sun.intensity=2.2;hemi.intensity=.28;sun.position.set(-14,7,8);fill.intensity=.25;scene.environmentIntensity=.35;renderer.toneMappingExposure=.88}else{sun.color.set(0xfff6e8);sun.intensity=2.6;hemi.intensity=.45;sun.position.set(-9,17,9);fill.intensity=.35;scene.environmentIntensity=.7;renderer.toneMappingExposure=.95}
  waterUniforms.time.value=reduced?0:ms*.001;
  renderer.render(scene,camera);if(frameCount===1)container.classList.add('ready');
 }
 requestAnimationFrame(draw);
 return {getCoverage:()=>({stair:UPPER.stair,hall:UPPER.stairHall,roofFront:hallRoofFront,roofVisible:upperCover.visible}),setView,setFloorView,changeZoom,setProgress:p=>{const wasEnabled=canOrbit();progress=clamp(p);if(wasEnabled!==canOrbit())updateOrbitAvailability()},setCut:mode=>{cut=mode;renderer.shadowMap.needsUpdate=true},setEvening:value=>{evening=value;renderer.shadowMap.needsUpdate=true},
  setTourStop:stop=>{tourStop=stop;walker.teleport(stop);yaw=targetYaw=0;pitch=targetPitch=stop.pitch??0;container.dataset.stop=stop.id;stepWalk(0)},
  setWalkInput:input=>{walkInput=input},
  walkStep:input=>{const previous=walkInput;walkInput=input;stepWalk(.14);walkInput=previous},
  getState:()=>({progress,cut,evening,yaw,targetYaw,pitch,zoom,targetZoom,floorView,orbitEnabled:canOrbit(),frames:frameCount,objects:scene.children.length}),dispose:()=>{disposed=true;obs.disconnect();resize.disconnect();renderer.dispose();environment?.dispose()}};
}
