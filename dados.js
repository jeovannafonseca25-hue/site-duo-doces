/* ============================================================
   EDITE AQUI: número do WhatsApp, preços, sabores e travessas.
   Depois de mudar, salve o arquivo e atualize a página.
   ============================================================ */
const LOJA = {
  // Só números, com 55 + DDD + número. Exemplo: "5511999998888"
  // Se ficar vazio, o WhatsApp abre e pede para escolher um contato.
  whatsapp: "5563992050316",
};

// Escreva quantas pessoas cada tamanho serve, por exemplo "Serve 6 pessoas".
// Vazio = não aparece no site.
const TAMANHOS = {
  P: { nome: "Pequena", serve: "" },
  G: { nome: "Grande", serve: "" },
};

// PREÇOS FICTÍCIOS: troque pelos valores reais antes de divulgar.
// "foto" é a sobremesa inteira, com fundo branco (o branco some dentro do card).
// "ilustrativa: true" mostra o aviso "Imagem ilustrativa"; apague quando a foto for sua.
// "cores" pinta as camadas no desenho das travessas.
const SABORES = [
  {
    id: "uva", nome: "Bombom de uva",
    descricao: "Uvas verdes inteiras, creme branco e cobertura de chocolate.",
    P: 45, G: 75,
    foto: "imagens/uva.webp",
    cores: { creme: "#fff3d0", meio: "#f3e2b0", fruta: "#a9b93a", topo: "#562400", enfeite: "#b9c94a" },
  },
  {
    id: "morango", nome: "Bombom de morango",
    descricao: "Morangos, creme branco e chocolate picado por cima.",
    P: 45, G: 75,
    foto: "imagens/morango.webp",
    cores: { creme: "#fff3d0", meio: "#f6d3c0", fruta: "#c8281c", topo: "#562400", enfeite: "#f0604c" },
  },
  {
    id: "ninho", nome: "Ninho com creme de avelã",
    descricao: "Creme de Ninho em camadas com creme de avelã.",
    P: 50, G: 85,
    foto: "imagens/ninho.webp",
    cores: { creme: "#ffe9b0", meio: "#7a3d17", fruta: "#562400", topo: "#fffbe9", enfeite: "#7a3d17" },
  },
  {
    id: "limao", nome: "Limão siciliano com frutas vermelhas",
    descricao: "Creme de limão siciliano, chantilly e frutas vermelhas.",
    P: 50, G: 85,
    foto: "imagens/limao.webp",
    cores: { creme: "#ffef9f", meio: "#6d1430", fruta: "#3f0d22", topo: "#fffbe9", enfeite: "#e2455a" },
  },
  {
    id: "brigadeiro", nome: "Brigadeiro",
    descricao: "Brigadeiro cremoso por dentro e brigadeiros enrolados por cima.",
    P: 42, G: 70,
    foto: "imagens/brigadeiro.webp",
    cores: { creme: "#8a4a22", meio: "#562400", fruta: "#2f1200", topo: "#6b3110", enfeite: "#2f1200" },
  },
];

// "adicional" é o valor somado ao preço da sobremesa (0 = incluída).
// O botão "Consultar" abre o WhatsApp com uma mensagem sobre a travessa; a foto é enviada por você na conversa.
const TRAVESSAS = [
  { id: "classica", nome: "Clássica", adicional: 0 },
  { id: "redonda", nome: "Redonda Boas Festas", adicional: 18 },
  { id: "quadrada", nome: "Quadrada Boas Festas", adicional: 22 },
  { id: "bomboniere", nome: "Bombonière com tampa", adicional: 25 },
  { id: "taca", nome: "Taça de pé", adicional: 28 },
  { id: "alta", nome: "Compoteira alta", adicional: 35 },
  { id: "conica", nome: "Compoteira de tampa facetada", adicional: 38 },
  { id: "larga", nome: "Compoteira larga", adicional: 38 },
];
