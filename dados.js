/* ============================================================
   EDITE AQUI: número do WhatsApp, preços, sabores e travessas.
   Depois de mudar, salve o arquivo e atualize a página.
   ============================================================ */
const LOJA = {
  // Só números, com 55 + DDD + número. Exemplo: "5511999998888"
  // Se ficar vazio, o WhatsApp abre e pede para escolher um contato.
  whatsapp: "5563992050316",
};

// "ml" é a quantidade de cada tamanho: aparece no card, no pedido e na mensagem do WhatsApp.
// Escreva quantas pessoas cada tamanho serve, por exemplo "Serve 6 pessoas".
// Vazio = não aparece no site.
const TAMANHOS = {
  P: { nome: "Pequena", ml: 750, serve: "5 a 6 pessoas" },
  M: { nome: "Média", ml: 1000, serve: "8 a 10 pessoas" },
  G: { nome: "Grande", ml: 2000, serve: "12 a 15 pessoas" },
};

// Preços de cada tamanho, em reais. Use ponto para os centavos: 59.99
// "foto" é a sobremesa inteira, com fundo branco (o branco some dentro do card).
// "ilustrativa: true" mostra o aviso "Imagem ilustrativa"; apague quando a foto for sua.
// "cores" pinta as camadas no desenho das travessas.
const SABORES = [
  {
    id: "uva", nome: "Bombom de uva",
    descricao: "Uvas Thompson, creme de chocolate branco e Ninho e creme de chocolate meio amargo.",
    P: 59.99, M: 79.99, G: 150,
    foto: "imagens/uva.webp",
    cores: { creme: "#fff3d0", meio: "#f3e2b0", fruta: "#a9b93a", topo: "#562400", enfeite: "#b9c94a" },
  },
  {
    id: "morango", nome: "Bombom de morango",
    descricao: "Morangos, creme de chocolate branco e Ninho e creme de chocolate meio amargo.",
    P: 65, M: 85, G: 150,
    foto: "imagens/morango.webp",
    cores: { creme: "#fff3d0", meio: "#f6d3c0", fruta: "#c8281c", topo: "#562400", enfeite: "#f0604c" },
  },
  {
    id: "duo", nome: "Bombom de morango e uva",
    descricao: "Uvas, morangos, creme branco e creme de chocolate meio amargo.",
    P: 65, M: 85, G: 165,
    foto: "imagens/duo.webp",
    cores: { creme: "#ffe9b0", meio: "#f3e2b0", fruta: "#c8281c", topo: "#562400", enfeite: "#b9c94a" },
  },
  {
    id: "ninho", nome: "Ninho com creme de avelã",
    descricao: "Creme de Ninho, brigadeiro de Ninho e creme de avelã.",
    P: 55, M: 70, G: 139.99,
    foto: "imagens/ninho.webp",
    cores: { creme: "#ffe9b0", meio: "#7a3d17", fruta: "#562400", topo: "#fffbe9", enfeite: "#7a3d17" },
  },
  {
    id: "limao", nome: "Limão siciliano com frutas vermelhas",
    descricao: "Creme de limão siciliano, frutas vermelhas e morangos.",
    P: 70, M: 85, G: 169.99,
    foto: "imagens/limao.webp",
    cores: { creme: "#ffef9f", meio: "#6d1430", fruta: "#3f0d22", topo: "#fffbe9", enfeite: "#e2455a" },
  },
  {
    id: "abacaxi", nome: "Abacaxi",
    descricao: "Abacaxi reduzido, creme branco e creme de abacaxi com pedaços da fruta.",
    P: 55, M: 75, G: 140,
    foto: "imagens/abacaxi.webp",
    cores: { creme: "#fffbe9", meio: "#ffe9b0", fruta: "#e0a11c", topo: "#fffbe9", enfeite: "#f2b632" },
  },
  {
    id: "brigadeiro", nome: "Brigadeiro",
    descricao: "Brigadeiro cremoso por dentro e brigadeiros enrolados por cima.",
    P: 55, M: 70, G: 139.99,
    foto: "imagens/brigadeiro.webp",
    cores: { creme: "#8a4a22", meio: "#562400", fruta: "#2f1200", topo: "#6b3110", enfeite: "#2f1200" },
  },
];

// "adicional" é o valor somado ao preço da sobremesa (0 = incluída).
// "ml" é quanto cabe na travessa. Sem "ml" (a clássica), aparecem as quantidades dos tamanhos.
// "desenho" é o sabor pintado na travessa (o "id" dele na lista de sabores). Não muda o pedido.
// O botão "Consultar" abre o WhatsApp com uma mensagem sobre a travessa; a foto é enviada por você na conversa.
const TRAVESSAS = [
  { id: "classica", desenho: "uva", nome: "Clássica", adicional: 0 },
  { id: "redonda", desenho: "morango", nome: "Redonda Boas Festas", ml: 2200, adicional: 36 },
  { id: "quadrada", desenho: "limao", nome: "Quadrada Boas Festas", ml: 2000, adicional: 34 },
  { id: "bomboniere", desenho: "brigadeiro", nome: "Bombonière com tampa", ml: 1100, adicional: 30 },
  { id: "taca", desenho: "duo", nome: "Taça de pé", ml: 1250, adicional: 28 },
  { id: "alta", desenho: "abacaxi", nome: "Compoteira alta", ml: 1400, adicional: 32 },
  { id: "conica", desenho: "ninho", nome: "Compoteira de tampa facetada", ml: 2200, adicional: 40 },
  { id: "larga", desenho: "uva", nome: "Compoteira larga", ml: 1400, adicional: 34 },
];
