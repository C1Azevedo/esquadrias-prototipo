/* app.js — interface do protótipo.
   Não contém regras de negócio: tudo que é medida, folga, desconto ou
   ferragem está em regras.js. Aqui só lemos o formulário, chamamos
   as funções de regras.js e mostramos o resultado. */

const $ = id => document.getElementById(id);
const fmt = (n, casas = 2) => n.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
const fmtInt = n => Math.round(n).toLocaleString('pt-BR');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

let ultimoResumo = '';

/* ---------- Preenche os selects a partir de regras.js ---------- */
function preencherOpcoes() {
  $('tipo').innerHTML = Object.entries(REGRAS.tipos)
    .map(([id, t]) => `<option value="${id}">${esc(t.nome)}</option>`).join('');
  $('acabamento').innerHTML = REGRAS.acabamentos
    .map(a => `<option value="${a.id}">${esc(a.nome)}</option>`).join('');
  $('vidro').innerHTML = REGRAS.vidros
    .map(v => `<option value="${v.id}">${esc(v.nome)}</option>`).join('');
  atualizarDicaLimites();
}

function atualizarDicaLimites() {
  const l = REGRAS.tipos[$('tipo').value].limites;
  $('dica-limites').textContent =
    `Largura: ${fmtInt(l.larguraMin)} a ${fmtInt(l.larguraMax)} mm · Altura: ${fmtInt(l.alturaMin)} a ${fmtInt(l.alturaMax)} mm`;
}

/* ---------- Desenho técnico em SVG ---------- */
function desenharSVG(tipoId, L, A, acabamentoId, vidroId) {
  const tipo = REGRAS.tipos[tipoId];
  const cor = REGRAS.acabamentos.find(a => a.id === acabamentoId).cor;
  const corVidro = REGRAS.vidros.find(v => v.id === vidroId).cor;
  const traco = '#222';

  // Escala única para largura e altura => proporção real.
  const areaW = 520, areaH = 360, margem = 60;
  const s = Math.min(areaW / L, areaH / A);
  const w = L * s, h = A * s;
  const W = w + margem * 2 + 10, H = h + margem * 2;
  const x0 = margem, y0 = margem;

  // Espessura do marco: proporcional, com limites para ficar legível.
  const t = Math.max(7, Math.min(16, Math.min(w, h) * 0.06));
  const ix = x0 + t, iy = y0 + t, iw = w - 2 * t, ih = h - 2 * t; // vão interno

  let folhas = '', simbolos = '';
  const rect = (x, y, rw, rh, fill) =>
    `<rect x="${x}" y="${y}" width="${rw}" height="${rh}" fill="${fill}" stroke="${traco}" stroke-width="1.2"/>`;
  const seta = (x1, y, x2) =>
    `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${traco}" stroke-width="1.5" marker-end="url(#ponta)"/>`;

  // Folha = quadro colorido com vidro dentro.
  const folha = (x, y, fw, fh, ft) =>
    rect(x, y, fw, fh, cor) + rect(x + ft, y + ft, fw - 2 * ft, fh - 2 * ft, corVidro);
  const ft = Math.max(5, t * 0.7);

  if (tipo.desenho === 'correr') {
    const trans = Math.min(iw * 0.06, 24);           // transpasse central
    const fw = iw / 2 + trans / 2;
    folhas += folha(ix, iy, fw, ih, ft);
    folhas += folha(ix + iw - fw, iy, fw, ih, ft);
    const ym = iy + ih / 2;
    simbolos += seta(ix + fw * 0.2, ym, ix + fw * 0.7);
    simbolos += seta(ix + iw - fw * 0.2, ym + 14, ix + iw - fw * 0.7);
  } else if (tipo.desenho === 'maximar') {
    folhas += folha(ix, iy, iw, ih, ft);
    // Dobradiça no alto: o triângulo aponta para cima.
    simbolos += `<polyline points="${ix + ft},${iy + ih - ft} ${ix + iw / 2},${iy + ft} ${ix + iw - ft},${iy + ih - ft}"
      fill="none" stroke="${traco}" stroke-width="1" stroke-dasharray="6 4"/>`;
  } else { // giro (porta)
    folhas += rect(ix, iy, iw, ih, cor);
    const vx = ix + ft * 1.6, vw = iw - ft * 3.2;
    const vy = iy + ft * 1.6, vh = (ih - ft * 3.2) * 0.6;
    folhas += rect(vx, vy, vw, vh, corVidro);
    // Pano cego (parte de baixo) com friso.
    folhas += `<rect x="${vx}" y="${vy + vh + ft}" width="${vw}" height="${ih - vh - ft * 3.2 - ft}" fill="none" stroke="${traco}" stroke-width="0.8"/>`;
    // Abertura: dobradiças à esquerda, ponta do triângulo no lado da dobradiça.
    simbolos += `<polyline points="${ix + iw - 2},${iy + 2} ${ix + 2},${iy + ih / 2} ${ix + iw - 2},${iy + ih - 2}"
      fill="none" stroke="${traco}" stroke-width="1" stroke-dasharray="6 4"/>`;
    simbolos += `<circle cx="${ix + iw - ft * 1.2}" cy="${iy + ih * 0.55}" r="3.5" fill="${traco}"/>`;
  }

  // Cotas
  const cw = y0 + h + 28;     // linha de cota da largura
  const ch = x0 + w + 28;     // linha de cota da altura
  const cotas = `
    <g stroke="${traco}" stroke-width="1" fill="${traco}" font-size="13" font-family="sans-serif">
      <line x1="${x0}" y1="${y0 + h + 4}" x2="${x0}" y2="${cw + 6}"/>
      <line x1="${x0 + w}" y1="${y0 + h + 4}" x2="${x0 + w}" y2="${cw + 6}"/>
      <line x1="${x0}" y1="${cw}" x2="${x0 + w}" y2="${cw}" marker-start="url(#ponta-ini)" marker-end="url(#ponta)"/>
      <text x="${x0 + w / 2}" y="${cw + 18}" text-anchor="middle" stroke="none">${fmtInt(L)}</text>

      <line x1="${x0 + w + 4}" y1="${y0}" x2="${ch + 6}" y2="${y0}"/>
      <line x1="${x0 + w + 4}" y1="${y0 + h}" x2="${ch + 6}" y2="${y0 + h}"/>
      <line x1="${ch}" y1="${y0}" x2="${ch}" y2="${y0 + h}" marker-start="url(#ponta-ini)" marker-end="url(#ponta)"/>
      <text transform="translate(${ch + 18} ${y0 + h / 2}) rotate(-90)" text-anchor="middle" stroke="none">${fmtInt(A)}</text>
    </g>`;

  return `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W + 30} ${H + 20}" role="img"
       aria-label="Desenho técnico: ${esc(tipo.nome)} ${fmtInt(L)} por ${fmtInt(A)} milímetros">
    <defs>
      <marker id="ponta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M0,0 L10,5 L0,10 z" fill="${traco}"/></marker>
      <marker id="ponta-ini" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M10,0 L0,5 L10,10 z" fill="${traco}"/></marker>
    </defs>
    ${rect(x0, y0, w, h, cor)}
    ${rect(ix, iy, iw, ih, '#fff')}
    ${folhas}
    ${simbolos}
    ${cotas}
  </svg>`;
}

/* ---------- Lista de materiais (HTML) ---------- */
function tabelaMateriais(m, quantidade) {
  const perfis = m.perfis.map(p => `
    <tr><td>${esc(p.nome)}</td><td>${esc(p.codigo)}</td>
    <td class="num">${fmt(p.metros)} m</td><td class="num">${p.barras}</td></tr>`).join('');
  const totalM = m.perfis.reduce((s, p) => s + p.metros, 0);

  const pecas = m.vidros.pecas.map((p, i) =>
    `<tr><td>Peça ${i + 1}</td><td class="num">${fmtInt(p.largura)} × ${fmtInt(p.altura)} mm</td></tr>`).join('');

  const ferr = m.ferragens.map(f => `
    <tr><td>${esc(f.nome)}</td><td class="num">${fmtQtd(f.qtd)}</td></tr>`).join('');

  return `
    <h3>Perfis de alumínio</h3>
    <table><thead><tr><th>Perfil</th><th>Código</th><th class="num">Comprimento*</th><th class="num">Barras</th></tr></thead>
    <tbody>${perfis}</tbody>
    <tfoot><tr><th colspan="2">Total</th><th class="num">${fmt(totalM)} m</th><th></th></tr></tfoot></table>
    <p class="dica">* Já inclui ${REGRAS.geral.perdaCortePercent}% de perda de corte. Barras de ${fmtInt(REGRAS.geral.barraPadraoMm / 1000)} m.</p>

    <h3>Vidro ${esc(m.vidros.tipo.toLowerCase())} ${m.vidros.espessuraMm} mm</h3>
    <table><thead><tr><th>Corte (por esquadria)</th><th class="num">Medida</th></tr></thead><tbody>${pecas}</tbody>
    <tfoot>
      <tr><th>Total de peças</th><th class="num">${m.vidros.totalPecas}</th></tr>
      <tr><th>Área líquida</th><th class="num">${fmt(m.vidros.areaTotal)} m²</th></tr>
      <tr><th>Área com ${REGRAS.geral.perdaVidroPercent}% de perda</th><th class="num">${fmt(m.vidros.areaComPerda)} m²</th></tr>
    </tfoot></table>

    <h3>Ferragens e acessórios</h3>
    <table><thead><tr><th>Item</th><th class="num">Quantidade</th></tr></thead><tbody>${ferr}</tbody></table>`;
}

// Itens "em metros" têm casas decimais; peças são inteiras.
const fmtQtd = n => Number.isInteger(n) ? String(n) : fmt(n);

/* ---------- Resumo em texto ---------- */
function montarResumo(d, m) {
  const tipo = REGRAS.tipos[d.tipo];
  const acab = REGRAS.acabamentos.find(a => a.id === d.acabamento).nome;
  const totalM = m.perfis.reduce((s, p) => s + p.metros, 0);
  const linhas = [
    'PEDIDO DE ESQUADRIA (PROTÓTIPO – valores de exemplo)',
    `Data: ${new Date().toLocaleDateString('pt-BR')}`,
    '------------------------------------------',
    `Tipo: ${tipo.nome}`,
    `Medidas (L × A): ${fmtInt(d.largura)} × ${fmtInt(d.altura)} mm`,
    `Quantidade: ${d.quantidade}`,
    `Acabamento: ${acab}`,
    `Vidro: ${m.vidros.tipo} ${m.vidros.espessuraMm} mm`,
    '',
    'PERFIS',
    ...m.perfis.map(p => `- ${p.nome} (${p.codigo}): ${fmt(p.metros)} m`),
    `  Total: ${fmt(totalM)} m (inclui ${REGRAS.geral.perdaCortePercent}% de perda)`,
    '',
    'VIDRO',
    ...m.vidros.pecas.map((p, i) => `- Peça ${i + 1}: ${fmtInt(p.largura)} × ${fmtInt(p.altura)} mm (${m.vidros.pecasPorUnidade} por esquadria)`)
      .slice(0, m.vidros.pecas.length),
    `  Total: ${m.vidros.totalPecas} peças, ${fmt(m.vidros.areaTotal)} m² (${fmt(m.vidros.areaComPerda)} m² com perda)`,
    '',
    'FERRAGENS E ACESSÓRIOS',
    ...m.ferragens.map(f => `- ${f.nome}: ${fmtQtd(f.qtd)}`),
  ];
  return linhas.join('\n');
}

/* ---------- Eventos ---------- */
function mostrarErros(lista) {
  const box = $('erros');
  if (!lista.length) { box.hidden = true; box.innerHTML = ''; return; }
  box.hidden = false;
  box.innerHTML = '<ul>' + lista.map(e => `<li>${esc(e)}</li>`).join('') + '</ul>';
}

function aoEnviar(ev) {
  ev.preventDefault();
  const d = {
    tipo: $('tipo').value,
    largura: parseFloat($('largura').value),
    altura: parseFloat($('altura').value),
    acabamento: $('acabamento').value,
    vidro: $('vidro').value,
    quantidade: parseInt($('quantidade').value, 10),
  };

  const erros = validarMedidas(d.tipo, d.largura, d.altura);
  if (!Number.isInteger(d.quantidade) || d.quantidade < 1 || d.quantidade > 999) {
    erros.push('A quantidade deve ser um número inteiro entre 1 e 999.');
  }
  mostrarErros(erros);
  if (erros.length) { $('resultado').hidden = true; return; }

  const m = calcularMateriais(d.tipo, d.largura, d.altura, d.quantidade, d.vidro);
  $('desenho').innerHTML = desenharSVG(d.tipo, d.largura, d.altura, d.acabamento, d.vidro);
  $('materiais').innerHTML = tabelaMateriais(m, d.quantidade);
  ultimoResumo = montarResumo(d, m);
  $('resumo').textContent = ultimoResumo;
  $('aviso-copia').textContent = '';
  $('resultado').hidden = false;
  $('resultado').scrollIntoView({ behavior: 'smooth' });
}

async function copiar() {
  const aviso = $('aviso-copia');
  try {
    await navigator.clipboard.writeText(ultimoResumo);
    aviso.textContent = 'Texto copiado! Agora é só colar no WhatsApp ou e-mail.';
  } catch (e) {
    // Alternativa para navegadores que bloqueiam a área de transferência em arquivos locais.
    const ta = document.createElement('textarea');
    ta.value = ultimoResumo; document.body.appendChild(ta); ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    aviso.textContent = ok ? 'Texto copiado! Agora é só colar no WhatsApp ou e-mail.'
                           : 'Não foi possível copiar automaticamente. Selecione o texto acima e copie.';
  }
}

preencherOpcoes();
$('tipo').addEventListener('change', atualizarDicaLimites);
$('form').addEventListener('submit', aoEnviar);
$('copiar').addEventListener('click', copiar);
$('imprimir').addEventListener('click', () => window.print());
