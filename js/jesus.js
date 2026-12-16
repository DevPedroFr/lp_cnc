/* ================= JESUS PASSEANDO =================
   Um pequeno Jesus entra de lado caminhando, vira de frente no meio da
   tela, dá tchau, volta a ficar de lado e sai.
   Só na tela de login: aparece logo que essa tela abre (link, atualizar
   a página ou sair do app) e depois a cada 15 minutos enquanto ela estiver aberta. */
(() => {
const INTERVALO = 15 * 60 * 1000;   // 15 minutos
const DURACAO = 12000;              // tempo total da passagem (ms)
const PARA = 0.40, VOLTA = 0.64;    // em que parte da passagem ele para e volta a andar
const GIRO = 360;                   // tempo para virar (ms)

if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

const PELE = '#F3C9A2', PELE2 = '#E2AE85', CABELO = '#9C6B3F', CABELO2 = '#B88654', BARBA = '#8A5A33';
const ROBE = '#FAFBFD', ROBE2 = '#DCE0EA', FAIXA = '#E6CFA4', MANTO = '#D9262F', MANTO2 = '#A81C24';

/* ---------- de lado (olhando para a direita) ---------- */
const LADO = `
<g class="j-lado">
  <path fill="${CABELO}" d="M36 40 C34 16 56 8 70 12 C84 16 88 30 84 40 L80 60 C74 72 66 84 58 90 C48 96 34 92 30 84 C36 78 28 68 34 60 C28 54 34 46 36 40Z"/>
  <path d="M44 60 C40 70 42 80 36 86 M52 66 C50 76 52 84 46 90" stroke="${CABELO2}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>
  <g class="j-perna j-perna-b"><rect x="52" y="138" width="9" height="20" rx="4.5" fill="${PELE2}"/><ellipse cx="62" cy="158" rx="9" ry="4.5" fill="${PELE2}"/></g>
  <g class="j-braco-tras"><path d="M60 88 Q56 106 58 122" stroke="${ROBE2}" stroke-width="12" stroke-linecap="round" fill="none"/><circle cx="58" cy="126" r="5" fill="${PELE2}"/></g>
  <path fill="${ROBE}" stroke="${ROBE2}" stroke-width="1.5" d="M48 80 Q62 75 75 82 L84 148 Q62 154 40 148 Z"/>
  <path d="M52 120 L48 148 M66 120 L70 150" stroke="#E4E8F0" stroke-width="2" fill="none"/>
  <path d="M44 108 Q62 111 80 108 L81 117 Q62 120 43 117Z" fill="${FAIXA}"/>
  <path fill="${MANTO}" d="M48 80 Q62 74 72 84 Q62 96 56 110 Q50 128 52 150 Q44 152 40 148 Q41 108 48 80Z"/>
  <path d="M50 96 Q45 122 46 148" stroke="${MANTO2}" stroke-width="2.5" fill="none" opacity=".7"/>
  <g class="j-perna j-perna-a"><rect x="57" y="138" width="9" height="20" rx="4.5" fill="${PELE}"/><ellipse cx="67" cy="158" rx="9" ry="4.5" fill="${PELE}"/></g>
  <g class="j-braco-frente"><path d="M64 86 Q68 104 66 122" stroke="${ROBE2}" stroke-width="13.5" stroke-linecap="round" fill="none"/><path d="M64 86 Q68 104 66 122" stroke="${ROBE}" stroke-width="11" stroke-linecap="round" fill="none"/><circle cx="66" cy="126" r="5.5" fill="${PELE}"/></g>
  <rect x="58" y="68" width="11" height="14" rx="3" fill="${PELE2}"/>
  <ellipse cx="65" cy="46" rx="23" ry="26" fill="${PELE}"/>
  <ellipse cx="88" cy="51" rx="3.6" ry="3.2" fill="${PELE}"/>
  <ellipse cx="54" cy="50" rx="4.5" ry="5.5" fill="${PELE2}"/>
  <path fill="${CABELO}" d="M40 46 C36 20 58 12 72 15 C84 18 90 28 87 38 C80 30 72 28 64 30 C60 34 59 40 59 46 C55 42 48 42 44 50Z"/>
  <path fill="${CABELO}" d="M45 46 C40 60 44 76 53 84 C51 72 50 58 53 50Z"/>
  <path d="M50 22 C60 18 72 18 80 24" stroke="${CABELO2}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>
  <path d="M71 37 Q76 33.5 81 37" stroke="#7A4E2C" stroke-width="3.2" stroke-linecap="round" fill="none"/>
  <ellipse cx="77" cy="46" rx="3.3" ry="4.4" fill="#3A2416"/><circle cx="78" cy="44.5" r="1.1" fill="#fff"/>
  <circle cx="72" cy="55" r="3" fill="#F29E8E" opacity=".45"/>
  <path fill="${BARBA}" d="M56 52 C55 70 64 79 74 79 C83 79 89 70 89 57 C85 61 81 61 79 59 C75 57 71 59 67 60 C62 59 58 56 56 52Z"/>
  <path d="M74 64 Q81 69 86 63" stroke="#5A2A1A" stroke-width="2.6" stroke-linecap="round" fill="none"/>
</g>`;

/* ---------- de frente ---------- */
const FRENTE = `
<g class="j-frente">
  <path fill="${CABELO}" d="M24 50 C18 28 36 8 60 8 C84 8 102 28 96 50 C102 62 96 72 100 84 C94 94 84 92 82 86 L38 86 C36 92 26 94 20 84 C24 72 18 62 24 50Z"/>
  <path d="M26 62 C24 70 28 76 24 84 M94 62 C96 70 92 76 96 84" stroke="${CABELO2}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>
  <ellipse cx="50" cy="157" rx="7.5" ry="7" fill="${PELE}"/><ellipse cx="70" cy="157" rx="7.5" ry="7" fill="${PELE}"/>
  <path fill="${ROBE}" stroke="${ROBE2}" stroke-width="1.5" d="M41 81 Q60 75 79 81 L90 149 Q60 156 30 149 Z"/>
  <path d="M47 120 L43 149 M60 120 L60 153 M70 120 L74 150" stroke="#E4E8F0" stroke-width="2" fill="none"/>
  <path d="M56 79 L60 92 L64 79" stroke="${ROBE2}" stroke-width="1.5" fill="none"/>
  <path d="M35 107 Q60 113 85 107 L86 116 Q60 122 34 116Z" fill="${FAIXA}"/>
  <path fill="${MANTO}" d="M65 78 Q84 77 89 92 L97 146 Q91 155 80 151 Q85 120 75 100 Q70 88 65 78Z"/>
  <path d="M80 94 Q89 120 87 150" stroke="${MANTO2}" stroke-width="2.5" fill="none" opacity=".7"/>
  <ellipse cx="80" cy="125" rx="6" ry="5" fill="${PELE}"/>
  <g class="j-braco">
    <path d="M42 86 Q33 104 33 121" stroke="${ROBE2}" stroke-width="13.5" stroke-linecap="round" fill="none"/>
    <path d="M42 86 Q33 104 33 121" stroke="${ROBE}" stroke-width="11" stroke-linecap="round" fill="none"/>
    <g class="j-mao"><circle cx="33" cy="126" r="6" fill="${PELE}"/><path d="M29 131 L28 135 M32 132 L32 136.5 M35 131 L36 135" stroke="${PELE}" stroke-width="2.6" stroke-linecap="round"/></g>
  </g>
  <rect x="54" y="68" width="12" height="13" rx="3" fill="${PELE2}"/>
  <circle cx="35.5" cy="51" r="5" fill="${PELE2}"/><circle cx="84.5" cy="51" r="5" fill="${PELE2}"/>
  <ellipse cx="60" cy="47" rx="25" ry="27" fill="${PELE}"/>
  <path fill="${CABELO}" d="M34 50 C30 22 46 13 60 15 C74 13 90 22 86 50 C84 36 76 27 62 25 L60 29 L58 25 C44 27 36 36 34 50Z"/>
  <path fill="${CABELO}" d="M34 44 C28 58 30 72 39 80 C35 68 36 56 38 48Z"/>
  <path fill="${CABELO}" d="M86 44 C92 58 90 72 81 80 C85 68 84 56 82 48Z"/>
  <path d="M58 18 C50 20 44 26 40 34 M62 18 C70 20 76 26 80 34" stroke="${CABELO2}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>
  <path d="M44 39 Q49 35 54 38" stroke="#7A4E2C" stroke-width="3.2" stroke-linecap="round" fill="none"/>
  <path d="M66 38 Q71 35 76 39" stroke="#7A4E2C" stroke-width="3.2" stroke-linecap="round" fill="none"/>
  <ellipse cx="49" cy="47" rx="3.6" ry="4.6" fill="#3A2416"/><circle cx="50" cy="45.4" r="1.2" fill="#fff"/>
  <ellipse cx="71" cy="47" rx="3.6" ry="4.6" fill="#3A2416"/><circle cx="72" cy="45.4" r="1.2" fill="#fff"/>
  <path d="M58 51 Q60 56 62 51" stroke="#D99B74" stroke-width="2" fill="none" stroke-linecap="round"/>
  <circle cx="43" cy="55" r="3" fill="#F29E8E" opacity=".45"/><circle cx="77" cy="55" r="3" fill="#F29E8E" opacity=".45"/>
  <path fill="${BARBA}" d="M36 53 C36 70 46 80 60 80 C74 80 84 70 84 53 C80 61 76 63 72 61 C68 57 52 57 48 61 C44 63 40 61 36 53Z"/>
  <path d="M50 63 Q60 72 70 63 Q60 66 50 63Z" fill="#5A2A1A"/>
  <path d="M52 63.8 Q60 66.2 68 63.8" stroke="#fff" stroke-width="1.6" fill="none"/>
</g>`;

const css = document.createElement('style');
css.textContent = `
.jesus{position:fixed;left:0;bottom:16px;width:112px;z-index:60;pointer-events:none;
  animation:j-passar ${DURACAO}ms linear forwards;filter:drop-shadow(0 8px 10px rgba(14,31,77,.2))}
.jesus svg{display:block;width:100%;height:auto;overflow:visible}
.j-giro{transform-box:fill-box;transform-origin:50% 100%}
.j-sombra{fill:rgba(14,31,77,.16)}
.j-frente{display:none}
.jesus.frente .j-frente{display:inline}
.jesus.frente .j-lado{display:none}
.jesus.virando .j-giro{animation:j-virar ${GIRO}ms ease-in-out}
.j-andar{animation:j-balanco .45s ease-in-out infinite alternate}
.j-perna{transform-box:fill-box;transform-origin:50% 0}
.j-perna-a{animation:j-passo .45s ease-in-out infinite alternate}
.j-perna-b{animation:j-passo .45s ease-in-out infinite alternate-reverse}
.j-braco-frente,.j-braco-tras{transform-box:fill-box;transform-origin:50% 4%}
.j-braco-frente{animation:j-passo .45s ease-in-out infinite alternate-reverse}
.j-braco-tras{animation:j-passo .45s ease-in-out infinite alternate}
.jesus.frente .j-andar{animation:none}
.j-braco{transform-box:fill-box;transform-origin:75% 4%}
.jesus.frente .j-braco{animation:j-tchau ${Math.round(DURACAO * (VOLTA - PARA) - 2 * GIRO)}ms ease-in-out forwards}
.j-balao{position:absolute;left:66%;bottom:100%;margin-bottom:-6px;white-space:nowrap;
  font:800 13px Montserrat,sans-serif;color:#0E1F4D;background:#fff;padding:7px 12px;border-radius:14px 14px 14px 4px;
  box-shadow:0 8px 18px -8px rgba(14,31,77,.45);opacity:0;transform:translateY(6px) scale(.9);transition:.3s}
.jesus.frente .j-balao{opacity:1;transform:none}
@keyframes j-passar{
  0%{transform:translateX(-160px)}
  ${PARA * 100}%{transform:translateX(calc(50vw - 56px))}
  ${VOLTA * 100}%{transform:translateX(calc(50vw - 56px))}
  100%{transform:translateX(calc(100vw + 160px))}}
@keyframes j-virar{0%,100%{transform:scaleX(1)}50%{transform:scaleX(.08)}}
@keyframes j-balanco{from{transform:translateY(0)}to{transform:translateY(-3px)}}
@keyframes j-passo{from{transform:rotate(-16deg)}to{transform:rotate(16deg)}}
@keyframes j-tchau{
  0%{transform:rotate(0)}
  16%{transform:rotate(150deg)}
  28%{transform:rotate(125deg)}40%{transform:rotate(155deg)}
  52%{transform:rotate(125deg)}64%{transform:rotate(155deg)}
  80%{transform:rotate(150deg)}100%{transform:rotate(0)}}
@media (max-width:720px){
  .jesus{width:84px;bottom:20px}
  .j-balao{font-size:12px}
}`;
document.head.appendChild(css);

let passando = false;
let proxima = 0;
const timers = [];

function naLogin() {
  const login = document.getElementById('tela-login');
  return !!(login && getComputedStyle(login).display !== 'none');
}

// Vira (de lado <-> de frente): achata, troca o desenho no meio do giro e volta
function virar(el, deFrente) {
  el.classList.add('virando');
  timers.push(setTimeout(() => el.classList.toggle('frente', deFrente), GIRO / 2));
  timers.push(setTimeout(() => el.classList.remove('virando'), GIRO));
}

function passar() {
  if (passando) return;
  passando = true;
  proxima = Date.now() + INTERVALO;
  const el = document.createElement('div');
  el.className = 'jesus';
  el.innerHTML = `<div class="j-balao">Deus abençoe!</div>
    <svg viewBox="0 0 120 170" aria-hidden="true">
      <ellipse class="j-sombra" cx="62" cy="164" rx="28" ry="4.5"/>
      <g class="j-giro"><g class="j-andar">${LADO}${FRENTE}</g></g>
    </svg>`;
  document.body.appendChild(el);
  timers.push(setTimeout(() => virar(el, true), DURACAO * PARA));
  timers.push(setTimeout(() => virar(el, false), DURACAO * VOLTA - GIRO));
  timers.push(setTimeout(sumir, DURACAO + 200));
}
function sumir() {
  timers.splice(0).forEach(clearTimeout);
  document.querySelectorAll('.jesus').forEach(j => j.remove());
  passando = false;
}

// Logo que a tela de login aparece; depois, a cada 15 minutos enquanto ela estiver aberta
let estavaNaLogin = false;
setInterval(() => {
  if (!naLogin()) { if (estavaNaLogin) sumir(); estavaNaLogin = false; return; }
  if (!estavaNaLogin) { estavaNaLogin = true; proxima = Date.now() + 1000; }
  if (!document.hidden && Date.now() >= proxima) passar();
}, 500);
})();
