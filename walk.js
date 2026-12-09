
const RADIUS=.17;
const EYES=1.59;
const inRect=(x,z,rect,pad=0)=>Math.abs(x-rect.x)<rect.w/2+pad&&Math.abs(z-rect.z)<rect.d/2+pad;

export function createWalker(house, upper, furnishings){
 const garage=house.garage;
 const groundWalls=[
  ...house.walls.filter(wall=>(wall.bottom??0)<1.4),
  ...house.glass,
  ...house.columns.map(([x,z])=>({x,z,w:.22,d:.22})),
  {x:garage.x,z:garage.z-garage.d/2,w:garage.w,d:.18},
  {x:garage.x,z:garage.z,w:1.85,d:4.3},
  ...furnishings.living,...furnishings.wardrobes,...furnishings.beds,
  ...furnishings.bathrooms.flatMap(room=>[room.fixture,room.vanity]),
  {x:4.65,z:-5.4,w:5.8,d:.79},
  {x:2.53,z:-2.52,w:2.15,d:.42},
  {...house.pool,w:house.pool.w+.28,d:house.pool.d+.28}
 ];
 const upperWalls=[
  ...upper.walls,...upper.glass,...upper.planters,
  {x:-5.02,z:-4.48,w:1.76,d:2.18},
  {x:-5.02,z:-3.01,w:1.4,d:.43},
  {x:-6.4,z:-1.67,w:1.45,d:.48},
  {x:-1.5,z:-4.91,w:.63,d:1.8},{x:.24,z:-4.91,w:.62,d:1.78},
  {x:1.9,z:-5.04,w:1.72,d:1.08},
  {x:3.13,z:-2.72,w:.78,d:.47},{x:3.25,z:-1.62,w:.58,d:1.32},
  {x:2.99,z:-3.54,w:1,d:.05},
  {x:4.3,z:-3.23,w:2.65,d:.88},{x:4.3,z:-2.08,w:1.45,d:.58}
 ];
 const stair=upper.stair;
 const top=stair.z-stair.d/2;
 const bottom=stair.z+stair.d/2;
 const insideDeck=(x,z)=>x> -8.2&&z> -6.2&&(
  (x<8.2&&z<1.2)||(x< -1.8&&z<6.2)
 );
 const insideStair=(x,z)=>Math.abs(x-stair.x)<stair.w/2-RADIUS&&z>=top&&z<=bottom;
 const state={x:0,z:0,y:EYES,level:0,stairs:false};

 function groundHeight(x,z){
  if(house.volumes.some(volume=>inRect(x,z,volume,.03)))return .12;
  if(inRect(x,z,garage)||inRect(x,z,{x:3.15,z:3.8,w:10.3,d:5.5}))return .055;
  if(inRect(x,z,{...garage,z:5.02,d:9.3}))return .005;
  return -.49;
 }
 function surface(){
  if(state.stairs){
   const rise=(bottom-state.z)/stair.d;
   return .12+(upper.base-.12)*rise;
  }
  return state.level===1?upper.base:groundHeight(state.x,state.z);
 }

 function tryMove(x,z){
  if(state.stairs){
   if(insideStair(x,z)){
    state.x=x;state.z=z;
    return;
   }
   if(Math.abs(x-stair.x)>=stair.w/2-RADIUS)return;
   if(z<top||z>bottom){
    state.level=z<top?1:0;
    state.stairs=false;
    state.x=x;state.z=z;
   }
   return;
  }
  if(insideStair(x,z)){
   const entering=state.level===1?state.z<top:state.z>bottom;
   if(entering){
    state.x=x;state.z=z;state.stairs=true;
   }
   return;
  }
  if(state.level===1&&z>=top&&z<=bottom&&inRect(x,z,stair,.04))return;
  if(inRect(x,z,stair,-.08)&&state.level===0&&z>top+.16)return;
  const bounds=state.level===1?insideDeck(x,z):Math.abs(x)<11.76&&Math.abs(z)<11.23;
  if(!bounds)return;
  const obstacles=state.level===1?upperWalls:groundWalls;
  if(obstacles.some(solid=>inRect(x,z,solid,RADIUS)))return;
  state.x=x;state.z=z;
 }

 return {
  state,
  teleport(stop){
   state.x=stop.position[0];
   state.z=stop.position[2];
   state.level=stop.zone==='upper'?1:0;
   state.stairs=false;
   state.y=surface()+EYES;
  },
  move(forward,side,heading,seconds){
   const multiplier=1.8*seconds/(Math.hypot(forward,side)||1);
   const dx=(Math.sin(heading)*forward-Math.cos(heading)*side)*multiplier;
   const dz=(Math.cos(heading)*forward+Math.sin(heading)*side)*multiplier;
   if(dx)tryMove(state.x+dx,state.z);
   if(dz)tryMove(state.x,state.z+dz);
   state.y+=(surface()+EYES-state.y)*Math.min(1,seconds*14);
  }
 };
}
