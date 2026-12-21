/* Topo em 3D: frutas e chocolates voam e formam a sobremesa.
   Tudo é modelado em modelos3d.js; nada aqui usa foto. */
(() => {
  const abertura = document.querySelector(".abertura"), palco = document.querySelector(".palco"), nome = document.querySelector(".nome-topo"), sombra = document.querySelector(".chao");
  const parado = () => abertura.classList.add("sem3d"); // mostra a foto comum
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return parado();
  const tela = document.querySelector(".cena3d");
  const gl = tela.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, depth: true });
  if (!gl) return parado();

  // "pecas" são os modelos que voam em volta de cada sabor
  const PRATOS = [
    { id: "limao", pecas: ["morango", "amora", "metade", "mirtilo", "amora", "morango", "mirtilo", "metade", "amora"] },
    { id: "uva", pecas: ["uva", "barrinha", "uva", "uva", "lasca", "uva", "uva"] },
    { id: "morango", pecas: ["morango", "metade", "barrinha", "morango", "lasca", "metade", "morango"] },
    { id: "ninho", pecas: ["bombom", "barrinha", "bombom", "lasca", "bombom"] },
    { id: "abacaxi", pecas: ["abacaxi", "rodela", "pedaco0", "rodela", "abacaxi", "pedaco1", "rodela"] },
    { id: "duo", pecas: ["morango", "uva", "metade", "uva", "barrinha", "uva", "morango", "lasca"] },
    { id: "brigadeiro", pecas: ["brigadeiro", "barrinha", "brigadeiro", "lasca", "brigadeiro"] },
  ];
  const TAMANHO = { abacaxi: 1.25, rodela: .95, pedaco0: .72, pedaco1: .72, mirtilo: .62, lasca: .7, barrinha: .92, uva: .9, floco: .85, estrela: .8, veludo: .85, laco: 1.15, arvore: 1.05, amora: .95 };
  // Veludo vermelho só no painel verde: no fundo vermelho ele some
  const NATAL = { verde: ["laco", "estrela", "veludo", "floco", "arvore"], vermelho: ["estrela", "floco"] };
  const FOCO = 1100, COLUNAS = 28, LINHAS = 18, DURACAO = 2300;

  const programa = (v, f) => {
    const p = gl.createProgram();
    for (const [tipo, fonte] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const s = gl.createShader(tipo);
      gl.shaderSource(s, "#version 300 es\nprecision highp float;\n" + fonte);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
    return { p, u, a: n => gl.getAttribLocation(p, n) };
  };
  const CAMERA = `
    uniform vec2 uTela, uCentro; uniform mat3 uGiro; uniform float uReto;
    vec4 projeta(vec3 p) {
      p = uGiro * p;
      float w = mix(max(.12, 1. - p.z / ${FOCO}.), 1., uReto);
      vec2 c = uCentro * 2. / uTela - 1.;
      vec2 q = c * w + p.xy * 2. / uTela;
      return vec4(q.x, -q.y, 0., w);
    }`;

  let prato, peca, neve, borrao, pincel;
  try {
    // A travessa 3D é desenhada numa folha, e a folha é feita de retalhos que se encaixam e se soltam
    prato = programa(`${CAMERA}
      in vec2 aUv, aMeio, aCanto;
      uniform vec2 uLado; uniform float uFora, uTempo, uVira;
      out vec2 vUv, vCanto; out float vK;
      float sorte(vec2 p, float s) { return fract(sin(dot(p, vec2(127.1, 311.7)) + s) * 43758.5453); }
      vec3 volume(vec2 u) { return vec3((u - .5) * uLado, 0.); }
      void main() {
        vec3 c = volume(aMeio), d = volume(aUv) - c;
        float a = sorte(aMeio, 1.), b = sorte(aMeio, 2.), e = sorte(aMeio, 3.);
        float k = clamp(uFora * 1.55 - a * .35 - length(aMeio - .5) * .28, 0., 1.);
        k = k * k * (3. - 2. * k);
        // Cada retalho gira no próprio eixo
        float t = k * (4. + b * 7.) * uVira;
        vec3 eixo = normalize(vec3(a - .5, b - .5, e - .5) + .001);
        d = mix(d * cos(t) + cross(eixo, d) * sin(t) + eixo * dot(eixo, d) * (1. - cos(t)), d, step(k, 0.));
        d *= 1. + k * (.9 * a - .2);
        vec2 rumo = normalize((aMeio - .5) + (vec2(b, e) - .5) * .7 + .001);
        c.xy += rumo * k * uLado.x * (.35 + a * .95);
        float g = k * (.7 + b) * uVira;
        c.xy = mat2(cos(g), sin(g), -sin(g), cos(g)) * c.xy;
        c.z += k * (e * 1150. - 420.);
        c.y += sin(uTempo * 1.3 + a * 6.) * 8. * k;
        vUv = aUv; vCanto = aCanto; vK = k;
        gl_Position = projeta(c + d);
      }`, `
      in vec2 vUv, vCanto; in float vK; uniform sampler2D uFoto; out vec4 cor;
      void main() {
        vec4 t = texture(uFoto, vec2(vUv.x, 1. - vUv.y));
        float r = length(vCanto * vec2(1., .9 + .25 * vCanto.x));
        float folha = mix(1., smoothstep(1.02, .86, r), smoothstep(0., .12, vK));
        cor = t * folha * (1. - smoothstep(.72, 1., vK));
      }`);
    // As peças são malhas 3D com material próprio
    peca = programa(`${CAMERA}
      in vec3 aPos, aDir; in vec3 aMat; in vec4 iLugar; in vec3 iX, iY, iZ;
      out vec3 vObj, vDir, vU, vV; out vec2 vUv; flat out int vMat;
      void main() {
        // Os modelos têm o "para cima" positivo; a tela, negativo
        mat3 m = mat3(iX, iY, iZ); vec3 e = vec3(1., -1., 1.);
        float a = aMat.y * 6.28318;
        vec3 tu = vec3(-sin(a), 0., cos(a)), tv = normalize(cross(tu, aDir) + 1e-4);
        if (tv.y > 0.) tv = -tv;
        vDir = m * (aDir * e); vU = m * (tu * e); vV = m * (tv * e);
        vObj = aPos; vUv = aMat.yz; vMat = int(aMat.x + .5);
        vec4 meio = projeta(iLugar.xyz);
        vec3 d = m * (aPos * e) * iLugar.w;
        gl_Position = meio + vec4(d.x * 2. / uTela.x, -d.y * 2. / uTela.y, 0., 0.);
        gl_Position.z = -clamp((iLugar.z + d.z) / 2600., -.98, .98) * gl_Position.w;
      }`, `
      in vec3 vObj, vDir, vU, vV; in vec2 vUv; flat in int vMat; uniform float uSombra; out vec4 cor;
      ${MATERIAIS_3D}
      void main() {
        vec3 n = normalize(vDir);
        if (vMat == 15) { cor = vidro(n, vUv); return; }
        if ((vMat == 1 || vMat == 10 || vMat == 12) && n.z < 0.) n = -n;
        cor = vec4(pinta(vMat, vUv, vObj, n, normalize(vU), normalize(vV)) * uSombra, 1.);
      }`);
    neve = programa(`${CAMERA}
      in vec4 iLugar; uniform float uPonto; out float vMole;
      void main() { gl_Position = projeta(iLugar.xyz); vMole = iLugar.z > 200. ? 1. : .35; gl_PointSize = iLugar.w * 2. * uPonto / gl_Position.w * (1. + vMole); }`, `
      in float vMole; out vec4 cor;
      void main() { float a = smoothstep(1., .75 - vMole * .75, length(gl_PointCoord * 2. - 1.)) * .85; cor = vec4(1., .985, .95, 1.) * a; }`);
    pincel = programa(`out vec2 vUv; void main() { vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.; vUv = p; gl_Position = vec4(p * 2. - 1., 0., 1.); }`, PINCEL_3D);
    borrao = programa(`out vec2 vUv; void main() { vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.; vUv = p; gl_Position = vec4(p * 2. - 1., 0., 1.); }`, `
      in vec2 vUv; uniform sampler2D uFoto; uniform vec2 uPasso; out vec4 cor;
      void main() {
        cor = texture(uFoto, vUv) * .1964;
        for (int i = 1; i < 5; i++) { float p = i == 1 ? .1747 : i == 2 ? .1210 : i == 3 ? .0660 : .0401; cor += (texture(uFoto, vUv + uPasso * float(i)) + texture(uFoto, vUv - uPasso * float(i))) * p; }
      }`);
  } catch (e) { console.warn(e); return parado(); }

  /* ---------- Formas ---------- */
  const guarda = dados => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(dados), gl.STATIC_DRAW); return b; };
  const liga = (pr, n, tam, passo, ini, div) => { const l = pr.a(n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, tam, gl.FLOAT, false, passo * 4, ini * 4); if (div) gl.vertexAttribDivisor(l, 1); };
  const CANTOS = [[0, 0], [0, 1], [1, 0], [1, 0], [0, 1], [1, 1]];

  const malhaPrato = [], SUB = 2;
  for (let l = 0; l < LINHAS; l++) for (let c = 0; c < COLUNAS; c++) for (let i = 0; i < SUB; i++) for (let j = 0; j < SUB; j++)
    for (const [a, b] of CANTOS) malhaPrato.push((c * SUB + i + a) / (COLUNAS * SUB), (l * SUB + j + b) / (LINHAS * SUB), (c + .5) / COLUNAS, (l + .5) / LINHAS, (i + a) / SUB * 2 - 1, (j + b) / SUB * 2 - 1);
  const vaoPrato = gl.createVertexArray();
  gl.bindVertexArray(vaoPrato);
  guarda(malhaPrato);
  liga(prato, "aUv", 2, 6, 0); liga(prato, "aMeio", 2, 6, 2); liga(prato, "aCanto", 2, 6, 4);

  const CAMPOS = 13, LOTE = 48, lote = new Float32Array(CAMPOS * LOTE), bufLote = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, bufLote);
  gl.bufferData(gl.ARRAY_BUFFER, lote.byteLength, gl.DYNAMIC_DRAW);
  const MODELOS = {};
  for (const [n, m] of Object.entries(MODELOS_3D)) {
    if (n === "MONTAGEM") continue;
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    guarda(m);
    liga(peca, "aPos", 3, 9, 0); liga(peca, "aDir", 3, 9, 3); liga(peca, "aMat", 3, 9, 6);
    gl.bindBuffer(gl.ARRAY_BUFFER, bufLote);
    liga(peca, "iLugar", 4, CAMPOS, 0, 1); liga(peca, "iX", 3, CAMPOS, 4, 1); liga(peca, "iY", 3, CAMPOS, 7, 1); liga(peca, "iZ", 3, CAMPOS, 10, 1);
    MODELOS[n] = { vao, total: m.length / 9 };
  }
  const pontos = new Float32Array(4 * 80), bufNeve = gl.createBuffer(), vaoNeve = gl.createVertexArray(), vaoVazio = gl.createVertexArray();
  gl.bindVertexArray(vaoNeve);
  gl.bindBuffer(gl.ARRAY_BUFFER, bufNeve);
  gl.bufferData(gl.ARRAY_BUFFER, pontos.byteLength, gl.DYNAMIC_DRAW);
  liga(neve, "iLugar", 4, 4, 0);
  gl.bindVertexArray(null);

  // Telas menores onde as peças muito perto ou muito longe são desenhadas e desfocadas
  const folhas = [0, 1].map(() => ({ t: gl.createTexture(), q: gl.createFramebuffer() })), fundura = gl.createRenderbuffer();
  const cheia = { t: gl.createTexture(), q: gl.createFramebuffer(), d: gl.createRenderbuffer() }; // peças nítidas, antes do pincel
  let lf = 0, af = 0;
  function medirFolhas() {
    lf = Math.max(2, Math.round(tela.width / 2)); af = Math.max(2, Math.round(tela.height / 2));
    gl.bindRenderbuffer(gl.RENDERBUFFER, fundura);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, lf, af);
    folhas.forEach(({ t, q }, i) => {
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, lf, af, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
      gl.bindFramebuffer(gl.FRAMEBUFFER, q);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      if (!i) gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, fundura);
    });
    gl.bindRenderbuffer(gl.RENDERBUFFER, cheia.d);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, tela.width, tela.height);
    gl.bindTexture(gl.TEXTURE_2D, cheia.t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, tela.width, tela.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    gl.bindFramebuffer(gl.FRAMEBUFFER, cheia.q);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, cheia.t, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, cheia.d);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  // Duas folhas bem nítidas: a travessa que sai e a que entra
  const bandejas = [0, 1].map(() => ({ t: gl.createTexture(), q: gl.createFramebuffer(), tela: gl.createFramebuffer(), c: gl.createRenderbuffer(), d: gl.createRenderbuffer() }));
  const AMOSTRAS = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), ALTO = .72;
  const crua = { t: gl.createTexture(), q: gl.createFramebuffer() }; // a travessa antes do pincel
  let lb = 0, ab = 0;
  function medirBandejas() {
    const l = Math.min(1400, Math.round(W * Math.max(1.5, nitidez * 1.35)));
    if (l === lb) return;
    lb = l; ab = Math.round(l * ALTO);
    bandejas.forEach(b => { b.n = -1; });
    for (const b of bandejas) {
      gl.bindRenderbuffer(gl.RENDERBUFFER, b.c); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, AMOSTRAS, gl.RGBA8, lb, ab);
      gl.bindRenderbuffer(gl.RENDERBUFFER, b.d); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, AMOSTRAS, gl.DEPTH_COMPONENT24, lb, ab);
      gl.bindFramebuffer(gl.FRAMEBUFFER, b.q);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, b.c); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, b.d);
    }
    for (const [textura, quadro] of [[crua.t, crua.q], ...bandejas.map(b => [b.t, b.tela])]) {
      gl.bindTexture(gl.TEXTURE_2D, textura);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, lb, ab, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      for (const [x, y] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, x, y);
      gl.bindFramebuffer(gl.FRAMEBUFFER, quadro);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, textura, 0);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  const vezes = (a, b) => { const o = []; for (let c = 0; c < 3; c++) for (let l = 0; l < 3; l++) o.push(a[l] * b[c * 3] + a[3 + l] * b[c * 3 + 1] + a[6 + l] * b[c * 3 + 2]); return o; };
  const IGUAL = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  // Monta a travessa: corpo, o que vai em cima e, por último, o vidro
  // Só redesenha quando o ângulo muda; enquanto voa em pedaços, basta uma vez
  function assar(n, b, giro, voando) {
    const mudou = b.giro ? Math.max(...giro.map((g, i) => Math.abs(g - b.giro[i]))) : 9;
    if (b.n === n && (mudou < .0035 || voando && mudou < .12)) return;
    b.n = n; b.giro = giro;
    const id = PRATOS[n].id, s = W * .468, grupos = new Map([["travessa-" + id, [[0, 0, 0, s, ...giro]]]]);
    for (const { m, p: [x, y, z], s: e, r } of MODELOS_3D.MONTAGEM[id]) {
      if (!grupos.has(m)) grupos.set(m, []);
      grupos.get(m).push([0, 1, 2].map(i => (giro[i] * x - giro[3 + i] * y + giro[6 + i] * z) * s).concat(e * s, vezes(giro, r)));
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, b.q);
    gl.viewport(0, 0, lb, ab);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(peca.p);
    gl.uniform2f(peca.u.uTela, W, W * ALTO); gl.uniform2f(peca.u.uCentro, W / 2, W * ALTO * .57); gl.uniformMatrix3fv(peca.u.uGiro, false, IGUAL); gl.uniform1f(peca.u.uReto, 1);
    desenhaPecas(grupos, 1);
    gl.depthMask(false);
    desenhaPecas(new Map([["aro", [[0, 0, 0, s, ...giro]]]]), 1);
    gl.depthMask(true);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, b.q); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, crua.q);
    gl.blitFramebuffer(0, 0, lb, ab, 0, 0, lb, ab, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    // Passa o pincel de aquarela
    gl.bindFramebuffer(gl.FRAMEBUFFER, b.tela);
    gl.useProgram(pincel.p);
    gl.bindVertexArray(vaoVazio);
    gl.disable(gl.BLEND);
    gl.bindTexture(gl.TEXTURE_2D, crua.t);
    gl.uniform2f(pincel.u.uPx, 1 / lb, 1 / ab);
    gl.uniform1f(pincel.u.uEscala, lb / 720); gl.uniform1f(pincel.u.uTreme, 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  /* ---------- Onde cada peça flutua ---------- */
  let larg = 0, alt = 0, cx = 0, cy = 0, W = 0, nitidez = Math.min(devicePixelRatio || 1, 1.3), pecas = [];
  const sorteio = (a, b) => a + Math.random() * (b - a);
  function medir() {
    const A = abertura.getBoundingClientRect(), P = palco.getBoundingClientRect();
    const nova = A.width !== larg || Math.abs(A.height - alt) > 2;
    larg = A.width; alt = A.height;
    cx = P.left - A.left + P.width / 2; cy = P.top - A.top + P.height / 2; W = P.width;
    tela.width = Math.round(larg * nitidez); tela.height = Math.round(alt * nitidez);
    medirFolhas();
    medirBandejas();
    if (nova) espalhar();
  }
  function espalhar() {
    const A = abertura.getBoundingClientRect();
    const livres = [...document.querySelectorAll(".varal,.abertura-texto>*,.saudacao,.legenda-topo")].map(e => { const r = e.getBoundingClientRect(); return [r.left - A.left - 16, r.top - A.top - 14, r.right - A.left + 16, r.bottom - A.top + 14]; });
    const estreita = larg < 821, fator = Math.max(.6, Math.min(1.1, W / 520)), ponto = [];
    // No celular, as peças ficam só na parte vermelha
    const teto = estreita ? cy - W * .75 : 0;
    const lugar = raio => { // raio: tamanho da peça na tela, para não cobrir os textos
      let melhor = null, nota = -1;
      for (let i = 0; i < 90; i++) {
        const s = [sorteio(-20, larg + 20), sorteio(teto, alt - 20)];
        if (livres.some(r => s[0] > r[0] - raio && s[0] < r[2] + raio && s[1] > r[1] - raio && s[1] < r[3] + raio)) continue;
        const naTravessa = Math.hypot((s[0] - cx) / (W * .5 + raio * 1.15), (s[1] - cy) / (W * .33 + raio * 1.1)) < 1;
        if (naTravessa) continue;
        const d = Math.min(200, ...ponto.map(p => Math.hypot(p[0] - s[0], p[1] - s[1]) - (p[2] + raio) * .7)) - Math.abs(s[0] - cx) * .05;
        if (d > nota) { nota = d; melhor = s; }
      }
      if (melhor) ponto.push([...melhor, raio]);
      return melhor;
    };
    let fruta = 0, noVerde = 0, noVermelho = 0;
    pecas = [];
    const total = estreita ? 18 : 32;
    for (let i = 0; i < total; i++) {
      const perto = i % 6 === 0, z = perto ? sorteio(260, 400) : i % 3 === 1 ? sorteio(-620, -260) : sorteio(-120, 190);
      const w = 1 - z / FOCO, tam = (perto ? sorteio(38, 48) : sorteio(27, 40)) * fator * (z < -200 ? 1.15 : 1), s = lugar(tam / w);
      if (!s) continue;
      const verde = !estreita && s[0] < larg / 2, enfeite = i % 4 === 1 && NATAL[verde ? "verde" : "vermelho"];
      pecas.push({ i: enfeite ? i : fruta++, x: (s[0] - cx) * w, y: (s[1] - cy) * w, z, tam,
        tipo: enfeite ? enfeite[(verde ? noVerde++ : noVermelho++) % enfeite.length] : null, f: sorteio(0, 6.3), v: sorteio(.5, 1) * (Math.random() < .5 ? -1 : 1), r: [sorteio(0, 6.3), sorteio(0, 6.3), sorteio(0, 6.3)], px: 0, py: 0, atraso: Math.random() });
    }
    for (let i = 0; i < (estreita ? 34 : 70); i++) {
      const z = sorteio(-600, 420);
      pecas.push({ neve: true, i, x: sorteio(-1, 1), y: Math.random(), z, tam: sorteio(1.6, 4.2), f: sorteio(0, 6.3), v: sorteio(14, 34), r: [0, 0, 0], px: 0, py: 0, atraso: Math.random() });
    }
  }

  /* ---------- Movimento ---------- */
  const suave = t => (t = Math.max(0, Math.min(1, t)), t * t * (3 - 2 * t)), chega = t => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
  let atual = -1, anterior = -1, inicio = 0, pronto = false, sentido = 1, rato = null, alvoX = 0, alvoY = 0, gx = 0, gy = 0, arraste = null, puxado = 0;
  const matriz = (a, b, c) => { // giro em x, y e z, em colunas
    const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
    return [cb * cc, sa * sb * cc + ca * sc, -ca * sb * cc + sa * sc, -cb * sc, -sa * sb * sc + ca * cc, ca * sb * sc + sa * cc, sb, -sa * cb, ca * cb];
  };
  function trocar(passo) {
    if (!pronto || performance.now() - inicio < DURACAO * .62) return;
    sentido = passo;
    anterior = atual;
    bandejas.reverse(); // a que sai aproveita o desenho que já está pronto
    atual = (atual + passo + PRATOS.length) % PRATOS.length;
    inicio = performance.now();
    nome.classList.add("trocando");
    setTimeout(() => { nome.textContent = PRATOS[atual].nome; nome.classList.remove("trocando"); }, 420);
  }

  function desenhaPrato(b, fora, t, vira) {
    gl.uniform2f(prato.u.uLado, W, W * ALTO);
    gl.uniform1f(prato.u.uFora, fora);
    gl.uniform1f(prato.u.uTempo, t);
    gl.uniform1f(prato.u.uVira, vira);
    gl.bindTexture(gl.TEXTURE_2D, b.t);
    gl.drawArrays(gl.TRIANGLES, 0, malhaPrato.length / 6);
  }
  function desenhaPecas(grupos, sombra) {
    gl.useProgram(peca.p);
    gl.uniform1f(peca.u.uSombra, sombra);
    gl.enable(gl.DEPTH_TEST);
    for (const [tipo, lista] of grupos) {
      const m = MODELOS[tipo], n = Math.min(LOTE, lista.length);
      for (let i = 0; i < n; i++) lote.set(lista[i], i * CAMPOS);
      gl.bindVertexArray(m.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufLote);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, lote, 0, n * CAMPOS);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, m.total, n);
    }
    gl.disable(gl.DEPTH_TEST);
  }
  // Desenha as peças numa folha e passa o pincel de aquarela por cima
  function pintadas(grupos, sombra) {
    if (!grupos.size) return;
    gl.bindFramebuffer(gl.FRAMEBUFFER, cheia.q);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    desenhaPecas(grupos, sombra);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.useProgram(pincel.p);
    gl.bindVertexArray(vaoVazio);
    gl.bindTexture(gl.TEXTURE_2D, cheia.t);
    gl.uniform2f(pincel.u.uPx, 1 / tela.width, 1 / tela.height);
    gl.uniform1f(pincel.u.uEscala, nitidez * .85); gl.uniform1f(pincel.u.uTreme, .6);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function desfocadas(grupos, sombra, raio) {
    if (!grupos.size) return;
    gl.viewport(0, 0, lf, af);
    gl.bindFramebuffer(gl.FRAMEBUFFER, folhas[0].q);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    desenhaPecas(grupos, sombra);
    gl.useProgram(borrao.p);
    gl.bindVertexArray(vaoVazio);
    const px = raio * nitidez / 2 / 4;
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, folhas[1].q);
    gl.bindTexture(gl.TEXTURE_2D, folhas[0].t);
    gl.uniform2f(borrao.u.uPasso, px / lf, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, tela.width, tela.height);
    gl.bindTexture(gl.TEXTURE_2D, folhas[1].t);
    gl.uniform2f(borrao.u.uPasso, 0, px / af);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  let visivel = false, quadro = 0, antes = 0, lentos = 0;
  function passo(agora) {
    const s = Math.min(.05, (agora - antes) / 1000 || .016), t = agora / 1000;
    antes = agora;
    // Aparelho mais simples: diminui a nitidez para continuar leve
    lentos = s > .027 ? lentos + 1 : Math.max(0, lentos - .5);
    if (lentos > 45 && nitidez > 1) { nitidez = 1; lentos = 0; medir(); }

    const m = 1 - Math.exp(-s * 4.5);
    puxado += ((arraste ? arraste.dx * .0035 : 0) - puxado) * (1 - Math.exp(-s * 12));
    gy += (alvoX * .3 + Math.sin(t * .55) * .09 - gy) * m;
    gx += (-alvoY * .13 + Math.cos(t * .43) * .035 - gx) * m;
    const giro = matriz(gx, gy + Math.max(-.6, Math.min(.6, puxado)), 0);

    // Ao rolar a página, a sobremesa se desfaz em pedaços
    const centroNaTela = (abertura.getBoundingClientRect().top + cy) / innerHeight;
    const rolada = suave((.27 - centroNaTela) / .3) * .92;
    const troca = Math.min(1, (agora - inicio) / DURACAO);
    const saindo = troca < 1 ? suave(troca / .62) : 1, entrando = 1 - chega((troca - .26) / .74);

    // Vista de cima, girando de leve com o mouse ou o arraste
    const foraA = Math.max(saindo, rolada), foraB = Math.max(entrando, rolada), vista = matriz(-.52 + gx * 1.2, -.18 + gy * 1.15 + puxado * 2.4, 0);
    gl.clearColor(0, 0, 0, 0);
    if (anterior >= 0 && foraA < 1) assar(anterior, bandejas[0], vista, true);
    if (foraB < 1) assar(atual, bandejas[1], vista, foraB > .04);
    gl.viewport(0, 0, tela.width, tela.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    const longe = new Map(), tras = new Map(), frente = new Map(), perto = new Map();
    let flocosNeve = 0;
    for (const p of pecas) {
      let x, y, z = p.z, tam = p.tam, tipo, rot;
      const w0 = 1 - z / FOCO;
      if (p.neve) {
        p.y = (p.y + p.v * s / alt) % 1;
        x = (p.x * .5 + .5) * larg + Math.sin(t * .5 + p.f) * 22 - cx; y = p.y * (alt + 40) - 20 - cy;
        pontos.set([x * w0, y * w0, z, tam], flocosNeve++ * 4);
        continue;
      } else {
        x = p.x + Math.sin(t * .6 * p.v + p.f) * 12; y = p.y + Math.cos(t * .7 * p.v + p.f) * 14;
        const solta = Math.max(0, Math.min(1, troca * 1.12 - p.atraso * .12));
        const prato = solta < .42 ? anterior : atual;
        if (prato < 0) continue;
        if (solta < .42) { // passa pela câmera
          const o = Math.pow(solta / .42, 2);
          x *= 1 + o * .9; y *= 1 + o * .9; z = Math.min(860, z + o * 760); tam *= 1 - o * o;
        } else if (solta < 1) { // chega do fundo, em espiral
          const c = chega((solta - .42) / .58), a = (1 - c) * 2.6 * sentido, co = Math.cos(a), se = Math.sin(a), r = .12 + .88 * c, nx = x * r, ny = y * r;
          x = nx * co - ny * se; y = nx * se + ny * co; z = -1500 + (z + 1500) * c; tam *= Math.min(1, (solta - .42) * 5);
        }
        if (rolada) { x *= 1 + rolada * .7; y *= 1 + rolada * .7; z = Math.min(860, z + rolada * 260); }
        const lista = PRATOS[prato].pecas;
        tipo = p.tipo ?? lista[p.i % lista.length];
        // Foge do mouse ou do dedo
        let ex = 0, ey = 0;
        if (rato) { const w = 1 - z / FOCO, dx = cx + x / w - rato.x, dy = cy + y / w - rato.y, d = Math.hypot(dx, dy) || 1; if (d < 150) { const q = (1 - d / 150) * 85; ex = dx / d * q; ey = dy / d * q; } }
        p.px += (ex - p.px) * m; p.py += (ey - p.py) * m;
        x += p.px; y += p.py;
        // Giro livre: as peças têm frente, verso e lados de verdade
        const voo = (1 - Math.min(1, troca * 1.1)) * 5 * p.v, q = (p.px + p.py) * .014;
        rot = p.tipo ? matriz(Math.sin(t * .5 * p.v + p.r[0]) * .45 + voo, Math.sin(t * .6 + p.r[1]) * .75 + voo * .5, Math.sin(t * .3 * p.v + p.r[2]) * .35 + q)
          : matriz(p.r[0] + t * .3 * p.v + voo, p.r[1] + t * .24 * p.v + q, p.r[2] + t * .13 * p.v + voo * .5);
      }
      tam *= TAMANHO[tipo] || 1;
      if (tam < .5) continue;
      const g = z > 200 ? perto : z >= 0 ? frente : z > -220 ? tras : longe;
      if (!g.has(tipo)) g.set(tipo, []);
      g.get(tipo).push([x, y, z, tam, ...rot]);
    }

    const camera = pr => {
      gl.useProgram(pr.p);
      gl.uniform2f(pr.u.uTela, larg, alt); gl.uniform2f(pr.u.uCentro, cx, cy); gl.uniformMatrix3fv(pr.u.uGiro, false, giro); gl.uniform1f(pr.u.uReto, 0);
    };
    camera(peca);
    desfocadas(longe, .9, 2);
    pintadas(tras, .96);
    camera(prato); gl.bindVertexArray(vaoPrato);
    gl.uniformMatrix3fv(prato.u.uGiro, false, IGUAL);
    if (anterior >= 0 && foraA < 1) desenhaPrato(bandejas[0], foraA, t, sentido);
    if (foraB < 1) desenhaPrato(bandejas[1], foraB, t, -sentido);
    pintadas(frente, 1);
    desfocadas(perto, 1, 4);
    camera(neve); gl.uniform1f(neve.u.uPonto, nitidez);
    gl.bindVertexArray(vaoNeve);
    gl.bindBuffer(gl.ARRAY_BUFFER, bufNeve);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, pontos);
    gl.drawArrays(gl.POINTS, 0, flocosNeve);
    sombra.style.opacity = 1 - Math.max(Math.min(entrando, troca < .4 ? saindo : 1), rolada);
    quadro = visivel ? requestAnimationFrame(passo) : 0;
  }

  /* ---------- Toque e mouse ---------- */
  abertura.addEventListener("pointermove", e => {
    const A = abertura.getBoundingClientRect();
    rato = { x: e.clientX - A.left, y: e.clientY - A.top };
    alvoX = Math.max(-1, Math.min(1, (rato.x - cx) / (larg * .5)));
    alvoY = Math.max(-1, Math.min(1, (rato.y - cy) / (alt * .5)));
  });
  abertura.addEventListener("pointerleave", () => { rato = null; alvoX = alvoY = 0; });
  palco.addEventListener("pointerdown", e => { arraste = { x: e.clientX, dx: 0 }; });
  addEventListener("pointermove", e => { if (arraste) arraste.dx = e.clientX - arraste.x; });
  let arrastou = false;
  addEventListener("pointerup", e => {
    if (e.pointerType !== "mouse") { rato = null; alvoX = alvoY = 0; }
    if (!arraste) return;
    arrastou = Math.abs(arraste.dx) > 12;
    if (Math.abs(arraste.dx) > 50) trocar(arraste.dx < 0 ? 1 : -1);
    arraste = null;
  });
  addEventListener("pointercancel", () => { arraste = rato = null; alvoX = alvoY = 0; });
  palco.addEventListener("click", () => { if (!arrastou) trocar(1); arrastou = false; });
  tela.addEventListener("webglcontextlost", () => { visivel = false; parado(); });

  /* ---------- Começo ---------- */
  (async () => {
    PRATOS.forEach(p => { p.nome = SABORES.find(s => s.id === p.id)?.nome || ""; });
    await document.fonts.ready;
    medir();
    new ResizeObserver(medir).observe(abertura);
    pronto = true;
    atual = 0;
    nome.textContent = PRATOS[0].nome;
    inicio = performance.now() - DURACAO * .2;
    new IntersectionObserver(([e]) => {
      visivel = e.isIntersecting;
      if (visivel && !quadro) { antes = performance.now(); quadro = requestAnimationFrame(passo); }
    }).observe(abertura);
  })();
})();
