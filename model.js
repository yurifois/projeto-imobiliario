// Fonte única da geometria. Unidade: metro. Frente: +Z. Não alterar entre etapas.
function windowWall(axis,at,min,max,openings){
 const parts=[];let cursor=min;
 const part=(a,b,bottom=.12,h=3.2)=>{if(b-a<.001)return;parts.push(axis==='x'?{x:(a+b)/2,z:at,w:b-a,d:.18,bottom,h}:{x:at,z:(a+b)/2,w:.18,d:b-a,bottom,h})};
 for(const o of openings){part(cursor,o.a);part(o.a,o.b,.12,o.bottom-.12);part(o.a,o.b,o.top,3.32-o.top);cursor=o.b}part(cursor,max);return parts;
}
export const UPPER = {
  base: 3.675,
  height: 2.65,
  enclosure: {x:-1.95,z:-3.425,w:11.1,d:5.05},
  stair: {x:-1.2,z:-.875,w:1.3,d:3.55},
  stairHall: {x:-.725,z:.19,w:2.75,d:2.18},
  terraceDoor: {x:.65,z:.585,w:.18,d:1.13},
  rooms: [
    {name:'Suíte de casal',x:-4.8,z:-3.42,w:5.4,d:5.05},
    {name:'Closet',x:-.725,z:-4.88,w:2.75,d:2.15},
    {name:'Banheiro com hidro',x:2.13,z:-3.42,w:2.95,d:5.05},
    {name:'Hall coberto',x:-.67,z:-2.91,w:2.75,d:2.95}
  ],
  walls: [
    {x:-7.5,z:-3.425,w:.18,d:5.05},
    {x:3.6,z:-3.425,w:.18,d:5.05},
    {x:-2.1,z:-4.835,w:.14,d:2.23},
    {x:-2.1,z:-1.79,w:.14,d:1.78},
    {x:.65,z:-4.465,w:.14,d:2.97},
    {x:.65,z:-1.385,w:.14,d:.97},
    {x:-1.75,z:-3.8,w:.7,d:.14},
    {x:.17,z:-3.8,w:.96,d:.14},
    {x:-7.15,z:-5.95,w:.7,d:.18},
    {x:-2.08,z:-5.95,w:5.44,d:.18},
    {x:3.26,z:-5.95,w:.68,d:.18},
    {x:-7.275,z:-.9,w:.45,d:.18},
    {x:-2.77,z:-.9,w:1.74,d:.18},
    {x:-2.1,z:.19,w:.18,d:2.18},
    {x:.65,z:-.44,w:.18,d:.92},
    {x:.65,z:1.215,w:.18,d:.13},
    {x:-1.99,z:1.28,w:.22,d:.18},
    {x:-.57,z:1.28,w:.2,d:.18},
    {x:.6,z:1.28,w:.1,d:.18},
    {x:.875,z:-.9,w:.45,d:.18},
    {x:3.22,z:-.9,w:.76,d:.18}
  ],
  glass: [
    {x:-5.8,z:-5.95,w:2,d:.05,bottom:.76,h:1.5},
    {x:1.82,z:-5.95,w:2.2,d:.05,bottom:1.42,h:.78},
    {x:-5.33,z:-.9,w:3.44,d:.05,bottom:.12,h:2.25},
    {x:-1.33,z:1.28,w:1.31,d:.05,bottom:.28,h:1.94},
    {x:.04,z:1.28,w:1.02,d:.05,bottom:.28,h:1.94},
    {x:1.97,z:-.9,w:1.74,d:.05,bottom:.83,h:1.42}
  ],
  doorways: [
    {x:-2.1,z:-3.2,w:.14,d:1.04},
    {x:.65,z:-2.37,w:.14,d:1},
    {x:-.855,z:-3.8,w:1.09,d:.14},
    {x:.65,z:.585,w:.18,d:1.13}
  ],
  edge: [[-8.5,-6.5],[8.5,-6.5],[8.5,1.5],[-1.5,1.5],[-1.5,6.5],[-8.5,6.5],[-8.5,-6.5]],
  planters: [
    {x:4.28,z:1.07,w:7.55,d:.55},{x:8.05,z:-2.55,w:.56,d:6.65},
    {x:-1.93,z:3.97,w:.52,d:4.75},{x:-5.02,z:6.08,w:5.65,d:.55}
  ]
};

export const HOUSE = {
  name: 'Casa Limiar', footprint: 142, height: 3.2,
  volumes: [ {x:0,z:-2.5,w:16,d:7}, {x:-5,z:3.5,w:6,d:5} ],
  pool:{x:3.3,z:4.7,w:7,d:2.4},
  garage:{x:10.05,z:-2.9,w:3.9,d:6.4},
  rooms:[
    {name:'Suíte',x:-5.6,z:-3.5,w:4.8,d:5},
    {name:'Banho da suíte',x:-6.75,z:0,w:2.5,d:2},
    {name:'Closet',x:-4.35,z:0,w:2.3,d:2},
    {name:'Dormitório',x:-5.6,z:2.25,w:4.8,d:2.5},
    {name:'Dormitório',x:-5.6,z:4.75,w:4.8,d:2.5},
    {name:'Circulação',x:-2.6,z:0,w:1.2,d:12},
    {name:'Banho social',x:-1,z:-4.7,w:2,d:3},
    {name:'Cozinha',x:4,z:-4.5,w:8,d:3},
    {name:'Estar / jantar',x:3,z:-1,w:10,d:4}
  ],
  // Paredes com vãos reais. A parte sobre a porta é uma verga, não um fechamento.
  walls:[
    ...windowWall('x',-6,-8,8,[{a:-7,b:-4,bottom:.95,top:2.8},{a:-1.4,b:-.6,bottom:1.55,top:2.8},{a:2,b:6,bottom:1.35,top:2.8}]),
    ...windowWall('z',-8,-6,6,[{a:-4.8,b:-3.2,bottom:1,top:2.8},{a:1.45,b:2.95,bottom:1,top:2.8},{a:4,b:5.5,bottom:1,top:2.8}]),
    {x:8,z:-4.8,w:.18,d:2.4},
    {x:-2,z:1,w:.18,d:.8}, {x:-2,z:3.5,w:.18,d:.7},
    ...windowWall('x',6,-8,-2,[{a:-7,b:-4,bottom:.95,top:2.8}]),
    {x:-3.2,z:-4.075,w:.12,d:3.85},
    {x:-3.2,z:-.575,w:.12,d:1.35},
    {x:-3.2,z:.45,w:.12,d:1.1},
    {x:-3.2,z:1.025,w:.12,d:.05},
    {x:-3.2,z:2.725,w:.12,d:1.55},
    {x:-3.2,z:5.2,w:.12,d:1.6},
    {x:-7.6,z:-1,w:.8,d:.12},
    {x:-5.375,z:-1,w:2.05,d:.12},
    {x:-3.325,z:-1,w:.25,d:.12},
    {x:-5.6,z:1,w:4.8,d:.12},
    {x:-2,z:-5.25,w:.12,d:1.5},
    {x:-2,z:-3.3,w:.12,d:.6},
    {x:-5.5,z:0,w:.12,d:2},
    {x:-5.6,z:3.5,w:4.8,d:.12},
    {x:0,z:-4.5,w:.12,d:3},
    {x:-1,z:-3,w:2,d:.12},
    {x:1.5,z:-4.4,w:3,d:.14,low:true}
  ],
  doors:[{x:-3.2,z:-1.7,axis:'z',w:.9},{x:-3.2,z:1.5,axis:'z',w:.9},{x:-3.2,z:3.95,axis:'z',w:.9},{x:-2,z:-4.05,axis:'z',w:.9},{x:-6.8,z:-1,axis:'x',w:.8},{x:-3.9,z:-1,axis:'x',w:.9}],
  entrance:{x:5.6,z:1,w:1.2,d:.12},
  stairEntrance:{x:-1.15,z:1,w:1.34,d:.12},
  glass:[ {x:-1.91,z:1,w:.18,d:.05}, {x:2.26,z:1,w:5.48,d:.05}, {x:7.1,z:1,w:1.8,d:.05}, {x:8,z:-1.2,w:.05,d:4.8},
    {x:-2,z:2.2,w:.05,d:1.7},{x:-2,z:4.8,w:.05,d:2.1},
    {x:-5.5,z:-6,w:3,d:.05,bottom:.95,h:1.85},{x:-1,z:-6,w:.8,d:.05,bottom:1.55,h:1.25},
    {x:4,z:-6,w:4,d:.05,bottom:1.35,h:1.45},{x:-5.5,z:6,w:3,d:.05,bottom:.95,h:1.85},
    {x:-8,z:-4,w:.05,d:1.6,bottom:1,h:1.8},{x:-8,z:2.2,w:.05,d:1.5,bottom:1,h:1.8},{x:-8,z:4.75,w:.05,d:1.5,bottom:1,h:1.8} ],
  columns:[[-8,-6],[-2,-6],[3,-6],[8,-6],[-8,1],[-2,1],[3,1],[8,1],[-8,6],[-2,6]],
  stages:[
    {name:'Planta baixa',title:'Toda casa começa\ncom uma intenção.',text:'Uma implantação em L abraça o pátio. Os ambientes se organizam em torno da luz, da água e do encontro.',detail:'IMPLANTAÇÃO · 142 m²',at:0},
    {name:'Fundação',title:'A ideia encontra\no chão.',text:'O desenho ganha base. Fundações e plataforma revelam a implantação que acompanha toda a transformação.',detail:'BASE · MESMO PERÍMETRO',at:.16},
    {name:'Estrutura',title:'O espaço ganha\nsustentação.',text:'Pilares e vigas erguem a primeira leitura do volume. A estrutura dá forma ao vazio, antes das paredes.',detail:'ESTRUTURA · PÉ-DIREITO 3,20 m',at:.32},
    {name:'Paredes e vãos',title:'O vazio se torna\nambiente.',text:'O térreo ganha paredes, vãos para o pátio e uma garagem coberta na lateral.',detail:'TÉRREO · ESTAR, PÁTIO E GARAGEM',at:.49},
    {name:'Pavimento superior',title:'A casa ganha\num novo andar.',text:'A escada leva à suíte de casal, ao closet e ao banheiro com hidromassagem. O terraço ocupa a maior parte do pavimento.',detail:'SUPERIOR · SUÍTE, CLOSET E HIDROMASSAGEM',at:.65},
    {name:'Acabamentos',title:'A matéria desperta\nos sentidos.',text:'Concreto, madeira e vidro ganham textura. As jardineiras integram o jardim suspenso ao parapeito.',detail:'ACABAMENTOS · TERRAÇO E JARDIM SUSPENSO',at:.82},
    {name:'Casa pronta',title:'Agora,\né lugar.',text:'Explore a garagem, o pátio e o terraço. Arraste a casa para ver todos os lados.',detail:'CASA LIMIAR · ESTUDO CONCEITUAL',at:1}
  ]
};

export const GROUND_FURNISHINGS = {
  wardrobes: [
    {x:-3.56,z:-3.48,w:.60,d:1.62},
    {x:-7.57,z:2.15,w:.58,d:1.6},
    {x:-7.57,z:4.72,w:.58,d:1.6},
    {x:-5.15,z:.15,w:.58,d:1.38},
    {x:-3.58,z:.15,w:.48,d:1.38}
  ],
  bathrooms:[
    {fixture:{x:-7.43,z:.56,w:.46,d:.66},axis:'z',sign:-1,
     vanity:{x:-7.57,z:-.28,w:.61,d:.63},shower:{x:-5.98,z:.29,w:.87,d:1.23}},
    {fixture:{x:-.53,z:-5.49,w:.45,d:.65},axis:'z',sign:1,
     vanity:{x:-.39,z:-3.56,w:.56,d:.68},shower:{x:-1.53,z:-5.34,w:.79,d:1.05}}
  ],
  living:[{x:2.7,z:-.65,w:3.13,d:1.06},{x:2.7,z:.73,w:1.8,d:.7},{x:5.6,z:-3.2,w:2.6,d:1.14}],
  beds:[{x:-5.6,z:-3.7,w:2,d:2.1},{x:-5.6,z:2.1,w:1.4,d:1.9},{x:-5.6,z:4.7,w:1.4,d:1.9}]
};

export function planSVG() {
 const X=x=>70+(x+8)*27, Z=z=>55+(z+6)*27;
 const rect=(x,z,w,d,cls)=>`<rect x="${X(x-w/2)}" y="${Z(z-d/2)}" width="${w*27}" height="${d*27}" class="${cls}"/>`;
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 675 450" role="img" aria-labelledby="plan-title"><title id="plan-title">Planta conceitual em L da Casa Limiar, com dormitórios, escada, garagem e pátio</title><style>text{font-family:Arial,sans-serif;fill:#263c35}.floor{fill:#f3f2ed;stroke:#74847b;stroke-width:1}.wall{fill:#263c35}.furniture{fill:#d9cdb8;stroke:#af9d80;stroke-width:.52}.fixture{fill:#fdfcf7;stroke:#82938a;stroke-width:.75}.tread{fill:none;stroke:#607765;stroke-width:.8}.glass{fill:#83aaa0}.room{font-size:10px;text-anchor:middle}.dim{font-size:11px;text-anchor:middle}.water{fill:#a9ccc2;stroke:#769b90}.line{fill:none;stroke:#6a7c73;stroke-width:.7}.door{fill:none;stroke:#8c9d94;stroke-width:.6}</style>
 <g>${HOUSE.volumes.map(v=>rect(v.x,v.z,v.w,v.d,'floor')).join('')}${rect(HOUSE.pool.x,HOUSE.pool.z,HOUSE.pool.w,HOUSE.pool.d,'water')}
 ${HOUSE.walls.map(v=>rect(v.x,v.z,v.w,v.d,'wall')).join('')}${HOUSE.glass.map(v=>rect(v.x,v.z,Math.max(.1,v.w),Math.max(.1,v.d),'glass')).join('')}
 ${[...GROUND_FURNISHINGS.wardrobes,...GROUND_FURNISHINGS.beds,...GROUND_FURNISHINGS.living].map(v=>rect(v.x,v.z,v.w,v.d,'furniture')).join('')}
 ${GROUND_FURNISHINGS.bathrooms.map(b=>[b.vanity,b.shower].map(v=>rect(v.x,v.z,v.w,v.d,'fixture')).join('')+ `<ellipse cx="${X(b.fixture.x)}" cy="${Z(b.fixture.z)}" rx="6.1" ry="8.9" class="fixture"/>`).join('')}
 ${HOUSE.rooms.map(v=>`<text class="room" x="${X(v.x)}" y="${Z(v.z)}">${v.name}</text>`).join('')}
 ${rect(HOUSE.garage.x,HOUSE.garage.z,HOUSE.garage.w,HOUSE.garage.d,'floor')}${rect(UPPER.stair.x,UPPER.stair.z,UPPER.stair.w,UPPER.stair.d,'furniture')}
  ${Array.from({length:12},(_,i)=>`<path class="tread" d="M${X(-1.8)} ${Z(-2.58+i*.285)}h32"/>`).join('')}
 <text class="room" x="${X(HOUSE.garage.x)}" y="${Z(HOUSE.garage.z)}">Garagem</text><text class="room" x="${X(-1.2)}" y="${Z(-.85)}" transform="rotate(-90 ${X(-1.2)} ${Z(-.85)})">Escada</text>
 <text class="room" x="${X(3.3)}" y="${Z(4.7)}">Espelho d’água</text><text class="room" x="${X(3)}" y="${Z(2.5)}">Pátio</text>
 <path class="line" d="M70 29H502M70 23V36M502 23V36M43 55V379M38 55H49M38 379H49"/><text class="dim" x="286" y="21">16,00 m</text><text class="dim" x="28" y="220" transform="rotate(-90 28 220)">12,00 m</text>
 ${HOUSE.doors.map(v=>{const r=v.w*27;return v.axis==='z'?`<path class="door" d="M${X(v.x)} ${Z(v.z-v.w/2)}h${-r}a${r} ${r} 0 0 0 ${r} ${r}"/>`:`<path class="door" d="M${X(v.x-v.w/2)} ${Z(v.z)}v${-r}a${r} ${r} 0 0 1 ${r} ${r}"/>`}).join('')}
 <path class="line" d="M82 418h108m-108 -4v8m27 -8v8m27 -8v8m54 -8v8"/><text x="82" y="440" font-size="10">0</text><text x="130" y="440" font-size="10">2</text><text x="182" y="440" font-size="10">4 m</text><text x="490" y="422" font-size="10" text-anchor="end">CONCEITO · SEM ESCALA DE IMPRESSÃO</text></g></svg>`;
}


export function upperPlanSVG() {
  const x = value => 280 + value * 25;
  const y = value => 205 + value * 25;
  const rect = (shape, fill) => `<rect x="${x(shape.x-shape.w/2)}" y="${y(shape.z-shape.d/2)}" width="${shape.w*25}" height="${shape.d*25}" fill="${fill}"/>`;
  const label = (name, lx, lz) => `<text x="${x(lx)}" y="${y(lz)}">${name}</text>`;
  const rooms = UPPER.rooms.map(room => label(room.name, room.x, room.z)).join('');
  const parapet = UPPER.edge.map(([px,pz]) => `${x(px)},${y(pz)}`).join(' ');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 610 450" role="img" aria-labelledby="plan-title"><title id="plan-title">Suíte, closet, banheiro com hidromassagem, terraço e jardineiras da Casa Limiar</title><style>text{font:11px Arial,sans-serif;fill:#243c31;text-anchor:middle;paint-order:stroke;stroke:#f3f2ed;stroke-width:2px;stroke-linejoin:round}</style>
    <polygon points="${parapet}" fill="#e6e3d9" stroke="#263c35" stroke-width="4"/>
    ${rect(UPPER.enclosure,'#f3f2ed')}${rect(UPPER.stairHall,'#f3f2ed')}${UPPER.walls.map(wall=>rect(wall,'#263c35')).join('')}
    ${UPPER.glass.map(pane=>rect({...pane,w:Math.max(.12,pane.w),d:Math.max(.12,pane.d)},'#72a79e')).join('')}
    <path d="M${x(UPPER.terraceDoor.x)} ${y(UPPER.terraceDoor.z-UPPER.terraceDoor.d/2)}v${UPPER.terraceDoor.d*25}" stroke="#548476" stroke-width="2" stroke-dasharray="4 3"/>
    ${rect(UPPER.stair,'#b2c3b8')}${UPPER.planters.map(planter=>rect(planter,'#6e8a5c')).join('')}
    ${Array.from({length:12},(_,i)=>`<path d="M${x(-1.8)} ${y(-2.58+i*.285)}h30" stroke="#657d6c" stroke-width=".72"/>`).join('')}
    ${rect({x:-5.02,z:-4.48,w:1.7,d:2.1},'#dcc9ae')}
    ${rect({x:-1.52,z:-4.91,w:.56,d:1.78},'#c4aa86')}${rect({x:.27,z:-4.91,w:.57,d:1.78},'#c4aa86')}
    <ellipse cx="${x(1.9)}" cy="${y(-5.04)}" rx="21" ry="12" fill="#f7faf7" stroke="#7a9385"/>
    ${rect({x:3.25,z:-1.62,w:.58,d:1.32},'#ded0b9')}
    ${rooms}${label('Escada',-1.2,.34)}${label('Terraço',5.78,-2.95)}${label('Terraço',-5,3.85)}
    ${label('Jardineira no parapeito',4.1,.59)}${label('Jardim suspenso',-5.1,5.43)}
    <text x="280" y="408">CASA LIMIAR · PAVIMENTO SUPERIOR</text><text x="280" y="431">ESTUDO CONCEITUAL · SEM ESCALA DE IMPRESSÃO</text></svg>`;
}
