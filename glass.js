// Vanilla adaptation of the LiquidGlass TSX supplied by the user.
// Snell's-law rim displacement; blur fallback for browsers without URL backdrops.
export function enhanceGlass(){
 if(matchMedia('(prefers-reduced-transparency: reduce)').matches)return;
 if(!CSS.supports('backdrop-filter','url(#x)'))return;
 if(/Safari/.test(navigator.userAgent)&&!/Chrome|Chromium|Edg/.test(navigator.userAgent))return;
 const ns='http://www.w3.org/2000/svg';const defs=document.createElementNS(ns,'svg');defs.setAttribute('aria-hidden','true');defs.style.cssText='position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';document.body.append(defs);
 document.querySelectorAll('.glass').forEach((el,index)=>{
  let lastW=0,lastH=0;
  const observer=new ResizeObserver(()=>{
   const {width,height}=el.getBoundingClientRect();const w=Math.max(1,Math.round(width)),h=Math.max(1,Math.round(height));if(w===lastW&&h===lastH)return;lastW=w;lastH=h;
   const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d');if(!ctx)return;
   const image=ctx.createImageData(w,h),radius=h/2,bevel=Math.min(10,h/3);
   const sd=(x,y)=>{const qx=Math.abs(x)-(w/2-radius),qy=Math.abs(y)-(h/2-radius);return Math.hypot(Math.max(qx,0),Math.max(qy,0))+Math.min(Math.max(qx,qy),0)-radius};
   const phi=new Float32Array(Math.ceil(bevel)+1);
   for(let d=1;d<phi.length;d++){const u=1-d/(phi.length-1),denom=(1-u**4)**.75;const theta=Math.atan(Math.min(u**3/Math.max(denom,1e-6),8));phi[d]=phi[d-1]+Math.sin(theta-Math.asin(Math.sin(theta)/1.5))}
   const field=new Float32Array(w*h);
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){const d=sd(x-w/2+.5,y-h/2+.5);const depth=Math.max(0,Math.min(bevel,-d));const i=Math.min(phi.length-2,Math.floor(depth));field[y*w+x]=d>0?0:phi[i]+(phi[i+1]-phi[i])*(depth-i)}
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;const gx=(field[y*w+Math.min(w-1,x+1)]-field[y*w+Math.max(0,x-1)])/2,gy=(field[Math.min(h-1,y+1)*w+x]-field[Math.max(0,y-1)*w+x])/2;image.data[i]=128+Math.max(-1,Math.min(1,gx*1.35))*127;image.data[i+1]=128+Math.max(-1,Math.min(1,gy*1.35))*127;image.data[i+2]=128;image.data[i+3]=255}
   ctx.putImageData(image,0,0);const id=`limiar-glass-${index}`;defs.querySelector(`#${id}`)?.remove();
   const filter=document.createElementNS(ns,'filter');filter.id=id;filter.setAttribute('x','-20%');filter.setAttribute('y','-80%');filter.setAttribute('width','140%');filter.setAttribute('height','260%');filter.setAttribute('color-interpolation-filters','sRGB');
   const map=document.createElementNS(ns,'feImage');map.setAttribute('href',canvas.toDataURL());map.setAttribute('result','map');map.setAttribute('x','0');map.setAttribute('y','0');map.setAttribute('width','100%');map.setAttribute('height','100%');map.setAttribute('preserveAspectRatio','none');filter.append(map);
   const disp=document.createElementNS(ns,'feDisplacementMap');for(const [k,v]of Object.entries({in:'SourceGraphic',in2:'map',scale:'18',xChannelSelector:'R',yChannelSelector:'G'}))disp.setAttribute(k,v);filter.append(disp);defs.append(filter);el.style.backdropFilter=`url(#${id}) blur(.8px) saturate(1.3)`;
  });observer.observe(el);
 });
}
