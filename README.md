# Duo Doces

Site da Duo Doces, loja de sobremesas na travessa, com tema de Natal. A pessoa escolhe o sabor, o tamanho e a travessa, e o pedido abre pronto no WhatsApp.

## Como abrir

Abra o arquivo `index.html` no navegador. Não precisa instalar nada.

## Como editar

Tudo o que muda no dia a dia está em `dados.js`:

- `LOJA.whatsapp`: número da loja, só com números (55 + DDD + número). Enquanto estiver vazio, o WhatsApp pede para escolher um contato.
- `TAMANHOS`: nome, quantidade em ml e quantas pessoas cada tamanho serve.
- `SABORES`: nome, descrição, preços e foto de cada sobremesa.
- `TRAVESSAS`: nome e valor adicional de cada travessa.

Os preços, os tamanhos e quantas pessoas cada um serve ficam em `dados.js`.

## Arquivos

| Arquivo | O que faz |
| --- | --- |
| `index.html` | Estrutura da página |
| `estilo.css` | Cores, letras e ajuste para celular, tablet e computador |
| `js/base.js` | Atalhos usados por todos os outros arquivos |
| `js/pedido.js` | O pedido: o que está sendo montado e o que fica guardado no aparelho por 7 dias |
| `js/desenhos.js` | Travessas pintadas com o sabor escolhido, com um desenho simples de reserva |
| `js/pagina.js` | Monta os cards de sabores e travessas e mantém o pedido, a barra e o carrinho em dia |
| `js/interacoes.js` | Setas, arrastar os cards, tamanhos, travessas, quantidades e limpar o pedido |
| `js/efeitos.js` | Partes que surgem ao rolar, floquinhos, cabeçalho que vira e topo interativo |
| `js/topo3d.js` | Topo em 3D: as frutas voam e formam a sobremesa |
| `js/modelos3d.js` | Travessas, frutas, chocolates e enfeites modelados em 3D por código, com o pincel de aquarela |

Os arquivos de `js/` carregam nessa ordem, depois de `dados.js`; o topo em 3D vem por último porque usa o pedido.
| `imagens/aquarela/` | Enfeites do varal e travessas pintadas, uma para cada sabor. Sabor novo sem pintura usa o desenho simples |
| `dados.js` | Preços, sabores, travessas e número do WhatsApp |
| `imagens/` | Fotos e estampas |
