# Esquadrias – protótipo de demonstração

Protótipo de um app web para **orçar e especificar esquadrias** (janelas e portas de alumínio).
O cliente informa tipo, medidas, acabamento, vidro e quantidade, e o app mostra:

1. **Desenho técnico** em SVG, em escala proporcional, com contorno do marco, folhas e cotas de largura e altura;
2. **Lista de materiais**: perfis (metros lineares e nº de barras), vidro (peças e m²), ferragens e acessórios;
3. **Resumo do pedido** em texto, pronto para copiar (WhatsApp/e-mail) ou imprimir.

> ⚠️ **Este é só um protótipo para demonstrar a ideia.** Todas as regras técnicas
> (folgas, descontos de vidro, perfis, ferragens, limites de medida) são
> **valores de exemplo** e precisam ser corrigidos pela fábrica.

## Como abrir

Não precisa instalar nada nem ter servidor. Baixe/clone a pasta e **dê dois cliques em `index.html`**
(ou arraste o arquivo para o navegador). Funciona no computador e no celular.

## Estrutura

| Arquivo      | Para que serve                                                         |
|--------------|-------------------------------------------------------------------------|
| `index.html` | Página e formulário                                                     |
| `estilo.css` | Visual (responsivo, com estilo de impressão)                            |
| `app.js`     | Interface: lê o formulário, desenha o SVG, monta tabelas e resumo       |
| `regras.js`  | **Todas as regras de cálculo.** É o único arquivo que a fábrica precisa editar |

## Como ajustar as regras (`regras.js`)

Abra `regras.js` em qualquer editor de texto (Bloco de Notas serve). Cada coisa está em um lugar:

- **Parâmetros gerais** (`REGRAS.geral`): tamanho da barra (6000 mm), perda de corte dos perfis (%), perda de vidro (%).
- **Acabamentos e vidros** (`acabamentos`, `vidros`): nomes, cor do desenho e espessura do vidro.
- **Cada tipo de esquadria** (`REGRAS.tipos.<tipo>`):
  - `limites`: largura/altura mínima e máxima em mm — geram as mensagens de validação;
  - `perfis`: lista de perfis, cada um com uma fórmula do comprimento em mm. `L` é a largura e `A` a altura.
    Exemplo: `comprimentoMm: (L, A) => 2 * L` = duas peças do tamanho da largura;
  - `vidros`: função que devolve as peças de vidro (largura × altura). É aqui que entram os **descontos** de vidro;
  - `ferragens`: lista de itens com a quantidade por esquadria (número fixo ou fórmula).

Para **adicionar um perfil ou ferragem**, copie uma linha existente, troque o nome/código e a fórmula.
Depois de salvar, basta atualizar a página no navegador (F5).

## Pontos que dependem de validação da fábrica

- Limites mínimos e máximos de largura e altura de cada tipo
- Todas as fórmulas de comprimento dos perfis e os códigos (`EX-001` etc. são fictícios)
- Descontos e transpasses usados no cálculo do vidro e espessuras por tipo de vidro
- Lista e quantidades de ferragens, inclusive regras como "dobradiça a mais acima de 2,1 m"
- Perda de corte (5%), perda de vidro (10%) e barra padrão (6 m)
- Desenho: proporção de vidro/pano cego da porta de giro, espessura aparente do marco e sentido de abertura

Não há preços, estoque nem envio automático de pedidos nesta versão.
