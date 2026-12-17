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

Os preços atuais são fictícios. Troque pelos valores reais antes de divulgar.

## Arquivos

| Arquivo | O que faz |
| --- | --- |
| `index.html` | Estrutura da página |
| `estilo.css` | Cores, letras e ajuste para celular, tablet e computador |
| `app.js` | Carrossel de sabores, pedido e mensagem do WhatsApp |
| `topo3d.js` | Topo em 3D: as frutas voam e formam a sobremesa |
| `modelos3d.js` | Travessas, frutas, chocolates e enfeites modelados em 3D por código, com o pincel de aquarela |
| `imagens/aquarela/` | Enfeites do varal e travessas pintadas, uma para cada sabor. Sabor novo sem pintura usa o desenho simples |
| `dados.js` | Preços, sabores, travessas e número do WhatsApp |
| `imagens/` | Fotos e estampas |
