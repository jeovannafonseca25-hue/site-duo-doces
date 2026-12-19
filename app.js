const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reais = v => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const linkZap = texto => `https://wa.me/${LOJA.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(texto)}`;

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

/* ---------- Desenho das travessas, pintado com o sabor escolhido ---------- */
const pe = y => `<path d="M94 ${y}V150M106 ${y}V150"/><ellipse cx="100" cy="156" rx="36" ry="7"/>`;
const puxador = y => `<path d="M100 ${y}v-8M90 ${y - 10}h20" stroke-width="5"/>`;
const letreiro = y => `<text x="100" y="${y}" text-anchor="middle" font-family="Great Vibes, cursive" font-size="25" fill="#8f0500" stroke="#fffbe9" stroke-width="4" paint-order="stroke">Boas Festas</text>`;
// dentro: área da sobremesa; y0/y1: topo e fundo dela; x0/x1: largura do topo
const DESENHOS = {
  classica: { dentro: "M26 78H174L160 134Q100 146 40 134Z", y0: 78, y1: 142, x0: 32, x1: 168,
    traco: `<path d="M26 78 40 134Q100 146 160 134L174 78M55 84l6 52M85 84l3 55M115 84l-3 55M145 84l-6 52"/><path d="M16 78H184" stroke-width="5"/>` },
  redonda: { dentro: "M30 62H170V128Q100 148 30 128Z", y0: 78, y1: 140, x0: 36, x1: 164,
    traco: `<path d="M30 60V128Q100 148 170 128V60"/><path d="M24 48Q100 36 176 48V60Q100 70 24 60Z"/>${letreiro(118)}` },
  quadrada: { dentro: "M24 62H148V144H24Z", y0: 78, y1: 144, x0: 28, x1: 144,
    traco: `<path d="M24 62V144H148V62M148 144 180 124V46"/><path d="M18 50H154V62H18ZM18 50 50 34H186L154 50M186 34V45L154 62"/><g transform="translate(-14 0)">${letreiro(120)}</g>` },
  bomboniere: { dentro: "M36 72H164V140Q100 156 36 140Z", y0: 84, y1: 150, x0: 42, x1: 158,
    traco: `<path d="M36 72V140Q100 156 164 140V72M28 70H172M46 69Q100 8 154 69"/>${puxador(37)}` },
  taca: { dentro: "M36 34H164Q166 106 100 110Q34 106 36 34Z", y0: 48, y1: 110, x0: 44, x1: 156,
    traco: `<path d="M36 34Q34 106 100 110Q166 106 164 34M30 33H170M95 111V150M105 111V150"/><ellipse cx="100" cy="130" rx="16" ry="5"/><ellipse cx="100" cy="156" rx="34" ry="7"/>` },
  alta: { dentro: "M44 60H156V118Q100 130 44 118Z", y0: 71, y1: 125, x0: 50, x1: 150,
    traco: `<path d="M44 60V118Q100 130 156 118V60M36 58H164M56 57Q100 6 144 57"/>${puxador(30)}${pe(125)}` },
  conica: { dentro: "M36 60H164V114Q100 126 36 114Z", y0: 71, y1: 121, x0: 42, x1: 158,
    traco: `<path d="M36 60V114Q100 126 164 114V60M28 58H172L160 44 106 30H94L40 44Z"/>${puxador(29)}${pe(121)}` },
  larga: { dentro: "M22 66H178V114Q100 130 22 114Z", y0: 77, y1: 123, x0: 28, x1: 172,
    traco: `<path d="M22 66V114Q100 130 178 114V66M14 64H186Q182 44 150 42H50Q18 44 14 64Z"/>${puxador(41)}${pe(123)}` },
};
// Pintura em aquarela de cada travessa com o sabor. Se a imagem não existir (sabor novo), aparece o desenho.
function pintura3d(lugar, travessa, sabor) {
  const src = `imagens/aquarela/${travessa}-${sabor.id}.webp`, velha = $("img", lugar);
  if (velha?.getAttribute("src") === src) return;
  const img = new Image(520, 427);
  img.alt = "";
  img.onload = () => { if (lugar.dataset.src === src) lugar.replaceChildren(img); };
  img.onerror = () => { if (lugar.dataset.src === src) lugar.innerHTML = desenho(travessa, sabor); };
  lugar.dataset.src = src;
  img.src = src;
}
let contador = 0;
function desenho(travessa, sabor) {
  const d = DESENHOS[travessa], c = sabor.cores, id = "v" + ++contador, h = d.y1 - d.y0;
  const onda = (f, cor) =>
    `<path fill="${cor}" d="M0 ${d.y0 + h * f}q12.5-7 25 0t25 0 25 0 25 0 25 0 25 0 25 0 25 0V180H0Z"/>`;
  const bolas = (n, y, r, cor, a, b) => Array.from({ length: n }, (_, i) =>
    `<circle cx="${a + (b - a) * (i + .5) / n}" cy="${y}" r="${r}" fill="${cor}"/>`).join("");
  return `<svg viewBox="0 4 200 164" aria-hidden="true">
    <clipPath id="${id}"><path d="${d.dentro}"/></clipPath>
    ${bolas(8, d.y0 - 2, 6.5, c.enfeite, d.x0, d.x1)}
    <g clip-path="url(#${id})"><rect y="${d.y0}" width="200" height="180" fill="${c.topo}"/>
      ${onda(.2, c.creme)}${onda(.46, c.meio)}${bolas(11, d.y0 + h * .6, 6, c.fruta, d.x0 - 4, d.x1 + 4)}${onda(.74, c.creme)}</g>
    <g fill="none" stroke="#ffecc5" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${d.traco}</g></svg>`;
}

/* ---------- Montagem da página ---------- */
$(".lista-sabores").innerHTML = SABORES.map(s => `
  <article class="sabor" data-sabor="${s.id}">
    <span class="linha"></span>
    <button class="cabeca" type="button">
      <span class="janela"><img src="${s.foto}" alt="" draggable="false"></span>
      <span class="nome">${s.nome}</span>
    </button>
    <div class="detalhe">
      <p>${s.descricao}${s.ilustrativa ? `<small>Imagem ilustrativa</small>` : ""}</p>
      <div class="tamanhos" role="group" aria-label="Tamanho">${Object.entries(TAMANHOS).map(([t, v]) => `
        <button type="button" data-tamanho="${t}" aria-label="${v.nome}, ${v.ml} ml${v.serve ? ", serve " + v.serve : ""}, ${reais(s[t])}"><em>${v.ml} ml</em><span>${reais(s[t])}</span></button>`).join("")}
      </div>
      <p class="serve" aria-hidden="true"></p>
      <button class="botao proximo" type="button" aria-live="polite"></button>
    </div>
  </article>`).join("");

$(".pontinhos").innerHTML = SABORES.map(s => `<button type="button" aria-label="Ver ${s.nome}"></button>`).join("");

$(".lista-travessas").innerHTML = TRAVESSAS.map(t => `
  <div class="travessa" data-travessa="${t.id}">
    <button type="button" role="radio">
      <span class="selo"><span></span></span>
      <span class="nome">${t.nome}</span>
      <span class="ml">${t.ml || Object.values(TAMANHOS).map(v => v.ml).join(", ").replace(/, (\d+)$/, " ou $1")} ml</span>
      <span class="valor">${t.adicional ? "+ " + reais(t.adicional) : "Já incluída"}</span>
    </button>
    ${t.adicional ? `<button class="tirar" type="button" aria-label="Tirar: ${t.nome}">✕ Tirar esta travessa</button>` : ""}
    ${t.adicional ? `<a class="consultar" href="${linkZap(`Olá! Quero consultar a travessa ${t.nome}. Pode me mandar a foto dela?`)}" target="_blank" rel="noopener" aria-label="Consultar no WhatsApp: ${t.nome}"><svg aria-hidden="true"><use href="#whats"/></svg>Consultar</a>` : ""}
  </div>`).join("");

// "vista" é o card que está no meio. Passear pelos cards não muda um tamanho já escolhido.
let vista = SABORES.indexOf(saborDe(atual));
function atualizarSabor() {
  $$(".sabor").forEach((el, i) => {
    const aberto = i === vista, escolhido = el.dataset.sabor === atual.sabor;
    const d = i - vista; // distância até o meio
    el.style.setProperty("--d", d);
    el.style.setProperty("--longe", Math.abs(d));
    el.classList.toggle("aberto", aberto);
    $(".cabeca", el).setAttribute("aria-current", aberto);
    $(".detalhe", el).inert = !aberto;
    $$("[data-tamanho]", el).forEach(b => b.setAttribute("aria-pressed", escolhido && b.dataset.tamanho === atual.tamanho));
    const tam = escolhido && TAMANHOS[atual.tamanho];
    $(".serve", el).textContent = tam && tam.serve ? `Serve ${tam.serve}` : "";
    $(".proximo", el).textContent = "Quero este sabor";
  });
  $$(".pontinhos button").forEach((b, i) => b.setAttribute("aria-current", i === vista));
  $(".volta").disabled = vista === 0;
  $(".vai").disabled = vista === SABORES.length - 1;
}
function pintarTravessas() {
  $$(".travessa").forEach(el => pintura3d($(".selo>span", el), el.dataset.travessa, saborDe(atual)));
}

function atualizarPedido() {
  $$(".travessa").forEach(el => $("button", el).setAttribute("aria-checked", el.dataset.travessa === atual.travessa));
  const lista = itens(), total = lista.reduce((s, i) => s + precoDe(i), 0), n = lista.reduce((s, i) => s + i.qtd, 0);

  $("#itens").innerHTML = lista.length ? lista.map((i, k) => `
    <div class="item">
      <h3>${saborDe(i).nome}</h3><span class="preco">${reais(precoDe(i))}</span>
      <p>Tamanho: ${tamanhoDe(i)}<br>Travessa: ${nomeTravessa(i)}</p>
      <div class="qtd">
        <button type="button" data-k="${k}" data-d="-1" aria-label="${i.qtd > 1 ? "Diminuir" : "Remover"} ${saborDe(i).nome}">${i.qtd > 1 ? "−" : "Remover"}</button>
        <b>${i.qtd}</b>
        <button type="button" data-k="${k}" data-d="1" aria-label="Aumentar ${saborDe(i).nome}">+</button>
      </div>
    </div>`).join("") : `<p class="vazio">Seu pedido ainda está vazio. Escolha um sabor e um tamanho para começar.<br><a href="#sabores">Ver os sabores</a></p>`;

  $(".mais-uma").hidden = !atual.tamanho;
  $(".guardado").hidden = !n;
  naoLimpar();
  guardarPedido();
  const mostra = lista.at(-1) || atual;
  pintura3d($(".selo-pedido>div"), mostra.travessa, saborDe(mostra));
  $(".total strong").textContent = reais(total);

  const enviar = $(".enviar"), nome = $("#nome").value.trim();
  enviar.classList.toggle("parado", !n);
  if (n) {
    enviar.target = "_blank";
    enviar.href = linkZap([
      "Olá! Quero fazer um pedido:", "",
      ...lista.flatMap(i => [`*${i.qtd}x ${saborDe(i).nome}*`, `Tamanho: ${tamanhoDe(i)}`,
        `Travessa: ${nomeTravessa(i)}`, `Valor: ${reais(precoDe(i))}`, ""]),
      `*Total: ${reais(total)}*`, ...(nome ? [`Nome: ${nome}`] : []), "", "Quero combinar a data e a entrega.",
    ].join("\n"));
  } else {
    enviar.removeAttribute("target");
    enviar.href = "#sabores";
  }
  $(".nota").textContent = n ? "O WhatsApp abre com o pedido já escrito. É só tocar em enviar." : "Escolha um sabor e um tamanho antes de enviar.";

  $(".barra span").textContent = n === 1 ? "1 sobremesa" : `${n} sobremesas`;
  $(".barra strong").textContent = reais(total);
  // Número no carrinho do cabeçalho (são dois: um em cada face do bloco 3D)
  $$(".carrinho").forEach(c => {
    const conta = $(".conta", c), antes = conta.textContent, agora = n > 99 ? "99+" : String(n);
    conta.hidden = !n;
    conta.textContent = agora;
    c.setAttribute("aria-label", n ? `Meu pedido: ${n} ${n === 1 ? "sobremesa" : "sobremesas"}` : "Meu pedido");
    if (antes && antes !== agora) {
      conta.classList.remove("pulou");
      void conta.offsetWidth; // recomeça o pulinho
      conta.classList.add("pulou");
    }
  });
  mostrarBarra();
}

let pedidoVisivel = false;
function mostrarBarra() {
  const temItens = itens().length > 0;
  $(".barra").hidden = !temItens || pedidoVisivel;
  document.body.classList.toggle("com-barra", temItens);
}
new IntersectionObserver(([e]) => { pedidoVisivel = e.isIntersecting; mostrarBarra(); },
  { rootMargin: "0px 0px -25% 0px" }).observe($("#pedido"));

const tudo = () => { atualizarSabor(); pintarTravessas(); atualizarPedido(); };
const irPara = id => $(id).scrollIntoView();

/* ---------- Cliques ---------- */
let pintura;
function verSabor(i) {
  vista = Math.max(0, Math.min(SABORES.length - 1, i)); // tem começo e fim
  if (!atual.tamanho) atual.sabor = SABORES[vista].id;
  atualizarSabor();
  // Os desenhos das travessas só mudam de cor depois que o card parou: deixa o movimento leve.
  clearTimeout(pintura);
  pintura = setTimeout(() => { pintarTravessas(); atualizarPedido(); }, 650);
}

// Os cards só andam quando a pessoa rola, arrasta ou toca.
const lista = $(".lista-sabores");
$$(".seta").forEach(b => b.addEventListener("click", () => { verSabor(vista + (b.matches(".vai") ? 1 : -1)); }));
$$(".pontinhos button").forEach((b, i) => b.addEventListener("click", () => { verSabor(i); }));

// Arrastar com o dedo ou com o mouse
let inicio = null, arrastou = false, fimDoArraste;
lista.addEventListener("pointerdown", e => { clearTimeout(fimDoArraste); if (e.button === 0) inicio = e.clientX; arrastou = false; });
addEventListener("pointermove", e => {
  if (inicio === null) return;
  const dx = e.clientX - inicio;
  if (!arrastou && Math.abs(dx) > 8) { arrastou = true; lista.classList.add("arrastando"); }
  if (arrastou) {
    // No primeiro e no último o card resiste: mostra que acabou.
    const acabou = dx > 0 ? vista === 0 : vista === SABORES.length - 1;
    lista.style.setProperty("--arraste", dx * (acabou ? .25 : 1) + "px");
  }
});
const soltar = e => {
  if (inicio === null) return;
  const dx = e.clientX - inicio;
  inicio = null;
  fimDoArraste = setTimeout(() => arrastou = false, 60); // o clique que vem logo depois do arraste não conta
  lista.classList.remove("arrastando");
  lista.style.removeProperty("--arraste");
  if (arrastou && e.type === "pointerup" && Math.abs(dx) > 45) verSabor(vista + (dx < 0 ? 1 : -1));
};
addEventListener("pointerup", soltar);
addEventListener("pointercancel", soltar);

// Rolagem para o lado no touchpad (ou Shift + rodinha do mouse): um card por gesto
let somaRolagem = 0, ultimaRolagem = 0, travada = false;
lista.addEventListener("wheel", e => {
  const dx = e.deltaX || (e.shiftKey ? e.deltaY : 0);
  if (Math.abs(dx) <= Math.abs(e.shiftKey ? 0 : e.deltaY)) return;
  e.preventDefault();
  if (e.timeStamp - ultimaRolagem > 160) { somaRolagem = 0; travada = false; }
  ultimaRolagem = e.timeStamp;
  somaRolagem += dx;
  if (!travada && Math.abs(somaRolagem) > 40) { travada = true; verSabor(vista + Math.sign(somaRolagem)); }
}, { passive: false });

lista.addEventListener("click", e => {
  const card = e.target.closest(".sabor"), tam = e.target.closest("[data-tamanho]");
  if (!card || arrastou) return;
  if (tam) {
    atual.sabor = card.dataset.sabor;
    atual.tamanho = tam.dataset.tamanho;
    tudo();
    flocos(e.clientX, e.clientY, 8);
  } else if (e.target.closest(".proximo")) {
    if (atual.tamanho && atual.sabor === card.dataset.sabor) irPara("#travessas");
    else $(".proximo", card).textContent = "Escolha o tamanho acima";
  } else if (!card.matches(".aberto")) {
    verSabor($$(".sabor").indexOf(card));
  }
});

$(".lista-travessas").addEventListener("click", e => {
  const el = e.target.closest(".travessa");
  if (!el) return;
  const t = TRAVESSAS.find(t => t.id === el.dataset.travessa);
  if (e.target.closest(".tirar")) {
    atual.travessa = "classica";
    atualizarPedido();
    $("[role=radio]", el).focus({ preventScroll: true });
  } else if (e.target.closest("[role=radio]")) {
    // Tocar de novo na travessa escolhida tira a escolha e volta para a clássica.
    atual.travessa = atual.travessa === t.id ? "classica" : t.id;
    atualizarPedido();
  }
});
$(".lista-travessas").addEventListener("keydown", e => {
  const passo = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (!passo || !e.target.matches("[role=radio]")) return;
  e.preventDefault();
  const r = $$(".lista-travessas [role=radio]"), alvo = r[(r.indexOf(e.target) + passo + r.length) % r.length];
  alvo.focus();
  alvo.click();
});

$("#itens").addEventListener("click", e => {
  const b = e.target.closest("[data-k]");
  if (!b) return;
  const k = +b.dataset.k, item = itens()[k];
  item.qtd += +b.dataset.d;
  if (item.qtd < 1) {
    if (item === atual) atual = novo(atual.sabor);
    else guardados.splice(k, 1);
  }
  tudo();
  $(`[data-k="${k}"][data-d="${b.dataset.d}"]`)?.focus({ preventScroll: true });
});
$(".mais-uma").addEventListener("click", () => {
  guardados.push(atual);
  atual = novo(atual.sabor);
  tudo();
  irPara("#sabores");
});
// Limpar pede um segundo toque, para ninguém apagar o pedido sem querer
let esperaLimpar;
function naoLimpar() {
  clearTimeout(esperaLimpar);
  $(".limpar").classList.remove("certeza");
  $(".limpar").textContent = "Limpar pedido";
}
$(".limpar").addEventListener("click", e => {
  const b = e.currentTarget;
  if (!b.matches(".certeza")) {
    b.classList.add("certeza");
    b.textContent = "Toque de novo para limpar";
    esperaLimpar = setTimeout(naoLimpar, 5000);
    return;
  }
  guardados.length = 0;
  atual = novo(SABORES[vista].id);
  $("#nome").value = "";
  tudo();
  $("#itens a").focus({ preventScroll: true });
});
$("#nome").addEventListener("input", atualizarPedido);
$$("[data-conversa]").forEach(a => a.href = linkZap("Olá! Quero saber mais sobre as sobremesas na travessa."));

recuperarPedido();
tudo();

/* ---------- Efeito ao rolar ---------- */
const aoRolar = new IntersectionObserver(vistos => vistos.filter(v => v.isIntersecting).forEach(({ target: el }, i) => {
  aoRolar.unobserve(el);
  el.style.setProperty("--atraso", i * 0.09 + "s");
  el.classList.replace("espera", "surge");
  el.addEventListener("animationend", e => { if (e.target === el) el.classList.remove("surge"); });
}), { rootMargin: "0px 0px -10% 0px" });
$$("section:not(.abertura) > h2, .apoio, .catalogo, .travessa, .travessas > .botao, .postal").forEach(el => {
  el.classList.add("espera");
  aoRolar.observe(el);
});

/* ---------- Floquinhos ao tocar ---------- */
const semMovimento = matchMedia("(prefers-reduced-motion:reduce)").matches;

// Floquinhos que saltam de onde a pessoa tocou
function flocos(x, y, n) {
  if (semMovimento || (!x && !y)) return;
  for (let i = 0; i < n; i++) {
    const el = document.createElement("span"), a = Math.PI * 2 * i / n + Math.random() * .6, r = 45 + Math.random() * 60;
    el.className = "floquinho";
    el.style.cssText = `left:${x}px;top:${y}px;${i % 3 ? "" : "color:#f0c064"}`;
    el.innerHTML = '<svg width="100%" height="100%"><use href="#floco"/></svg>';
    document.body.append(el);
    const dx = Math.cos(a) * r, dy = Math.sin(a) * r;
    el.animate([
      { transform: "scale(.2)", opacity: 1 },
      { transform: `translate(${dx}px,${dy}px) rotate(120deg) scale(1)`, opacity: 1, offset: .5 },
      { transform: `translate(${dx * 1.15}px,${dy + 55}px) rotate(220deg) scale(.6)`, opacity: 0 },
    ], { duration: 1000 + Math.random() * 400, easing: "cubic-bezier(.2,.7,.4,1)" }).onfinish = () => el.remove();
  }
}

/* ---------- Cabeçalho em 3D ---------- */
// O cabeçalho é um bloco com duas faces: vermelha e verde. Ele inclina com a rolagem e vira quando muda a parte da página.
if (!semMovimento) {
  const topo = $(".topo"), faces = [document.createElement("div"), null];
  faces[0].className = "face";
  faces[0].append(...topo.childNodes);
  faces[1] = faces[0].cloneNode(true);
  faces[1].classList.add("verde");
  topo.append(...faces);
  topo.classList.add("bloco");
  const partes = $$(".sabores,.travessas,.pedido");
  let giro = 0, forca = 0, inclina = 0, alvo = 0, rolagem = scrollY, antes = 0, quadro = 0;

  const mostrar = () => {
    const lado = topo.offsetHeight / 2, parado = !quadro;
    faces.forEach((face, i) => {
      const volta = giro + inclina, perto = 2 * Math.round((volta - i) / 2) + i, a = (volta - perto) * 90, s = Math.abs(Math.sin(a * Math.PI / 180));
      face.style.visibility = Math.abs(a) < 89.5 ? "" : "hidden";
      face.style.transform = parado ? "" : `translateZ(${-lado}px) rotateX(${a}deg) translateZ(${lado}px)`;
      face.style.setProperty("--luz", (s * .6).toFixed(3));
      face.style.setProperty("--alto", parado ? "0px" : `${(s * 26).toFixed(1)}px`);
      face.inert = alvo % 2 !== i;
    });
  };
  const girar = agora => {
    const dt = Math.max(.001, Math.min(.034, (agora - antes) / 1000)), y = scrollY;
    antes = agora;
    // Mola: passa um pouquinho do ponto e volta
    forca += ((alvo - giro) * 95 - forca * 13) * dt;
    giro += forca * dt;
    const empurra = Math.max(-.2, Math.min(.2, (y - rolagem) / dt / 9000));
    rolagem = y;
    inclina += (empurra - inclina) * Math.min(1, dt * (Math.abs(empurra) > Math.abs(inclina) ? 14 : 6));
    if (Math.abs(alvo - giro) + Math.abs(forca) * .1 + Math.abs(inclina) < .003) { giro = alvo; forca = inclina = 0; quadro = 0; }
    else quadro = requestAnimationFrame(girar);
    mostrar();
  };
  const olhar = () => {
    const linha = topo.offsetHeight + 60;
    alvo = partes.filter(p => p.getBoundingClientRect().top < linha).length;
    if (!quadro) { antes = performance.now(); quadro = requestAnimationFrame(girar); }
  };
  addEventListener("scroll", olhar, { passive: true });
  addEventListener("resize", olhar);
  mostrar();
  olhar();
}

/* ---------- Topo interativo: losangos que viram e enfeites que balançam ---------- */
if (!semMovimento) {
  const abertura = $(".abertura"), texto = $(".abertura-texto"), titulo = $("h1", texto), telinha = document.createElement("canvas"), g = telinha.getContext("2d");
  telinha.className = "losangos";
  telinha.setAttribute("aria-hidden", "true");
  let pedras = [], escala = 1, larg = 0, alt = 0, rato = null, quadro = 0, antes = 0, visivel = true;

  // Os losangos ficam exatamente em cima dos desenhados em losangos.svg
  const medir = () => {
    const estreito = innerWidth < 821, casa = estreito ? texto : abertura;
    if (telinha.parentNode !== casa) casa.prepend(telinha);
    const nitidez = Math.min(2, devicePixelRatio || 1);
    larg = telinha.clientWidth; alt = telinha.clientHeight;
    telinha.width = larg * nitidez; telinha.height = alt * nitidez;
    g.setTransform(nitidez, 0, 0, nitidez, 0, 0);
    escala = estreito ? .875 : 1;
    const w = 112 * escala, h = 160 * escala, inicio = estreito ? (larg - w) / 2 % w - w : 0;
    pedras = [];
    for (let y = 0, l = 0; y <= alt + h / 4; y += h / 2, l++)
      for (let x = inicio + (l % 2 ? 0 : w / 2), c = 0; x <= larg + w / 4; x += w, c++)
        pedras.push({ x, y, cor: (l + c) % 3, k: 0, v: 0, ate: 0, de: Infinity });
  };
  // Cada losango gira no próprio eixo e mostra o verso colorido
  const VERSO = ["#a5170d", "#1f7a4d", "#c89a4a"], ESTRELA = ["#ffdf9c", "#fff6de", "#fffbe9"];
  const losango = (p) => {
    const giro = Math.cos(Math.PI * p.k), salto = 1 + .16 * Math.sin(Math.PI * Math.min(1, Math.max(0, p.k))), m = 28 * escala * salto * Math.abs(giro), a = 40 * escala * salto;
    g.fillStyle = giro > 0 ? "#033a22" : VERSO[p.cor];
    g.beginPath(); g.moveTo(p.x, p.y - a); g.lineTo(p.x + m, p.y); g.lineTo(p.x, p.y + a); g.lineTo(p.x - m, p.y); g.fill();
    // Metade mais escura: dá volume ao losango
    g.fillStyle = "rgb(0 0 0/.16)";
    g.beginPath(); g.moveTo(p.x, p.y - a); g.lineTo(p.x + m, p.y); g.lineTo(p.x, p.y + a); g.fill();
    const e = 8 * escala, f = e * Math.abs(giro), q = .22;
    g.fillStyle = giro > 0 ? "#758c67" : ESTRELA[p.cor];
    g.beginPath(); g.moveTo(p.x, p.y - e);
    for (const [x, y] of [[f * q, -e * q], [f, 0], [f * q, e * q], [0, e], [-f * q, e * q], [-f, 0], [-f * q, -e * q]]) g.lineTo(p.x + x, p.y + y);
    g.fill();
  };
  // Onda que sai de um ponto e vira os losangos pelo caminho
  const onda = (x, y, alcance) => pedras.forEach(p => {
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < alcance) { p.de = performance.now() + d * 1.5; p.ate = p.de + 650; }
  });

  // Enfeites: cada um é um pêndulo preso no alto
  const varal = $(".varal"), enfeites = $$(".enfeite", varal).map((el, i) => {
    const img = $("image", el), x = +img.getAttribute("x") + 25, y = +img.getAttribute("y") + 38;
    return { el, x, y, i, d: 0, v: 0 };
  });

  const passo = agora => {
    const dt = Math.max(.001, Math.min(.034, (agora - antes) / 1000));
    antes = agora;
    quadro = visivel ? requestAnimationFrame(passo) : 0;
    let mexeu = false;
    for (const p of pedras) {
      const perto = rato && Math.hypot(p.x - rato.x, p.y - rato.y) < 78 * escala, alvo = perto || agora > p.de && agora < p.ate ? 1 : 0;
      if (!alvo && p.k === 0) continue;
      p.v += ((alvo - p.k) * 60 - p.v * 13) * dt;
      p.k += p.v * dt;
      if (!alvo && Math.abs(p.k) + Math.abs(p.v) * .1 < .004) p.k = p.v = 0;
      mexeu = true;
    }
    if (mexeu || telinha.suja) {
      g.clearRect(0, 0, larg, alt);
      pedras.forEach(p => p.k && losango(p));
      telinha.suja = mexeu;
    }
    for (const e of enfeites) {
      const brisa = Math.sin(agora / 1000 * (1.1 + e.i * .13) + e.i * 1.9) * (2 + e.y * .012);
      e.v += ((brisa - e.d) * 26 - e.v * 1.7) * dt;
      e.d = Math.max(-34, Math.min(34, e.d + e.v * dt));
      e.el.setAttribute("transform", `rotate(${(-Math.atan2(e.d, e.y) * 180 / Math.PI).toFixed(2)} ${e.x} 0)`);
    }
  };

  const local = (e, r = telinha.getBoundingClientRect()) => ({ x: e.clientX - r.left, y: e.clientY - r.top });
  const dentro = p => p.x >= 0 && p.y >= 0 && p.x <= larg && p.y <= alt;
  abertura.addEventListener("pointermove", e => {
    const p = local(e);
    if (e.pointerType === "mouse") {
      rato = dentro(p) ? p : null;
      titulo.style.transform = rato ? `perspective(700px) rotateY(${((p.x / larg - .5) * 13).toFixed(1)}deg) rotateX(${((.5 - p.y / alt) * 9).toFixed(1)}deg)` : "";
    }
    // Passar perto de um enfeite empurra ele para o lado
    const r = varal.getBoundingClientRect(), k = 186 / r.width, x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k;
    for (const b of enfeites) if (Math.hypot(b.x + b.d - x, b.y - y) < 34) b.v += Math.max(-60, Math.min(60, e.movementX * k * 7));
  });
  abertura.addEventListener("pointerleave", () => { rato = null; titulo.style.transform = ""; });
  abertura.addEventListener("click", e => {
    if (e.target.closest("a,button")) return;
    const p = local(e);
    if (dentro(p)) onda(p.x, p.y, 420);
    const alvo = enfeites.find(b => b.el.contains(e.target));
    if (alvo) {
      flocos(e.clientX, e.clientY, 8);
      // O toque passa para os vizinhos, mais fraco quanto mais longe
      enfeites.forEach(b => { const d = Math.hypot(b.x - alvo.x, b.y - alvo.y); b.v += (b.x < alvo.x || b === alvo && e.offsetX > 0 ? -1 : 1) * 210 / (1 + d / 45); });
    }
  });
  let rolagem = scrollY;
  addEventListener("scroll", () => { const d = scrollY - rolagem; rolagem = scrollY; enfeites.forEach(b => b.v += Math.max(-26, Math.min(26, d * .5)) * (b.i % 2 ? 1 : -1)); }, { passive: true });

  medir();
  new ResizeObserver(() => { medir(); telinha.suja = true; }).observe(abertura);
  new IntersectionObserver(([e]) => {
    visivel = e.isIntersecting;
    if (visivel && !quadro) { antes = performance.now(); quadro = requestAnimationFrame(passo); }
  }).observe(abertura);
  // Uma onda de boas-vindas mostra que o painel responde
  setTimeout(() => onda(larg, 0, 5000), 1400);
}
