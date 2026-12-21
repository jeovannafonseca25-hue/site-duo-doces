/* Atalhos usados em todos os arquivos.
   Ordem dos arquivos (index.html): dados.js > base > pedido > desenhos > pagina > interacoes > efeitos > modelos3d > topo3d */

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reais = v => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const linkZap = texto => `https://wa.me/${LOJA.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(texto)}`;
