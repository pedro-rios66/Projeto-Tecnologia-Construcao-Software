# GymLog 🦾📈

## Descrição

O **GymLog** é uma aplicação Web voltada para praticantes de musculação que desejam registrar seus treinos e acompanhar a evolução de cargas e repetições ao longo do tempo.

Este repositório faz parte da disciplina **Tecnologia de Construção de Software I — Projeto Integrador** e é desenvolvido de forma **incremental** ao longo do semestre, sempre sobre o mesmo repositório Git. Cada etapa da disciplina corresponde a uma versão identificável do projeto, marcada por uma tag Git.

A interface é construída em **React**, compilada com o **Vite**. Os dados ficam em um **banco de dados SQLite**, acessado por um **servidor em Python** feito só com a biblioteca padrão, que expõe uma **API REST** em JSON. A interface usa essa API, que também pode ser testada no Postman, no Insomnia ou com curl.

---

## Problema

Praticantes de musculação frequentemente têm dificuldade para registrar seus treinos e acompanhar sua evolução ao longo do tempo.

Os registros costumam ser feitos em anotações de papel, aplicativos de notas genéricos ou planilhas. Essas abordagens funcionam para o registro imediato, mas dificultam:

- organizar os treinos de forma estruturada;
- consultar o histórico de um exercício específico;
- comparar cargas e repetições entre sessões diferentes;
- identificar se houve progressão ao longo das semanas.

Sem uma forma organizada de consulta, o histórico existe, mas não é aproveitado.

---

## Objetivo

**Objetivo geral:** desenvolver uma aplicação Web que permita registrar treinos de musculação e consultar o histórico de forma organizada.

**Objetivos específicos:**

- permitir a criação e a organização de treinos;
- permitir o cadastro de exercícios dentro de cada treino;
- permitir o registro de séries com peso e número de repetições;
- permitir a consulta de treinos já realizados;
- possibilitar, em etapas posteriores, o acompanhamento da evolução de um exercício ao longo do tempo;
- aplicar, de forma prática, conceitos de engenharia de software vistos na disciplina (organização de código, versionamento, validação, tratamento de erros, testes e documentação).

---

## Funcionalidades

As funcionalidades abaixo compõem o **escopo inicial planejado**. Elas são implementadas gradualmente ao longo das etapas, e esta seção é atualizada conforme cada item passa a existir no código.

### Gerenciamento de treinos

- criar treino, com nome, descrição e um ou mais dias da semana;
- tela inicial com o **treino de hoje** em destaque (ou o próximo, em dia de descanso)
  e a **semana em linha do tempo vertical**, com indicação de descanso nos dias livres;
- editar o nome, a descrição e os dias de um treino;
- excluir um treino, com tudo o que pertence a ele;
- adicionar exercícios ao treino;
- remover exercícios do treino.

### Registro de séries

Para cada exercício:

- número da série (derivado da ordem, não armazenado);
- peso utilizado;
- número de repetições;
- marcação de série feita, com barra de progresso;
- remoção de séries;
- botão "Repetir última", que registra uma cópia da série anterior em um clique.

### Histórico

Visualização de:

- treinos realizados;
- exercícios realizados;
- pesos utilizados;
- repetições realizadas.

### Cardio

Cada treino pode ter um cardio associado, que aparece no cartão do dia logo
abaixo do treino e tem tela própria:

- modalidade (esteira, bicicleta, etc.);
- meta **acumulada** de tempo (min) e/ou de distância (km) — pelo menos uma das duas;
- registro de sessões, cada uma com tempo e/ou distância;
- marcação de sessão concluída — **apenas sessões concluídas somam para a meta**;
- anéis de progresso concêntricos (tempo por fora, distância por dentro) mostrando quanto falta para cada meta;
- remoção de sessões e botão "Repetir última".

### Métricas

Calculadas a partir dos registros existentes, sem novos campos no modelo de dados:

- resumo no cartão de cada treino: total de exercícios, total de séries e total de repetições;
- total de repetições por exercício, no cartão do exercício e no painel da tela do treino;
- barra de progresso das séries feitas na tela do exercício;
- destaque da "melhor série" (maior peso registrado) na tela do exercício.

### Interatividade e validação

Toda a interface reage a eventos do usuário e é redesenhada pelo React a partir do
estado, sem recarregar a página:

- validação de formulários com mensagens de erro específicas para cada campo
  (nome do treino, dias da semana, nome do exercício, peso e repetições da
  série, modalidade e metas de cardio);
- navegação entre telas tratando explicitamente ids inexistentes (ex.: abrir
  um treino que não existe mais volta para a lista, em vez de travar);
- estados vazios ilustrados (nenhum treino, nenhum exercício, nenhuma série,
  nenhuma sessão) em vez de telas em branco.

> Instruções detalhadas de teste manual de cada funcionalidade interativa,
> com capturas de tela, estão em `docs/etapa-04.md`.

### Comunicação com o servidor

Todos os dados são lidos e gravados de forma assíncrona no servidor:

- indicador de carregamento nas consultas e botão "Salvando..." nos envios, que
  também impede o envio duplicado;
- confirmação curta ao concluir uma operação;
- mensagem de erro com "Tentar novamente" nas consultas;
- mensagem de erro no próprio formulário nos envios, sem perder o que foi digitado;
- tratamento de erro do servidor, falha de conexão e tempo limite de 8 segundos.

> Detalhes em `docs/etapa-05.md`.

### API REST

O servidor expõe os treinos como recurso principal, com CRUD completo
(`GET`, `POST`, `PUT`, `DELETE`), e exercícios, séries e cardio como sub-recursos.
A referência dos endpoints, com exemplos reais de requisição e resposta, está em
[`docs/api/README.md`](docs/api/README.md), junto da coleção do Postman.

### Evolução

Em etapa posterior, a aplicação poderá apresentar a evolução de um determinado exercício ao longo do tempo, a partir dos registros já armazenados.

> O escopo do projeto está deliberadamente restrito a esses itens. Recursos como login, compartilhamento entre usuários, notificações ou integração com dispositivos externos **não fazem parte do escopo**.

---

## Tecnologias utilizadas

Versão atual do projeto:

| Tecnologia | Uso no projeto |
|---|---|
| React 19 | interface em componentes, com estado em `useState`, `useReducer` e Context |
| Vite 8 | compilação do JSX, build de produção e servidor de desenvolvimento |
| CSS3 | estilização e layout responsivo (mobile first), sobre tokens de cor |
| Inter (`@fontsource-variable/inter`) | fonte da interface, empacotada pelo Vite (sem CDN) |
| Fetch API, Promises e `async`/`await` | comunicação com a API |
| SVG inline | ícones desenhados por um componente, sem imagens externas nem biblioteca |
| Python 3.10+ (biblioteca padrão) | servidor e API REST (`server/`) |
| SQLite (módulo `sqlite3` do Python) | banco de dados relacional (`server/gymlog.db`) |
| Node.js | build da interface (`npm run build`) e testes automatizados |
| Playwright | testes da interface pelo navegador |
| Git / GitHub | versionamento e hospedagem do repositório |

As dependências da aplicação são `react`, `react-dom` e a fonte Inter. O servidor e o banco continuam sem dependências externas.

### Tecnologias consideradas para evolução futura

Os itens abaixo **não estão implementados** e são listados apenas como possibilidades de evolução, a serem avaliadas conforme os conteúdos da disciplina avançarem:

- framework web no servidor;
- autenticação, paginação e versionamento da API;
- banco de dados com servidor (por exemplo, PostgreSQL), se houver vários usuários;
- rotas na URL (por exemplo, React Router) e TypeScript na interface;

A adoção de qualquer uma dessas tecnologias será justificada em `docs/decisoes-tecnicas.md` no momento em que ocorrer.

---

## Estrutura do projeto

```
.
├── README.md
├── package.json              # dependências e scripts (React, Vite, Playwright)
├── docs/
│   ├── api/
│   │   ├── README.md         # referência dos endpoints
│   │   ├── gymlog.postman_collection.json
│   │   └── exemplos/         # corpos JSON usados nos exemplos de curl
│   ├── decisoes-tecnicas.md
│   ├── etapa-03.md … etapa-08.md
│   └── evidencias/
├── server/
│   ├── server.py             # HTTP: arquivos estáticos, corpo, erros e respostas
│   ├── rotas.py              # tabela de rotas da API (sem SQL)
│   ├── validacao.py          # regras de validação
│   ├── repositorio.py        # todo o SQL: CRUD dos treinos (sem HTTP)
│   ├── banco.py              # SQLite: criação, conexões, transações e erros
│   ├── schema.sql            # tabelas, relacionamentos e restrições
│   ├── dados_exemplo.sql     # treinos de exemplo
│   ├── erros.py              # erro padrão da API
│   └── gymlog.db             # banco de dados (criado ao iniciar; não versionado)
├── frontend/                 # interface em React
│   ├── index.html
│   ├── dist/                 # build de produção (gerado; não versionado)
│   └── src/
│       ├── main.jsx          # monta o React e os providers
│       ├── App.jsx           # navegação entre as telas
│       ├── api.js            # todas as chamadas fetch
│       ├── estilos.css
│       ├── estado/           # estado global: treinos e toast (Context)
│       ├── hooks/            # useAcao
│       ├── componentes/      # componentes reutilizáveis
│       ├── telas/            # uma tela por arquivo
│       └── lib/              # cálculos e validações (funções puras)
├── vite.config.mjs           # configuração do Vite
└── tests/
    ├── api-check.js          # testes da API e da coleção do Postman
    ├── banco-check.js        # roda os testes do repositório no npm test
    ├── test_repositorio.py   # testes do repositório e do banco (unittest)
    ├── manual-check.js       # testes da interface em React e evidências da Etapa 08
    └── servidor-de-teste.js  # sobe o servidor com dados temporários
```

A árvore de componentes e a organização do estado estão em `docs/etapa-08.md`; as camadas do servidor, em `docs/etapa-07.md`.

---

## Como executar

**Pré-requisitos:** Python 3.10 ou superior, Node.js 20.19 ou superior e um navegador atual.

**1. Clonar o repositório**

```bash
git clone https://github.com/pedro-rios66/Projeto-Tecnologia-Construcao-Software.git
cd Projeto-Tecnologia-Construcao-Software
```

**2. Compilar a interface e iniciar o servidor**

```bash
npm install               # só na primeira vez
npm run build             # compila a interface em React para frontend/dist
python server/server.py   # no Windows, também: py server/server.py
```

Para desenvolver com recarga automática, rode `python server/server.py` em um terminal e `npm run dev` em outro, e acesse `http://localhost:5173`.

O banco `server/gymlog.db` é criado automaticamente na primeira execução, com os dados de exemplo. Para recriá-lo do zero: `python server/banco.py --recriar` (apaga os dados).

**3. Acessar** `http://localhost:3000` (interface) ou `http://localhost:3000/api/workouts` (API)

| Variável de ambiente | Padrão | Função |
|---|---|---|
| `PORT` | `3000` | porta do servidor |
| `DB_PATH` | `server/gymlog.db` | arquivo do banco de dados |
| `MOCK_DELAY_MS` | `600` | atraso artificial nas rotas `/api`, para os estados de carregamento ficarem visíveis |

**4. Testar a API** no Postman ou no Insomnia, importando `docs/api/gymlog.postman_collection.json`, ou com os comandos curl de [`docs/api/README.md`](docs/api/README.md).

**5. Rodar os testes automatizados**

```bash
npm test               # compila a interface e testa banco, API e interface
npm run evidencias     # regrava as capturas da jornada (Etapa 08)
```

**6. Consultar uma etapa específica**

```bash
git checkout etapa-01
```

---

## Como utilizar

O fluxo de uso previsto para a aplicação é:

1. criar um treino e atribuir um nome a ele;
2. adicionar os exercícios que compõem esse treino;
3. para cada exercício, registrar as séries realizadas, informando peso e número de repetições;
4. remover exercícios que não fizerem parte do treino;
5. consultar o histórico para visualizar treinos anteriores e os registros correspondentes.

Esta seção é atualizada conforme cada funcionalidade é implementada, para refletir exatamente o que a aplicação permite fazer na etapa corrente.

---

## Persistência dos dados

Os dados ficam em um banco **SQLite**, no arquivo `server/gymlog.db`, com seis tabelas relacionadas: treinos, dias do treino, exercícios, séries, cardios e sessões de cardio. Cada operação é uma transação, e o banco garante as relações e as regras básicas, como a exclusão em cascata e o peso maior que zero.

- os dados permanecem entre reinicializações do servidor;
- o banco é criado automaticamente na primeira execução, a partir de `server/schema.sql` e `server/dados_exemplo.sql`;
- o arquivo do banco não é versionado; para voltar aos dados de exemplo, use `python server/banco.py --recriar`, que apaga os dados atuais;
- modelo, entidades, relacionamentos e exemplos de CRUD estão em `docs/etapa-07.md`.

---

## Evolução planejada

O projeto é construído de forma incremental. Cada etapa parte do estado anterior do repositório e acrescenta funcionalidade ou melhora a estrutura existente.

Planejamento inicial:

| Etapa | Foco previsto |
|---|---|
| Etapa 01 | estrutura inicial do repositório e interface |
| Etapa 02 | interações com JavaScript |
| Etapa 03 | validação e organização do código |
| Etapa 04 | interatividade com JavaScript |
| Etapa 05 | modularização e comunicação assíncrona |
| Etapa 06 | API REST da aplicação |
| Etapa 07 | persistência com banco de dados |
| Etapa 08 | interface com framework front-end (React) |
| Etapa 09+ | evolução e métricas |
| Etapa 10 | aplicação consolidada |
| Final | versão final |

> Esse cronograma é **planejamento inicial**, não um compromisso fechado. A ordem e o conteúdo das etapas podem ser alterados conforme os conteúdos apresentados na disciplina e as decisões técnicas tomadas durante o desenvolvimento. A Etapa 05, por exemplo, tratou de modularização e comunicação assíncrona. Alterações relevantes são registradas em `docs/decisoes-tecnicas.md`.

---

## Versionamento

O projeto utiliza Git, com histórico contínuo em um único repositório.

Cada etapa da disciplina é marcada por uma **tag**, seguindo a convenção:

```
etapa-01
etapa-02
etapa-03
etapa-04
etapa-05
etapa-06
etapa-07
etapa-08
etapa-09
etapa-10
final
```

Cada tag representa uma versão identificável do projeto, correspondente ao estado da aplicação ao final da etapa respectiva. Isso permite recuperar e comparar qualquer momento do desenvolvimento.

Comandos úteis:

```bash
# listar as tags existentes
git tag -l

# visualizar o projeto em uma etapa específica
git checkout etapa-03

# voltar para a branch principal
git checkout main
```

---

## Documentação

A documentação complementar fica na pasta `docs/`:

| Arquivo | Conteúdo |
|---|---|
| `docs/decisoes-tecnicas.md` | decisões técnicas de cada etapa, com contexto e justificativa |
| `docs/etapa-03.md` | interface responsiva |
| `docs/etapa-04.md` | interatividade com JavaScript |
| `docs/etapa-05.md` | modularização e comunicação assíncrona |
| `docs/etapa-06.md` | API REST da aplicação |
| `docs/etapa-07.md` | banco de dados: modelo, entidades, relacionamentos e CRUD |
| `docs/etapa-08.md` | interface em React: componentes, estado e jornada completa |
| `docs/api/README.md` | referência dos endpoints da API |
| `docs/evidencias/` | capturas de tela de cada etapa |

---

## Limitações conhecidas

- **servidor apenas local e de desenvolvimento** — atende só em `127.0.0.1`, sem HTTPS;
- **um gravador por vez** — o SQLite serializa as gravações, o que basta para um usuário;
- **ausência de autenticação** — não há usuários, contas ou controle de acesso;
- **sem sincronização entre abas ou dispositivos** — uma aba só vê as mudanças de outra na consulta seguinte;
- **sem backup automático** dos dados.

Essas limitações fazem parte do escopo atual, e não são falhas de implementação. As listas completas estão em `docs/etapa-05.md` (seção 11), `docs/etapa-06.md` (seção 9) e `docs/etapa-07.md` (seção 14).

---

## Próximos passos

- construir a visualização do histórico;
- avaliar a apresentação da evolução por exercício;
- manter `docs/decisoes-tecnicas.md` e este README atualizados a cada etapa.

---

## Contexto acadêmico

- **Disciplina:** Tecnologia de Construção de Software I — Projeto Integrador
- **Natureza:** projeto acadêmico de graduação, desenvolvido individualmente e de forma incremental ao longo do semestre
- **Repositório:** único, com histórico contínuo e versões marcadas por tags

A avaliação da disciplina considera principalmente a aplicação de conceitos de engenharia de software, as decisões técnicas tomadas, a organização e a arquitetura do projeto, a evolução incremental da aplicação, o domínio do código, a capacidade de explicar e justificar as escolhas feitas, os testes e o tratamento de erros, e a documentação.

Por esse motivo, este README é tratado como parte do projeto e atualizado ao longo do desenvolvimento, mantendo sempre a distinção entre **o que já existe**, **o que está planejado** e **o que poderá ser implementado futuramente**.
