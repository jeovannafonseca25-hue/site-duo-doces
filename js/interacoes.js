/* Tudo o que a pessoa toca: setas, arrastar os cards, tamanhos, travessas, quantidades e limpar o pedido. */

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
