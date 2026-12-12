/* =====================================================================
   regras.js — REGRAS DE CÁLCULO DO PROTÓTIPO

   ⚠️  TODOS OS VALORES DESTE ARQUIVO SÃO "VALORES DE EXEMPLO".
   Foram inventados só para demonstrar a ideia. A fábrica deve revisar
   e corrigir cada número, fórmula e lista de ferragens abaixo.

   Este é o ÚNICO arquivo que precisa ser editado para ajustar os
   cálculos. O restante do app (index.html, app.js) apenas lê o que
   está aqui.

   Convenções:
   - Todas as medidas estão em MILÍMETROS (mm), salvo quando indicado.
   - L = largura do vão (mm); A = altura do vão (mm).
   - Cada "perfil" devolve o comprimento em mm de UMA unidade da esquadria.
   - Cada "ferragem" devolve a quantidade de peças de UMA unidade.
   ===================================================================== */

const REGRAS = {

  /* ---------------------------------------------------------------
     PARÂMETROS GERAIS (valores de exemplo)
     --------------------------------------------------------------- */
  geral: {
    // Comprimento da barra de perfil comprada do fornecedor (mm).
    barraPadraoMm: 6000,
    // Perda de corte adicionada sobre o metro linear de perfil (%).
    perdaCortePercent: 5,
    // Perda de vidro (quebra/recorte) adicionada sobre a área (%).
    perdaVidroPercent: 10,
  },

  /* ---------------------------------------------------------------
     OPÇÕES DO FORMULÁRIO
     (id interno, texto mostrado, e cor usada no desenho)
     --------------------------------------------------------------- */
  acabamentos: [
    { id: 'branco',   nome: 'Branco',             cor: '#f4f4f4' },
    { id: 'preto',    nome: 'Preto',              cor: '#2b2b2b' },
    { id: 'bronze',   nome: 'Bronze',             cor: '#8b6a45' },
    { id: 'natural',  nome: 'Natural anodizado',  cor: '#c3c7cb' },
  ],

  vidros: [
    // espessuraMm: usada só na lista de materiais (exemplo).
    { id: 'incolor',   nome: 'Incolor',   espessuraMm: 4, cor: '#dff1fa' },
    { id: 'fume',      nome: 'Fumê',      espessuraMm: 4, cor: '#9aa3a8' },
    { id: 'temperado', nome: 'Temperado', espessuraMm: 8, cor: '#cfe9e4' },
  ],

  /* ---------------------------------------------------------------
     TIPOS DE ESQUADRIA
     Cada tipo tem:
       nome        texto exibido
       folhas      número de folhas (para o desenho)
       desenho     como desenhar as folhas: 'correr' | 'maximar' | 'giro'
       limites     largura/altura mínima e máxima (mm)
       perfis      lista de perfis: { nome, codigo, comprimentoMm(L, A) }
       vidros      função (L, A) => lista de { largura, altura } em mm
                   (um item por vidro; é aqui que entram os descontos)
       ferragens   lista: { nome, qtd(L, A) }
     --------------------------------------------------------------- */
  tipos: {

    /* ----- JANELA DE CORRER 2 FOLHAS ----- */
    janela_correr_2: {
      nome: 'Janela de correr 2 folhas',
      folhas: 2,
      desenho: 'correr',
      limites: { larguraMin: 600, larguraMax: 3000, alturaMin: 400, alturaMax: 1500 },

      perfis: [
        // Marco: 2 travessas (superior/inferior) + 2 montantes
        { nome: 'Marco – trilho superior/inferior', codigo: 'EX-001', comprimentoMm: (L, A) => 2 * L },
        { nome: 'Marco – montante lateral',         codigo: 'EX-002', comprimentoMm: (L, A) => 2 * A },
        // Folhas: 2 folhas, cada uma com 2 travessas + 2 montantes
        // (folha tem metade da largura + 30 mm de transpasse — exemplo)
        { nome: 'Folha – travessa',  codigo: 'EX-010', comprimentoMm: (L, A) => 4 * (L / 2 + 30) },
        { nome: 'Folha – montante',  codigo: 'EX-011', comprimentoMm: (L, A) => 4 * (A - 60) },
        { nome: 'Fecho/encosto central', codigo: 'EX-012', comprimentoMm: (L, A) => A - 60 },
      ],

      vidros: (L, A) => {
        // Cada folha: metade da largura + transpasse, menos desconto de perfil.
        const descontoLargura = 100; // mm (exemplo)
        const descontoAltura  = 130; // mm (exemplo)
        const w = L / 2 + 30 - descontoLargura;
        const h = A - descontoAltura;
        return [ { largura: w, altura: h }, { largura: w, altura: h } ];
      },

      ferragens: [
        { nome: 'Roldana',                      qtd: () => 4 },
        { nome: 'Fecho concha com trinco',      qtd: () => 1 },
        { nome: 'Escova de vedação (metros)',   qtd: (L, A) => +((4 * A + 2 * L) / 1000).toFixed(2) },
        { nome: 'Guarnição/borracha de vidro (metros)', qtd: (L, A) => +(((L + A) * 4) / 1000).toFixed(2) },
        { nome: 'Parafuso de fixação do marco', qtd: (L, A) => Math.ceil((2 * (L + A)) / 400) },
        { nome: 'Batente/trava de folha',       qtd: () => 2 },
      ],
    },

    /* ----- JANELA MAXIM-AR ----- */
    janela_maximar: {
      nome: 'Janela maxim-ar',
      folhas: 1,
      desenho: 'maximar',
      limites: { larguraMin: 400, larguraMax: 1200, alturaMin: 300, alturaMax: 1000 },

      perfis: [
        { nome: 'Marco – travessa',  codigo: 'EX-101', comprimentoMm: (L, A) => 2 * L },
        { nome: 'Marco – montante',  codigo: 'EX-102', comprimentoMm: (L, A) => 2 * A },
        { nome: 'Folha – travessa',  codigo: 'EX-110', comprimentoMm: (L, A) => 2 * (L - 50) },
        { nome: 'Folha – montante',  codigo: 'EX-111', comprimentoMm: (L, A) => 2 * (A - 50) },
      ],

      vidros: (L, A) => [ { largura: L - 130, altura: A - 130 } ],

      ferragens: [
        { nome: 'Braço maxim-ar (par)',        qtd: () => 1 },
        { nome: 'Fecho/alavanca',              qtd: () => 1 },
        { nome: 'Guarnição/borracha de vidro (metros)', qtd: (L, A) => +((2 * (L + A)) / 1000).toFixed(2) },
        { nome: 'Borracha de vedação da folha (metros)', qtd: (L, A) => +((2 * (L + A)) / 1000).toFixed(2) },
        { nome: 'Parafuso de fixação do marco', qtd: (L, A) => Math.ceil((2 * (L + A)) / 400) },
      ],
    },

    /* ----- PORTA DE GIRO ----- */
    porta_giro: {
      nome: 'Porta de giro',
      folhas: 1,
      desenho: 'giro',
      limites: { larguraMin: 600, larguraMax: 1200, alturaMin: 1800, alturaMax: 2500 },

      perfis: [
        { nome: 'Marco – travessa superior', codigo: 'EX-201', comprimentoMm: (L, A) => L },
        { nome: 'Marco – montante',          codigo: 'EX-202', comprimentoMm: (L, A) => 2 * A },
        { nome: 'Folha – travessa',          codigo: 'EX-210', comprimentoMm: (L, A) => 2 * (L - 40) },
        { nome: 'Folha – montante',          codigo: 'EX-211', comprimentoMm: (L, A) => 2 * (A - 20) },
        { nome: 'Travessa intermediária',    codigo: 'EX-212', comprimentoMm: (L, A) => L - 140 },
      ],

      vidros: (L, A) => {
        // Exemplo: vidro ocupa o terço superior; o resto é pano cego (sem vidro).
        return [ { largura: L - 200, altura: Math.round((A - 140) * 0.6) } ];
      },

      ferragens: [
        { nome: 'Dobradiça',                  qtd: (L, A) => (A > 2100 ? 4 : 3) },
        { nome: 'Fechadura',                  qtd: () => 1 },
        { nome: 'Maçaneta (par)',             qtd: () => 1 },
        { nome: 'Guarnição/borracha de vidro (metros)', qtd: (L, A) => +((2 * ((L - 200) + (A - 140) * 0.6)) / 1000).toFixed(2) },
        { nome: 'Batente de borracha',        qtd: () => 3 },
        { nome: 'Parafuso de fixação do marco', qtd: (L, A) => Math.ceil((L + 2 * A) / 400) },
      ],
    },

    /* ----- PORTA DE CORRER ----- */
    porta_correr: {
      nome: 'Porta de correr',
      folhas: 2,
      desenho: 'correr',
      limites: { larguraMin: 1200, larguraMax: 3500, alturaMin: 1800, alturaMax: 2500 },

      perfis: [
        { nome: 'Marco – trilho superior/inferior', codigo: 'EX-301', comprimentoMm: (L, A) => 2 * L },
        { nome: 'Marco – montante lateral',         codigo: 'EX-302', comprimentoMm: (L, A) => 2 * A },
        { nome: 'Folha – travessa',  codigo: 'EX-310', comprimentoMm: (L, A) => 4 * (L / 2 + 40) },
        { nome: 'Folha – montante',  codigo: 'EX-311', comprimentoMm: (L, A) => 4 * (A - 80) },
        { nome: 'Fecho/encosto central', codigo: 'EX-312', comprimentoMm: (L, A) => A - 80 },
      ],

      vidros: (L, A) => {
        const w = L / 2 + 40 - 120;
        const h = A - 80 - 120;
        return [ { largura: w, altura: h }, { largura: w, altura: h } ];
      },

      ferragens: [
        { nome: 'Roldana reforçada',          qtd: () => 4 },
        { nome: 'Fechadura de embutir',       qtd: () => 1 },
        { nome: 'Puxador',                    qtd: () => 2 },
        { nome: 'Escova de vedação (metros)', qtd: (L, A) => +((4 * A + 2 * L) / 1000).toFixed(2) },
        { nome: 'Guarnição/borracha de vidro (metros)', qtd: (L, A) => +(((L + A) * 4) / 1000).toFixed(2) },
        { nome: 'Parafuso de fixação do marco', qtd: (L, A) => Math.ceil((2 * (L + A)) / 400) },
        { nome: 'Guia inferior/batente',      qtd: () => 2 },
      ],
    },
  },
};

/* =====================================================================
   FUNÇÕES AUXILIARES (também valores de exemplo)
   O app chama estas funções; não é preciso mexer nelas para ajustar
   números — mexa nos dados acima.
   ===================================================================== */

/**
 * Valida largura e altura para um tipo.
 * Devolve uma lista de mensagens de erro em português (vazia se estiver ok).
 */
function validarMedidas(tipoId, larguraMm, alturaMm) {
  const tipo = REGRAS.tipos[tipoId];
  const erros = [];
  if (!tipo) return ['Escolha um tipo de esquadria.'];
  const lim = tipo.limites;

  if (!Number.isFinite(larguraMm)) {
    erros.push('Informe a largura em milímetros.');
  } else if (larguraMm < lim.larguraMin) {
    erros.push(`Largura mínima para ${tipo.nome.toLowerCase()}: ${lim.larguraMin} mm (você informou ${larguraMm} mm).`);
  } else if (larguraMm > lim.larguraMax) {
    erros.push(`Largura máxima para ${tipo.nome.toLowerCase()}: ${lim.larguraMax} mm (você informou ${larguraMm} mm).`);
  }

  if (!Number.isFinite(alturaMm)) {
    erros.push('Informe a altura em milímetros.');
  } else if (alturaMm < lim.alturaMin) {
    erros.push(`Altura mínima para ${tipo.nome.toLowerCase()}: ${lim.alturaMin} mm (você informou ${alturaMm} mm).`);
  } else if (alturaMm > lim.alturaMax) {
    erros.push(`Altura máxima para ${tipo.nome.toLowerCase()}: ${lim.alturaMax} mm (você informou ${alturaMm} mm).`);
  }
  return erros;
}

/**
 * Calcula a lista de materiais para o pedido inteiro.
 * Devolve { perfis, vidros, ferragens, totais }.
 */
function calcularMateriais(tipoId, larguraMm, alturaMm, quantidade, vidroId) {
  const tipo = REGRAS.tipos[tipoId];
  const g = REGRAS.geral;
  const vidroInfo = REGRAS.vidros.find(v => v.id === vidroId);

  // Perfis: metros lineares com perda de corte + nº de barras de 6 m.
  const perfis = tipo.perfis.map(p => {
    const mmPorUnidade = p.comprimentoMm(larguraMm, alturaMm);
    const metros = (mmPorUnidade * quantidade) / 1000;
    const metrosComPerda = metros * (1 + g.perdaCortePercent / 100);
    const barras = Math.ceil((metrosComPerda * 1000) / g.barraPadraoMm);
    return { nome: p.nome, codigo: p.codigo, metros: metrosComPerda, barras };
  });

  // Vidros: cada peça com suas dimensões e a área total em m².
  const pecas = tipo.vidros(larguraMm, alturaMm).map(v => ({
    largura: Math.round(v.largura),
    altura: Math.round(v.altura),
  }));
  const areaUnidade = pecas.reduce((s, v) => s + (v.largura * v.altura) / 1e6, 0);
  const areaTotal = areaUnidade * quantidade;
  const areaComPerda = areaTotal * (1 + g.perdaVidroPercent / 100);

  const vidros = {
    tipo: vidroInfo.nome,
    espessuraMm: vidroInfo.espessuraMm,
    pecas,                       // peças de UMA esquadria
    pecasPorUnidade: pecas.length,
    totalPecas: pecas.length * quantidade,
    areaTotal,
    areaComPerda,
  };

  const ferragens = tipo.ferragens.map(f => ({
    nome: f.nome,
    qtd: f.qtd(larguraMm, alturaMm) * quantidade,
  }));

  return { perfis, vidros, ferragens };
}
