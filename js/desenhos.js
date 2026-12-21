/* Travessas pintadas em aquarela, cada uma com um sabor, com um desenho simples de reserva. */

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
