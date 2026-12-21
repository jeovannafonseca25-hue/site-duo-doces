/* Monta os cards de sabores e de travessas a partir de dados.js e mantém a tela em dia com o pedido. */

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
      <div class="serve" aria-hidden="true">${Object.values(TAMANHOS).map(v => `<span>${v.serve.replace(" pessoas", "<br>pessoas")}</span>`).join("")}</div>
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
    $(".proximo", el).textContent = "Quero este sabor";
  });
  $$(".pontinhos button").forEach((b, i) => b.setAttribute("aria-current", i === vista));
  $(".volta").disabled = vista === 0;
  $(".vai").disabled = vista === SABORES.length - 1;
}
// Cada travessa mostra um sabor diferente, escolhido em dados.js
function pintarTravessas() {
  $$(".travessa").forEach((el, i) => pintura3d($(".selo>span", el), el.dataset.travessa,
    SABORES.find(s => s.id === TRAVESSAS[i].desenho) || saborDe(atual)));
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
