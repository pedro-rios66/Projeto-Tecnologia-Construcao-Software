# Etapa 08 — Aplicação com framework front-end

## 1. Objetivo e visão geral

O objetivo desta etapa é reescrever a interface com uma biblioteca moderna de
front-end, consumindo a API construída nas etapas anteriores.

| Antes (Etapas 04 a 07) | Agora (Etapa 08) |
|---|---|
| JavaScript puro: funções que clonam `<template>` e alteram o DOM à mão | **React**: componentes que descrevem a tela a partir do estado |
| `ui.js` com todas as telas (452 linhas) | 5 telas, 24 componentes reutilizáveis (em 11 arquivos) e 4 formulários específicos |
| Estado em um objeto mutável (`state.js`) e redesenho manual de cada tela | Estado com `useState` e `useReducer`; o React redesenha sozinho o que mudou |
| Sem edição nem exclusão de treino na interface | **Editar** e **Excluir** treino, completando a jornada de CRUD |
| Arquivos servidos como estão, sem build | Vite compila o JSX para `frontend/dist`, que o servidor Python serve |
| Cronograma horizontal, com rolagem para os lados | Interface redesenhada em uma coluna: destaque do dia e a semana em linha do tempo vertical |

A interface também foi redesenhada (seção 12), com a mesma paleta de cores. Os ids e as
classes de que os testes dependem foram mantidos, e os 16 testes de interface das
etapas anteriores rodam sem alteração de comportamento contra a versão em React e
passam. Isso mostra que a reescrita não perdeu nenhuma funcionalidade.

A API e o banco não mudaram.

## 2. Escolha: React com Vite

| | Por que |
|---|---|
| **React 19** | É a biblioteca de interface mais usada no mercado. Seu modelo (componentes de função e hooks) é pequeno e explicável: tudo é JavaScript, sem uma linguagem de template à parte. |
| **Vite 8** | Compila o JSX, junta os arquivos em um pacote para produção e, em desenvolvimento, recarrega a página a cada mudança e encaminha `/api` para o servidor Python. |
| **Sem bibliotecas extras** | O estado global usa o próprio React (`useReducer` e Context), sem Redux, React Router ou bibliotecas de formulário. As dependências da aplicação são `react`, `react-dom` e a fonte Inter (`@fontsource-variable/inter`), empacotada pelo Vite em vez de carregada de uma CDN. |

| Alternativa | Por que não foi escolhida |
|---|---|
| Angular | Framework completo, com TypeScript, injeção de dependência e módulos: estrutura grande demais para uma aplicação deste tamanho |
| Vue | Seria igualmente adequado; o React foi preferido pela maior presença no mercado |
| Preact com `htm`, sem build | Evitaria o build, mas é menos usado, e o `htm` foge do JSX que se encontra em projetos reais |

## 3. Como o React organiza componentes e estado

**Componente é uma função que devolve o que deve aparecer na tela.** A descrição é
escrita em JSX, uma sintaxe parecida com HTML dentro do JavaScript:

```jsx
function CartaoTreino({ treino, aoAbrir }) {
  return (
    <button className="treino" type="button" onClick={aoAbrir}>
      <span className="treino__nome">{treino.nome}</span>
      ...
    </button>
  );
}
```

**A interface é uma função do estado.** O componente não altera o DOM. Ele descreve a
tela para o estado atual, e, quando o estado muda, o React chama o componente de novo e
aplica no DOM só as diferenças. Na versão anterior, cada operação precisava lembrar de
chamar `renderizarTreino()` ou `renderizarExercicio()`. Agora isso acontece sozinho.

**Props descem, eventos sobem.** Um componente recebe dados do pai por *props*, que são
só de leitura. Para avisar o pai de algo, recebe uma função (callback) e a chama. O
`Cronograma` não sabe navegar: ele recebe `aoAbrirTreino` e o chama quando um cartão é
clicado.

**Estado é um valor que, ao mudar, faz o componente ser desenhado de novo:**

| Ferramenta | Para quê | Exemplo no projeto |
|---|---|---|
| `useState` | Estado local de um componente | Os campos de cada formulário; qual formulário está aberto |
| `useReducer` | Estado com várias formas de mudar, descritas como ações | Os treinos em `TreinosContext.jsx` |
| Context | Estado que muitos componentes usam, sem passar por props em cada nível | Treinos (`useTreinos()`) e toast (`useToast()`) |
| `useEffect` | Efeito depois de desenhar, como consultar a API ao abrir uma tela | `TelaTreinos` e `TelaTreino` |
| `useRef` | Valor que persiste sem redesenhar, ou referência a um elemento | Foco dos campos; contador de escritas |
| Hook próprio | Lógica com estado reutilizada por vários componentes | `useAcao()` |

**Dados derivados não são estado.** Totais, melhor série e progresso das metas são
calculados durante o desenho, com as funções puras de `lib/calculos.js`, que vieram
sem mudança das etapas anteriores. Guardar esses números como estado criaria cópias que
poderiam ficar desatualizadas.

## 4. Árvore de componentes

```
main.jsx
└── ToastProvider            estado global: toast
    └── TreinosProvider      estado global: treinos + operações da API
        └── App              estado: qual tela está aberta (rota)
            ├── Cabecalho
            ├── TelaTreinos ─────────── consultar
            │   ├── CartaoHoje           destaque do dia (ou próximo treino)
            │   ├── CabecalhoSecao
            │   ├── Carregando | ErroConsulta | EstadoVazio
            │   └── Cronograma           semana em linha do tempo
            │       └── DiaSemana ×7
            │           ├── CartaoTreino
            │           └── CartaoCardio
            ├── TelaTreino ──────────── visualizar, excluir
            │   ├── BotaoVoltar
            │   ├── Carregando | ErroConsulta
            │   ├── PainelMetricas
            │   ├── CartaoExercicio ×N
            │   ├── FormularioExercicio → Formulario + Campo
            │   └── CartaoCardio
            ├── TelaFormularioTreino ── criar, editar → Formulario + Campo + SeletorDias + SeletorExercicios
            ├── TelaExercicio
            │   ├── TabelaRegistros → LinhaRegistro ×N
            │   └── FormularioSerie → Formulario + Campo
            ├── TelaCardio
            │   ├── AneisMeta → Anel ×2, LegendaMeta
            │   ├── TabelaRegistros → LinhaRegistro ×N
            │   └── FormularioSessao, FormularioMeta → Formulario + Campo
            └── Rodape
```

```
frontend/src/
├── main.jsx                 monta o React e os providers
├── App.jsx                  navegação entre as telas
├── api.js                   todas as chamadas HTTP (fetch)
├── estilos.css              o CSS das etapas anteriores
├── estado/                  TreinosContext.jsx, ToastContext.jsx
├── hooks/                   useAcao.js
├── componentes/             Formulario, SeletorDias, SeletorExercicios, TabelaRegistros, Estados, Cronograma, Inicio, Treino, AneisMeta, Icone, Layout
├── telas/                   TelaTreinos, TelaTreino, TelaFormularioTreino, TelaExercicio, TelaCardio
└── lib/                     calculos.js, validacao.js e catalogo.js (funções puras e dados, sem React)
```

## 5. Componentização e reutilização

| Componente | Reutilizado em | O que encapsula |
|---|---|---|
| `Formulario` | Os 6 formulários: criar treino, editar treino, exercício, série, sessão e meta | Validar → enviar → "Salvando..." → sucesso (toast) ou erro (mensagem), com `try/catch/finally` |
| `TelaFormularioTreino` | Criar e editar treino | O mesmo formulário: sem a prop `treino`, cria; com ela, vem preenchido e altera |
| `SeletorDias` | Criar e editar treino | Os 7 dias em uma linha, atalhos de rotina e o resumo da seleção; componente controlado pelo pai |
| `SeletorExercicios` | Criar e editar treino | Tipos de treino, exercícios do catálogo em um toque, escrita livre com sugestões e a lista dos escolhidos; controlado pelo pai |
| `TabelaRegistros` | Séries e sessões de cardio | Tabela com marcação de feito, número, dois valores e remoção; atualização otimista |
| `Campo` | Todos os campos de texto e número | Rótulo e input ligados pelo `id` |
| `Carregando`, `EstadoVazio`, `ErroConsulta` | Lista, treino e tabelas vazias | Os três estados de uma área que consulta dados |
| `CartaoCardio` | Cronograma e tela do treino | Modalidade, metas e barra de progresso |
| `BotaoVoltar` | Treino, exercício e cardio | Botão com ícone, rótulo (o nome da tela de destino) e ação |
| `CabecalhoSecao` | Todas as telas | Título da seção, contagem opcional e uma ação à direita |
| `Icone` | Todos os botões e cartões | Os 12 ícones SVG, antes repetidos no HTML |
| `useAcao` | Linhas das tabelas, cartões, repetir e excluir | Estado "executando" de uma ação, bloqueio do clique duplo e erro no toast |

## 6. Comunicação entre componentes

| Forma | Direção | Exemplo |
|---|---|---|
| Props | Pai → filho | `App` passa `idTreino` para `TelaTreino`; `TelaExercicio` passa os `registros` para `TabelaRegistros` |
| Callbacks | Filho → pai | `CartaoExercicio` chama `aoRemover`; `Formulario` chama `aoSalvar(resultado)`; todas as telas chamam `navegar(tela, ids)`, recebida do `App` |
| Context | Qualquer componente → estado global | Um componente chama `useTreinos().criarTreino(...)` ou `useToast()(mensagem)` sem receber nada por props |
| Estado compartilhado | Entre componentes que não se conhecem | Ao registrar uma série na `TelaExercicio`, o reducer atualiza o treino, e o cartão do cronograma mostra o novo total ao voltar, sem nenhuma ligação direta |

## 7. Gerenciamento de estado

| Estado | Onde vive | Por quê |
|---|---|---|
| Lista de treinos e status da consulta | `TreinosContext` (`useReducer`) | É usada por todas as telas |
| Toast | `ToastContext` (`useState`) | Qualquer componente pode precisar avisar algo |
| Tela aberta e ids selecionados | `App` (`useState`) | Decide qual tela desenhar |
| Status da consulta de um treino | `TelaTreino` (`useState`) | Só essa tela precisa dele |
| Valores dos campos | Cada formulário (`useState`) | Componentes controlados: o input exibe o estado |
| Enviando e mensagem de erro | `Formulario` (`useState`) | Fluxo igual para todos os formulários |
| Marcação temporária do checkbox | `LinhaRegistro` (`useState`) | Atualização otimista, só daquela linha |

O reducer de `TreinosContext.jsx` tem 5 ações:

| Ação | Quando |
|---|---|
| `lista/carregando` | A consulta da lista começa |
| `lista/carregada` | A lista chega da API |
| `lista/erro` | A consulta falha |
| `treino/salvo` | Qualquer escrita devolve um treino: ele é substituído, ou adicionado se for novo |
| `treino/excluido` | O treino foi excluído na API |

O reducer nunca altera o estado anterior: devolve um objeto novo. É assim que o React
percebe a mudança.

**Resposta atrasada.** Se a lista for pedida e o usuário fizer uma alteração antes de ela
chegar, a resposta já estaria desatualizada. Um contador de escritas descarta essa
resposta, e a lista é pedida de novo quando a tela abre. Na tela do treino, uma variável
`ativa` descarta a resposta que chegar depois de o usuário sair.

## 8. Consumo da API

```
Componente ──► useTreinos().operacao() ──► api.js (fetch) ──► API Python ──► SQLite
     ▲                                                              │
     └──── React redesenha ◄── reducer ◄── despachar(ação) ◄────────┘
```

- **`api.js`** é o único arquivo que conhece URLs e HTTP. Ele veio da Etapa 05 com três
  mudanças: `updateWorkout` (PUT), `deleteWorkout` (DELETE) e o tratamento da resposta
  `204`, que não tem corpo.
- **`TreinosContext.jsx`** é o único que importa `api.js`. Os componentes chamam operações
  como `criarTreino(dados)` e não sabem que existe HTTP.
- **Tempo limite, falha de rede e erros HTTP** continuam tratados em `api.js`, que lança
  um `Error` com a mensagem para o usuário.
- **Em desenvolvimento** (`npm run dev`), o Vite encaminha `/api` para o Python. **Em
  produção**, o Python serve a interface e a API na mesma origem, sem CORS.

## 9. Carregamento e erros

| Situação | O que o usuário vê | Onde |
|---|---|---|
| Lista ou treino carregando | Spinner com texto; `aria-busy="true"` | `Carregando`, `TelaTreinos`, `TelaTreino` |
| Consulta com erro | Mensagem e botão "Tentar novamente" | `ErroConsulta` |
| Treino inexistente (404) | Aviso e volta para a lista | `TelaTreino` |
| Formulário enviando | Botões desabilitados e "Salvando..."; o Enter não reenvia | `Formulario` |
| Formulário com erro | Mensagem do servidor ou da validação, sem perder o que foi digitado | `Formulario` |
| Ação de um clique com erro | Aviso de erro; o checkbox volta ao valor salvo | `useAcao`, `LinhaRegistro` |
| Excluindo treino | "Excluindo..." no botão; em caso de erro, o treino continua na tela | `TelaTreino` |

## 10. Formulários

- **Componentes controlados:** o valor de cada campo vive no estado (`useState`), e o
  input só o exibe e avisa as mudanças. Por isso, abrir o formulário de edição
  preenchido é só iniciar o estado com os dados do treino.
- **Fluxo comum em `Formulario`:** a validação usa as mesmas funções puras de
  `lib/validacao.js`, com as mesmas mensagens do servidor. O `finally` desliga o estado
  de envio tanto no sucesso quanto no erro.
- **Menor esforço no cadastro de treino:** o cursor já começa no nome, o dia de hoje vem
  marcado, e o `SeletorDias` mostra os 7 dias em uma linha, com atalhos para as rotinas
  mais comuns ("Seg, Qua e Sex", "Ter e Qui", "Seg a Sex", "Todos os dias") e um resumo
  como "3 dias por semana: segunda, quarta e sexta". Cada dia continua sendo um checkbox
  nativo, coberto pelo visual de botão, o que preserva o teclado e o leitor de tela.
- **Exercícios sem digitar:** o `SeletorExercicios` mostra os tipos de treino (Peito,
  Costas, Ombros, Bíceps, Tríceps, Pernas, Glúteos, Abdômen). Cada tipo marcado abre os
  exercícios dele, e um toque adiciona ou tira um exercício. O que não estiver no
  catálogo (`lib/catalogo.js`) pode ser escrito, com sugestões que ignoram acentos e
  maiúsculas; o Enter nesse campo adiciona o exercício em vez de enviar o formulário. A
  descrição acompanha os tipos escolhidos ("Peito + Tríceps") até o usuário escrever a
  dele. Ao criar, o treino e os exercícios vão no mesmo `POST /workouts` e são gravados
  na mesma transação. Ao editar, os exercícios que o treino já tem aparecem marcados e
  travados (tirá-los apagaria as séries; isso continua na tela do treino, com
  confirmação), e os novos entram pelo sub-recurso, um por vez. Os que já foram gravados
  são pulados, então salvar de novo depois de uma falha não duplica nada.
- **Comportamentos preservados:** a série abre com os valores da última; os formulários de
  exercício, série e sessão continuam abertos para o registro seguinte; o rascunho de
  cardio só vai para o servidor quando a meta é salva.

## 11. Atualização da interface após o CRUD

| Operação | Atualização |
|---|---|
| Criar ou editar treino | A API devolve o treino; `treino/salvo` o coloca no estado, e a tela do treino abre com ele, sem nova consulta |
| Excluir treino | `treino/excluido` o remove do estado, e a interface volta para a lista |
| Exercícios, séries, cardio e sessões | Toda escrita devolve o treino inteiro, que substitui o anterior no estado |
| Marcar série ou sessão | **Atualização otimista:** a marcação aparece na hora e é confirmada pela resposta; se o servidor recusar, volta ao valor salvo |

Em todos os casos o componente só despacha a ação. Todas as telas que usam aquele treino
se atualizam sozinhas.

## 12. Jornada completa

A jornada é executada pelo teste "jornada: consultar → visualizar → criar → editar →
excluir", em `tests/manual-check.js`, que também gera as capturas de
`docs/evidencias/etapa-08/` (`npm run evidencias`).

| Passo | O que acontece | Componentes | API |
|---|---|---|---|
| 1. Consultar | O cronograma é carregado | `TelaTreinos`, `Cronograma`, `CartaoTreino` | `GET /api/workouts` |
| 2. Visualizar | O treino abre com métricas e exercícios | `TelaTreino`, `PainelMetricas`, `CartaoExercicio` | `GET /api/workouts/{id}` |
| 3. Criar | Formulário novo; o treino criado abre em seguida | `TelaFormularioTreino`, `Formulario` | `POST /api/workouts` |
| 4. Editar | O mesmo formulário, preenchido; a validação também vale | `TelaFormularioTreino`, `Formulario` | `PUT /api/workouts/{id}` |
| 5. Excluir | Confirmação, exclusão e volta para a lista, sem o treino | `TelaTreino`, `useAcao` | `DELETE /api/workouts/{id}` |

| Passo | Captura |
|---|---|
| Consultar | `docs/evidencias/etapa-08/01-consultar.png` |
| Visualizar | `docs/evidencias/etapa-08/02-visualizar.png` |
| Criar | `docs/evidencias/etapa-08/03-criar.png` |
| Editar | `docs/evidencias/etapa-08/04-editar.png` |
| Excluir | `docs/evidencias/etapa-08/05-excluir.png` |

### Redesenho da interface

A interface foi redesenhada para ter aparência de produto, em uma coluna vertical, com a
mesma paleta de cores das etapas anteriores:

- **Estrutura de aplicativo:** uma barra superior fixa com a marca e o conteúdo em uma
  coluna central de até 760 px, a mesma no celular e no desktop.
- **Tela inicial só com o essencial:**
  - o destaque **Hoje**, com o treino do dia e o botão para abri-lo, ou, em dia de
    descanso, o próximo treino da semana;
  - a **semana em linha do tempo vertical**, com a sigla e a data de cada dia.
- **Listas no lugar de grades:** treinos e exercícios aparecem como linhas com hierarquia
  clara (nome, descrição, números), setas de navegação e, nos exercícios, a posição
  numerada.
- **Escala visual consistente:** espaçamentos em múltiplos de 4 px, raios de borda
  padronizados, a fonte Inter e números com largura fixa, para que colunas de valores
  fiquem alinhadas.
- **Uso do acento:** o gradiente laranja aparece só no que importa (o dia de hoje, a ação
  principal e o progresso), e o turquesa é exclusivo do cardio.
- **Responsividade:** do tablet em diante, o treino e o cardio de um dia ficam lado a
  lado, e os anéis de meta ficam ao lado da legenda.

O CSS foi reescrito do zero sobre os mesmos tokens de cor. As datas da semana, o resumo
semanal e o próximo treino são funções puras novas em `lib/calculos.js`
(`datasDaSemana`, `proximoTreino`, `dataPorExtenso`).

## 13. Como executar

**Pré-requisitos:** Python 3.10 ou superior e Node.js 20.19 ou superior.

```bash
npm install            # só na primeira vez
npm run build          # compila a interface para frontend/dist
python server/server.py
```

Acesse `http://localhost:3000`. Sem o build, o servidor avisa no console que a interface
ainda não foi compilada; a API funciona mesmo assim.

**Modo de desenvolvimento,** com recarga automática a cada mudança, em dois terminais:

```bash
python server/server.py   # terminal 1: API (porta 3000)
npm run dev               # terminal 2: interface (http://localhost:5173)
```

## 14. Testes

`npm test` compila a interface e roda 40 testes:

| Arquivo | Testes |
|---|---|
| `tests/banco-check.js` | Repositório e banco (14 testes em Python, contados como 1) |
| `tests/api-check.js` | 19 testes da API |
| `tests/manual-check.js` | 20 testes da interface em React: os 16 das etapas anteriores, a jornada completa, o seletor de exercícios e os erros ao editar e ao excluir |

Os testes de interface usam o build de produção. Além deles, a aplicação foi percorrida
no modo de desenvolvimento (`npm run dev`), em que o React mostra avisos como `key`
faltando em listas, e nenhum aviso apareceu.

## 15. Matriz de requisitos

| Requisito | Implementação | Evidência |
|---|---|---|
| Componentização | 5 telas, 24 componentes reutilizáveis e 4 formulários específicos | Seção 4; `frontend/src/componentes/` e `telas/` |
| Reutilização de componentes | `Formulario` em 6 formulários; `TabelaRegistros` em séries e sessões; `TelaFormularioTreino` para criar e editar | Seção 5 |
| Comunicação entre componentes | Props, callbacks (`navegar`, `aoSalvar`, `aoRemover`) e Context | Seção 6 |
| Gerenciamento de estado | `useReducer` + Context para os treinos; `useState` para o estado local | Seção 7; `estado/TreinosContext.jsx` |
| Consumo da API própria | Todas as operações passam por `api.js` | Seção 8; jornada da seção 12 |
| Estados de carregamento | Spinner nas consultas; "Salvando..." e "Excluindo..." nos envios | Seção 9; testes de carregamento |
| Tratamento de erros | Consulta com "Tentar novamente", erro no formulário, toast, 404 | Seção 9; testes de erro 500, rede, tempo limite, edição e exclusão |
| Formulários | Componentes controlados com validação, no `Formulario` reutilizável | Seção 10 |
| Atualização após CRUD | Reducer (`treino/salvo`, `treino/excluido`) e atualização otimista | Seção 11 |
| Explicar componentes e estado | Seção 3 | — |
| Jornada consultar → visualizar → criar → editar → excluir | Com a API das etapas anteriores | Seção 12; teste da jornada; capturas em `docs/evidencias/etapa-08/` |

## 16. Limitações conhecidas

- **Sem rotas na URL:** a tela aberta é estado do `App`, então a URL não muda, o botão
  "voltar" do navegador sai da aplicação, e recarregar a página volta para a lista. O
  React Router resolveria isso, com uma dependência a mais.
- **Build obrigatório:** é preciso ter Node.js e rodar `npm run build` antes de usar a
  aplicação pelo servidor Python. A pasta `frontend/dist` não é versionada.
- **Sem TypeScript:** os tipos das props não são verificados.
- **Requisições duplicadas no modo de desenvolvimento:** o `StrictMode` do React executa os
  efeitos duas vezes para revelar efeitos mal escritos, então cada tela consulta a API em
  dobro durante o `npm run dev`. Isso não acontece no build de produção.
- **Tamanho:** o pacote de JavaScript tem 256 KB, ou 78 KB com compressão, quase todo do
  próprio React. A fonte é carregada à parte, só com os caracteres usados na página.
