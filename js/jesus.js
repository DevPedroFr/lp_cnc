/* ================= JESUS PASSEANDO =================
   Um pequeno Jesus atravessa a tela, para no meio, dá tchau e sai.
   Só na tela de login: aparece logo que essa tela abre (link, atualizar
   a página ou sair do app) e depois a cada 15 minutos enquanto ela estiver aberta. */
(() => {
const INTERVALO = 15 * 60 * 1000;   // 15 minutos
const DURACAO = 11000;              // tempo total da passagem (ms)

if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

const SVG = `
<svg viewBox="0 0 100 150" aria-hidden="true">
  <ellipse class="j-sombra" cx="50" cy="146" rx="26" ry="4"/>
  <g class="j-corpo">
    <!-- pernas e sandálias -->
    <g class="j-perna j-perna-a"><rect x="38" y="118" width="9" height="20" rx="4" fill="#E8B48C"/><rect x="35" y="135" width="15" height="6" rx="3" fill="#7A4A26"/></g>
    <g class="j-perna j-perna-b"><rect x="53" y="118" width="9" height="20" rx="4" fill="#E8B48C"/><rect x="50" y="135" width="15" height="6" rx="3" fill="#7A4A26"/></g>
    <!-- braço de trás (parado) -->
    <path d="M30 62 Q22 84 26 104" stroke="#F4F6FA" stroke-width="11" stroke-linecap="round" fill="none"/>
    <circle cx="26" cy="106" r="5" fill="#E8B48C"/>
    <!-- robe branco -->
    <path d="M33 54 Q50 48 67 54 L78 126 Q50 132 22 126 Z" fill="#FFFFFF" stroke="#D5DCE8" stroke-width="2"/>
    <path d="M50 60 L50 126" stroke="#E6EBF3" stroke-width="2"/>
    <!-- faixa vermelha -->
    <path d="M36 54 L67 54 L44 112 L33 108 Z" fill="#C8323C"/>
    <path d="M60 54 L67 54 L46 108 L42 106 Z" fill="#A82730" opacity=".55"/>
    <!-- cabeça -->
    <path d="M30 34 Q28 12 50 10 Q72 12 70 34 L72 58 Q64 52 62 42 L38 42 Q36 52 28 58 Z" fill="#6B4226"/>
    <ellipse cx="50" cy="32" rx="15" ry="17" fill="#F1C29B"/>
    <path d="M35 30 Q36 52 50 54 Q64 52 65 30 Q62 42 56 43 Q50 40 44 43 Q38 42 35 30 Z" fill="#7A4A26"/>
    <path d="M35 26 Q40 14 50 14 Q60 14 65 26 Q58 19 50 20 Q42 19 35 26 Z" fill="#6B4226"/>
    <circle cx="44" cy="30" r="2" fill="#2A1A10"/><circle cx="56" cy="30" r="2" fill="#2A1A10"/>
    <path d="M45 38 Q50 41 55 38" stroke="#5A2E1A" stroke-width="1.8" stroke-linecap="round" fill="none"/>
    <circle cx="40" cy="35" r="2.4" fill="#F29E8E" opacity=".6"/><circle cx="60" cy="35" r="2.4" fill="#F29E8E" opacity=".6"/>
    <!-- braço que acena -->
    <g class="j-braco">
      <path d="M68 62 Q77 84 74 104" stroke="#FFFFFF" stroke-width="11" stroke-linecap="round" fill="none"/>
      <path d="M68 62 Q77 84 74 104" stroke="#D5DCE8" stroke-width="1.5" fill="none" opacity=".7"/>
      <circle class="j-mao" cx="74" cy="106" r="5.5" fill="#F1C29B"/>
    </g>
  </g>
</svg>`;

const css = document.createElement('style');
css.textContent = `
.jesus{position:fixed;left:0;bottom:18px;width:96px;z-index:60;pointer-events:none;
  animation:j-passar ${DURACAO}ms linear forwards;filter:drop-shadow(0 8px 10px rgba(14,31,77,.18))}
.jesus svg{display:block;width:100%;height:auto;overflow:visible}
.j-sombra{fill:rgba(14,31,77,.18)}
.j-corpo{animation:j-balanco .5s ease-in-out infinite alternate}
.j-perna{transform-box:fill-box;transform-origin:50% 0}
.j-perna-a{animation:j-passo .5s ease-in-out infinite alternate}
.j-perna-b{animation:j-passo .5s ease-in-out infinite alternate-reverse}
.j-braco{transform-box:fill-box;transform-origin:10% 5%}
.jesus.parado .j-corpo,.jesus.parado .j-perna{animation-play-state:paused}
.jesus.parado .j-braco{animation:j-tchau 2.6s ease-in-out forwards}
.j-balao{position:absolute;left:62%;bottom:100%;margin-bottom:2px;white-space:nowrap;
  font:800 13px Montserrat,sans-serif;color:var(--marinho,#0E1F4D);background:#fff;padding:7px 12px;border-radius:14px 14px 14px 4px;
  box-shadow:0 8px 18px -8px rgba(14,31,77,.45);opacity:0;transform:translateY(6px) scale(.9);transition:.3s}
.jesus.parado .j-balao{opacity:1;transform:none}
@keyframes j-passar{
  0%{transform:translateX(-140px)}
  40%{transform:translateX(calc(50vw - 48px))}
  64%{transform:translateX(calc(50vw - 48px))}
  100%{transform:translateX(calc(100vw + 140px))}}
@keyframes j-balanco{from{transform:translateY(0)}to{transform:translateY(-3px)}}
@keyframes j-passo{from{transform:rotate(-14deg)}to{transform:rotate(14deg)}}
@keyframes j-tchau{
  0%{transform:rotate(0)}
  18%{transform:rotate(-150deg)}
  30%{transform:rotate(-125deg)}42%{transform:rotate(-155deg)}
  54%{transform:rotate(-125deg)}66%{transform:rotate(-155deg)}
  80%{transform:rotate(-150deg)}100%{transform:rotate(0)}}
@media (max-width:720px){
  .jesus{width:72px;bottom:22px}
  .j-balao{font-size:12px}
}`;
document.head.appendChild(css);

let passando = false;
let proxima = 0;

function naLogin() {
  const login = document.getElementById('tela-login');
  return !!(login && getComputedStyle(login).display !== 'none');
}

function passar() {
  if (passando) return;
  passando = true;
  const el = document.createElement('div');
  el.className = 'jesus';
  el.innerHTML = '<div class="j-balao">Deus abençoe!</div>' + SVG;
  document.body.appendChild(el);
  const pausa = DURACAO * 0.40, fim = DURACAO * 0.64;
  setTimeout(() => el.classList.add('parado'), pausa);
  setTimeout(() => el.classList.remove('parado'), fim);
  setTimeout(() => { el.remove(); passando = false; }, DURACAO + 200);
  proxima = Date.now() + INTERVALO;
}
function sumir() { document.querySelectorAll('.jesus').forEach(j => j.remove()); passando = false; }

// Logo que a tela de login aparece; depois, a cada 15 minutos enquanto ela estiver aberta
let estavaNaLogin = false;
setInterval(() => {
  const agora = naLogin();
  if (!agora) { if (estavaNaLogin) sumir(); estavaNaLogin = false; return; }
  if (!estavaNaLogin) { estavaNaLogin = true; proxima = Date.now() + 1000; }
  if (!document.hidden && Date.now() >= proxima) passar();
}, 500);
})();
