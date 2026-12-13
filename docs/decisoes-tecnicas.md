# Decisões técnicas — Etapa 1

## Tecnologias escolhidas

HTML5, CSS3 e JavaScript puro (sem frameworks, bibliotecas ou backend), conforme escopo definido para esta primeira etapa. A escolha evita complexidade desnecessária nesta fase inicial e facilita explicar cada linha de código durante a auditoria.

## Arquitetura

Aplicação de página única (SPA simples), sem roteador: um único `index.html` contém todas as `<section class="view">` (telas), e o `app.js` alterna qual seção fica visível usando o atributo `hidden`. Não há recarregamento de página durante a navegação.

## Organização do código (app.js)

O arquivo é dividido em blocos com responsabilidade única, nesta ordem:

1. **Estado** — um único objeto `state` guarda treinos, view atual e ids selecionados.
2. **Dados de exemplo** — `seedData()` popula o estado inicial usando as próprias funções de criação.
3. **Criação** — `createWorkout`, `addExercise`, `addSet` manipulam o estado.
4. **Validação** — funções puras (`validateWorkoutName`, `validateExerciseName`, `validateSet`) que apenas retornam uma mensagem de erro ou `null`.
5. **Renderização** — `renderWorkouts`, `renderWorkout`, `renderExercise` leem o estado e reconstroem o DOM correspondente.
6. **Navegação** — funções `goToX` / `openX` trocam a view visível e chamam a renderização adequada.
7. **Eventos** — `setupEventListeners()` concentra todos os `addEventListener` em um único lugar.

## Modelo de dados

Estrutura em memória, sem classes (objetos literais bastam para o escopo atual):

```js
workout = { id, name, description, exercises: [exercise] }
exercise = { id, name, sets: [set] }
set = { id, number, weight, reps }
```

Os `id`s são gerados por contadores incrementais simples (`nextWorkoutId`, `nextExerciseId`, `nextSetId`), suficientes para uma sessão em memória.

## Comunicação entre componentes

Não há componentes separados nem módulos — o app é pequeno o bastante para viver em um único arquivo JavaScript, com funções puras de acesso ao estado (`findWorkout`, `findExercise`) evitando duplicação de lógica de busca.

## Estratégia de renderização

Re-renderização completa da seção afetada a cada mudança de estado (ex.: `renderWorkout()` reconstrói toda a lista de exercícios), em vez de manipulação granular do DOM. Essa abordagem é mais simples de entender e explicar, adequada ao tamanho atual da aplicação.

## Persistência

Nenhuma persistência nesta etapa (dados apenas em memória), por decisão explícita de escopo — será tratada em etapa futura.

---

# Decisões técnicas — Etapa de refinamento de interface

Esta etapa não altera o modelo de dados nem o fluxo de navegação. Ela melhora a
camada de apresentação, mantendo a restrição de HTML, CSS e JavaScript puro (sem
módulos ES, sem build, aberto via `file://`).

## Marcação em `<template>` em vez de HTML dentro do JavaScript

Os cartões de treino e exercício e a linha da tabela de séries eram montados no
`app.js` com concatenação de strings em `innerHTML`. A marcação foi movida para
elementos `<template>` no `index.html` (`tpl-cartao-treino`, `tpl-cartao-exercicio`,
`tpl-linha-serie`, `tpl-estado-vazio`, `tpl-linha-vazia`). O `app.js` clona o
conteúdo com `template.content.firstElementChild.cloneNode(true)` e preenche
apenas texto e atributos dinâmicos via `querySelector`.

**Motivação:** manter a estrutura HTML em arquivos HTML facilita a leitura, evita
erros de escape e torna a auditoria mais direta. Alternativa considerada:
`document.createElement` para cada nó — mais verboso e ainda espalha marcação pelo
JavaScript.

## Delegação de eventos

Antes, cada cartão renderizado recebia seu próprio `addEventListener`, recriado a
cada re-renderização. Agora há um único listener no container pai
(`#lista-treinos`, `#lista-exercicios`, `#corpo-tabela-series`) que identifica o
elemento clicado por `event.target.closest(...)` lendo um `data-*`
(`data-id-treino`, `data-id-exercicio`, `data-id-serie`, `data-acao`).

**Motivação:** menos listeners criados e removidos, um único ponto de tratamento
por lista, e o listener sobrevive à reconstrução do conteúdo.

## Métricas (funções puras)

Adicionadas `calcularRepeticoesExercicio`, `calcularRepeticoesTreino`,
`contarSeriesTreino` e `encontrarMelhorSerie`, todas puras: recebem um objeto do
estado e devolvem um número (ou a série de maior peso). O total de repetições é a
soma de `repeticoes` de todas as séries. Nenhum campo novo foi adicionado ao
modelo de dados — as métricas são derivadas do estado existente a cada
renderização, coerente com a estratégia de re-renderização completa já adotada.

Exibição: resumo no cartão de cada treino (exercícios / séries / repetições),
total de repetições no cartão de cada exercício, painel de métricas na tela do
treino e bloco de destaque da "melhor série" (maior peso) na tela do exercício.
No CSS, os valores numéricos recebem mais peso (fonte maior/mais pesada) e
`font-variant-numeric: tabular-nums` alinha os dígitos em coluna.

> O volume de carga (peso × repetições) foi considerado e descartado por ora:
> não é a métrica mais relevante nesta fase. O total de repetições é mais direto
> de ler e não depende de todas as séries terem peso preenchido.

## Ícones SVG inline

Um `<svg class="svg-sprite">` no início do `index.html` define `<symbol>`
reutilizáveis (`icon-haltere`, `icon-mais`, `icon-voltar`, `icon-vazio`),
referenciados por `<svg><use href="#id"></use></svg>` nos botões e nos estados
vazios. Sem arquivos de imagem externos e sem biblioteca de ícones, mantendo a
aplicação autocontida e funcional via `file://`.

## Estados vazios desenhados

Os textos soltos ("Nenhum treino cadastrado", etc.) foram substituídos por um
bloco centralizado (`tpl-estado-vazio`) com ícone, texto e, quando faz sentido,
o botão de ação já dentro do próprio estado vazio.

## Como o sprite SVG é escondido

O `<svg class="svg-sprite">` precisa continuar no DOM para que os `<use>` o
encontrem, mas não deve aparecer. Usar `display: none` quebra as referências
`<use>` em alguns navegadores (Chrome/Safari). A solução adotada é tirá-lo do
fluxo visual sem removê-lo da renderização:
`position: absolute; width: 0; height: 0; overflow: hidden`.

## Mobile first

O GymLog é usado em pé, na academia, com uma mão, entre séries — não numa mesa.
O CSS foi reescrito nessa ordem: **as regras base descrevem o celular** e os
blocos `@media (min-width: ...)` só acrescentam espaço e colunas conforme a tela
cresce. Antes era o contrário (`max-width`), o que fazia o telefone carregar o
layout de desktop para depois desfazê-lo.

Dois breakpoints de largura, ambos `min-width`:

- **`620px`** — tablet retrato: cabeçalhos e barras de ação voltam a ficar lado a
  lado, formulários e anéis de cardio assumem layout horizontal.
- **`1024px`** — desktop: mais respiro entre as seções, cartões de exercício e
  células do cronograma maiores.

Mais pontos que esses dois seriam superfície a manter sem ganho real — entre um
tablet e um monitor o layout muda pouco. As evidências visuais nos três viewports
padronizados estão em `docs/evidencias/etapa-03/` e descritas em
`docs/etapa-03.md`.

**Alvos de toque.** `min-height: 44px` em `.btn` e `.btn-link`, `min-width: 44px`
em `.btn--icone` e checkbox de 18px para 24px. O valor de 44px é a recomendação
das diretrizes de acessibilidade para toque. Isso vale em todas as telas, não só
no celular: no desktop deixa os botões um pouco maiores, o que não atrapalha.

**Cronograma abre no dia de hoje.** No celular cabem cerca de dois dias na tela,
então `renderizarTreinos` posiciona a rolagem horizontal no cartão de hoje
(`lista.scrollLeft = cartaoDeHoje.offsetLeft`). Para o `offsetLeft` ser medido em
relação ao cronograma, `.cronograma` recebeu `position: relative`.

**Tabelas rolam sozinhas.** Séries e sessões têm cinco colunas, que não cabem em
360px. Cada tabela ficou dentro de um `.tabela-rolavel` com `overflow-x: auto` e
`min-width` na tabela — quem rola é o contêiner, nunca a página inteira.

**Outros ajustes.** Cabeçalho de view empilha e o botão de ação ocupa a largura
toda; painel de métricas mantém as três colunas (mais compactas) em vez de
empilhar, poupando altura; anéis de cardio ficam acima da legenda; `theme-color`
e `viewport-fit=cover` no `<head>`; `-webkit-tap-highlight-color: transparent`
para remover o flash cinza ao tocar; e `@media (hover: none)` desliga os efeitos
de elevação, que em tela de toque só ficavam "grudados" após o toque.

## Identidade visual

Tema escuro com um acento em gradiente (laranja → âmbar) aplicado de forma
consistente: botões primários, faixa superior dos cartões no hover, números das
métricas (preenchimento de texto em gradiente), barra de progresso e realce da
melhor série (maior peso). Efeitos de elevação (`transform` + `box-shadow`) no hover dos
cartões, animação de entrada nas telas e `@media (prefers-reduced-motion)` para
desligar o movimento. Tudo em CSS puro, sem imagens nem fontes externas.

## Cronograma semanal na tela inicial

A lista de treinos passou a ser um cronograma: sete cartões, um por dia da
semana, sempre todos visíveis. Dias sem treino mostram "Descanso"; o dia
corrente ganha contorno de acento e etiqueta "hoje".

Os sete dias ficam sempre **na mesma linha**: quebrar em duas linhas atrapalhava
a leitura da semana como sequência. Para isso, cada coluna tem largura mínima
(`repeat(7, minmax(172px, 1fr))`) e o contêiner usa `overflow-x: auto` — quando
os sete não cabem, o cronograma rola na horizontal em vez de quebrar linha, com
`scroll-snap` para parar alinhado em um dia.

Mudança no modelo: `treino.dias`, uma **lista** de índices da constante
`DIAS_SEMANA` (`0 = segunda ... 6 = domingo`). Optou-se por índices, e não pelos
nomes dos dias, para que a ordenação do cronograma seja a própria ordem do array
— sem tabela de conversão nem comparação de strings.

**Por que lista e não um único dia:** uma divisão A/B/C se repete dentro da
semana. O Treino A de segunda e o de sexta são o *mesmo* treino, executado duas
vezes — não duas cópias. Guardar `dias: [0, 4]` mantém um único objeto: renomear
o treino ou acrescentar um exercício reflete nos dois dias automaticamente.
Duplicar o treino criaria dois objetos que passariam a divergir.

`criarTreino` guarda `dias.slice()`, uma cópia, para o array não ficar
compartilhado com quem chamou a função.

`Date.getDay()` usa `0 = domingo`, então `diaSemanaDeHoje()` aplica
`(getDay() + 6) % 7` para alinhar com a semana começando na segunda.

**Vários treinos podem cair no mesmo dia.** Decisão deliberada: evita validação
de unicidade e uma mensagem de erro do tipo "esse dia já tem treino". O dia
simplesmente empilha os treinos que tiver.

Os dias são escolhidos por caixas de seleção (`<fieldset>` + `<legend>`, com as
opções em pílulas), já com o dia de hoje marcado. Como agora a seleção pode ficar
vazia, entrou uma validação nova, `validarDiasTreino`, encadeada à do nome com
`||` — a primeira mensagem não nula é a exibida.

> **Atenção para não confundir com histórico.** `diaSemana` é o dia *planejado*
> e recorrente do treino, não a data em que ele foi executado. O acompanhamento
> de evolução ao longo do tempo continua exigindo sessões com data
> (`exercicio.sessoes[] = { data, series[] }`), previsto para etapa futura. As
> duas coisas coexistem: o cronograma diz *quando treinar*, a sessão registra
> *o que foi feito naquele dia*.

O treino virou um `<button>` em vez de um `<article>` com botão "Abrir treino"
dentro. Assim o cartão inteiro é a área de clique, fica focável por teclado e
responde a Enter/Espaço sem nenhum código extra — a delegação por
`data-id-treino` continua a mesma.

## Cardio: uma tela nova, dentro do treino

Cada treino pode ter um cardio associado, em `treino.cardio` (ou `null`):

```js
cardio = {
  modalidade,    // "Esteira", "Bicicleta"...
  metaMinutos,   // número ou null
  metaKm,        // número ou null
  sessoes: [ { id, minutos, km } ]
}
```

**Por que dentro do treino, e não uma lista própria.** O requisito era ter cardio
apenas nos dias de Treino A e B. Pendurando o cardio no treino, isso sai de
graça: quem tem cardio é o treino, e ele aparece exatamente nos dias em que
aquele treino já aparece. Uma lista `estado.cardios` separada precisaria duplicar
o conceito de `dias` e não teria nada garantindo a coincidência com os dias de A
e B. O custo dessa escolha é aceitar um cardio por treino, o que basta aqui.

Como o cardio não é uma lista, ele **não tem id próprio** — é sempre alcançado
pelo treino dono. Por isso o botão no cronograma carrega `data-id-cardio` com o
**id do treino**, e a tela de cardio se apoia em `estado.idTreinoAtual`, sem
campo novo de estado.

**Meta acumulada, não por sessão.** As sessões somam até completar a meta,
mostrada em dois **anéis concêntricos**: o externo é o tempo (ciano), o interno a
distância (azul-violeta), com uma legenda ao lado ligando cada cor ao seu número.

Os anéis são SVG inline, sem biblioteca. A técnica: `stroke-dasharray` recebe a
circunferência inteira do círculo, transformando o contorno em um único tracejado
do tamanho exato da volta; `stroke-dashoffset` desloca esse tracejado para
esconder a parte que ainda falta (offset `0` = anel completo). A circunferência é
calculada em `desenharArco` a partir do atributo `r` do próprio círculo
(`2 * Math.PI * r`), para o raio não ficar duplicado entre o CSS e o JavaScript.
O `<svg>` é girado `-90deg` no CSS para o preenchimento começar no topo, e não às
três horas.

Uma meta não definida (`null`) esconde o anel correspondente via classe
`.anel--oculto` — e não pelo atributo `hidden`, que não é confiável em elementos
SVG.

**Só sessão concluída conta para a meta.** A sessão tem `feita`, marcada por um
checkbox, exatamente como a série. `calcularMinutosCardio` e `calcularKmCardio`
ignoram as não marcadas — sem isso o total da meta não tinha como ser conferido
contra a tabela, porque somava registros que o usuário não tinha confirmado. A
linha `renderizarProgressoSessoes` diz quantas estão concluídas e avisa
explicitamente que só elas contam, para o número nunca parecer arbitrário.

No cartão do dia, o cardio ganhou uma barrinha de 3px com o progresso
(`percentualGeralDoCardio`, a média das metas definidas), para o cronograma
mostrar andamento e não só o alvo.

**Metas e sessões parcialmente preenchidas.** O requisito é "tempo e/ou
distância", então `metaMinutos`/`metaKm` e `minutos`/`km` podem ser `null`. Duas
consequências no código:

- `numeroOuNulo()` converte campo vazio em `null` na entrada, e `validarCardio` /
  `validarSessaoCardio` exigem que ao menos um dos dois esteja preenchido;
- os totais usam `(sessao.minutos || 0)`, e uma meta `null` some da tela em vez de
  aparecer zerada.

`validarNumeroOpcional` foi extraída porque a regra "se preenchido, precisa ser
número maior que zero" aparece quatro vezes (duas metas e dois campos de sessão).

**Navegação.** A hierarquia continua estrita: Cronograma → Treino → (Exercício |
Cardio). O botão no cartão do dia é um atalho que pula direto para o cardio, mas
o Voltar sempre sobe um nível, para a tela do treino — mesmo comportamento da
tela de exercício, sem precisar guardar de onde o usuário veio.

**Rascunho ao criar.** "+ Adicionar cardio" na tela do treino cria o cardio já
com `modalidade: ""` e abre o formulário de meta. Cancelar um cardio que nunca
foi salvo (`modalidade === ""`) o descarta, para não sobrar um bloco vazio no
cronograma.

**`tpl-linha-vazia` virou genérico.** Antes tinha `colspan="5"` e o texto
"Nenhuma série registrada ainda." fixos no HTML. Como a tabela de sessões tem
quatro colunas e outro texto, o template passou a ser preenchido por
`criarLinhaVazia(colunas, texto)`.

## Número da série: dado derivado, não armazenado

O modelo guardava `serie.numero`, atribuído na criação como `series.length + 1`.
Com a remoção de séries isso quebraria: apagar a série 2 de 4 deixaria as séries
1, 3 e 4 e faria a próxima nascer como 4 duplicada.

O campo foi removido do modelo. O número passou a ser derivado da posição na
lista durante a renderização (`indice + 1`), o que o mantém correto por
construção após qualquer remoção. Modelo atual:

```js
treino    = { id, nome, descricao, dias: [indice], exercicios: [exercicio], cardio }
exercicio = { id, nome, series: [serie] }
serie     = { id, peso, repeticoes, feita }
cardio    = null | { modalidade, metaMinutos, metaKm, sessoes: [sessao] }
sessao    = { id, minutos, km, feita }
```

Princípio aplicado: dado que pode ser calculado a partir de outro não deve ser
armazenado, para não existir em dois lugares que podem divergir.

## Remoção de exercícios e séries

Implementadas `removerExercicio` e `removerSerie`, ambas localizando o item pelo
`id` e usando `splice`. Os botões entram nos `<template>` com
`data-acao="remover-exercicio"` / `data-acao="remover-serie"` e são tratados nos
listeners de delegação que já existiam — nenhum listener novo por elemento.

Confirmação assimétrica, por decisão de proporcionalidade ao dano:

- **remover exercício** pede confirmação (`window.confirm`), porque apaga junto
  todas as séries daquele exercício;
- **remover série** não pede, porque é um item isolado e trivial de refazer com
  o botão "Repetir última".

## Formulários persistentes e "repetir última série"

`renderizarTreino` e `renderizarExercicio` deixaram de fechar os formulários ao
final. O fechamento passou para `abrirTreino` / `abrirExercicio`, isto é, ao
**entrar** na tela. Com isso o formulário sobrevive à re-renderização e o usuário
registra vários itens seguidos sem reabri-lo a cada vez.

Complementos na mesma direção, todos derivados do estado existente:

- o formulário de série abre pré-preenchido com os valores da última série
  (`ultimaSerie`), já que a série seguinte costuma repetir a anterior;
- após submeter, os valores permanecem e o foco vai para as repetições;
- o botão "Repetir última" registra uma cópia da última série em um clique;
- `inputmode="decimal"` / `inputmode="numeric"` nos campos numéricos, para o
  teclado do celular abrir no modo certo.

Motivação de produto: o aplicativo é usado em pé, na academia, entre séries. O
custo de interação por série registrada era de cinco toques e duas digitações;
passou a ser um toque no caso mais comum.

## Barra de progresso das séries

`renderizarProgressoSeries` passou a preencher uma barra
(`.progresso-series__preenchido`) definindo `style.width` com o percentual de
séries feitas, além do texto. É a única métrica escrita diretamente como estilo
inline, por ser um valor calculado que não caberia numa classe fixa.

---

# Decisões técnicas — Etapa 04 (interatividade com JavaScript)

Etapa de auditoria: não foi adicionado escopo novo, e sim reforçada a
interatividade que já existia, para deixar explícitos os requisitos avaliados
nesta etapa (DOM, eventos, validação, arrays, iteração, situações inválidas).
Detalhamento completo em `docs/etapa-04.md`.

## Fim dos laços `for` — só métodos de iteração

`buscarExercicio`, `removerExercicio`, `removerSerie` e `alternarSerieFeita`
usavam `for...of` (às vezes aninhado) para navegar `treinos -> exercícios ->
séries`. Reescritos com `.find`, `.some`, `.findIndex` e `.flatMap`:

```js
// antes
function alternarSerieFeita(idSerie) {
  for (const treino of estado.treinos) {
    for (const exercicio of treino.exercicios) {
      const serie = exercicio.series.find(s => s.id === idSerie);
      if (serie) { serie.feita = !serie.feita; return serie; }
    }
  }
  return null;
}

// depois
function alternarSerieFeita(idSerie) {
  const todasAsSeries = estado.treinos
    .flatMap(t => t.exercicios)
    .flatMap(e => e.series);
  const serie = todasAsSeries.find(s => s.id === idSerie);
  if (!serie) return null;
  serie.feita = !serie.feita;
  return serie;
}
```

`removerExercicio` e `removerSerie` seguem o mesmo padrão: primeiro `.find` +
`.some` acham o objeto "dono" (o treino ou o exercício), depois `.findIndex` +
`.splice` removem o item exato. O arquivo `app.js` não tem mais nenhuma
ocorrência de `for (`.

## Navegação recusa ids inexistentes

`abrirTreino`, `abrirExercicio` e `abrirCardio` passaram a checar, antes de
qualquer coisa, se o id recebido corresponde a algo que ainda existe
(`buscarTreino` / `buscarExercicio` devolvendo `null`). Sem essa checagem,
`mostrarTela(...)` era chamada de qualquer forma ao final da função — mesmo
quando a renderização interna abortava cedo — e a tela trocava para um
conteúdo desatualizado ("tela fantasma") em vez de mostrar algo consistente.
Agora a função recusa a navegação, registra um `console.warn` e redireciona
para uma tela segura (a lista de treinos, ou o treino atual quando fizer
sentido).

## Bug de `[hidden]` descoberto ao automatizar o fluxo

Ao automatizar o fluxo principal (criar treino → adicionar exercício →
registrar série → forçar erros) para gerar as evidências desta etapa, um
exercício recém-criado sem séries mostrava o bloco "melhor série" vazio, e um
treino recém-criado sem exercícios mostrava o painel de métricas zerado.
Ambos os elementos tinham o atributo `hidden`, mas continuavam visíveis.

Causa: `.destaque` e `.painel-metricas` (como várias outras classes de
componente) declaram seu próprio `display` (`flex`/`grid`). Uma regra de
`display` do autor da página tem prioridade sobre a regra padrão do navegador
`[hidden] { display: none }` mesmo quando a especificidade é igual — a origem
"author" sempre vence a origem "user-agent". O projeto já tinha três correções
pontuais para esse mesmo problema (`.tela[hidden]`, `.meta[hidden]`,
`.progresso-series[hidden]`), mas não em todo componente que usa `hidden`.

Substituídas por uma única regra global, logo após o reset em
`src/css/style.css`:

```css
[hidden] {
  display: none !important;
}
```

O `!important` aqui é deliberado e seguro: `hidden` é um atributo booleano de
estado ("este elemento não deve aparecer"), não uma preferência visual que um
componente deva poder sobrepor — então vale a pena garantir que ele sempre
vença, em vez de depender de lembrar de escrever `<seletor>[hidden]` para cada
classe nova que vier a usar `display`.

---

# Decisões técnicas — Etapa 05 (modularização e comunicação assíncrona)

Detalhamento completo em `docs/etapa-05.md`.

## Módulos ES em vez de um único `app.js`

`app.js` foi dividido em `main.js`, `state.js`, `api.js`, `validation.js`,
`calculations.js` e `ui.js`, seguindo o fluxo evento → validação → chamada assíncrona →
estado → renderização. Não foi criada nenhuma camada genérica: são funções exportadas,
sem classes de repositório nem injeção de dependência.

As funções de `api.js` têm os nomes em inglês definidos para a etapa (`fetchWorkouts`,
`addSet`); o restante do código e os campos JSON mantêm o português do projeto
(`treino`, `exercicios`, `peso`), para não renomear o modelo de dados sem necessidade.

## Servidor simulado em Python, só com a biblioteca padrão

O aluno domina a linguagem, não há dependências a instalar e o front-end não depende da
linguagem do servidor, pois se comunica apenas por HTTP e JSON. Node puro, `json-server`
e uma API pública foram avaliados (ver `docs/etapa-05.md`, seção 3).

O servidor pode evoluir em etapas futuras (por exemplo, para um framework ou um banco de
dados) sem mudar o front-end, desde que o contrato da API seja mantido.

## Fonte de verdade no servidor e sem LocalStorage

O README citava o LocalStorage, mas o código nunca o usou. Com o servidor como fonte de
verdade, `state.js` guarda só uma cópia para a renderização, e o LocalStorage segue fora
do projeto: uma segunda cópia persistente poderia divergir do servidor.

## API maior que a lista mínima

A etapa pede cinco rotas de consulta e criação, mas o aplicativo também remove itens,
marca séries e sessões como feitas e tem cardio. Manter essas operações só no navegador
faria os dados voltarem ao estado anterior na consulta seguinte. Foram adicionadas sete
rotas (`PATCH`, `PUT`, `POST` e `DELETE`) para não regredir o que já funcionava.

## Toda escrita devolve o treino inteiro

Em vez de devolver só o item criado, cada escrita dentro de um treino responde com o
treino atualizado. Assim o front-end não precisa de uma função de atualização por tipo de
item: `salvarTreino(resposta)` e uma nova renderização atendem a todos os casos.

## Numeração das séries no servidor

Até a Etapa 04, o número da série era derivado da posição na lista. Esta etapa pede
numeração automática no servidor: o campo `numero` é definido na criação e recalculado na
remoção, o que mantém o comportamento de não deixar buracos na sequência.

## Roteamento com `match`/`case`

O caminho é dividido em partes e comparado por padrões, como
`("POST", ["exercises", id_exercicio, "sets"])`. É simples de ler, dispensa regex e um
mini-framework de rotas, e é o motivo de o Python mínimo ser o 3.10.

## Um único `try/catch/finally` por tipo de operação

`registrarFormulario()` concentra o fluxo dos cinco formulários, e `executarAcao()` o das
ações de um clique. Cada formulário declara só o que é específico (validar, enviar, o que
fazer ao salvar). O `finally` é o único ponto em que o estado de envio é desligado.

## Rascunho de cardio apenas no navegador

Antes, "Adicionar cardio" criava um cardio vazio no estado, descartado ao cancelar. Esse
rascunho continua existindo só em `state.js`: o servidor recebe o cardio quando a meta é
salva e nunca guarda um cardio inválido.

## Correções encontradas ao testar

- **Fila de conexões:** o teste de gravações simultâneas recebeu `ECONNREFUSED`, pois a fila
  padrão do `socketserver` tem 5 posições. `request_queue_size` passou para 64.
- **Bloco mais largo que a tela:** os estados de carregamento e erro herdavam a largura das
  sete colunas do cronograma e ficavam cortados. A regra
  `.cronograma:not(:has(.dia)) { display: block; }` resolve os dois e o estado vazio.

---

# Decisões técnicas — Etapa 06 (API REST da aplicação)

Detalhamento completo em `docs/etapa-06.md`; referência dos endpoints em `docs/api/README.md`.

## Python mantido como tecnologia do servidor

O enunciado sugere Node.js/Express, mas aceita tecnologia equivalente. A API já existia
em Python desde a Etapa 05, e trocar de linguagem só mudaria a ferramenta, não o
contrato HTTP. O front-end não precisou de nenhuma alteração.

## Servidor dividido em módulos, com tabela de rotas

`server.py` cuidava de tudo. Com o CRUD completo e os novos códigos HTTP, ele foi
dividido em `server.py` (HTTP), `rotas.py` (rotas), `validacao.py` (regras) e
`erros.py` (erro padrão). O `match`/`case` da Etapa 05 deu lugar a uma tabela
`ROTAS`, que serve de índice da API e permite responder `405` com o cabeçalho
`Allow`: com o `match`, uma rota existente chamada com o método errado caía no 404.

## PUT para alterar o treino

O `PUT /workouts/{id}` recebe o mesmo corpo da criação e reaproveita
`validar_treino()`. Um `PATCH` parcial exigiria regras para campos ausentes, sem
ganho para o uso atual. Exercícios e cardio ficam fora do corpo, pois têm rotas próprias.

## Exclusão responde 204; sub-recursos continuam respondendo o treino

Excluir o treino não deixa nada a devolver, então a resposta é `204` sem corpo. Já
remover um exercício, uma série ou uma sessão altera o treino, que continua existindo,
e por isso a resposta segue sendo `200` com o treino atualizado, como a interface espera.

## Content-Type obrigatório e limite de tamanho

Sem `Content-Type: application/json`, o servidor responde `415` em vez de tentar
interpretar o corpo. Corpos acima de 100.000 bytes recebem `413`. O corpo é lido
antes de qualquer resposta de erro, porque no Windows deixá-lo sem ler pode derrubar
a conexão antes que o cliente receba o erro.

## Mensagem própria para corpo fora de UTF-8

Ao gerar os exemplos da documentação, o `curl` do Windows enviou "Abdômen" na
codificação do sistema, e a API respondia apenas "JSON inválido". O caso ganhou a
mensagem "O corpo da requisição deve estar codificado em UTF-8.", e os exemplos usam
`--data-binary @arquivo.json`, que envia os bytes do arquivo sem conversão.

## Coleção do Postman verificada pelos testes

A coleção tem scripts de teste em cada requisição. Rodá-la com o Newman exigiria uma
dependência a mais, então `tests/api-check.js` a executa com um `pm` mínimo, que
cobre só o que os scripts usam. Uma coleção quebrada reprova o `npm test`.

## Evidências regravadas só sob demanda

Rodar os testes regravava as capturas da Etapa 05 e mudava evidências já entregues,
por exemplo o destaque do dia atual. A captura passou a depender de
`npm run evidencias`.

---

# Decisões técnicas — Etapa 07 (persistência e CRUD com banco de dados)

Detalhamento completo em `docs/etapa-07.md`.

## SQLite em vez do arquivo JSON

O `db.json` não tinha transações, restrições nem consultas, e era regravado inteiro a
cada mudança. O SQLite resolve isso sem dependência externa, porque vem no Python, e sem
servidor, porque é um arquivo. Foi escolhido um banco relacional porque o domínio tem
relações fixas que o banco pode garantir: exclusão em cascata, "no máximo um cardio por
treino" e "peso maior que zero". PostgreSQL, MongoDB e TinyDB foram avaliados (seção 2
de `docs/etapa-07.md`).

## Repositório separado da API

As rotas passaram a chamar `repositorio.py`, que concentra todo o SQL, em vez de
alterar o JSON diretamente. `banco.py` converte os erros do `sqlite3` em exceções
próprias (`NaoEncontrado`, `ViolacaoDeRegra`, `BancoOcupado` e `ErroPersistencia`).
Assim, nenhuma camada acima do repositório sabe que o banco é SQLite. O contrato da API
não mudou, e a interface não precisou de nenhuma alteração.

## Transação por operação, sem o Lock

Cada função do repositório é uma transação: a operação inteira é gravada, ou nada é.
O `threading.Lock` da Etapa 05 foi removido, porque agora é o banco que serializa as
gravações. O teste de 10 gravações simultâneas continua passando.

## Validação antes da busca

Na Etapa 06, a API buscava o registro e só depois validava o corpo. Agora o corpo é
validado antes de chamar o repositório, então dados inválidos respondem `400` sem
nenhum acesso ao banco.

## Número da série calculado na consulta

O campo `numero` deixou de ser guardado e renumerado a cada remoção. Ele é calculado com
`ROW_NUMBER()`, o que evita guardar um dado derivado. A API continua devolvendo `numero`.

## Ids por tabela

No JSON, um contador único gerava ids para todas as entidades. Agora cada tabela tem a
própria sequência. Os dados de exemplo foram renumerados (treinos 1 a 3, exercícios 1 a
10...), e os exemplos de `docs/api/README.md` foram capturados de novo.

## Correção de mensagens

As mensagens de 404 de série e sessão diziam "Série não encontrado." e "Sessão não
encontrado.", porque eram montadas com um rótulo genérico. Agora cada mensagem é escrita
por inteiro, com a concordância correta.

---

# Decisões técnicas — Etapa 08 (aplicação com framework front-end)

Detalhamento completo em `docs/etapa-08.md`.

## React com Vite

A interface foi reescrita em React 19, compilada pelo Vite 8. O React foi escolhido pela
presença no mercado e por um modelo pequeno (componentes de função e hooks), sem uma
linguagem de template à parte. Angular foi descartado pelo tamanho, Vue seria igualmente
adequado, e Preact com `htm` evitaria o build, mas com uma sintaxe pouco usada.

Com isso, o projeto passa a ter build no front-end: `npm run build` gera
`frontend/dist`, que o servidor Python serve. A API e o banco não mudaram.

## Estado global com useReducer e Context, sem Redux

Os treinos ficam em `TreinosContext`, com um reducer de 5 ações. É o único ponto que
chama a API: os componentes usam `useTreinos()` e não importam `api.js`. Para o tamanho
da aplicação, o próprio React basta; Redux ou Zustand acrescentariam dependência e
conceitos sem ganho.

## Navegação por estado, sem React Router

A tela aberta é estado do `App`, como na versão anterior. Um roteador traria URLs e o
botão "voltar" do navegador, mas também uma dependência. Fica registrado como limitação.

## Ids e classes preservados na reescrita

Os componentes mantêm os ids e as classes de que os testes dependem (`#titulo-treino`,
`.treino`, `#corpo-tabela-series`...). Com isso, os 16 testes de interface anteriores
passaram a valer como teste de regressão da reescrita, e depois também do redesenho.

## Reaproveitamento dos módulos puros

`calculos.js`, `validacao.js` e `api.js` vieram da Etapa 05 com `git mv`, mantendo o
histórico. Os cálculos e as validações não mudaram, porque não dependiam do DOM. No
`api.js`, só foram acrescentados o PUT, o DELETE e o tratamento do `204`.

## Formulário reutilizável e formulário de treino único

O fluxo de envio (validar, "Salvando...", sucesso, erro) ficou em um componente
`Formulario`, usado pelos 6 formulários. Criar e editar treino usam o mesmo componente,
que vem preenchido quando recebe um treino.

## Atualização otimista no checkbox

Em um componente controlado, o React devolve o checkbox ao valor do estado logo após o
clique, então ele só apareceria marcado depois da resposta do servidor. A linha da tabela
guarda uma marcação temporária, mostrada na hora e descartada quando a resposta chega: se
o servidor aceitar, o estado já tem o valor novo; se recusar, a linha volta ao valor salvo.

## Evidências só da jornada, com banco limpo

`npm run evidencias` roda apenas o teste da jornada, sobre um banco recém-criado, para
que as capturas não mostrem dados criados por outros testes.

## Redesenho visual com a mesma paleta

A interface foi redesenhada para ter aparência de produto: uma coluna central, destaque
do dia e a semana em linha do tempo vertical, no lugar do
cronograma horizontal, que obrigava a rolar para os lados no celular. O CSS foi reescrito
do zero, mas sobre os mesmos tokens de cor. Ele usa uma escala de espaçamentos em
múltiplos de 4 px e reserva o gradiente laranja para o que importa (hoje, ação principal,
progresso).

A fonte Inter entrou como dependência (`@fontsource-variable/inter`), empacotada pelo
Vite, em vez de carregada de uma CDN. Assim a aplicação continua funcionando sem
internet.

Os indicadores da semana (treinos cadastrados, dias ativos, séries planejadas) chegaram a
aparecer na tela inicial, mas foram removidos: repetiam o que a própria semana já mostra
e tiravam o foco do essencial, que é o treino de hoje.

## Seletor de dias com atalhos de rotina

No cadastro de treino, os dias eram 7 caixas de marcação em chips, que quebravam em
várias linhas e pediam um clique por dia. O `SeletorDias` mostra os 7 dias em uma
linha, como botões grandes, e oferece atalhos para as rotinas mais comuns, que resolvem o
caso típico em um toque. Um resumo em texto confirma a seleção. Os checkboxes nativos
foram mantidos por baixo do visual, por acessibilidade, e o cursor passou a começar no
campo do nome.

## Catálogo de exercícios no cadastro de treino

Para montar um treino, o usuário escrevia o nome de cada exercício, um por vez, na tela
do treino. Agora o formulário de treino traz um catálogo de tipos de treino (grupos
musculares) com os exercícios mais comuns de cada um. Um toque adiciona um exercício, e
o que não estiver no catálogo pode ser escrito, com sugestões.

- **Catálogo no cliente (`lib/catalogo.js`), não no banco:** é uma lista fixa de
  sugestões, que não muda com o uso nem pertence a um usuário. Uma tabela e uma rota só
  para ela trariam mais código sem ganho nesta etapa. Se o catálogo passar a ser
  editável, ele vira um recurso da API.
- **Criação atômica:** `POST /workouts` aceita `exercicios` (lista opcional de nomes).
  Treino e exercícios são gravados na mesma transação; com chamadas separadas, uma falha
  no meio deixaria um treino incompleto, e reenviar o formulário criaria um treino
  duplicado.
- **Edição sem mudar o significado do PUT:** o PUT continua substituindo só os dados do
  treino. Os exercícios novos entram pelo sub-recurso já existente
  (`POST /workouts/{id}/exercises`). Os exercícios que o treino já tem não saem pelo
  formulário, porque isso apagaria as séries registradas.
