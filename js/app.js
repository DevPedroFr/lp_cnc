(() => {
const USUARIO = 'CNC';
const SENHA = 'Jesus';
const CHAVE_DADOS = 'cnc-membros-v1';
const CHAVE_SESSAO = 'cnc-sessao';
// Foto de perfil desligada por enquanto (falta atualizar o script da planilha). Para ligar: true
const FOTOS = false;
const CHAVE_VISTA = 'cnc-vista';   // tela aberta, para voltar a ela ao atualizar a página
const NUVEM = !!ENDERECO_PLANILHA;

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
let registros = [];
let filtro = 'todos';

/* ---------- utilidades ---------- */
const semAcento = t => (t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const digitos = t => (t || '').replace(/\D/g, '');
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iniciais = n => (n || '?').trim().split(/\s+/).filter(Boolean).map(p => p[0]).filter((_, i, a) => i === 0 || i === a.length - 1).join('').toUpperCase();
function mascaraTel(v) {
  const d = digitos(v).slice(0, 11);
  if (d.length <= 2) return d ? '(' + d : '';
  if (d.length <= 6) return `(${d.slice(0,2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0,2)}) ${d.slice(2,6)}-${d.slice(6)}`;
  return `(${d.slice(0,2)}) ${d.slice(2,7)}-${d.slice(7)}`;
}
function idade(iso) {
  if (!iso) return '';
  const n = new Date(iso + 'T12:00:00'), h = new Date();
  let a = h.getFullYear() - n.getFullYear();
  if (h < new Date(h.getFullYear(), n.getMonth(), n.getDate())) a--;
  return isNaN(a) ? '' : a + ' anos';
}
function dataBR(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return isNaN(d) ? '' : d.toLocaleDateString('pt-BR') + ' às ' + d.toLocaleTimeString('pt-BR', {hour:'2-digit', minute:'2-digit'});
}
let tToast;
function aviso(msg, ruim) {
  const t = $('#toast');
  t.textContent = msg; t.classList.toggle('ruim', !!ruim); t.classList.add('ver');
  clearTimeout(tToast); tToast = setTimeout(() => t.classList.remove('ver'), 3200);
}
function carregando(btn, sim) {
  if (sim) { btn.dataset.txt = btn.innerHTML; btn.innerHTML = '<span class="girando"></span>Aguarde'; btn.disabled = true; }
  else if (btn.dataset.txt) { btn.innerHTML = btn.dataset.txt; btn.disabled = false; }
}

/* ---------- armazenamento ---------- */
function sessao() { try { return JSON.parse(sessionStorage.getItem(CHAVE_SESSAO)); } catch { return null; } }
async function chamar(acao, extra = {}) {
  const s = sessao() || {};
  const r = await fetch(ENDERECO_PLANILHA, {
    method: 'POST',
    headers: {'Content-Type': 'text/plain;charset=utf-8'},
    body: JSON.stringify({acao, usuario: s.usuario, senha: s.senha, ...extra})
  });
  const j = await r.json();
  if (!j.ok) throw new Error(j.erro || 'Erro na planilha');
  return j;
}
async function carregar() {
  if (NUVEM) registros = (await chamar('listar')).registros;
  else { try { registros = JSON.parse(localStorage.getItem(CHAVE_DADOS)) || []; } catch { registros = []; } }
}
const gravarLocal = () => localStorage.setItem(CHAVE_DADOS, JSON.stringify(registros));
async function salvar(reg) {
  if (NUVEM) {
    const salvo = (await chamar('salvar', {registro: reg})).registro;
    const i = registros.findIndex(r => r.id === salvo.id);
    i >= 0 ? registros[i] = salvo : registros.push(salvo);
    return salvo;
  }
  const agora = new Date().toISOString();
  if (!reg.id) { reg.id = (crypto.randomUUID ? crypto.randomUUID() : Date.now() + '-' + Math.random().toString(16).slice(2)); reg.criadoEm = agora; }
  reg.atualizadoEm = agora;
  const i = registros.findIndex(r => r.id === reg.id);
  i >= 0 ? registros[i] = reg : registros.push(reg);
  gravarLocal();
  return reg;
}
async function excluir(id) {
  if (NUVEM) await chamar('excluir', {id});
  registros = registros.filter(r => r.id !== id);
  if (!NUVEM) gravarLocal();
}

/* ---------- login ---------- */
$('#login-usuario').addEventListener('input', e => { e.target.value = e.target.value.toUpperCase(); });
$('#form-login').addEventListener('submit', async e => {
  e.preventDefault();
  const usuario = $('#login-usuario').value.trim();
  const senha = $('#login-senha').value.trim();
  $('#login-erro').textContent = '';
  if (usuario !== USUARIO || senha !== SENHA) { $('#login-erro').textContent = 'Usuário ou senha incorretos.'; return; }
  sessionStorage.setItem(CHAVE_SESSAO, JSON.stringify({usuario, senha}));
  sessionStorage.removeItem(CHAVE_VISTA);
  await abrirApp($('#btn-entrar'));
});
$('#btn-sair').addEventListener('click', () => {
  sessionStorage.removeItem(CHAVE_SESSAO);
  sessionStorage.removeItem(CHAVE_VISTA);
  location.hash = ''; location.reload();
});
function lerVista() { try { return JSON.parse(sessionStorage.getItem(CHAVE_VISTA)) || {}; } catch { return {}; } }
// Ao atualizar a página já logado: não mostra o login, mostra "carregando" e volta para a tela em que estava
async function abrirApp(btn) {
  let espera = null;
  if (btn) carregando(btn, true);
  else {
    espera = document.createElement('div');
    espera.className = 'carregando-app';
    espera.innerHTML = '<span class="girando"></span>Carregando as fichas...';
    document.body.appendChild(espera);
  }
  try { await carregar(); }
  catch (err) {
    if (btn) carregando(btn, false);
    if (espera) espera.remove();
    sessionStorage.removeItem(CHAVE_SESSAO);
    document.documentElement.classList.remove('logado');
    $('#tela-login').style.display = ''; $('#tela-app').style.display = 'none';
    $('#login-erro').textContent = 'Não consegui abrir a planilha: ' + err.message;
    return;
  }
  if (espera) espera.remove();
  $('#tela-login').style.display = 'none';
  $('#tela-app').style.display = 'block';
  $('#modo').className = 'modo' + (NUVEM ? ' nuvem' : '');
  $('#modo').innerHTML = NUVEM ? '<i></i>Dados guardados na planilha da igreja' : '<i></i>Dados guardados somente neste aparelho';
  // Script da planilha antigo (sem a coluna "foto"): as fotos não ficam guardadas
  if (FOTOS && NUVEM && registros.length && !('foto' in registros[0])) {
    planilhaSemFoto = true;
    $('#modo').className = 'modo';
    $('#modo').innerHTML = '<i></i>A planilha ainda não guarda fotos: atualize o script da planilha (veja o README)';
  }
  atualizarTudo();
  const v = btn ? {} : lerVista();
  if (v.vista === 'ficha' && v.id && registros.some(r => r.id === v.id)) abrirFicha(v.id);
  else irPara(['inicio', 'ficha', 'lista'].includes(v.vista) ? v.vista : 'inicio', false);
}
let planilhaSemFoto = false;

/* ---------- navegação ---------- */
function irPara(vista, rolar = true) {
  $$('.vista').forEach(v => v.classList.toggle('ativa', v.id === 'vista-' + vista));
  $$('nav button').forEach(b => b.classList.toggle('ativo', b.dataset.vista === vista));
  if (vista === 'ficha' && !$('#form-ficha').id.value) novaFicha();
  if (vista === 'lista') desenharLista();
  if (rolar) window.scrollTo({top: 0, behavior: 'smooth'});
  sessionStorage.setItem(CHAVE_VISTA, JSON.stringify({vista, id: vista === 'ficha' ? $('#form-ficha').id.value : ''}));
}
$$('nav button').forEach(b => b.addEventListener('click', () => {
  if (b.dataset.vista === 'ficha') novaFicha();
  irPara(b.dataset.vista);
}));
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ir]');
  if (!b) return;
  if (b.dataset.ir === 'ficha') novaFicha();
  irPara(b.dataset.ir);
});

/* ---------- números ---------- */
const ehMembro = r => r.situacao === 'Membro';
const ehBatizado = r => r.batizado === 'Sim';
const querServir = r => r.interesseServir === 'Sim';
const icones = {
  membros: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v5M9.5 4.5h5"/><path d="M5 21V12l7-5 7 5v9"/><path d="M10 21v-4h4v4"/></svg>',
  nao: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10" cy="8" r="4"/><path d="M2.5 21c0-4 3.5-6 7.5-6 1.5 0 3 .3 4.2.9M18 15v6M15 18h6"/></svg>',
  batizados: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z"/></svg>',
  servir: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7.5-4.5-7.5-10A4.3 4.3 0 0112 7.3 4.3 4.3 0 0119.5 10c0 5.5-7.5 10-7.5 10z"/></svg>'
};
function desenharNumeros() {
  const total = registros.length;
  const itens = [
    ['membros', 'Membros da igreja', registros.filter(ehMembro).length, true],
    ['nao', 'Cadastrados que ainda não são membros', registros.filter(r => !ehMembro(r)).length],
    ['batizados', 'Já batizados nas águas', registros.filter(ehBatizado).length],
    ['servir', 'Querem servir em um ministério', registros.filter(querServir).length],
  ];
  $('#numeros').innerHTML = itens.map(([f, rot, n, escuro]) => `
    <button class="cartao numero ${escuro ? 'escuro' : ''}" data-filtro="${f}" style="text-align:left;cursor:pointer;font-family:inherit">
      <div class="icone">${icones[f]}</div>
      <strong>${n}</strong><span>${rot}</span>
      <div class="barra-p"><i data-w="${total ? Math.round(n / total * 100) : 0}"></i></div>
    </button>`).join('');
  requestAnimationFrame(() => $$('#numeros .barra-p i').forEach(i => i.style.width = i.dataset.w + '%'));
  $$('#numeros [data-filtro]').forEach(b => b.addEventListener('click', () => {
    filtro = b.dataset.filtro; marcarFiltro(); irPara('lista');
  }));
}

/* ---------- busca e lista ---------- */
function bate(r, termo) {
  const t = semAcento(termo), d = digitos(termo);
  if (!t) return true;
  if (semAcento(r.nome).includes(t)) return true;
  return d.length >= 3 && digitos(r.telefone).includes(d);
}
const ICONE_LIXO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>';
function linha(r) {
  const selos = [
    ehMembro(r) ? '<span class="selo membro">Membro</span>' : '<span class="selo nao">Não membro</span>',
    ehBatizado(r) ? '<span class="selo batizado">Batizado</span>' : '',
    querServir(r) ? '<span class="selo servir">Quer servir</span>' : ''
  ].join('');
  const det = [r.telefone, idade(r.nascimento)].filter(Boolean).join(' · ') || 'Sem telefone';
  return `<div class="pessoa-linha"><button class="pessoa" data-id="${esc(r.id)}">
    <span class="avatar">${avatarHtml(r)}</span>
    <span class="info"><div class="nome">${esc(r.nome)}</div><div class="det">${esc(det)}</div></span>
    <span class="selos">${selos}</span></button>
    <button class="lixo" data-excluir="${esc(r.id)}" title="Excluir ficha" aria-label="Excluir a ficha de ${esc(r.nome)}">${ICONE_LIXO}</button></div>`;
}
const fotoValida = f => /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(f || '');
const avatarHtml = r => fotoValida(r.foto) ? `<img src="${r.foto}" alt="" loading="lazy">` : esc(iniciais(r.nome));
const ordenados = () => [...registros].sort((a, b) => semAcento(a.nome).localeCompare(semAcento(b.nome)));
function desenharLista() {
  const termo = $('#busca-lista').value;
  const f = {
    todos: () => true, membros: ehMembro, nao: r => !ehMembro(r), batizados: ehBatizado, servir: querServir
  }[filtro];
  const lista = ordenados().filter(r => f(r) && bate(r, termo));
  $('#contagem').textContent = lista.length === 1 ? '1 pessoa encontrada' : `${lista.length} pessoas encontradas`;
  $('#lista').innerHTML = lista.length ? lista.map(linha).join('')
    : `<div class="vazio" style="grid-column:1/-1">${registros.length ? 'Ninguém encontrado com essa busca.' : 'Nenhuma ficha cadastrada ainda.'}</div>`;
}
function desenharBuscaRapida() {
  const termo = $('#busca-rapida').value;
  const alvo = $('#resultados-rapidos');
  if (!termo.trim()) { alvo.innerHTML = ''; return; }
  const lista = ordenados().filter(r => bate(r, termo)).slice(0, 8);
  alvo.innerHTML = lista.length ? lista.map(linha).join('') : '<div class="vazio">Ninguém encontrado. <a href="#" data-ir="ficha" style="color:var(--azul);font-weight:800">Fazer nova ficha</a></div>';
}
function desenharUltimos() {
  const lista = [...registros].sort((a, b) => (b.criadoEm || '').localeCompare(a.criadoEm || '')).slice(0, 6);
  $('#ultimos').innerHTML = lista.length ? lista.map(linha).join('')
    : '<div class="vazio" style="grid-column:1/-1">Nenhuma ficha cadastrada ainda. Clique em <b>Nova ficha</b> para começar.</div>';
}
function marcarFiltro() { $$('#filtros button').forEach(b => b.classList.toggle('ativo', b.dataset.f === filtro)); }
$('#busca-lista').addEventListener('input', desenharLista);
$('#busca-rapida').addEventListener('input', desenharBuscaRapida);
$('#filtros').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  filtro = b.dataset.f; marcarFiltro(); desenharLista();
});
document.addEventListener('click', e => {
  const lixo = e.target.closest('[data-excluir]');
  if (lixo) { pedirExclusao(lixo.dataset.excluir); return; }
  const p = e.target.closest('.pessoa'); if (!p) return;
  abrirFicha(p.dataset.id);
});
function atualizarTudo() { desenharNumeros(); desenharUltimos(); desenharBuscaRapida(); desenharLista(); }

/* ---------- ficha ---------- */
const form = $('#form-ficha');
function atualizarQual() {
  $$('.qual').forEach(q => {
    const marcado = form.querySelector(`input[name="${q.dataset.se}"]:checked`);
    q.classList.toggle('ver', marcado?.value === 'Sim');
  });
}
form.addEventListener('change', atualizarQual);
$('#f-tel').addEventListener('input', e => { e.target.value = mascaraTel(e.target.value); });
function novaFicha() {
  form.reset();
  form.id.value = ''; form.criadoEm.value = '';
  $('#ficha-titulo').innerHTML = 'Novos<br>Membros';
  $('#btn-excluir').style.display = 'none';
  $('#btn-whats').style.display = 'none';
  $('#carimbo').textContent = '';
  form.foto.value = '';
  mostrarFoto();
  atualizarQual();
}
function abrirFicha(id) {
  const r = registros.find(x => x.id === id); if (!r) return;
  novaFicha();
  for (const el of form.elements) {
    if (!el.name || !(el.name in r)) continue;
    if (el.type === 'radio') el.checked = el.value === r[el.name];
    else el.value = r[el.name] ?? '';
  }
  mostrarFoto();
  $('#ficha-titulo').innerHTML = 'Editar<br>Cadastro';
  $('#btn-excluir').style.display = '';
  const tel = digitos(r.telefone);
  if (tel.length >= 10) { $('#btn-whats').href = 'https://wa.me/55' + tel; $('#btn-whats').style.display = ''; }
  $('#carimbo').textContent = [r.criadoEm && 'Cadastrado em ' + dataBR(r.criadoEm), r.atualizadoEm && r.atualizadoEm !== r.criadoEm && 'atualizado em ' + dataBR(r.atualizadoEm)].filter(Boolean).join(', ');
  atualizarQual();
  irPara('ficha');
}
/* ---------- foto de perfil ---------- */
if (!FOTOS) $('.foto-campo').style.display = 'none';
const ICONE_CAMERA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';
function mostrarFoto() {
  const f = form.foto.value;
  $('#foto-previa').innerHTML = fotoValida(f) ? `<img src="${f}" alt="Foto de perfil">` : ICONE_CAMERA;
  $('#btn-foto').textContent = f ? 'Trocar foto' : 'Adicionar foto';
  $('#btn-foto-remover').style.display = f ? '' : 'none';
}
// Reduz a imagem para um quadrado pequeno: cabe numa célula da planilha (limite de 50 mil caracteres)
function reduzirFoto(arquivo) {
  return new Promise((ok, erro) => {
    const url = URL.createObjectURL(arquivo);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const lado = Math.min(img.naturalWidth, img.naturalHeight);
      const sx = (img.naturalWidth - lado) / 2, sy = (img.naturalHeight - lado) / 2;
      for (const [tam, q] of [[200, .8], [160, .7], [128, .6], [96, .5]]) {
        const c = document.createElement('canvas');
        c.width = c.height = tam;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, tam, tam);
        ctx.drawImage(img, sx, sy, lado, lado, 0, 0, tam, tam);
        const dados = c.toDataURL('image/jpeg', q);
        if (dados.length < 40000) return ok(dados);
      }
      erro(new Error('imagem grande demais'));
    };
    img.onerror = () => { URL.revokeObjectURL(url); erro(new Error('arquivo não é uma imagem válida')); };
    img.src = url;
  });
}
$('#btn-foto').addEventListener('click', () => $('#f-foto-arquivo').click());
$('#foto-previa').addEventListener('click', () => $('#f-foto-arquivo').click());
$('#btn-foto-remover').addEventListener('click', () => { form.foto.value = ''; mostrarFoto(); });
$('#f-foto-arquivo').addEventListener('change', async e => {
  const arq = e.target.files[0]; e.target.value = '';
  if (!arq) return;
  if (!arq.type.startsWith('image/')) { aviso('Escolha um arquivo de imagem.', true); return; }
  try { form.foto.value = await reduzirFoto(arq); mostrarFoto(); }
  catch (err) { aviso('Não consegui usar essa imagem: ' + err.message, true); }
});

form.addEventListener('submit', async e => {
  e.preventDefault();
  const dados = Object.fromEntries(new FormData(form));
  dados.nome = (dados.nome || '').trim().replace(/\s+/g, ' ');
  if (!dados.nome) { aviso('Preencha o nome completo.', true); $('#f-nome').focus(); return; }
  for (const [p, q] of [['serviuMinisterio', 'ministerioAnterior'], ['cargo', 'cargoQual'], ['interesseServir', 'interesseQual']])
    if (dados[p] !== 'Sim') dados[q] = '';
  const anterior = registros.find(r => r.id === dados.id) || {};
  const reg = {...anterior, ...dados};
  if (!reg.id) delete reg.id;
  const btn = $('#btn-salvar');
  carregando(btn, true);
  try {
    await salvar(reg);
    if (reg.foto && planilhaSemFoto) aviso('Ficha salva, mas a foto não ficou guardada: falta atualizar o script da planilha.', true);
    else aviso(dados.id ? 'Cadastro atualizado!' : 'Ficha salva! Seja bem-vindo à família CNC Church.');
    novaFicha(); atualizarTudo(); irPara(dados.id ? 'lista' : 'inicio');
  } catch (err) { aviso('Não foi possível salvar: ' + err.message, true); }
  finally { carregando(btn, false); }
});
$('#btn-cancelar').addEventListener('click', () => { novaFicha(); irPara('inicio'); });
let excluindo = null;
function pedirExclusao(id) {
  const r = registros.find(x => x.id === id); if (!r) return;
  excluindo = id;
  $('#veu-texto').textContent = `A ficha de ${r.nome} será apagada ${NUVEM ? 'da página e da planilha' : 'deste aparelho'} e não poderá ser recuperada.`;
  $('#veu').classList.add('ver');
}
$('#btn-excluir').addEventListener('click', () => pedirExclusao(form.id.value));
$('#veu-nao').addEventListener('click', () => { excluindo = null; $('#veu').classList.remove('ver'); });
$('#veu-sim').addEventListener('click', async () => {
  const btn = $('#veu-sim'); carregando(btn, true);
  try {
    const naFicha = excluindo === form.id.value && $('#vista-ficha').classList.contains('ativa');
    await excluir(excluindo);
    excluindo = null;
    $('#veu').classList.remove('ver');
    aviso('Ficha excluída.'); atualizarTudo();
    if (naFicha) { novaFicha(); irPara('lista'); }
  } catch (err) { aviso('Não foi possível excluir: ' + err.message, true); }
  finally { carregando(btn, false); }
});

/* ---------- exportar ---------- */
$('#btn-exportar').addEventListener('click', () => {
  const cols = [['nome','Nome completo'],['nascimento','Data de nascimento'],['telefone','Telefone / WhatsApp'],['estadoCivil','Estado civil'],
    ['igrejaAnterior','Igreja anterior'],['batizado','Batizado nas águas'],['serviuMinisterio','Já serviu em ministério'],['ministerioAnterior','Qual ministério'],
    ['cargo','Cargo eclesiástico'],['cargoQual','Qual cargo'],['interesseServir','Interesse em servir'],['interesseQual','Qual ministério (interesse)'],
    ['situacao','Situação'],['observacoes','Observações'],['criadoEm','Cadastrado em']];
  const cel = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const csv = '﻿' + [cols.map(c => cel(c[1])).join(';'), ...ordenados().map(r => cols.map(c => cel(r[c[0]])).join(';'))].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], {type: 'text/csv;charset=utf-8'}));
  a.download = 'cnc-church-membros-' + new Date().toISOString().slice(0, 10) + '.csv';
  a.click(); URL.revokeObjectURL(a.href);
});

/* ---------- início ---------- */
if (sessao()) abrirApp();
})();
