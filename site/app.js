'use strict';
/* Laboratório Linux real: v86 + Debian, interface no estilo do Ubuntu (GNOME) */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const VERSAO = 'nb1';                       // troque quando gerar uma imagem nova (invalida o progresso salvo)
const CHAVE = 'so-lab-linux-real';
const P = JSON.parse(localStorage.getItem(CHAVE) || 'null') || { nome: '', trilha: '09', feito: {}, quando: {}, resp: {}, ini: Date.now() };
const qs = new URLSearchParams(location.search);
if (qs.get('aula') && TRILHAS[qs.get('aula')]) P.trilha = qs.get('aula');
const guarda = () => localStorage.setItem(CHAVE, JSON.stringify(P));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 3200); };

/* ---------- relógio e janelas ---------- */
const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'], MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const relogio = () => { const d = new Date(); $('#relogio').textContent = `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}  ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
relogio(); setInterval(relogio, 10000);
let z = 10;
const frente = j => { j.style.zIndex = ++z; $$('.jan').forEach(x => x.classList.toggle('foco', x === j)); };
const abre = id => { const j = $('#' + id); j.classList.remove('oculta'); frente(j); if (id === 'jRel') monta(); if (id === 'jTerm') { ajusta(); term.focus(); } };
$$('.jan').forEach(j => {
  j.addEventListener('mousedown', () => frente(j));
  j.querySelector('.fec')?.addEventListener('click', e => { e.stopPropagation(); j.classList.add('oculta'); });
  j.querySelector('.min')?.addEventListener('click', e => { e.stopPropagation(); j.classList.add('oculta'); });
  j.querySelector('.max')?.addEventListener('click', e => { e.stopPropagation(); j.classList.toggle('maxi'); setTimeout(ajusta, 60); });
  const b = j.querySelector('.barra');
  b.addEventListener('dblclick', () => { j.classList.toggle('maxi'); setTimeout(ajusta, 60); });
  b.addEventListener('pointerdown', e => {
    if (e.target.closest('button') || j.classList.contains('maxi') || innerWidth < 900) return;
    const r = j.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
    const mv = ev => { j.style.left = Math.max(-r.width + 120, ev.clientX - dx) + 'px'; j.style.top = Math.max(32, ev.clientY - dy) + 'px'; j.style.right = 'auto'; };
    const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); };
    addEventListener('pointermove', mv); addEventListener('pointerup', up);
  });
});
$$('#dock [data-abre]').forEach(b => b.addEventListener('click', () => abre(b.dataset.abre)));
$('#ativ').addEventListener('click', () => abre('jMis'));

/* ---------- terminal ---------- */
const TEMAS = {
  ubuntu: { background: '#300A24', foreground: '#FFFFFF', cursor: '#FFFFFF', selectionBackground: '#B5D5FF66', black: '#2E3436', red: '#CC0000', green: '#4E9A06', yellow: '#C4A000', blue: '#3465A4', magenta: '#75507B', cyan: '#06989A', white: '#D3D7CF', brightBlack: '#555753', brightRed: '#EF2929', brightGreen: '#8AE234', brightYellow: '#FCE94F', brightBlue: '#729FCF', brightMagenta: '#AD7FA8', brightCyan: '#34E2E2', brightWhite: '#EEEEEC' },
  claro: { background: '#FFFFFF', foreground: '#171421', cursor: '#171421', selectionBackground: '#E9542044', black: '#171421', red: '#C01C28', green: '#26A269', yellow: '#A2734C', blue: '#12488B', magenta: '#A347BA', cyan: '#2A7BDE', white: '#5E5C64', brightBlack: '#5E5C64', brightRed: '#C01C28', brightGreen: '#26A269', brightYellow: '#986A00', brightBlue: '#1A5FB4', brightMagenta: '#A347BA', brightCyan: '#2A7BDE', brightWhite: '#171421' }
};
let tema = localStorage.getItem(CHAVE + '-tema') || 'ubuntu';
const term = new Terminal({ fontFamily: '"Ubuntu Mono", "DejaVu Sans Mono", Consolas, monospace', fontSize: 17, lineHeight: 1.1, cursorBlink: true, scrollback: 3000, theme: TEMAS[tema], allowProposedApi: true });
const fit = new FitAddon.FitAddon(); term.loadAddon(fit); term.open($('#term'));
const aplicaTema = () => { term.options.theme = TEMAS[tema]; document.body.classList.toggle('projetor', tema === 'claro'); };
aplicaTema();
$('#bTema').addEventListener('click', () => { tema = tema === 'ubuntu' ? 'claro' : 'ubuntu'; localStorage.setItem(CHAVE + '-tema', tema); aplicaTema(); toast(tema === 'claro' ? 'Modo projetor: terminal claro' : 'Terminal no padrão do Ubuntu'); });
let pronto = false;
function ajusta() { try { fit.fit(); } catch (e) { } if (pronto) agente(`stty -F /dev/ttyS0 rows ${term.rows} cols ${term.cols}`); }
addEventListener('resize', () => { clearTimeout(ajusta.t); ajusta.t = setTimeout(ajusta, 150); });

/* ---------- emulador ---------- */
const DB = 'so-lab-linux-real-db';
const idb = (modo, f) => new Promise((ok, erro) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore('s'); r.onerror = () => erro(r.error); r.onsuccess = () => { const t = r.result.transaction('s', modo), q = f(t.objectStore('s')); t.oncomplete = () => ok(q && q.result); t.onerror = () => erro(t.error); }; });
const comprime = async buf => new Response(new Blob([buf]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();
const descomprime = async buf => new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();

let emu;
async function liga() {
  let salvo = null;
  try { const r = await idb('readonly', s => s.get(VERSAO)); if (r) salvo = await descomprime(r); } catch (e) { }
  emu = new V86({
    wasm_path: 'lib/v86.wasm', bios: { url: 'lib/seabios.bin' }, vga_bios: { url: 'lib/vgabios.bin' },
    memory_size: 256 * 1024 * 1024, vga_memory_size: 2 * 1024 * 1024, autostart: true, uart1: true, disable_keyboard: true, disable_mouse: true,
    bzimage_initrd_from_filesystem: true,
    cmdline: 'rw init=/bin/systemd root=host9p console=ttyS0 spectre_v2=off pti=off init_on_free=on quiet loglevel=3',
    filesystem: { basefs: { url: 'img/fs.json' }, baseurl: 'img/fs/' },
    initial_state: salvo ? { buffer: salvo } : { url: 'img/estado.bin.zst' },
    screen_dummy: true
  });
  emu.add_listener('download-progress', e => {
    if (!e.file_name || !/estado/.test(e.file_name)) return;
    const p = e.total ? e.loaded / e.total : 0;
    $('#cargaBar').style.width = (p * 100).toFixed(0) + '%';
    $('#cargaTxt').textContent = e.total ? `Baixando o sistema: ${(e.loaded / 1e6).toFixed(0)} de ${(e.total / 1e6).toFixed(0)} MB` : 'Baixando o sistema';
  });
  emu.add_listener('emulator-started', () => setTimeout(() => inicia(!!salvo), 300));
  /* saída do console: junta bytes e escreve por quadro */
  let fila = [];
  let cauda = '';
  emu.add_listener('serial0-output-byte', b => {
    cauda = (cauda + String.fromCharCode(b)).slice(-40);
    if (pronto && cauda.endsWith('(automatic login)')) setTimeout(async () => { await agente(`date -s @${Math.floor(Date.now() / 1000)}`, 20000); ajusta(); }, 3000);
  });
  emu.add_listener('serial0-output-byte', b => { if (!fila.length) requestAnimationFrame(() => { term.write(Uint8Array.from(fila)); fila = []; }); fila.push(b); });
  term.onData(d => emu.serial0_send(d));
  /* canal invisível (ttyS1) */
  let buf = '';
  emu.add_listener('serial1-output-byte', b => {
    buf += String.fromCharCode(b);
    let m; while ((m = /@@(\d+)\|([A-Za-z0-9+/=]*)@@\n/.exec(buf))) {
      buf = buf.slice(m.index + m[0].length);
      const f = espera.get(+m[1]); if (f) { espera.delete(+m[1]); f(decodeURIComponent(escape(atob(m[2])))); }
    }
    if (buf.length > 20000) buf = buf.slice(-2000);
  });
}
const espera = new Map(); let seq = 0;
function agente(cmd, tempo = 8000) {
  return new Promise(ok => {
    if (!emu) return ok('');
    const id = ++seq; espera.set(id, ok);
    const bytes = new TextEncoder().encode(id + '|' + cmd + '\n');
    emu.serial_send_bytes(1, bytes);
    setTimeout(() => { if (espera.has(id)) { espera.delete(id); ok(''); } }, tempo);
  });
}
async function inicia(continuacao) {
  $('#carga').classList.add('fora'); setTimeout(() => $('#carga').remove(), 500);
  pronto = true; $('#stLinux').textContent = 'Linux ligado';
  await agente(`date -s @${Math.floor(Date.now() / 1000)}`);
  ajusta();
  if (!continuacao) {
    term.write('\x1b[1mBem-vindo ao servidor da NovaByte\x1b[0m  (Debian GNU/Linux 12, rodando no seu navegador)\r\n\r\n');
    term.write(' * Usuário: aluno    Senha: aluno (pedida pelo sudo)\r\n * Ajuda de um comando: man <comando>   ou   <comando> --help\r\n * Nada aqui afeta o seu computador. Pode errar à vontade.\r\n\r\n');
  } else term.write('\x1b[2m(progresso recuperado)\x1b[0m\r\n');
  emu.serial0_send('\r');
  if (!$('#modal').classList.contains('on')) term.focus();
  confere(true);
  setInterval(() => salva(true), 4 * 60 * 1000);
  setInterval(() => confere(true), 20 * 1000);
}
async function salva(silencioso) {
  if (!pronto) return;
  try {
    const s = await emu.save_state(); const z = await comprime(s);
    await idb('readwrite', st => st.put(z, VERSAO));
    if (!silencioso) toast(`Progresso salvo neste navegador (${(z.byteLength / 1e6).toFixed(0)} MB)`);
  } catch (e) { if (!silencioso) toast('Não foi possível salvar: ' + e.message); }
}
$('#bSalvar').addEventListener('click', () => salva(false));
$('#bZerar').addEventListener('click', async () => {
  if (!confirm('Apagar todo o progresso e começar o laboratório do zero?')) return;
  try { await idb('readwrite', st => st.clear()); } catch (e) { }
  P.feito = {}; P.quando = {}; guarda(); location.reload();
});

/* ---------- missões ---------- */
const trilha = () => TRILHAS[P.trilha];
const feitos = () => (P.feito[P.trilha] = P.feito[P.trilha] || {});
function desenha() {
  $('#abas').innerHTML = ['07', '09', '10', 'livre'].map(k => `<button data-t="${k}" class="${k === P.trilha ? 'on' : ''}">${TRILHAS[k].nome.split(' · ')[0]}</button>`).join('');
  $$('#abas button').forEach(b => b.onclick = () => { P.trilha = b.dataset.t; guarda(); desenha(); confere(true); });
  const t = trilha(), f = feitos();
  $('#jMis .tt').textContent = 'Missões · ' + t.nome;
  $('#ctx').textContent = t.ctx;
  const n = t.m.filter(m => f[m.id]).length;
  $('#prog').style.display = t.m.length ? '' : 'none'; $('#prog i').style.width = (t.m.length ? n / t.m.length * 100 : 0) + '%';
  $('#prog').dataset.txt = `${n} de ${t.m.length}`;
  $('#conferir').style.display = t.m.length ? '' : 'none';
  const atual = t.m.findIndex(m => !f[m.id]);
  $('#lista').innerHTML = t.m.map((m, i) => `<li class="${f[m.id] ? 'ok' : i === atual ? 'agora' : ''}"><div class="t">${m.t}</div><details><summary>Dica</summary><div>${m.d}</div></details></li>`).join('');
}
let conferindo = false;
async function confere(silencioso) {
  if (!pronto || conferindo || !trilha().m.length) return;
  conferindo = true; if (!silencioso) $('#conferir').textContent = 'Conferindo...';
  const f = feitos(); let novas = 0;
  for (const m of trilha().m) {
    if (f[m.id]) continue;
    const r = await agente(m.ok);
    if (r.trim() === '1') { f[m.id] = 1; (P.quando[P.trilha] = P.quando[P.trilha] || {})[m.id] = Date.now(); novas++; toast('Missão concluída: ' + m.t.replace(/<[^>]+>/g, '')); }
  }
  guarda(); desenha(); conferindo = false; $('#conferir').textContent = 'Conferir missões';
  if (!silencioso && !novas) toast('Nenhuma missão nova concluída ainda.');
}
$('#conferir').addEventListener('click', () => confere(false));

/* ---------- relatório ---------- */
async function monta() {
  const t = trilha(), f = feitos(), q = P.quando[P.trilha] || {};
  const h = pronto ? (await agente(`tail -n 60 ${HI}`)) : '';
  const hora = ms => new Date(ms).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const per = PERGUNTAS[P.trilha] || [];
  $('#relCorpo').innerHTML = `<div class="rel"><h2>${esc(t.nome)}</h2><p><b>Aluno:</b> ${esc(P.nome)} &nbsp; <b>Data:</b> ${new Date().toLocaleDateString('pt-BR')} &nbsp; <b>Missões:</b> ${t.m.filter(m => f[m.id]).length} de ${t.m.length}</p>
    <ol>${t.m.map(m => `<li class="${f[m.id] ? 'ok' : ''}">${m.t} ${f[m.id] ? `<span>${q[m.id] ? hora(q[m.id]) : 'ok'}</span>` : '<span class="nao">pendente</span>'}</li>`).join('')}</ol>
    ${per.map((p, i) => `<h3>${esc(p)}</h3><textarea data-i="${i}" rows="3">${esc((P.resp[P.trilha] || {})[i] || '')}</textarea>`).join('')}
    <h3>Últimos comandos</h3><pre>${esc(h.replace(/^#\d+\n/gm, '')) || '(sem comandos)'}</pre>
    <div class="linha"><button class="bt" onclick="print()">Salvar em PDF</button></div></div>`;
  $$('#relCorpo textarea').forEach(a => a.oninput = () => { (P.resp[P.trilha] = P.resp[P.trilha] || {})[a.dataset.i] = a.value; guarda(); });
}

/* ---------- início ---------- */
function pedeNome() {
  if (P.nome) return Promise.resolve();
  return new Promise(ok => {
    $('#modal').innerHTML = `<div class="dlg"><h2>Laboratório Linux</h2><p>Você vai usar um servidor Linux de verdade, direto no navegador. Digite seu nome para o relatório.</p><input id="nm" maxlength="60" placeholder="Nome e sobrenome" autocomplete="off"><button class="bt" id="nmOk">Começar</button></div>`;
    $('#modal').classList.add('on'); $('#nm').focus();
    const vai = () => { const v = $('#nm').value.trim(); if (!v) return $('#nm').focus(); P.nome = v; guarda(); $('#modal').classList.remove('on'); ok(); };
    $('#nmOk').onclick = vai; $('#nm').onkeydown = e => { if (e.key === 'Enter') vai(); };
  });
}
desenha(); frente($('#jTerm')); ajusta();
liga();
pedeNome().then(() => term.focus());
