import { initExplore } from './explore.js';
import { HOUSE } from './model.js';
const $=s=>document.querySelector(s);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const journey=$('#jornada');
const constructionView=$('#hero-view');
const referenceFrames=[...$('#build-images').content.querySelectorAll('img')];
let progress=0,current=-1,heroView,journeyView,buildMode='model';
function presentBuildFrame(index){
 const source=referenceFrames[index];
 const image=$('#build-photo-image');
 image.src=source.getAttribute('src');
 image.alt=source.alt;
 const name=index===0?'Locação no terreno':HOUSE.stages[index].name;
 $('#build-photo-caption').textContent=name+' · Perspectiva conceitual gerada por IA';
 if(!reduced)image.animate([{opacity:.35},{opacity:1}],{duration:220,easing:'ease-out'});
}
function updateConstructionControls(complete){
 const isModel=buildMode==='model';
 const interactive=complete&&isModel&&Boolean(heroView);
 $('#construction-orbit').hidden=!interactive;
 $('#construction-gestures').hidden=!interactive;
 $('#journey-hint').hidden=interactive;
 if(interactive)constructionView.setAttribute('aria-describedby','construction-gestures');
 else constructionView.removeAttribute('aria-describedby');
 $('#opening-scroll').hidden=complete;
 $('#journey-hint').textContent=complete?'Casa concluída. Continue rolando para ver as plantas e o tour.':'A rolagem constrói. Voltar também faz parte.';
}
document.querySelectorAll('[data-build-mode]').forEach(button=>button.addEventListener('click',()=>{
 buildMode=button.dataset.buildMode;
 const photos=buildMode==='photo';
 journey.dataset.buildMode=buildMode;
 constructionView.hidden=photos;
 $('#build-photo').hidden=!photos;
 $('#roof-toggle').parentElement.hidden=photos;
 document.querySelectorAll('[data-build-mode]').forEach(option=>option.setAttribute('aria-pressed',String(option===button)));
 if(photos)presentBuildFrame(Math.max(0,current));
 updateConstructionControls(progress>=.999);
}));
if(!reduced)document.body.classList.add('motion');

// Progressive enhancement: content and the SVG plan remain without WebGL.
const observer=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');observer.unobserve(e.target)}})},{threshold:.12});
document.querySelectorAll('.reveal').forEach(e=>observer.observe(e));

if(!reduced){
 const title=$('#hero-title');title.setAttribute('aria-label','Da primeira linha à vida.');let i=0;
 function split(node){[...node.childNodes].forEach(child=>{if(child.nodeType===3){const frag=document.createDocumentFragment();for(const char of child.textContent){if(/\s/.test(char)){frag.append(document.createTextNode(char));continue}const span=document.createElement('span');span.className='letter';span.textContent=char;span.style.setProperty('--i',i++);span.setAttribute('aria-hidden','true');frag.append(span)}child.replaceWith(frag)}else split(child)})}split(title);
}

function update(p,force=false){
 progress=Math.min(1,Math.max(0,p));heroView?.setProgress(progress);$('#rail-fill').style.width=`${progress*100}%`;
 const complete=progress>=.999;
 updateConstructionControls(complete);
 const index=HOUSE.stages.reduce((best,s,i)=>Math.abs(s.at-progress)<Math.abs(HOUSE.stages[best].at-progress)?i:best,0);
 if(index===current&&!force)return;current=index;const stage=HOUSE.stages[index];
 if(buildMode==='photo')presentBuildFrame(index);
 $('#step-number').textContent=String(index+1).padStart(2,'0');$('#stage-tag').textContent=stage.name;$('#stage-title').replaceChildren(...stage.title.split('\n').flatMap((text,i)=>i?[document.createElement('br'),document.createTextNode(text)]:[document.createTextNode(text)]));$('#stage-description').textContent=stage.text;$('#stage-detail').textContent=stage.detail;
 for(const el of [$('#stage-title'),$('#stage-description')]){el.classList.remove('text-change');void el.offsetWidth;el.classList.add('text-change')}
 document.querySelectorAll('[data-stage]').forEach(b=>{if(Number(b.dataset.stage)===index)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
 constructionView.setAttribute('aria-label',`Maquete da construção · ${stage.name}`);
}
let scrollQueued=false;
function animationSpan(){return Math.max(1,journey.offsetHeight-journey.firstElementChild.offsetHeight-innerHeight*.58)}
function readScroll(){scrollQueued=false;if(reduced)return;const top=journey.getBoundingClientRect().top;update(-top/animationSpan())}
addEventListener('scroll',()=>{if(!scrollQueued){requestAnimationFrame(readScroll);scrollQueued=true}},{passive:true});addEventListener('resize',readScroll);
document.querySelectorAll('[data-stage]').forEach(button=>button.addEventListener('click',()=>{
 const p=HOUSE.stages[Number(button.dataset.stage)].at;
 if(reduced){update(p);return}
 const top=journey.getBoundingClientRect().top+scrollY+p*animationSpan();
 scrollTo({top,behavior:'smooth'});
}));
let constructionCut=0;
$('#roof-toggle').addEventListener('click',event=>{
 constructionCut=(constructionCut+1)%3;
 event.currentTarget.textContent=['Ver suíte de cima','Ver o térreo','Fechar cortes'][constructionCut];
 heroView?.setCut(constructionCut);
});
for(const [id,getView] of [['light-toggle',()=>heroView],['showcase-light',()=>journeyView]]){
 $('#'+id).addEventListener('click',event=>{
  const button=event.currentTarget;
  const evening=button.getAttribute('aria-pressed')!=='true';
  button.setAttribute('aria-pressed',String(evening));
  button.textContent=evening?'Luz do dia':'Luz de entardecer';
  getView()?.setEvening(evening);
 });
}
document.querySelectorAll('[data-orbit]').forEach(b=>b.addEventListener('click',()=>{const view=b.dataset.orbitView==='construction'?heroView:journeyView;view?.setView(b.dataset.orbit)}));
document.querySelectorAll('[data-zoom]').forEach(button=>button.addEventListener('click',()=>{
 const view=button.dataset.orbitView==='construction'?heroView:journeyView;
 view?.changeZoom(button.dataset.zoom);
}));
const floorViews=[...document.querySelectorAll('[data-floor-view]')];
for(const button of floorViews)button.addEventListener('click',()=>{
 if(button.getAttribute('aria-pressed')==='true')return;
 floorViews.forEach(option=>option.setAttribute('aria-pressed',String(option===button)));
 journeyView?.setFloorView(button.dataset.floorView);
 $('#journey-view').setAttribute('aria-label',`Modelo 3D · ${button.textContent}`);
});
document.querySelectorAll('[data-showcase-mode]').forEach(b=>b.addEventListener('click',()=>{
 const model=b.dataset.showcaseMode==='model';$('#showcase-model').hidden=!model;$('#showcase-render').hidden=model;$('#render-credit').hidden=model;
 $('#showcase-instruction').textContent=model?'Gire a casa inteira ou explore cada pavimento separadamente.':'Veja a proposta de acabamento. Escolha Explorar 360° para girar a casa e descobrir todos os seus lados.';
 document.querySelectorAll('[data-showcase-mode]').forEach(other=>other.setAttribute('aria-pressed',String(other===b)));$('#casa-pronta').dataset.mode=model?'model':'render';
}));

const materials={
 concreto:{kicker:'O QUE PERMANECE',title:'Concreto aparente.',text:'A expressão honesta da estrutura. Superfícies minerais dão unidade aos planos e deixam a luz desenhar suas próprias texturas.',caption:'MINERAL / POROSO / ATEMPORAL'},
 madeira:{kicker:'O QUE ACOLHE',title:'Madeira natural.',text:'Ritmo, calor e textura. A madeira aquece os planos de concreto, veste os forros e filtra a luz em elementos verticais.',caption:'ORGÂNICO / TÁTIL / ACOLHEDOR'},
 vidro:{kicker:'O QUE CONECTA',title:'Vidro e transparência.',text:'Um limite que quase desaparece. Grandes panos de vidro aproximam o estar do pátio e prolongam os ambientes em direção à paisagem.',caption:'LEVE / TRANSPARENTE / CONTÍNUO'},
 agua:{kicker:'O QUE RESPIRA',title:'Água em movimento.',text:'O pátio ganha um novo ritmo. Ondulações e reflexos trazem movimento à composição, em contraste com a permanência da arquitetura.',caption:'FLUIDO / REFLEXIVO / VIVO'}
};
const tabs=[...document.querySelectorAll('[role=tab]')];
function selectMaterial(b){const key=b.dataset.material,m=materials[key];tabs.forEach(t=>{const active=t===b;t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1});$('#material-swatch').dataset.material=key;$('#material-kicker').textContent=m.kicker;$('#material-title').textContent=m.title;$('#material-text').textContent=m.text;$('#swatch-caption').textContent=m.caption;$('#material-panel').setAttribute('aria-labelledby',b.id);$('#material-panel').classList.remove('text-change');void $('#material-panel').offsetWidth;$('#material-panel').classList.add('text-change')}
tabs.forEach((b,i)=>{b.addEventListener('click',()=>selectMaterial(b));b.addEventListener('keydown',e=>{let next;if(e.key==='ArrowRight')next=(i+1)%tabs.length;if(e.key==='ArrowLeft')next=(i-1+tabs.length)%tabs.length;if(e.key==='Home')next=0;if(e.key==='End')next=tabs.length-1;if(next!==undefined){e.preventDefault();tabs[next].focus();selectMaterial(tabs[next])}})});

// Isolated enhancement: failure loading 3D must not disable navigation or tabs.
const loadScene=()=>import('./scene.js');
initExplore(loadScene,reduced);
function disableShowcaseControls(){
 $('#showcase-model').querySelectorAll('button').forEach(button=>{button.disabled=true});
 $('#showcase-gestures').textContent='A visualização 3D requer WebGL. As plantas continuam disponíveis abaixo.';
}
loadScene().then(({createHouseView})=>{
 heroView=createHouseView($('#hero-view'),{reduced});journeyView=createHouseView($('#journey-view'),{dark:true,staticFinal:true,reduced});
 if(!heroView){$('#roof-toggle').disabled=true;$('#light-toggle').disabled=true}
 if(journeyView)journeyView.setFloorView(floorViews.find(button=>button.getAttribute('aria-pressed')==='true').dataset.floorView);
 else disableShowcaseControls();
 update(progress,true);
}).catch(error=>{console.warn('Visualização 3D indisponível; exibindo planta vetorial.',error);for(const id of ['roof-toggle','light-toggle'])$('#'+id).disabled=true;disableShowcaseControls()});
import('./glass.js').then(m=>m.enhanceGlass()).catch(()=>{});
update(0);readScroll();

// Inspection-only interface for QA; no analytics or network calls.
window.__limiar={model:HOUSE,state:()=>({coverage:journeyView?.getCoverage(),progress,stage:current,hero:heroView?.getState(),journey:journeyView?.getState(),reduced})};
