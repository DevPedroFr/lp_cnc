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

/* ---------- cores (baseadas no bonequinho de referência) ---------- */
const C = {
  pele: '#F4CDA8', peleSombra: '#E3AC84', cabelo: '#93522A', cabeloEsc: '#6E3818', barba: '#8A4A22',
  robe: '#FFFFFF', robeSombra: '#D9DDE6', robeDobra: '#E4E7EE',
  manto: '#E23A30', mantoEsc: '#B51C22', sandalia: '#8A4A22', sandaliaEsc: '#683314',
  olho: '#9A5A2C', olhoEsc: '#3B1E0E', sobrancelha: '#4A2410'
};
const DEFS = `<defs>
  <radialGradient id="jg-pele" cx="45%" cy="38%" r="70%"><stop offset="0" stop-color="#F9DCC0"/><stop offset="1" stop-color="#EDBD96"/></radialGradient>
  <linearGradient id="jg-robe" x1="0" x2="1"><stop offset="0" stop-color="#E6E9F0"/><stop offset=".3" stop-color="#fff"/><stop offset=".7" stop-color="#fff"/><stop offset="1" stop-color="#E1E4EC"/></linearGradient>
  <linearGradient id="jg-manto" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F0483A"/><stop offset="1" stop-color="#C41F26"/></linearGradient>
  <linearGradient id="jg-cabelo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A2602F"/><stop offset="1" stop-color="#874620"/></linearGradient>
</defs>`;

// Pé de frente com sandália (sola, pé, dedinhos e tira)
const peFrente = x => `
  <ellipse cx="${x}" cy="291" rx="18" ry="5" fill="${C.sandaliaEsc}"/>
  <ellipse cx="${x}" cy="288.5" rx="18" ry="5.5" fill="${C.sandalia}"/>
  <path d="M${x-14} 287 C${x-15} 272 ${x-9} 261 ${x} 261 C${x+9} 261 ${x+15} 272 ${x+14} 287 Z" fill="url(#jg-pele)"/>
  ${[-9,-4.5,0,4.5,9].map((d,i) => `<circle cx="${x+d}" cy="${287 - (i===2?0:i%4===0?1.5:0.5)}" r="${i===2?3.3:2.9}" fill="#F6D2B0" stroke="${C.peleSombra}" stroke-width=".7"/>`).join('')}
  <path d="M${x-14} 278 Q${x} 270 ${x+14} 278" stroke="${C.sandalia}" stroke-width="5.5" fill="none" stroke-linecap="round"/>`;

// Pé de lado com sandália (olhando para a direita)
const peLado = (x, cls, escuro) => `
  <g class="j-pe ${cls}">
    <rect x="${x-14}" y="286" width="34" height="7" rx="3.5" fill="${escuro ? C.sandaliaEsc : C.sandalia}"/>
    <path d="M${x-12} 287 C${x-12} 275 ${x-5} 268 ${x+3} 268 C${x+11} 270 ${x+17} 279 ${x+19} 287 Z" fill="${escuro ? C.peleSombra : 'url(#jg-pele)'}"/>
    <circle cx="${x+16}" cy="285" r="3" fill="${escuro ? C.peleSombra : '#F6D2B0'}"/>
    <path d="M${x-2} 271 Q${x+6} 276 ${x+8} 286" stroke="${escuro ? C.sandaliaEsc : C.sandalia}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
  </g>`;

/* ---------- de frente ---------- */
const FRENTE = `
<g class="j-frente">
  <path fill="url(#jg-cabelo)" d="M100 20 C62 18 36 44 36 80 C30 96 40 108 32 122 C26 138 40 150 34 166 C48 176 66 166 70 152 L130 152 C134 166 152 176 166 166 C160 150 174 138 168 122 C160 108 170 96 164 80 C164 44 138 18 100 20Z"/>
  <path d="M44 120 C40 132 46 142 40 158 M156 120 C160 132 154 142 160 158 M52 96 C46 106 50 116 44 126 M148 96 C154 106 150 116 156 126" stroke="${C.cabeloEsc}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".45"/>
  ${peFrente(80)}${peFrente(120)}
  <path fill="url(#jg-robe)" stroke="${C.robeSombra}" stroke-width="1.5" d="M72 150 C84 144 116 144 128 150 C140 160 144 200 148 240 C150 252 151 260 150 266 C140 271 128 267 118 270 C108 273 92 273 82 270 C72 267 60 271 50 266 C49 260 50 252 52 240 C56 200 60 160 72 150Z"/>
  <path d="M82 226 C80 246 78 258 80 268 M100 236 L100 271 M118 226 C120 246 122 258 120 268" stroke="${C.robeDobra}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <path fill="url(#jg-manto)" d="M138 160 C152 186 158 226 154 256 C150 262 140 262 134 256 C138 232 136 204 126 184 Z"/>
  <path fill="url(#jg-manto)" d="M126 147 C140 150 147 160 146 172 C124 194 98 214 70 242 C61 246 53 239 51 228 C53 216 60 210 66 206 C90 192 110 170 126 147Z"/>
  <path d="M134 170 C112 192 92 208 66 226 M146 204 C150 226 150 246 146 262" stroke="${C.mantoEsc}" stroke-width="2.2" fill="none" opacity=".45" stroke-linecap="round"/>
  <path fill="url(#jg-robe)" stroke="${C.robeSombra}" stroke-width="1.5" d="M128 150 C150 154 163 184 161 226 C152 233 137 233 127 226 C132 208 128 194 117 186 Z"/>
  <path d="M130 226 C140 230 152 230 160 225" stroke="${C.robeDobra}" stroke-width="2" fill="none"/>
  <ellipse cx="117" cy="184" rx="11.5" ry="9.5" fill="url(#jg-pele)"/>
  <ellipse cx="107" cy="178" rx="4.6" ry="3.8" fill="#F6D2B0" stroke="${C.peleSombra}" stroke-width=".7"/>
  <ellipse cx="106" cy="185" rx="4.6" ry="3.8" fill="#F6D2B0" stroke="${C.peleSombra}" stroke-width=".7"/>
  <ellipse cx="108" cy="192" rx="4.4" ry="3.6" fill="#F6D2B0" stroke="${C.peleSombra}" stroke-width=".7"/>
  <ellipse cx="121" cy="174" rx="4" ry="7.5" transform="rotate(-30 121 174)" fill="#F6D2B0" stroke="${C.peleSombra}" stroke-width=".7"/>
  <g class="j-braco">
    <path fill="url(#jg-robe)" stroke="${C.robeSombra}" stroke-width="1.5" d="M78 151 C60 156 42 172 32 194 C30 203 38 209 48 207 C54 192 66 178 82 168Z"/>
    <g class="j-antebraco">
      <g class="j-mao">
        <rect x="22.0" y="128" width="13" height="20" rx="5" fill="url(#jg-pele)"/>
        <ellipse cx="28.5" cy="120" rx="13" ry="14" fill="url(#jg-pele)"/>
        <rect x="16.0" y="97" width="7" height="24" rx="3.5" fill="url(#jg-pele)"/>
        <rect x="22.8" y="92" width="7" height="28" rx="3.5" fill="url(#jg-pele)"/>
        <rect x="29.6" y="94" width="7" height="26" rx="3.5" fill="url(#jg-pele)"/>
        <rect x="36.2" y="100" width="6.4" height="20" rx="3.2" fill="url(#jg-pele)"/>
        <ellipse cx="43.0" cy="126" rx="4.6" ry="8.5" transform="rotate(38 43 126)" fill="url(#jg-pele)"/>
        <path d="M 22.0 124 Q 29.0 130 36.0 124" stroke="${C.peleSombra}" stroke-width="1.2" fill="none" opacity=".7"/>
      </g>
      <path fill="url(#jg-robe)" stroke="${C.robeSombra}" stroke-width="1.5" d="M 19.0 202 C 14.0 184 10.0 166 7.0 146 C 19.0 137 39.0 137 50.0 146 C 47.0 166 45.0 184 44.0 202 C 36.0 208 26.0 208 19.0 202 Z"/>
      <ellipse cx="28.5" cy="146" rx="21" ry="6" fill="${C.robeDobra}" stroke="${C.robeSombra}" stroke-width="1.2"/>
      <rect x="22.0" y="132" width="13" height="14" rx="5" fill="url(#jg-pele)"/>
    </g>
  </g>
  <ellipse cx="57" cy="100" rx="7" ry="10" fill="${C.peleSombra}"/><ellipse cx="143" cy="100" rx="7" ry="10" fill="${C.peleSombra}"/>
  <ellipse cx="100" cy="96" rx="43" ry="47" fill="url(#jg-pele)"/>
  <path fill="url(#jg-cabelo)" d="M56 74 C56 40 80 24 100 26 C120 24 144 40 144 74 C136 56 120 46 100 48 C80 46 64 56 56 74Z"/>
  <path fill="url(#jg-cabelo)" d="M100 40 C80 38 62 50 56 72 C52 86 54 100 58 112 C60 94 64 78 76 66 C86 58 95 58 100 64Z"/>
  <path fill="url(#jg-cabelo)" d="M100 40 C120 38 138 50 144 72 C148 86 146 100 142 112 C140 94 136 78 124 66 C114 58 105 58 100 64Z"/>
  <path d="M98 44 C88 46 74 54 66 70 M102 44 C112 46 126 54 134 70 M92 34 C80 36 68 44 62 56 M108 34 C120 36 132 44 138 56" stroke="${C.cabeloEsc}" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".45"/>
  <path d="M74 77 C80 70 88 70 93 74 M107 74 C112 70 120 70 126 77" stroke="${C.sobrancelha}" stroke-width="4.4" fill="none" stroke-linecap="round"/>
  <ellipse cx="84" cy="96" rx="10.2" ry="12.2" fill="${C.olhoEsc}"/><ellipse cx="84" cy="97" rx="8.4" ry="10.4" fill="${C.olho}"/>
  <ellipse cx="84.6" cy="98.5" rx="5" ry="6.6" fill="#1A0C05"/><circle cx="87.6" cy="92.4" r="2.5" fill="#fff"/><circle cx="81" cy="103" r="1.1" fill="#fff" opacity=".7"/>
  <ellipse cx="116" cy="96" rx="10.2" ry="12.2" fill="${C.olhoEsc}"/><ellipse cx="116" cy="97" rx="8.4" ry="10.4" fill="${C.olho}"/>
  <ellipse cx="116.6" cy="98.5" rx="5" ry="6.6" fill="#1A0C05"/><circle cx="119.6" cy="92.4" r="2.5" fill="#fff"/><circle cx="113" cy="103" r="1.1" fill="#fff" opacity=".7"/>
  <path d="M96 111 C98 115 102 115 104 111" stroke="${C.peleSombra}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <circle cx="71" cy="112" r="5" fill="#F2A08C" opacity=".3"/><circle cx="129" cy="112" r="5" fill="#F2A08C" opacity=".3"/>
  <path fill="${C.barba}" d="M57 102 C57 132 76 149 100 149 C124 149 143 132 143 102 C139 116 133 122 126 122 C120 118 112 116 100 118 C88 116 80 118 74 122 C67 122 61 116 57 102Z"/>
  <path d="M70 126 C74 136 82 143 90 146 M130 126 C126 136 118 143 110 146 M100 134 L100 144 M80 122 C82 130 86 136 92 140 M120 122 C118 130 114 136 108 140" stroke="${C.cabeloEsc}" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".5"/>
  <path fill="#7A3F1C" d="M100 116 C92 110 81 113 77 122 C85 119 93 122 100 120 C107 122 115 119 123 122 C119 113 108 110 100 116Z"/>
  <path d="M90 124 Q100 132 110 124 Q100 127.5 90 124Z" fill="#EDB495"/>
</g>`;

/* ---------- de lado (olhando para a direita) ---------- */
const LADO = `
<g class="j-lado">
  <path fill="url(#jg-cabelo)" d="M112 26 C76 22 50 46 48 82 C42 98 52 110 44 124 C38 140 50 152 46 168 C62 176 82 166 86 152 L102 150 C106 132 100 116 96 100 Z"/>
  <path d="M56 100 C50 110 54 120 48 132 M60 128 C56 140 60 150 54 162 M70 140 C68 150 72 158 66 166" stroke="${C.cabeloEsc}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".45"/>
  ${peLado(92, 'j-pe-b', true)}
  <path fill="url(#jg-robe)" stroke="${C.robeSombra}" stroke-width="1.5" d="M84 150 C100 144 118 146 126 154 C134 176 138 220 142 262 C143 266 140 270 134 271 C116 274 92 274 72 271 C64 270 62 266 64 260 C68 220 74 176 84 150Z"/>
  <path d="M120 222 C124 244 126 258 126 270 M100 236 L100 272" stroke="${C.robeDobra}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <path fill="url(#jg-manto)" d="M84 150 C96 144 110 145 118 150 C110 168 100 186 94 208 C88 232 86 252 88 270 C80 272 70 271 64 265 C66 236 72 190 84 150Z"/>
  <path fill="url(#jg-manto)" d="M112 148 C122 154 128 166 130 180 C118 194 104 204 92 214 L96 192 C102 178 108 164 112 148Z"/>
  <path d="M84 170 C78 200 76 236 76 264 M122 168 C112 184 102 196 94 204" stroke="${C.mantoEsc}" stroke-width="2.2" fill="none" opacity=".45" stroke-linecap="round"/>
  ${peLado(106, 'j-pe-a', false)}
  <g class="j-braco-lado">
    <path fill="url(#jg-robe)" stroke="${C.robeSombra}" stroke-width="1.5" d="M97 153 C114 150 123 170 125 196 C127 210 129 222 125 230 C117 236 100 236 93 230 C95 210 95 180 97 153Z"/>
    <ellipse cx="109" cy="230" rx="16" ry="4.5" fill="${C.robeDobra}" stroke="${C.robeSombra}" stroke-width="1.2"/>
    <ellipse cx="111" cy="238" rx="7.5" ry="9" fill="url(#jg-pele)"/>
  </g>
  <ellipse cx="96" cy="103" rx="7" ry="10" fill="${C.peleSombra}"/>
  <ellipse cx="113" cy="96" rx="40" ry="46" fill="url(#jg-pele)"/>
  <ellipse cx="151" cy="107" rx="5.5" ry="5.2" fill="url(#jg-pele)"/>
  <path d="M148 112 C150 113 153 112 154 110" stroke="${C.peleSombra}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <path fill="url(#jg-cabelo)" d="M64 92 C56 50 84 22 116 24 C140 26 158 44 155 72 C148 62 136 57 126 59 C121 70 112 78 102 82 C96 92 96 102 100 114 C86 110 72 102 64 92Z"/>
  <path d="M84 42 C100 34 120 34 136 42 M78 58 C88 50 100 48 112 50 M96 80 C94 90 96 100 100 108" stroke="${C.cabeloEsc}" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".45"/>
  <path d="M126 77 C131 71 139 71 144 75" stroke="${C.sobrancelha}" stroke-width="4.4" fill="none" stroke-linecap="round"/>
  <ellipse cx="135" cy="96" rx="8.4" ry="12.2" fill="${C.olhoEsc}"/><ellipse cx="135.5" cy="97" rx="6.8" ry="10.4" fill="${C.olho}"/>
  <ellipse cx="137" cy="98.5" rx="4.2" ry="6.6" fill="#1A0C05"/><circle cx="139" cy="92.4" r="2.4" fill="#fff"/>
  <circle cx="124" cy="113" r="5" fill="#F2A08C" opacity=".3"/>
  <path fill="${C.barba}" d="M98 108 C98 134 112 149 131 149 C144 149 153 140 155 124 C151 125 147 123 145 120 C139 118 131 120 125 122 C116 120 106 116 98 108Z"/>
  <path d="M108 126 C112 136 118 142 126 145 M120 128 C122 136 126 140 132 143" stroke="${C.cabeloEsc}" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".5"/>
  <path fill="#7A3F1C" d="M155 117 C149 112 141 114 137 121 C143 120 149 122 155 121Z"/>
  <path d="M143 124 Q150 130 155 125 Q149 127 143 124Z" fill="#EDB495"/>
</g>`;

const css = document.createElement('style');
css.textContent = `
.jesus{position:fixed;left:0;bottom:14px;width:124px;z-index:60;pointer-events:none;
  animation:j-passar ${DURACAO}ms linear forwards;filter:drop-shadow(0 8px 10px rgba(14,31,77,.2))}
.jesus svg{display:block;width:100%;height:auto;overflow:visible}
.j-giro{transform-box:fill-box;transform-origin:50% 100%}
.j-sombra{fill:rgba(14,31,77,.16)}
.j-frente{display:none}
.jesus.frente .j-frente{display:inline}
.jesus.frente .j-lado{display:none}
.jesus.virando .j-giro{animation:j-virar ${GIRO}ms ease-in-out}
.j-andar{animation:j-balanco .45s ease-in-out infinite alternate}
.j-pe{transform-box:view-box}
.j-pe-a{animation:j-pisada .45s ease-in-out infinite alternate}
.j-pe-b{animation:j-pisada .45s ease-in-out infinite alternate-reverse}
.j-braco-lado{transform-box:view-box;transform-origin:106px 158px;animation:j-balancar .45s ease-in-out infinite alternate-reverse}
.jesus.frente .j-andar{animation:none}
.j-braco{transform-box:view-box;transform-origin:76px 156px;transform:rotate(-146deg)}
.j-antebraco{transform-box:view-box;transform-origin:36px 200px}
.j-mao{transform-box:view-box;transform-origin:28px 140px}
.jesus.frente .j-braco{animation:j-levantar ${Math.round(DURACAO * (VOLTA - PARA) - 2 * GIRO)}ms ease-in-out forwards}
.jesus.frente .j-antebraco{animation:j-acenar .38s ease-in-out infinite alternate}
.j-balao{position:absolute;left:64%;bottom:100%;margin-bottom:-14px;white-space:nowrap;
  font:800 13px Montserrat,sans-serif;color:#0E1F4D;background:#fff;padding:7px 12px;border-radius:14px 14px 14px 4px;
  box-shadow:0 8px 18px -8px rgba(14,31,77,.45);opacity:0;transform:translateY(6px) scale(.9);transition:.3s}
.jesus.frente .j-balao{opacity:1;transform:none}
@keyframes j-passar{
  0%{transform:translateX(-160px)}
  ${PARA * 100}%{transform:translateX(calc(50vw - 62px))}
  ${VOLTA * 100}%{transform:translateX(calc(50vw - 62px))}
  100%{transform:translateX(calc(100vw + 160px))}}
@keyframes j-virar{0%,100%{transform:scaleX(1)}50%{transform:scaleX(.08)}}
@keyframes j-balanco{from{transform:translateY(0)}to{transform:translateY(-3px)}}
@keyframes j-pisada{from{transform:translate(-8px,0) rotate(-4deg)}to{transform:translate(8px,-3px) rotate(4deg)}}
@keyframes j-balancar{from{transform:rotate(-14deg)}to{transform:rotate(14deg)}}
@keyframes j-levantar{0%{transform:rotate(-146deg)}16%,84%{transform:rotate(0)}100%{transform:rotate(-146deg)}}
@keyframes j-acenar{from{transform:rotate(-8deg)}to{transform:rotate(12deg)}}
@media (max-width:720px){
  .jesus{width:92px;bottom:18px}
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
    <svg viewBox="0 0 200 300" aria-hidden="true">${DEFS}
      <ellipse class="j-sombra" cx="104" cy="293" rx="42" ry="6"/>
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
