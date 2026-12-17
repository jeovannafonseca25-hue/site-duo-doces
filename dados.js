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
  P: { nome: "Pequena", ml: 750, serve: "" },
  M: { nome: "Média", ml: 1000, serve: "" },
  G: { nome: "Grande", ml: 2000, serve: "" },
};

// PREÇOS FICTÍCIOS: troque pelos valores reais antes de divulgar.
// "foto" é a sobremesa inteira, com fundo branco (o branco some dentro do card).
// "ilustrativa: true" mostra o aviso "Imagem ilustrativa"; apague quando a foto for sua.
// "cores" pinta as camadas no desenho das travessas.
const SABORES = [
  {
    id: "uva", nome: "Bombom de uva",
    descricao: "Uvas verdes inteiras, creme branco e cobertura de chocolate.",
    P: 45, M: 58, G: 75,
    foto: "imagens/uva.webp",
    cores: { creme: "#fff3d0", meio: "#f3e2b0", fruta: "#a9b93a", topo: "#562400", enfeite: "#b9c94a" },
  },
  {
    id: "morango", nome: "Bombom de morango",
    descricao: "Morangos, creme branco e chocolate picado por cima.",
    P: 45, M: 58, G: 75,
    foto: "imagens/morango.webp",
    cores: { creme: "#fff3d0", meio: "#f6d3c0", fruta: "#c8281c", topo: "#562400", enfeite: "#f0604c" },
  },
  {
    id: "duo", nome: "Bombom de morango e uva",
    descricao: "Metade morango, metade uva verde, com creme e chocolate.",
    P: 50, M: 65, G: 85,
    foto: "imagens/duo.webp",
    cores: { creme: "#ffe9b0", meio: "#f3e2b0", fruta: "#c8281c", topo: "#562400", enfeite: "#b9c94a" },
  },
  {
    id: "ninho", nome: "Ninho com creme de avelã",
    descricao: "Creme de Ninho em camadas com creme de avelã.",
    P: 50, M: 65, G: 85,
    foto: "imagens/ninho.webp",
    cores: { creme: "#ffe9b0", meio: "#7a3d17", fruta: "#562400", topo: "#fffbe9", enfeite: "#7a3d17" },
  },
  {
    id: "limao", nome: "Limão siciliano com frutas vermelhas",
    descricao: "Creme de limão siciliano, chantilly e frutas vermelhas.",
    P: 50, M: 65, G: 85,
    foto: "imagens/limao.webp",
    cores: { creme: "#ffef9f", meio: "#6d1430", fruta: "#3f0d22", topo: "#fffbe9", enfeite: "#e2455a" },
  },
  {
    id: "abacaxi", nome: "Abacaxi",
    descricao: "Abacaxi em calda, creme branco, creme amarelo e chantilly.",
    P: 42, M: 54, G: 70,
    foto: "imagens/abacaxi.webp",
    cores: { creme: "#fffbe9", meio: "#ffe9b0", fruta: "#e0a11c", topo: "#fffbe9", enfeite: "#f2b632" },
  },
];

// "adicional" é o valor somado ao preço da sobremesa (0 = incluída).
// "ml" é quanto cabe na travessa. Sem "ml" (a clássica), aparecem as quantidades dos tamanhos.
// O botão "Consultar" abre o WhatsApp com uma mensagem sobre a travessa; a foto é enviada por você na conversa.
const TRAVESSAS = [
  { id: "classica", nome: "Clássica", adicional: 0 },
  { id: "redonda", nome: "Redonda Boas Festas", ml: 2200, adicional: 36 },
  { id: "quadrada", nome: "Quadrada Boas Festas", ml: 2000, adicional: 34 },
  { id: "bomboniere", nome: "Bombonière com tampa", ml: 1100, adicional: 30 },
  { id: "taca", nome: "Taça de pé", ml: 1250, adicional: 28 },
  { id: "alta", nome: "Compoteira alta", ml: 1400, adicional: 32 },
  { id: "conica", nome: "Compoteira de tampa facetada", ml: 2200, adicional: 40 },
  { id: "larga", nome: "Compoteira larga", ml: 1400, adicional: 34 },
];
