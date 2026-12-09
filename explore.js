
export function initExplore(loadScene, reduced){
 const select=selector=>document.querySelector(selector);
 document.querySelectorAll('[data-plan]').forEach(button=>button.addEventListener('click',()=>{
  const floor=button.dataset.plan;
  select('#plan-ground').hidden=floor!=='ground';
  select('#plan-upper').hidden=floor!=='upper';
  document.querySelectorAll('[data-plan]').forEach(option=>option.setAttribute('aria-pressed',String(option===button)));
 }));


 const track=select('#gallery-track');
 const cards=[...track.querySelectorAll('.gallery-card')];
 const dialog=select('#gallery-dialog');
 const play=select('#gallery-play');
 const duplicates=cards.map(card=>{
  const copy=card.cloneNode(true);
  copy.tabIndex=-1;
  copy.setAttribute('aria-hidden','true');
  return copy;
 });
 track.append(...duplicates);
 let currentImage=0;
 let galleryDrag;
 let lastDragAt=-Infinity;
 let lastInputAt=-Infinity;
 let galleryVisible=false;
 let running=!reduced;
 let span=0;
 let position=0;
 let lastFrame=0;

 function measureTrack(){
  const nextSpan=duplicates[0].offsetLeft-cards[0].offsetLeft;
  if(nextSpan>0&&nextSpan!==span){
   position=span?position/span*nextSpan:0;
   span=nextSpan;
   track.scrollLeft=position;
  }
 }
 new ResizeObserver(measureTrack).observe(track);
 new IntersectionObserver(([entry])=>{galleryVisible=entry.isIntersecting}).observe(track);
 measureTrack();
 function animateTrack(now){
  requestAnimationFrame(animateTrack);
  const elapsed=Math.min(80,now-lastFrame);
  lastFrame=now;
  if(!span||!running||!galleryVisible||document.hidden||dialog.open||galleryDrag||track.matches(':has(:focus-visible)')||(matchMedia('(hover:hover)').matches&&track.matches(':hover'))||now-lastInputAt<1300)return;
  position=(position+elapsed*.047)%span;
  track.scrollLeft=position;
 }
 requestAnimationFrame(animateTrack);
 function updatePlay(){play.textContent=running?'Pausar':'Reproduzir'}
 play.addEventListener('click',()=>{running=!running;updatePlay()});
 updatePlay();
 track.addEventListener('scroll',()=>{
  if(Math.abs(track.scrollLeft-position)>1)position=track.scrollLeft;
 },{passive:true});
 track.addEventListener('wheel',()=>{lastInputAt=performance.now()},{passive:true});
 track.addEventListener('touchstart',()=>{lastInputAt=performance.now()},{passive:true});
 track.addEventListener('touchend',()=>{lastInputAt=performance.now()},{passive:true});

 function showImage(index){
  currentImage=(index+cards.length)%cards.length;
  const card=cards[currentImage];
  const source=card.querySelector('img');
  const image=select('#gallery-image');
  image.src=source.src;
  image.alt=source.alt;
  select('#gallery-caption').textContent=card.querySelector('span').textContent;
  select('#gallery-count').textContent=(currentImage+1)+' de '+cards.length;
 }

 [...cards,...duplicates].forEach((card,index)=>card.addEventListener('click',event=>{
  if(event.detail>0&&performance.now()-lastDragAt<350)return;
  showImage(index%cards.length);
  dialog.showModal();
 }));
 select('#gallery-close').addEventListener('click',()=>dialog.close());
 select('#image-prev').addEventListener('click',()=>showImage(currentImage-1));
 select('#image-next').addEventListener('click',()=>showImage(currentImage+1));
 dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
 dialog.addEventListener('keydown',event=>{
  if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;
  event.preventDefault();
  showImage(currentImage+(event.key==='ArrowLeft'?-1:1));
 });
 for(const [id,direction] of [['gallery-prev',-1],['gallery-next',1]]){
  select('#'+id).addEventListener('click',()=>{
   lastInputAt=performance.now();
   const desired=track.scrollLeft+direction*(cards[0].offsetWidth+16);
   if(desired<0||desired>span){
    position=(desired+span)%span;
    track.scrollLeft=position;
   }else{
    track.scrollTo({left:desired,behavior:reduced?'instant':'smooth'});
   }
  });
 }
 track.addEventListener('pointerdown',event=>{
  if(event.pointerType==='mouse'&&event.button===0){
   galleryDrag={id:event.pointerId,x:event.clientX,left:track.scrollLeft,started:false};
  }
 });
 track.addEventListener('pointermove',event=>{
  if(!galleryDrag||galleryDrag.id!==event.pointerId)return;
  const delta=event.clientX-galleryDrag.x;
  if(!galleryDrag.started&&Math.abs(delta)<7)return;
  if(!galleryDrag.started){
   galleryDrag.started=true;
   track.setPointerCapture(event.pointerId);
   track.classList.add('is-dragging');
  }
  const left=galleryDrag.left-delta;
  position=span?(left%span+span)%span:left;
  track.scrollLeft=position;
 });
 function endGalleryDrag(event){
  if(!galleryDrag||galleryDrag.id!==event.pointerId)return;
  if(galleryDrag.started)lastDragAt=performance.now();
  lastInputAt=performance.now();
  galleryDrag=null;
  track.classList.remove('is-dragging');
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture','pointerleave']){
  track.addEventListener(type,endGalleryDrag);
 }

 const stops=[
  {id:'chegada',zone:'outside',name:'Chegada',position:[5,1.52,9.3],direction:-2.86},
  {id:'garagem',zone:'outside',name:'Garagem',position:[10.4,1.63,2.7],direction:Math.PI},
  {id:'patio',zone:'outside',name:'Pátio',position:[6.75,1.65,6.45],direction:-2.35},
  {id:'estar',zone:'ground',name:'Estar e jantar',position:[6.65,1.72,.12],direction:-1.88},
  {id:'cozinha',zone:'ground',name:'Cozinha',position:[7.18,1.72,-3.55],direction:-2.11},
  {id:'suite',zone:'ground',name:'Suíte térrea',position:[-3.67,1.72,-1.78],direction:-2.32,pitch:-.11},
  {id:'dormitorio-1',zone:'ground',name:'Dormitório 1',position:[-3.53,1.72,1.51],direction:-1.27,pitch:-.12},
  {id:'dormitorio-2',zone:'ground',name:'Dormitório 2',position:[-3.63,1.72,3.94],direction:-1.28,pitch:-.12},
  {id:'banho-social',zone:'ground',name:'Banho social',position:[-1.4,1.72,-3.52],direction:2.75,pitch:-.20},
  {id:'escada',zone:'ground',name:'Escada',position:[-1.2,1.72,.96],direction:3.14},
  {id:'suite-casal',zone:'upper',name:'Suíte de casal',position:[-3.53,5.23,-2.43],direction:-2.52,pitch:-.15},
  {id:'closet',zone:'upper',name:'Closet',position:[-.89,5.23,-4.17],direction:3.14,pitch:-.08},
  {id:'hidro',zone:'upper',name:'Banheiro com hidro',position:[1.25,5.23,-2.53],direction:2.88,pitch:-.23},
  {id:'hall-coberto',zone:'upper',name:'Hall da escada',position:[-.01,5.23,-.08],direction:-1.88,pitch:-.16},
  {id:'terraco',zone:'upper',name:'Terraço e jardim',position:[5.63,5.24,-.72],direction:-1.27}
 ];
 let tourIndex=0;
 let tourView;
 let loadingTour=false;

 const tourSection=select('#tour');
 const walkingButtons=[...tourSection.querySelectorAll('[data-walk]')];
 const pressedKeys=new Map();
 const pressedPointers=new Map();
 const keys={
  w:'forward',s:'back',a:'left',d:'right',
  arrowup:'forward',arrowdown:'back',arrowleft:'turnLeft',arrowright:'turnRight',
  q:'turnLeft',e:'turnRight'
 };
 function inputFor(values){
  const commands=new Set(values);
  return {
   forward:Number(commands.has('forward'))-Number(commands.has('back')),
   side:Number(commands.has('right'))-Number(commands.has('left')),
   turn:Number(commands.has('turnLeft'))-Number(commands.has('turnRight'))
  };
 }
 function updateWalking(){
  const held=[...pressedKeys.values(),...pressedPointers.values()];
  tourView?.setWalkInput(inputFor(held));
  walkingButtons.forEach(button=>button.classList.toggle('held',held.includes(button.dataset.walk)));
 }
 function releaseWalking(){
  pressedKeys.clear();
  pressedPointers.clear();
  updateWalking();
 }
 function beginWalk(action){
  tourView?.walkStep(inputFor([action]));
 }
 tourSection.addEventListener('keydown',event=>{
  if(!tourView||event.ctrlKey||event.metaKey||event.altKey)return;
  const key=event.key.toLowerCase();
  if(!keys[key]||event.target.closest('input,textarea,select,[contenteditable]'))return;
  event.preventDefault();
  if(pressedKeys.has(key))return;
  pressedKeys.set(key,keys[key]);
  beginWalk(keys[key]);
  updateWalking();
 });
 window.addEventListener('keyup',event=>{
  if(pressedKeys.delete(event.key.toLowerCase()))updateWalking();
 });
 window.addEventListener('blur',releaseWalking);
 document.addEventListener('visibilitychange',releaseWalking);
 tourSection.addEventListener('focusout',event=>{
  if(!tourSection.contains(event.relatedTarget))releaseWalking();
 });
 walkingButtons.forEach(button=>{
  button.addEventListener('pointerdown',event=>{
   if(event.button!==0)return;
   button.setPointerCapture(event.pointerId);
   pressedPointers.set(event.pointerId,button.dataset.walk);
   beginWalk(button.dataset.walk);
   updateWalking();
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture']){
   button.addEventListener(type,event=>{
    if(pressedPointers.delete(event.pointerId))updateWalking();
   });
  }
  button.addEventListener('click',event=>{if(event.detail===0)beginWalk(button.dataset.walk)});
 });


 function selectStop(index){
  tourIndex=(index+stops.length)%stops.length;
  const stop=stops[tourIndex];
  select('#tour-stop-name').textContent=stop.name;
  document.querySelectorAll('[data-tour-zone]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.tourZone===stop.zone)));
  select('#tour-stops').replaceChildren(...stops.filter(item=>item.zone===stop.zone).map(item=>{
   const button=document.createElement('button');
   button.type='button';
   button.textContent=item.name;
   button.setAttribute('aria-pressed',String(item===stop));
   button.addEventListener('click',()=>{
    selectStop(stops.indexOf(item));
    select('#tour-stops [aria-pressed="true"]')?.focus();
    startTour();
   });
   return button;
  }));
  releaseWalking();
  tourView?.setTourStop(stop);
 }
 async function startTour(){
  if(tourView||loadingTour)return;
  loadingTour=true;
  const viewer=select('#tour-view');
  const feedback=select('#tour-feedback');
  const button=select('#tour-start');
  button.disabled=true;
  feedback.textContent='Carregando a maquete…';
  try{
   const {createHouseView}=await loadScene();
   viewer.hidden=false;
   tourView=createHouseView(viewer,{staticFinal:true,reduced,tour:true});
   if(!tourView)throw new Error('WebGL indisponível');
   tourView.setTourStop(stops[tourIndex]);
   select('#tour-cover').hidden=true;
   select('#walk-panel').hidden=false;
   feedback.textContent='';
   if(document.activeElement===button||document.activeElement===document.body)viewer.focus({preventScroll:true});
  }catch{
   viewer.hidden=true;
   feedback.textContent='O tour 3D precisa de WebGL. A galeria e as plantas estão disponíveis nesta página.';
   button.disabled=false;
  }finally{
   loadingTour=false;
  }
 }
 select('#tour-start').addEventListener('click',startTour);
 document.querySelectorAll('[data-tour-zone]').forEach(button=>button.addEventListener('click',()=>{
  selectStop(stops.findIndex(stop=>stop.zone===button.dataset.tourZone));
  startTour();
 }));
 select('#tour-prev').addEventListener('click',()=>{selectStop(tourIndex-1);startTour()});
 select('#tour-next').addEventListener('click',()=>{selectStop(tourIndex+1);startTour()});
 selectStop(0);
}
