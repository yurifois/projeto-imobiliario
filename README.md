# Casa Limiar

Estudo arquitetônico conceitual de uma residência contemporânea em dois pavimentos. A experiência abre com a fachada pronta e oferece giro de 360°, sete etapas da construção em maquete ou imagem realista, plantas dos dois pavimentos, tour caminhável e galeria.

## Executar localmente

Use Node.js 22 ou posterior. Execute `npm start` e abra [localhost:4173](http://127.0.0.1:4173). As bibliotecas, fontes e texturas estão no repositório. O projeto usa HTML, CSS e JavaScript com Three.js.

- `npm run check` verifica a sintaxe.
- `npm run build` gera a versão estática em `dist/`, saída configurada em `vercel.json`.
- `node gerar-entrega.mjs` gera o arquivo autônomo `Casa-Limiar.html` e atualiza as plantas locais.

## Explorar o projeto

Role ou use os botões da seção de construção para percorrer as sete etapas. No tour, use WASD ou os controles da tela para caminhar e arraste para olhar ao redor. A planta, a maquete e o tour compartilham a geometria de `model.js`.

As imagens realistas são perspectivas conceituais geradas por IA. O [memorial](docs/MEMORIAL-CONCEITUAL.md) explica a organização dos espaços e o escopo do estudo. As licenças das fontes e do Three.js e as fontes dos materiais PBR estão em `assets/`.
