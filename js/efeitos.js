/* Enfeites de movimento: partes que surgem ao rolar, floquinhos, cabeçalho que vira e topo interativo.
   Nada daqui é necessário para fazer o pedido; quem pede menos movimento no aparelho não vê estes efeitos. */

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
