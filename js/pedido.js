/* O pedido: o que está sendo montado, o que já foi adicionado e o que fica guardado no aparelho da cliente. */

// "atual" é a sobremesa que está sendo montada; "guardados" são as já adicionadas.
const novo = sabor => ({ sabor, tamanho: null, travessa: "classica", qtd: 1 });
let atual = novo(SABORES[0].id); // começa no primeiro sabor da lista
const guardados = [];

const saborDe = i => SABORES.find(s => s.id === i.sabor);
const travessaDe = i => TRAVESSAS.find(t => t.id === i.travessa);
const tamanhoDe = i => `${TAMANHOS[i.tamanho].nome} (${i.tamanho}) - ${TAMANHOS[i.tamanho].ml} ml`;
const nomeTravessa = i => { const t = travessaDe(i); return t.nome + (t.ml ? ` - ${t.ml} ml` : ""); };
const precoDe = i => (saborDe(i)[i.tamanho] + travessaDe(i).adicional) * i.qtd;
const itens = () => atual.tamanho ? [...guardados, atual] : guardados;

/* ---------- Pedido guardado no aparelho da cliente ---------- */
// Fica só no navegador dela (sem o nome) e vale por 7 dias depois da última mudança. Preços são sempre os de dados.js.
const CHAVE = "travessa-pedido", VALIDADE = 7 * 24 * 60 * 60 * 1000;
let salvo = "[]|false";
function guardarPedido() {
  const lista = itens().map(({ sabor, tamanho, travessa, qtd }) => ({ sabor, tamanho, travessa, qtd }));
  const agora = JSON.stringify(lista) + "|" + !!atual.tamanho;
  if (agora === salvo) return; // só abrir o site não renova o prazo
  salvo = agora;
  // Alguns navegadores bloqueiam o armazenamento: aí o site segue funcionando, só não guarda.
  try {
    if (lista.length) localStorage.setItem(CHAVE, JSON.stringify({ quando: Date.now(), montando: !!atual.tamanho, lista }));
    else localStorage.removeItem(CHAVE);
  } catch {}
}
function recuperarPedido() {
  try {
    const p = JSON.parse(localStorage.getItem(CHAVE));
    if (!p) return;
    if (!(Date.now() - p.quando < VALIDADE)) { localStorage.removeItem(CHAVE); return; }
    // Sabor ou tamanho que saiu do site é ignorado; travessa que saiu vira a clássica
    const lista = p.lista.filter(i => saborDe(i) && Object.hasOwn(TAMANHOS, i.tamanho) && Number.isInteger(i.qtd) && i.qtd > 0)
      .map(i => ({ sabor: i.sabor, tamanho: i.tamanho, travessa: travessaDe(i) ? i.travessa : "classica", qtd: i.qtd }));
    if (p.montando && lista.length) atual = lista.pop();
    guardados.push(...lista);
    vista = SABORES.indexOf(saborDe(atual));
    salvo = JSON.stringify(itens()) + "|" + !!atual.tamanho;
  } catch {}
}
