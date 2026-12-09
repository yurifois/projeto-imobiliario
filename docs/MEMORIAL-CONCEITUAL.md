# Casa Limiar — memorial do estudo

## Partido

Uma residência de dois pavimentos organiza o térreo em L em torno do pátio. O volume principal mede 16 × 7 m e o volume lateral 6 × 5 m. São volumes contíguos, sem sobreposição de área: 112 + 30 = 142 m² de implantação bruta conceitual. A garagem lateral fica fora dos 142 m² do corpo original. Paredes e circulação reduzem a área útil, que não está quantificada. Beirais e pátio não compõem esse número.

O perímetro envolvente mede 16 × 12 m. O modelo usa X como largura, Y como altura e Z como profundidade. Frente: +Z. Pé-direito nominal de 3,20 m; paredes de 12 ou 18 cm na representação. As espessuras não são uma especificação de sistema construtivo.

## Ambientes

A ala oeste abriga uma suíte, banheiro, closet e dois dormitórios. Os dois dormitórios têm acessos independentes pelo corredor. O banho privativo e o closet abrem para a suíte. O banho social fica junto ao núcleo de serviço e tem entrada própria pelo corredor. As louças ficam recuadas em relação às portas. Cozinha, estar e jantar ocupam a outra parte do volume principal e se voltam ao pátio.

As aberturas e os arcos de portas são declarados na mesma fonte geométrica da planta. A sequência tridimensional preserva suas coordenadas. As portas internas são ilustrativas; não representam um detalhamento de esquadrias.

O pavimento superior tem suíte de casal com circulação dos dois lados da cama, closet, banheiro com hidromassagem, vaso e box, e um hall envidraçado protegido pela extensão da cobertura. A abertura na laje liga os dois pavimentos por dentro da casa e tem guarda-corpo. Uma porta lateral separa o hall do terraço. O terraço em L ocupa a maior parte da laje e tem jardineiras junto ao parapeito.

## Materialidade

Concreto de aparência mineral nos planos horizontais e verticais. Madeira nos forros, painéis, portas e mobiliário. Esquadrias escuras e vidro na relação com o pátio. Piso claro em continuidade com o terraço. O espelho d’água mede 7 × 2,40 m e é um elemento de composição paisagística, sem projeto hidráulico.

## Sequência didática

1. Planta: traços de perímetro e divisão dos ambientes em vista quase superior.
2. Fundação: plataforma e apoios ilustrativos surgem no mesmo perímetro.
3. Estrutura: pilares e vigas sobem nos pontos fixados pelo modelo.
4. Paredes: vedações e vergas definem os ambientes e os vãos.
5. Pavimento superior: laje, escada, volume da suíte e terraço ganham forma.
6. Acabamentos: o tratamento de desenho cede aos materiais em uma varredura ao longo do eixo X.
7. Casa pronta: mobiliário, vegetação e água compõem o conjunto.

Essa sequência não é cronograma executivo nem representa todas as operações de uma obra. Instalações, impermeabilização, drenagem, desempenho térmico/acústico e dimensionamentos não foram desenvolvidos.

## Continuidade e fidelidade

`model.js` é a fonte dos volumes, das paredes e dos ambientes. `planSVG()` gera a planta, e `scene.js` constrói o volume a partir dos mesmos dados. As etapas modificam visibilidade, escala vertical e tratamento de materiais. No modo Imagem realista, as sete perspectivas conceituais acompanham essas etapas e usam a nova fachada como referência visual.

## Próximo nível de desenvolvimento

Para converter o estudo em projeto de construção, faltam levantamento do terreno, implantação orientada, legislação aplicável, requisitos do cliente e desenvolvimento técnico por profissionais habilitados. O material entregue é uma experiência visual do conceito.
