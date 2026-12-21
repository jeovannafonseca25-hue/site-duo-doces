/* Travessas, frutas, chocolates e enfeites do topo, modelados em 3D por código.
   Cada modelo é uma lista de triângulos: posição (3), direção (3), material e desenho da superfície (2). */
const MODELOS_3D = (() => {
  const { sin, cos, PI, pow, abs, max, min, sqrt, sign, random } = Math, V = PI * 2;
  let semente = 7;
  const sorte = () => (semente = semente * 16807 % 2147483647) / 2147483647;
  const M = { morango: 0, folha: 1, polpa: 2, choco: 3, quebrado: 4, amora: 5, uva: 6, granulado: 7, branco: 8, ouro: 9, veludo: 10, gelo: 11, mirtilo: 12, creme: 13, abacaxi: 14, vidro: 15, cobertura: 16, raspa: 17, casca: 18, lateral: 20 };

  const menos = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const vetorial = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norma = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

  // Superfície a partir de uma fórmula f(u, v), com u e v de 0 a 1
  function superficie(saida, f, nu, nv, mat, { uv = (u, v) => [u, v], vira = 0 } = {}) {
    const e = .002, pts = [];
    let voto = 0;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = i / nu, v = j / nv, a = max(e, min(1 - e, u)), b = max(e * 3, min(1 - e * 3, v)), p = f(u, v);
      const n = norma(vetorial(menos(f(a, b + e), f(a, b - e)), menos(f(a + e, b), f(a - e, b))));
      voto += n[0] * p[0] + n[1] * p[1] + n[2] * p[2];
      pts.push([...p, ...n, mat, ...uv(u, v, p)]);
    }
    const s = vira || (voto < 0 ? -1 : 1);
    if (s < 0) pts.forEach(p => { p[3] *= -1; p[4] *= -1; p[5] *= -1; });
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
      for (const k of [a, c, b, b, c, d]) saida.push(...pts[k]);
    }
    return saida;
  }
  const move = (lista, fp, fn = fp) => { const o = []; for (let i = 0; i < lista.length; i += 9) o.push(...fp(lista.slice(i, i + 3)), ...fn(lista.slice(i + 3, i + 6)), ...lista.slice(i + 6, i + 9)); return o; };
  const junta = (a, b) => { for (let i = 0; i < b.length; i++) a.push(b[i]); return a; };
  const esfera = (o, c, r, mat, nu = 24, nv = 16, uv) => superficie(o, (u, v) => [c[0] + r[0] * sin(PI * v) * cos(V * u), c[1] + r[1] * cos(PI * v), c[2] + r[2] * sin(PI * v) * sin(V * u)], nu, nv, mat, { uv, vira: 1 * ESFERA });
  // O sentido da esfera é sempre o mesmo, então é fixo (o voto erraria longe do centro)
  const ESFERA = -1;
  const tubo = (o, c, r, mat, nu = 8, nv = 8, uv = () => [0, 0]) => superficie(o, (u, v) => {
    const p = c(v), q = norma(menos(c(min(1, v + .01)), c(max(0, v - .01)))), l = norma(vetorial(q, abs(q[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), m = vetorial(l, q), k = r(v), a = V * u;
    return [0, 1, 2].map(i => p[i] + (l[i] * cos(a) + m[i] * sin(a)) * k);
  }, nu, nv, mat, { uv, vira: TUBO });
  const TUBO = 1;

  /* ---------- Morango ---------- */
  const raioM = v => .8 * pow(max(0, sin(PI * pow(v, .6))), .7), alturaM = v => .98 * (.45 * (1 - 2 * v) + .55 * cos(PI * v)) - .05;
  const corpo = (ini, fim) => (u, v) => {
    const a = ini + (fim - ini) * u, r = raioM(v) * (1 + .035 * sin(a * 3 + 1) * (1 - v) + .02 * cos(a * 5));
    return [cos(a) * r, alturaM(v) - .07 * Math.exp(-pow(r / .22, 2)) * (v < .5 ? 1 : 0), sin(a) * r];
  };
  function coroa(o, topo, tam, n = 9) {
    for (let k = 0; k < n; k++) {
      const a = k / n * V + sorte() * .35, l = tam * (.75 + sorte() * .45), ergue = .1 + sorte() * .5, torce = (sorte() - .5) * .5;
      superficie(o, (u, t) => {
        const w = (u * 2 - 1) * .2 * tam * pow(sin(PI * pow(min(1, t * .97 + .03), .62)), .9), r = .04 + l * t, b = a + torce * t * t;
        const y = topo + tam * (.1 * sin(t * 3) + ergue * t * t - (1 - ergue) * .42 * t * t) - abs(u * 2 - 1) * .035 * tam + .02 * sin(t * 9 + k);
        return [cos(b) * r - sin(b) * w, y, sin(b) * r + cos(b) * w];
      }, 4, 8, M.folha, { uv: (u, t) => [u * 2 - 1, t] });
    }
  }
  const cabo = (o, y, tam) => tubo(o, t => [.18 * tam * t * t, y + tam * .62 * t, .08 * tam * t], t => .05 * tam * (1 - t * .25 + .5 * pow(1 - t, 6)), M.folha, 8, 8, (u, v) => [.5, v]);
  function morango() { const o = superficie([], corpo(0, V), 40, 28, M.morango); coroa(o, .9, .78); cabo(o, .9, .7); return o; }
  function metade() {
    const o = superficie([], corpo(PI, V), 22, 28, M.morango, { uv: (u, v) => [.5 + u * .5, v] });
    const e = corpo(PI, V);
    superficie(o, (u, v) => { const p = e(u < .5 ? 0 : 1, v), k = abs(u * 2 - 1); return [p[0] * k, p[1], .035 * (1 - k * k) * sin(PI * v)]; }, 12, 28, M.polpa, { uv: (u, v) => [u * 2 - 1, v] });
    // a face cortada olha para frente
    for (let i = o.length - 12 * 28 * 6 * 9; i < o.length; i += 9) if (o[i + 5] < 0) { o[i + 3] *= -1; o[i + 4] *= -1; o[i + 5] *= -1; }
    coroa(o, .9, .62, 7);
    return o;
  }

  /* ---------- Chocolate ---------- */
  function barrinha() {
    const o = [], canto = (a, p) => sign(cos(a)) * pow(abs(cos(a)), p), lado = (a, p) => sign(sin(a)) * pow(abs(sin(a)), p);
    const faixa = (r0, y0, r1, y1, mat, rudeza = 0, n = 1) => superficie(o, (u, v) => {
      const a = V * u + PI / 4, r = r0 + (r1 - r0) * v, t = rudeza * (sin(a * 23 + v * 5) * .5 + sin(a * 41 + v * 11) * .5), k = .16;
      return [canto(a, k) * (r + t), y0 + (y1 - y0) * v + t * .6, lado(a, k) * (r + t)];
    }, 64, min(n, 3), mat, { vira: 1 });
    faixa(0, -.4, .86, -.4, M.quebrado); faixa(.86, -.4, .9, -.36, M.quebrado); faixa(.9, -.36, .9, -.06, M.quebrado, .012, 5); faixa(.9, -.06, .84, -.02, M.quebrado, .012);
    faixa(.84, -.02, .85, .1, M.choco); faixa(.85, .1, .82, .16, M.choco); faixa(.82, .16, .77, .18, M.choco); faixa(.77, .18, .63, .35, M.choco); faixa(.63, .35, .6, .37, M.choco);
    faixa(.6, .37, .56, .365, M.choco); faixa(.56, .365, .51, .28, M.choco); faixa(.51, .28, 0, .28, M.choco);
    return o;
  }
  function lasca() {
    const o = [], n = 6, b = [], t = [];
    for (let i = 0; i < n; i++) { const a = i / n * V + (sorte() - .5) * .6, r = .62 + sorte() * .38; b.push([cos(a) * r, -.2 - sorte() * .08, sin(a) * r]); t.push([cos(a + .1) * r * .86, .2 + sorte() * .05, sin(a + .1) * r * .86]); }
    const tri = (p, q, r, mat) => { let c = norma(vetorial(menos(q, p), menos(r, p))); const m = [0, 1, 2].map(i => p[i] + q[i] + r[i]); if (c[0] * m[0] + c[1] * m[1] + c[2] * m[2] < 0) c = c.map(x => -x); for (const x of [p, q, r]) o.push(...x, ...c, mat, x[0], x[2]); };
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; tri([0, .24, 0], t[i], t[j], M.choco); tri([0, -.26, 0], b[i], b[j], M.quebrado); tri(b[i], b[j], t[i], M.quebrado); tri(t[i], b[j], t[j], M.quebrado); }
    return o;
  }

  /* ---------- Frutinhas e docinhos ---------- */
  const espiral = (n, f) => { for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, r = sqrt(1 - y * y), a = i * 2.39996; f([cos(a) * r, y, sin(a) * r], i); } };
  function amora() {
    const o = [];
    esfera(o, [0, 0, 0], [.64, .8, .64], M.amora, 16, 12, () => [.1, 0]);
    espiral(66, p => { const k = .95 + sorte() * .1, r = .185 + sorte() * .025, c = sorte(); esfera(o, [p[0] * .7 * k, p[1] * .84 * k, p[2] * .7 * k], [r, r, r], M.amora, 8, 5, () => [c, 1]); });
    coroa(o, .88, .42, 6);
    return o;
  }
  function uva() {
    const o = esfera([], [0, 0, 0], [.76, .98, .76], M.uva, 28, 18);
    return tubo(o, t => [.05 * t, .95 + .2 * t, 0], t => .05 + .03 * pow(1 - t, 3), M.granulado, 8, 4, () => [.9, 0]);
  }
  function mirtilo() {
    const o = superficie([], (u, v) => { const a = V * u, s = sin(PI * v), y = cos(PI * v); return [cos(a) * s * .95, y * .85 - .16 * Math.exp(-pow(s / .22, 2)) * (v < .5 ? 1 : 0), sin(a) * s * .95]; }, 26, 24, M.mirtilo);
    for (let k = 0; k < 5; k++) { const a = k / 5 * V; superficie(o, (u, t) => { const w = (u * 2 - 1) * .15 * (1 - t * .85), r = .2 + .13 * t; return [cos(a) * r - sin(a) * w, .76 + .14 * t, sin(a) * r + cos(a) * w]; }, 4, 4, M.mirtilo); }
    return o;
  }
  // Abacaxi: pedacinhos em calda, rodela e a fruta inteira com a coroa
  const pedaco = n => superficie([], (u, v) => {
    const a = V * u, y = cos(PI * v), s = pow(sin(PI * v), .55), k = s * (.74 + .13 * cos(a * 3 + n) + .07 * sin(a * 5 + n * 2 + y * 3));
    return [cos(a) * k * 1.15, y * .52 + .09 * sin(a * 2 + n), sin(a) * k * .8];
  }, 30, 16, M.abacaxi, { uv: () => [n, 0] });
  const rodela = () => superficie([], (u, v) => {
    const a = V * u, b = V * v, q = pow(abs(cos(b)), .55) * sign(cos(b)), w = pow(abs(sin(b)), .55) * sign(sin(b)), r = .62 + .32 * q + (q > 0 ? .035 * abs(sin(a * 6)) * q : 0);
    return [cos(a) * r, sin(a) * r, w * .17];
  }, 84, 20, M.abacaxi, { uv: () => [0, 1] });
  function abacaxi() {
    const o = superficie([], (u, v) => { const a = V * u, r = .5 * pow(sin(PI * v), .5); return [cos(a) * r, -.28 + .66 * cos(PI * v), sin(a) * r]; }, 44, 34, M.casca);
    [[9, .34, .34, .3], [8, .3, .52, .62], [6, .18, .72, .9]].forEach(([n, l, alto, reto], c) => {
      for (let k = 0; k < n; k++) {
        const a = (k + c * .5) / n * V + sorte() * .2, h = alto * (.9 + sorte() * .2);
        superficie(o, (u, t) => { const w = (u * 2 - 1) * .095 * pow(1 - t, .7) * (.6 + t * .9), r = .05 + l * (1 - reto * .5) * pow(t, 1.5) * 1.25; return [cos(a) * r - sin(a) * w, .33 + h * t - .12 * (1 - reto) * t * t * t, sin(a) * r + cos(a) * w]; }, 4, 8, M.folha, { uv: (u, t) => [u * 2 - 1, t] });
      }
    });
    return o;
  }
  function brigadeiro() {
    const o = esfera([], [0, 0, 0], [.85, .82, .85], M.granulado, 24, 16, () => [.15, 0]);
    espiral(240, p => {
      const a = sorte() * V, t = norma(vetorial(p, [.3, .9, .2])), b = vetorial(p, t), d = t.map((x, i) => x * cos(a) + b[i] * sin(a)), c = p.map((x, i) => x * (i === 1 ? .86 : .89)), cor = .25 + sorte() * .75;
      tubo(o, v => c.map((x, i) => x + d[i] * (v - .5) * .25), v => .053 * pow(max(0, 1 - pow(abs(v * 2 - 1), 5)), .5), M.granulado, 4, 4, () => [cor, 1]);
    });
    return o;
  }
  const bombom = () => superficie([], (u, v) => { const a = V * u, s = pow(sin(PI * v), .8), y = cos(PI * v); return [cos(a) * s * .96, y * .68 * (y < 0 ? .8 : 1), sin(a) * s * .8]; }, 36, 24, M.branco);

  /* ---------- Enfeites ---------- */
  function estrela(mat, fofa) {
    const o = [], B = PI / 5, dentro = fofa ? .52 : .42;
    const borda = a => { const t = abs(((a % (2 * B)) + 2 * B) % (2 * B) - B), q = B - t, r = dentro * sin(B) / (sin(q) + dentro * sin(B - q)); return fofa ? min(r, .97) * .72 + (dentro + .46 * pow(cos(q * 2.5) * .5 + .5, 1.5)) * .28 : r; };
    for (const s of [1, -1]) superficie(o, (u, v) => { const a = V * u, r = borda(a) * v; return [sin(a) * r, cos(a) * r, s * (fofa ? .27 * sqrt(max(0, 1 - pow(v, 2.4))) : .24 * (1 - v) + .015)]; }, fofa ? 60 : 40, fofa ? 8 : 2, mat);
    return o;
  }
  function floco() {
    const o = [], haste = (p, q, r) => tubo(o, t => p.map((x, i) => x + (q[i] - x) * t), t => r * pow(max(0, 1 - pow(abs(t * 2 - 1), 10)), .5), M.gelo, 7, 6);
    for (let k = 0; k < 6; k++) {
      const a = k * PI / 3, d = [sin(a), cos(a), 0], ponta = (r, b, l) => [d[0] * r + sin(a + b) * l, d[1] * r + cos(a + b) * l, 0];
      haste([0, 0, 0], d, .06);
      for (const [r, l] of [[.38, .26], [.64, .25]]) for (const b of [.95, -.95]) haste(d.map(x => x * r), ponta(r, b, l), .05);
    }
    esfera(o, [0, 0, 0], [.13, .13, .1], M.gelo, 14, 10);
    return o;
  }
  function arvore() {
    const o = [];
    [[.92, .28, .4], [.6, -.06, .56], [.24, -.42, .72], [-.1, -.78, .88]].forEach(([t, b, r], k) => superficie(o, (u, v) => {
      const a = V * u, q = min(1, v / .8), f = max(0, (v - .8) / .2), onda = 1 + .05 * cos(a * 9 + k) * q, R = r * (pow(q, .85) * (1 - f) + .25 * f) * onda;
      return [cos(a) * R, t + (b - t) * q + (f > 0 ? .07 * sin(PI * f) * -1 + .06 * f : 0), sin(a) * R];
    }, 36, 10, M.veludo, { vira: -1 }));
    tubo(o, v => [0, -.98 + .3 * v, 0], () => .14, M.veludo, 12, 2);
    superficie(o, (u, v) => [cos(V * u) * .14 * v, -.98, sin(V * u) * .14 * v], 12, 1, M.veludo);
    return junta(o, move(estrela(M.ouro, false), p => [p[0] * .2, p[1] * .2 + 1.02, p[2] * .3], n => n));
  }
  function laco() {
    const o = [];
    for (const s of [1, -1]) {
      for (const f of [1, -1]) superficie(o, (u, t) => {
        const w = u * 2 - 1, k = sin(PI * min(1, .04 + t * .96)), x = .08 + .84 * t + .06 * (1 - w * w) * pow(t, 5);
        return [s * x, .2 + w * (.12 + .33 * pow(t, .8)) + .08 * t, f * (.2 * pow(k, .6) * (1 - .55 * w * w) + .03) + .03 * sin(w * 10) * (1 - t)];
      }, 14, 12, M.veludo);
      superficie(o, (u, t) => { const w = u * 2 - 1; return [s * (.05 + .42 * t + .03 * sin(t * 6)) + w * (.1 + .13 * t), .12 - 1.02 * t + .16 * (1 - abs(w)) * pow(t, 7) + s * w * .05, .05 * sin(t * 5 + w * 2) - .03 + .03 * cos(w * 7) * (1 - t)]; }, 10, 12, M.veludo);
    }
    esfera(o, [0, .2, .05], [.15, .17, .19], M.veludo, 20, 14);
    return o;
  }

  /* ---------- Travessas ----------
     Todas têm o mesmo vidro oval. Mudam as camadas, a cobertura e o que vai em cima. */
  const FUNDO = .6, TOPO = .2, BASE = -.27; // profundidade, altura do creme e do fundo
  const SABORES_3D = ["limao", "uva", "morango", "ninho", "abacaxi", "duo", "brigadeiro"];
  const PI2 = PI / 2, rot = (a, b, c) => {
    const ca = cos(a), sa = sin(a), cb = cos(b), sb = sin(b), cc = cos(c), sc = sin(c);
    return [cb * cc, sa * sb * cc + ca * sc, -ca * sb * cc + sa * sc, -cb * sc, -sa * sb * sc + ca * cc, ca * sb * sc + sa * cc, sb, -sa * cb, ca * cb];
  };
  // Chantilly de bico: gominhos em espiral que sobem até a pontinha
  const bico = (tom, calda) => superficie([], (u, v) => {
    const a = V * u, q = min(1, v / .12), k = pow(1 - v, .72) * (.75 + .25 * sin(PI * min(1, v * 1.5))) * pow(q, .4), r = .78 * k * (1 + .17 * cos(8 * (a + v * 1.9)) * (1 - v * .5)), torto = .16 * pow(v, 3);
    return [cos(a) * r + torto, -.32 + 1.3 * pow(v, 1.12), sin(a) * r];
  }, 48, 16, M.creme, { uv: () => [tom, calda] });

  // Raspas e quadradinhos de chocolate espalhados por cima
  function raspas(o, n, larg, comp, livre, limite = .9) {
    for (let k = 0; k < n; k++) {
      let x, z;
      do { const a = sorte() * V, q = sqrt(sorte()) * limite; x = cos(a) * q; z = sin(a) * q * FUNDO; } while (livre(x, z));
      const R = rot((sorte() - .5) * 1.3, sorte() * V, (sorte() - .5) * 1.3), t = [larg * (.7 + sorte() * .7), .006 + sorte() * .007, comp * (.6 + sorte() * .8)], y = TOPO + .015 + sorte() * .045, c = sorte();
      for (let e = 0; e < 3; e++) for (const s of [1, -1]) {
        const d = [0, 0, 0], p = [0, 0, 0], q = [0, 0, 0]; d[e] = s; p[(e + 1) % 3] = 1; q[(e + 2) % 3] = 1;
        const gira = w => [0, 1, 2].map(i => R[i] * w[0] + R[3 + i] * w[1] + R[6 + i] * w[2]), N = gira(d);
        const v = ([a, b]) => { const g = gira([0, 1, 2].map(i => (d[i] + p[i] * a + q[i] * b) * t[i])); return [x + g[0], y + g[1], z + g[2], ...N, M.raspa, c, (y - TOPO) / .06]; };
        for (const w of [[-1, -1], [1, -1], [-1, 1], [-1, 1], [1, -1], [1, 1]]) o.push(...v(w));
      }
    }
  }

  function travessa(i, tom, itens) {
    const o = [];
    // Lateral com as camadas, vistas através do vidro
    superficie(o, (u, v) => { const a = V * u, k = v < .12 ? .74 + .07 * sqrt(1 - pow(1 - v / .12, 2)) : .81 + .155 * (v - .12) / .88; return [cos(a) * k, BASE + (TOPO - BASE) * v, sin(a) * k * FUNDO]; }, 120, 14, M.lateral + i);
    // Cobertura, com sombrinha embaixo do que está apoiado nela
    superficie(o, (u, v) => { const a = V * u, k = v * .985; return [cos(a) * k, TOPO + .018 * (1 - pow(v, 8)) + .006 * (1 - pow(v, 8)) * sin(cos(a) * k * 13 + 1) * cos(sin(a) * k * 11) + .004, sin(a) * k * FUNDO]; }, 90, 26, M.cobertura, {
      vira: -1, uv: (u, v, p) => { let luz = 1; for (const t of itens) { const d = Math.hypot(p[0] - t.p[0], p[2] - t.p[2]) / (t.s * 1.05); luz *= 1 - .5 * Math.exp(-d * d * .8); } return [tom, max(.25, luz)]; } });
    return o;
  }
  // Borda do vidro: a faixa acima do creme e a abinha
  function aro() {
    const o = [];
    superficie(o, (u, v) => { const a = V * u, k = .815 + .175 * v; return [cos(a) * k * 1.012, BASE + .06 + (.232 - BASE - .06) * v, sin(a) * k * FUNDO * 1.018]; }, 110, 8, M.vidro, { uv: (u, v) => [u, v * .6] });
    superficie(o, (u, v) => { const a = V * u, b = V * v, k = 1.012 + .024 * cos(b); return [cos(a) * k, .234 + .015 * sin(b), sin(a) * (k * FUNDO + .012)]; }, 120, 10, M.vidro, { uv: (u, v) => [u, 1], vira: ARO });
    return o;
  }
  const ARO = 1;

  const anel = (n, r, f) => Array.from({ length: n }, (_, k) => { const a = k / n * V; return f(a, [cos(a) * r, 0, sin(a) * r * FUNDO], k); });
  const item = (m, x, y, z, s, a = 0, b = 0, c = 0) => ({ m, p: [x, TOPO + y, z], s, r: rot(a, b, c) });
  const rumo = a => Math.atan2(-FUNDO * cos(a), -sin(a)); // direção da borda naquele ponto
  const moranguinho = superficie([], corpo(0, V), 40, 28, M.morango);
  const fatia = (() => { const m = metade(); return m.slice(0, (22 * 28 + 12 * 28) * 6 * 9); })();

  const MONTAGEM = {
    limao: [
      ...anel(12, .66, (a, p, k) => item("bico", p[0], .075, p[2], .205 + .015 * sin(k * 4), .1 * sin(k * 3), a * 3.3, .1 * cos(k * 5))), ...anel(6, .33, (a, p, k) => item("bico", p[0], .09, p[2], .21, .1 * cos(k * 3), a * 2.3, 0)),
      item("metade", -.3, .25, -.06, .185, -.5, .35, -.75), item("metade", .22, .27, -.1, .185, -.45, -.3, .8), item("metade", .03, .26, .13, .15, -.8, .2, 2.5),
      item("amora", -.53, .2, .1, .115, .4, 0, .6), item("amora", -.17, .23, .2, .118, .5, 1, -.4), item("amora", .33, .22, .16, .118, .3, 2, .5), item("amora", .57, .2, -.02, .11, .2, 1, -.6), item("amora", -.06, .3, -.16, .115, .1, 2, .2), item("amora", -.5, .19, -.16, .1, .1, 3, .2), item("amora", .45, .2, -.19, .1, .3, 1, .2),
      item("mirtilo", .13, .24, .24, .07, -.5, 0, .3), item("mirtilo", .5, .2, .13, .066, -.4, 1, -.2), item("mirtilo", -.37, .22, .18, .066, -.3, 1, .4), item("mirtilo", .1, .31, -.02, .068, -.5, 1, .1),
    ],
    uva: anel(19, .845, (a, p, k) => item("uva", p[0], .052, p[2], .108 + .006 * sin(k * 5), 0, 0, 0)).map((t, k) => ({ ...t, r: rot(0, rumo(k / 19 * V), PI2 + .1 * sin(k * 7)) })),
    morango: [
      item("moranguinho", -.2, .1, .03, .15, .15, 0, 2.85), item("moranguinho", -.03, .12, -.09, .15, -.1, 1, 3.2), item("moranguinho", .02, .11, .09, .155, .1, 2, 3.1), item("moranguinho", .2, .11, -.04, .15, .1, 1, 3.45), item("moranguinho", .22, .09, .12, .14, -.2, 2, 3.5),
      ...anel(17, 1, (a, p, k) => { const q = .865; return { m: "fatia", p: [cos(a) * q, -.075 + .012 * sin(k * 3), sin(a) * q * FUNDO], s: .15, r: rot(0, Math.atan2(cos(a) * FUNDO, sin(a)), PI) }; }),
    ],
    ninho: [
      ...anel(23, .75, (a, p) => ({ ...item("bicoNinho", p[0], .05, p[2], .2), r: rot(0, rumo(a), 1.05) })),
      item("bombom", -.24, .075, -.02, .15, 0, .25, 0), item("bombom", .01, .085, 0, .155, 0, .25, 0), item("bombom", .26, .075, .02, .15, 0, .25, 0),
      item("lasca", -.42, .05, .1, .06, .4, 1, .3), item("lasca", .46, .05, .08, .06, .3, 2, .2), item("lasca", .1, .04, .22, .055, .5, 1, .2), item("lasca", -.12, .04, -.22, .055, .5, 3, .2),
    ],
    abacaxi: [
      ...anel(17, .74, (a, p, k) => item("bicoBranco", p[0], .07, p[2], .19 + .012 * sin(k * 4), .1 * sin(k * 3), a * 3.3, .1 * cos(k * 5))),
      ...anel(14, .58, (a, p, k) => item("bicoBranco", p[0], .085, p[2], .17, .1 * cos(k * 3), a * 2.3, .1)),
      ...anel(11, .37, (a, p, k) => item("pedaco" + k % 3, p[0], .075 + .012 * sin(k * 5), p[2], .115, .35 * sin(k * 2), k * 1.7, .3 * cos(k * 3))),
      ...anel(5, .16, (a, p, k) => item("pedaco" + (k + 1) % 3, p[0], .11, p[2], .12, .3 * sin(k * 3), k * 2.1, .3 * cos(k))),
    ],
    duo: [
      // Morangos de um lado, uvas do outro, na borda e por dentro do creme
      ...Array.from({ length: 8 }, (_, k) => { const a = PI2 + .12 + k * .412; return item("metade", cos(a) * .8, .062, sin(a) * .8 * FUNDO, .152, 1.15, .12 * sin(k * 3), Math.atan2(-sin(a), -FUNDO * cos(a)) + (k % 3 === 1 ? .2 : -.1)); }),
      ...Array.from({ length: 10 }, (_, k) => { const a = k * .318 - PI2 + .14; return { ...item("uva", cos(a) * .835, .055, sin(a) * .835 * FUNDO, .112 + .005 * sin(k * 5)), r: rot(0, rumo(a), PI2 + .1 * sin(k * 7)) }; }),
      ...Array.from({ length: 8 }, (_, k) => { const a = PI2 + .16 + k * .4, q = .865; return { m: "fatia", p: [cos(a) * q, -.085 + .012 * sin(k * 3), sin(a) * q * FUNDO], s: .155, r: rot(0, Math.atan2(cos(a) * FUNDO, sin(a)), PI) }; }),
    ],
    brigadeiro: [
      ...anel(19, .81, (a, p, k) => item("bicoChoco", p[0], .06, p[2], .165, .1 * sin(k * 5), a * 3, .1 * cos(k * 3))),
      ...anel(7, .47, (a, p, k) => item("brigadeiro", p[0], .1, p[2], .135, k, k * 2, k)), item("brigadeiro", -.13, .14, .02, .135, 1, 2, 0), item("brigadeiro", .16, .14, -.02, .135, 2, 0, 1),
      item("lasca", .02, .25, .06, .085, .5, 1, .5), item("lasca", -.3, .2, .03, .08, -.4, 2, .6), item("lasca", .32, .2, .05, .08, .6, 0, -.5), item("lasca", .02, .16, .2, .075, .9, 1, .2), item("lasca", .02, .2, -.16, .08, .3, 3, -.5),
    ],
  };
  const pronta = {};
  SABORES_3D.forEach((s, i) => { pronta["travessa-" + s] = travessa(i, [1, 4, 4, 5, 1, 4, 3][i], MONTAGEM[s].filter(t => t.p[1] > TOPO)); });
  const perto = (lista, folga) => (x, z) => lista.some(t => Math.hypot(x - t.p[0], z - t.p[2]) < t.s * folga);
  raspas(pronta["travessa-uva"], 800, .011, .03, () => false, .78);
  raspas(pronta["travessa-morango"], 1250, .019, .021, perto(MONTAGEM.morango.slice(0, 5), .55), .91);
  raspas(pronta["travessa-duo"], 420, .013, .026, () => false, .7);
  // Fios de creme de avelã em cima do Ninho
  tubo(pronta["travessa-ninho"], v => { const z = .5 * sin(v * 15 * PI); return [-.56 + 1.12 * v, TOPO + .034, z * .5 * sqrt(1 - pow(2 * v - 1, 2) * .6)]; }, () => .016, M.choco, 8, 150);

  return { MONTAGEM, ...pronta, aro: aro(), bico: bico(0, 1), bicoNinho: bico(2, 0), bicoBranco: bico(0, 0), bicoChoco: bico(3, 0), pedaco0: pedaco(0), pedaco1: pedaco(1), pedaco2: pedaco(2), rodela: rodela(), abacaxi: abacaxi(), moranguinho, fatia, morango: morango(), metade: metade(), barrinha: barrinha(), lasca: lasca(), amora: amora(), uva: uva(), mirtilo: mirtilo(), brigadeiro: brigadeiro(), bombom: bombom(), estrela: estrela(M.ouro, false), veludo: estrela(M.veludo, true), floco: floco(), arvore: arvore(), laco: laco() };
})();

/* Cores, brilho e textura de cada material */
const MATERIAIS_3D = `
  float acaso(vec3 p) { p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float ruido(vec3 x) {
    vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
    return mix(mix(mix(acaso(i), acaso(i + vec3(1,0,0)), f.x), mix(acaso(i + vec3(0,1,0)), acaso(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(acaso(i + vec3(0,0,1)), acaso(i + vec3(1,0,1)), f.x), mix(acaso(i + vec3(0,1,1)), acaso(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  // Estúdio de fotografia: uma janela de luz grande, uma lateral e o chão avermelhado
  vec3 estudio(vec3 d, float a) {
    float alto = -d.y;
    vec3 c = mix(vec3(.1, .03, .025), vec3(.6, .5, .45), smoothstep(-.7, 1., alto));
    float k = dot(d, normalize(vec3(-.5, -.68, .62))), q = dot(d, normalize(vec3(.86, -.2, .25)));
    c += vec3(15., 14., 13.) * smoothstep(.91 - a * .7, .955 + a * .2, k) / (1. + a * a * 26.);
    c += vec3(6., 5., 4.4) * smoothstep(.86 - a * .6, .97 + a * .2, q) / (1. + a * a * 20.);
    return c;
  }
  // Tinta aquarela: aguadas em degraus tortos, pigmento que se junta e borda mais escura
  vec3 aquarela(vec3 c, vec3 o, float nv) {
    float L = dot(c, vec3(.3, .55, .15)), mancha = ruido(o * 2.3 + 3.) * .65 + ruido(o * 6.5) * .35, grao = ruido(o * 34.);
    float x = L * 4.2 + (mancha - .5) * 1.1 + (grao - .5) * .22, degrau = (floor(x) + smoothstep(.36, .64, fract(x))) / 4.2;
    c *= mix(1., (degrau + .05) / (L + .05), .72);
    c = pow(clamp(c, 0., 1.), vec3(.84)) * vec3(1.03, 1., .97);
    float d = .86 + (mancha - .5) * 1.1 + (grao - .5) * .5 + .95 * smoothstep(.42, .12, nv); // pigmento
    c = clamp(c, 0., 1.);
    return clamp(c - (c - c * c) * (d - 1.), 0., 1.);
  }
  vec3 pinta(int m, vec2 uv, vec3 o, vec3 n, vec3 tu, vec3 tv) {
    vec3 cor = vec3(.5), luz = normalize(vec3(-.5, -.68, .62)), brilhoCor = vec3(.045);
    float aspero = .3, passa = .25, forca = 1., felpa = 0., canto = 1.; vec3 dentro = vec3(0.);
    if (m == 0) {
      float linhas = 13., v = uv.y * linhas, l = floor(v), meio = (l + .5) / linhas, raio = .8 * pow(sin(3.1416 * pow(meio, .6)), .7);
      float q = max(3., floor(raio * 25.)), x = fract(uv.x * q + .5 * mod(l, 2.)) - .5, y = fract(v) - .5;
      vec2 d = vec2(x * 6.283 * raio / q, y * 2.15 / linhas); float borda = smoothstep(.02, .1, uv.y) * smoothstep(1., .95, uv.y);
      float r = length(d / vec2(.062, .08)), fundo = exp(-r * r * 1.1) * borda;
      n = normalize(n + (tu * d.x + tv * d.y) * 24. * fundo);
      cor = mix(vec3(.66, .012, .014), vec3(.5, .005, .01), uv.y);
      cor = mix(vec3(.78, .2, .1), cor, smoothstep(.0, .13, uv.y + .03 * ruido(o * 6.)));
      cor *= 1. - .5 * fundo; canto = .55 + .45 * smoothstep(.02, .2, uv.y); cor *= .86 + .28 * ruido(o * 5.);
      float s = smoothstep(1.05, .75, length(d / vec2(.021, .036))) * borda;
      cor = mix(cor, vec3(.78, .46, .1), s); n = normalize(n - (tu * d.x + tv * d.y) * 22. * s);
      aspero = .16; passa = .45; dentro = vec3(.5, .02, .01);
    } else if (m == 1) {
      float nervo = exp(-abs(uv.x) * 16.) * .5 + .18 * smoothstep(.6, 1., sin(uv.y * 34. - abs(uv.x) * 9.));
      cor = mix(vec3(.028, .11, .01), vec3(.1, .25, .03), nervo + .4 * ruido(o * 7.)); aspero = .42; passa = .55; dentro = vec3(.07, .15, .01);
    } else if (m == 2) {
      float t = abs(uv.x), v = uv.y, raia = ruido(vec3(v * 30. + t * 7., t * 2.5, 1.)) * .6 + .4 * ruido(vec3(v * 62. + t * 16., t * 4., 5.));
      float miolo = length(vec2(t * 1.15, (v - .4) * 1.55));
      cor = mix(vec3(.92, .55, .42), vec3(.8, .055, .03), smoothstep(.06, .5, miolo + raia * .22 - .08));
      cor = mix(cor, vec3(.92, .4, .28), smoothstep(.62, .85, raia) * smoothstep(.2, .4, t) * smoothstep(.95, .7, t) * .75);
      cor = mix(cor, vec3(.6, .03, .025), smoothstep(.1, .02, length(vec2(t * 1.2, (v - .42) * .42))) * .7);
      cor = mix(cor, vec3(.95, .75, .6), smoothstep(.16, .03, v));
      cor = mix(cor, vec3(.6, .01, .012), smoothstep(.86, .97, t));
      n = normalize(n + (ruido(o * 22.) - .5) * .25); aspero = .2; passa = .5; dentro = vec3(.5, .08, .04);
    } else if (m == 3) {
      cor = vec3(.062, .019, .008) * (.92 + .16 * ruido(o * 3.)); aspero = .2; n = normalize(n + (vec3(ruido(o * 4.), ruido(o * 4. + 9.), ruido(o * 4. + 19.)) - .5) * .06);
    } else if (m == 4) {
      vec3 g = vec3(ruido(o * 17.), ruido(o * 17. + 7.), ruido(o * 17. + 15.)) - .5, h = vec3(ruido(o * 41.), ruido(o * 41. + 7.), ruido(o * 41. + 15.)) - .5;
      n = normalize(n + g * .8 + h * .5); cor = mix(vec3(.045, .014, .007), vec3(.15, .055, .025), ruido(o * 13.) * .6 + ruido(o * 37.) * .4); aspero = .62; forca = .6;
    } else if (m == 5) {
      cor = mix(vec3(.006, .002, .009), vec3(.034, .003, .011), uv.x * uv.x * uv.x); aspero = .13; passa = .2; dentro = vec3(.07, .0, .014); canto = uv.y > .5 ? .2 + .8 * smoothstep(.82, 1.08, length(o / vec3(.8, .95, .8))) : .2;
    } else if (m == 6) {
      float veio = ruido(vec3(o.xz * 5., o.y * 1.4));
      cor = mix(vec3(.2, .34, .018), vec3(.36, .47, .045), veio); cor = mix(cor, vec3(.42, .33, .06), smoothstep(.75, .98, o.y) * .6);
      cor = mix(cor, vec3(.35, .25, .05), smoothstep(.8, .86, ruido(o * 19.)) * .25); aspero = .18; passa = .75; dentro = vec3(.36, .45, .03);
    } else if (m == 7) {
      cor = mix(vec3(.03, .009, .004), vec3(.115, .038, .015), uv.x); aspero = .24; canto = uv.y > .5 ? smoothstep(.78, .95, length(o / vec3(1., .97, 1.))) * .75 + .25 : .35; n = normalize(n + (ruido(o * 30.) - .5) * .12);
    } else if (m == 8) {
      float c = o.x * 2.1 + .22 * sin(o.z * 3. + o.y * 4.) + .08 * sin(o.y * 11.), f = fract(c) - .5, cima = smoothstep(-.42, -.3, o.y + .1 * sin(floor(c) * 4.)), fio = smoothstep(.2, .165, abs(f)) * cima;
      cor = mix(vec3(.83, .7, .48), vec3(.06, .019, .009), fio); n = normalize(n + tu * 0. + vec3(f, 0., 0.) * 3.2 * fio); aspero = mix(.3, .16, fio); passa = .35; dentro = vec3(.35, .25, .12) * (1. - fio);
    } else if (m == 9) {
      cor = vec3(.02); brilhoCor = vec3(1., .62, .2); aspero = .34; forca = 1.5; n = normalize(n + (vec3(ruido(o * 9.), ruido(o * 9. + 5.), ruido(o * 9. + 11.)) - .5) * .12);
    } else if (m == 10) {
      cor = vec3(.26, .004, .012) * (.75 + .5 * ruido(o * 4.)) * (.85 + .3 * ruido(o * 60.)); aspero = .9; forca = .12; felpa = 1.; n = normalize(n + (vec3(ruido(o * 5.), ruido(o * 5. + 5.), ruido(o * 5. + 11.)) - .5) * .35);
    } else if (m == 11) {
      cor = vec3(.8, .85, .9); aspero = .3; passa = .5; dentro = vec3(.3, .35, .42); n = normalize(n + (vec3(ruido(o * 24.), ruido(o * 24. + 5.), ruido(o * 24. + 11.)) - .5) * .4);
    } else if (m == 12) {
      float po = ruido(o * 3.) * .6 + ruido(o * 11.) * .4; cor = mix(vec3(.01, .012, .045), vec3(.065, .085, .19), smoothstep(.3, .85, po)); aspero = .5; forca = .7;
    }
    else if (m == 14) { // polpa do abacaxi, com as fibras
      float g = ruido(o * 4. + uv.x * 9.), raio = length(o.xy), fibra = uv.y > .5 ? ruido(vec3(atan(o.y, o.x) * 14., raio * 3., o.z * 2.)) : ruido(vec3(o.x * 12., o.y * 3., o.z * 12.) + uv.x * 5.);
      cor = mix(vec3(.8, .27, .006), vec3(.93, .46, .03), fibra * .7 + g * .3); cor = mix(cor, vec3(.95, .64, .2), smoothstep(.62, .85, fibra) * .5);
      if (uv.y > .5) cor = mix(cor, vec3(.8, .42, .04), smoothstep(.86, .95, raio) * .7);
      n = normalize(n + (vec3(fibra, g, ruido(o * 13.)) - .5) * .5); aspero = .16; passa = .75; dentro = vec3(.6, .2, .01);
    } else if (m == 18) { // casca do abacaxi, em losangos
      float q = uv.x * 11., w = uv.y * 8.; vec2 c = vec2(q + w, q - w), f = fract(c) - .5; float b = max(abs(f.x), abs(f.y));
      cor = mix(vec3(.68, .34, .035), vec3(.36, .26, .03), ruido(o * 5.)); cor = mix(cor, vec3(.12, .055, .01), smoothstep(.34, .48, b)); cor = mix(cor, vec3(.16, .07, .015), smoothstep(.13, .06, length(f)));
      n = normalize(n + (tu * (f.x + f.y) + tv * (f.x - f.y)) * .9); aspero = .42; forca = .7;
    }
    else if (m == 17) {
      cor = mix(vec3(.05, .016, .007), vec3(.15, .055, .026), uv.x) * (.85 + .3 * ruido(o * 40.)); aspero = .34; canto = .45 + .55 * clamp(uv.y, 0., 1.);
    } else if (m == 13 || m == 16) {
      int tom = int(uv.x + .5); float g = ruido(o * 6.), fino = ruido(o * 30.);
      cor = tom == 0 ? vec3(.84, .8, .74) : tom == 1 ? vec3(.86, .7, .34) : tom == 2 ? vec3(.86, .72, .47) : tom == 3 ? vec3(.105, .034, .014) : tom == 4 ? vec3(.07, .021, .009) : vec3(.84, .78, .7);
      passa = .5; aspero = tom == 3 || tom == 4 ? .2 : .42; dentro = cor * .35; forca = tom == 3 || tom == 4 ? 1. : .55;
      if (m == 16) { canto = uv.y; n = normalize(n + (vec3(ruido(o * 9.), .5, ruido(o * 9. + 7.)) - .5) * .28 + (vec3(fino, .5, ruido(o * 30. + 5.)) - .5) * (tom == 5 ? .5 : .08));
        if (tom == 5) cor = mix(cor, vec3(.2, .08, .035), smoothstep(.7, .78, ruido(o * 27.)) * .8); }
      else canto = .45 + .55 * smoothstep(-.35, .15, o.y);
      if (uv.y > .5 && m == 13) { // calda vermelha escorrendo
        float a = atan(o.z, o.x), fio = abs(fract(a * .4775 + .16 * sin(o.y * 5.) + .25 * g) - .5), desce = smoothstep(-.28, -.05, o.y + .25 * sin(floor(a * .4775 + .5) * 4.));
        float c = smoothstep(.13, .085, fio) * desce * smoothstep(.95, .8, o.y);
        cor = mix(cor, vec3(.42, .004, .01), c); aspero = mix(aspero, .1, c); forca = mix(forca, 1.1, c); dentro = mix(dentro, vec3(.3, .0, .01), c);
      }
    } else if (m >= 20) {
      // Camadas do doce, do fundo (0) até em cima (1)
      float a = uv.x * 6.28318, h = uv.y + .022 * sin(a * 7.) + .07 * (ruido(o * vec3(5., 2., 5.)) - .5), h2 = h + .14 * (ruido(o * 13.) - .5), mancha = ruido(o * vec3(9., 14., 9.)) * .6 + ruido(o * 25.) * .4;
      passa = .45;
      if (m == 20) {
        vec3 fruta = mix(vec3(.05, .003, .016), vec3(.26, .012, .04), smoothstep(.35, .75, mancha)); cor = vec3(.87, .66, .38);
        cor = mix(cor, vec3(.88, .74, .56), smoothstep(.5, .54, h)); float f = smoothstep(.27, .31, h2) * smoothstep(.58, .52, h2); f = max(f, smoothstep(.6, .72, mancha) * smoothstep(.5, .6, h) * smoothstep(.86, .76, h));
        cor = mix(cor, fruta, f); cor = mix(cor, vec3(.88, .73, .37), smoothstep(.84, .88, h));
      } else if (m == 21) {
        cor = vec3(.82, .78, .46); float q = fract(uv.x * 15.) - .5; float e = length(vec2(q * 1.25, (uv.y - .42 - .03 * sin(floor(uv.x * 15.) * 3.)) * 4.6));
        cor = mix(cor, mix(vec3(.5, .56, .14), vec3(.24, .34, .03), smoothstep(.2, .42, e)), smoothstep(.46, .4, e)); cor = mix(cor, vec3(.07, .021, .009), smoothstep(.8, .83, h + .05 * sin(a * 19.)));
      } else if (m == 22) {
        cor = mix(vec3(.88, .78, .7), vec3(.87, .76, .5), smoothstep(.25, .5, h)); cor = mix(cor, vec3(.75, .2, .17), smoothstep(.6, .85, mancha) * smoothstep(.45, .2, uv.y) * .55); cor = mix(cor, vec3(.07, .021, .009), smoothstep(.88, .91, h));
      } else if (m == 23) {
        cor = mix(vec3(.1, .036, .012), vec3(.36, .17, .065), mancha); cor = mix(cor, vec3(.87, .68, .38), smoothstep(.27, .31, h2)); cor = mix(cor, vec3(.095, .03, .012), smoothstep(.68, .7, h)); cor = mix(cor, vec3(.86, .74, .52), smoothstep(.86, .89, h));
      } else if (m == 24) {
        // creme branco, abacaxi em calda e creme amarelo
        vec3 calda = mix(vec3(.5, .21, .012), vec3(.8, .46, .035), smoothstep(.3, .7, mancha)); calda = mix(calda, vec3(.36, .03, .012), smoothstep(.72, .8, ruido(o * 5.5 + 2.)) * .8);
        cor = vec3(.88, .84, .77); cor = mix(cor, calda, smoothstep(.3, .34, h2)); cor = mix(cor, vec3(.88, .74, .44), smoothstep(.66, .7, h2));
      } else if (m == 26) {
        cor = mix(vec3(.085, .026, .01), vec3(.135, .046, .019), ruido(o * 4.)); cor = mix(cor, vec3(.05, .015, .006), smoothstep(.035, .0, abs(h - .52)) * .7); cor *= .85 + .3 * mancha;
      } else {
        // creme com uvas fatiadas no lado direito; os morangos são peças de verdade
        cor = vec3(.87, .74, .42); float lado = smoothstep(.02, .1, cos(a)), q = fract(uv.x * 15. + .5) - .5, e = length(vec2(q * 1.2, (uv.y - .36 - .04 * sin(floor(uv.x * 15. + .5) * 3.)) * 3.1));
        cor = mix(cor, mix(vec3(.55, .6, .16), vec3(.26, .36, .03), smoothstep(.2, .42, e)), smoothstep(.46, .4, e) * lado); cor = mix(cor, vec3(.07, .021, .009), smoothstep(.85, .88, h + .03 * sin(a * 19.)));
      }
      dentro = cor * .3; aspero = .12; forca = 1.; canto = .62 + .38 * smoothstep(0., .25, uv.y);
      float g = fract(uv.x * 30.) - .5; g *= 1.; float nerv = exp(-g * g * 90.); // frisos do vidro
      n = normalize(n + tu * g * 9. * nerv); cor = mix(cor, cor * 1.12 + .03, nerv);
    }
    float claro = dot(n, luz), difusa = max(0., (claro + passa) / (1. + passa)), nv = clamp(n.z, 0., 1.);
    vec3 c = cor * (difusa * vec3(1.55, 1.45, 1.32) + mix(vec3(.12, .05, .04), vec3(.34, .31, .3), .5 - .5 * n.y) + max(0., dot(n, normalize(vec3(.86, -.2, .25)))) * .4) * canto;
    c += dentro * passa * (pow(1. - nv, 2.) * .45 + max(0., -claro) * .35);
    vec3 f = brilhoCor + (max(vec3(1. - aspero), brilhoCor) - brilhoCor) * pow(1. - nv, 5.);
    c += estudio(reflect(vec3(0., 0., -1.), n), aspero) * f * forca * canto;
    c += felpa * vec3(.5, .02, .035) * pow(1. - nv, 2.2) * (.35 + .65 * difusa);
    c *= m == 13 || m == 16 || m >= 20 ? mix(vec3(.74), vec3(1.2, 1.1, 1.02), smoothstep(.15, .6, cor.r)) : vec3(.72);
    c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14);
    return aquarela(pow(clamp(c, 0., 1.), vec3(1. / 2.2)), o, nv);
  }
  // Vidro: quase transparente, só com reflexos
  vec4 vidro(vec3 n, vec2 uv) {
    if (n.z < 0.) n = -n;
    float aba = step(.9, uv.y), f = .05 + .95 * pow(1. - clamp(n.z, 0., 1.), 4.);
    vec3 r = estudio(reflect(vec3(0., 0., -1.), n), .09) * (f * .7 + .05 * aba) + vec3(.3, .29, .28) * f * .35;
    r = r / (1. + r * .6);
    float a = clamp(.035 + aba * .13 + f * .3 + max(r.r, r.b) * .5, 0., .92);
    return vec4(pow(r, vec3(1. / 1.7)) * a + vec3(.8, .8, .78) * aba * .07, a);
  }`;

// Pincel: passa sobre a travessa pronta e transforma a imagem em pintura
const PINCEL_3D = `
  in vec2 vUv; uniform sampler2D uFoto; uniform vec2 uPx; uniform float uEscala, uTreme; out vec4 cor;
  float sorte2(vec2 p) { p = fract(p * vec2(.1031, .1173)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.); }
  float nuvem(vec2 x) { vec2 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(sorte2(i), sorte2(i + vec2(1, 0)), f.x), mix(sorte2(i + vec2(0, 1)), sorte2(i + vec2(1, 1)), f.x), f.y); }
  float luz(vec4 c) { return dot(c.rgb, vec3(.3, .55, .15)); }
  void main() {
    vec2 e = uPx * uEscala, p = vUv / e;
    if (texture(uFoto, vUv).a + texture(uFoto, vUv + 3.5 * e).a + texture(uFoto, vUv - 3.5 * e).a + texture(uFoto, vUv + vec2(3.5, -3.5) * e).a + texture(uFoto, vUv + vec2(-3.5, 3.5) * e).a < .004) { cor = vec4(0.); return; } // vazio: nem pinta
    // Mão solta: o contorno treme um pouquinho
    vec2 uv = vUv + (vec2(nuvem(p * .05), nuvem(p * .05 + 31.)) - .5) * 5. * uTreme * e + (vec2(nuvem(p * .21 + 9.), nuvem(p * .21 + 57.)) - .5) * 1.8 * uTreme * e;
    // Pinceladas: cada ponto puxa a cor do lado mais uniforme
    vec4 soma = vec4(0.); float pesos = 0.;
    for (int k = 0; k < 4; k++) {
      vec2 lado = vec2(k % 2 == 0 ? 1. : -1., k < 2 ? 1. : -1.); vec4 m = vec4(0.); float q = 0.;
      for (int i = 0; i < 3; i++) for (int j = 0; j < 3; j++) { vec4 c = texture(uFoto, uv + lado * vec2(i, j) * 1.15 * e); float l = luz(c); m += c; q += l * l; }
      m /= 9.; float l = luz(m), v = max(0., q / 9. - l * l), w = (m.a * m.a + .001) / (1e-4 + v * v * 60. + v * .05);
      soma += m * w; pesos += w;
    }
    vec4 c = soma / pesos; float a = texture(uFoto, uv).a;
    if (c.a < .004) { cor = vec4(0.); return; }
    vec3 t = clamp(c.rgb / c.a, 0., 1.);
    // Pigmento acumulado nas beiradas, manchas de água e grão do papel
    vec2 g = 1.7 * e; float gx = luz(texture(uFoto, uv + vec2(g.x, 0.))) - luz(texture(uFoto, uv - vec2(g.x, 0.))), gy = luz(texture(uFoto, uv + vec2(0., g.y))) - luz(texture(uFoto, uv - vec2(0., g.y)));
    float beira = min(1., length(vec2(gx, gy)) * 1.4), agua = nuvem(p * .028 + 4.) * .6 + nuvem(p * .075) * .4, papel = nuvem(p * .55) * .5 + nuvem(p * 1.15 + 7.) * .5;
    float d = 1. + (agua - .5) * 1. + (papel - .5) * .75 + beira * .6;
    t = t - (t - t * t) * (d - 1.);
    t = mix(vec3(luz(vec4(t, 1.))), t, 1.08 + .16 * smoothstep(.1, .4, luz(vec4(t, 1.)))); // cor viva, como tinta ainda molhada
    t = mix(t, vec3(1., .97, .91), .1 * smoothstep(.55, .85, papel) * luz(vec4(t, 1.)));
    cor = vec4(clamp(t, 0., 1.) * a, a);
  }`;
