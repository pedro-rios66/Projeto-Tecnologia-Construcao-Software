// Testes de ponta a ponta da interface em React: exercitam a aplicação pelo navegador,
// contra a API real, e capturam as evidências da Etapa 08 (npm run evidencias).
// Os testes da API ficam em tests/api-check.js. Execução: npm test (compila a interface antes).

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { after, before, test } = require("node:test");
const { chromium } = require("playwright");
const { RAIZ, iniciarServidor } = require("./servidor-de-teste");

const EVIDENCIAS = path.join(RAIZ, "docs", "evidencias", "etapa-08");
let servidor;
let navegador;
let URL_BASE;

before(async () => {
  servidor = await iniciarServidor(3999);
  URL_BASE = servidor.url;
  // No Windows usa o Edge já instalado, sem precisar baixar um navegador.
  navegador = await chromium.launch(process.platform === "win32" ? { channel: "msedge" } : {});
});

after(async () => {
  await navegador?.close();
  servidor?.encerrar();
});

/* --- Auxiliares --- */

// Abre uma página nova e falha o teste em qualquer erro de console inesperado.
// Com falhasEsperadas, só o aviso do navegador sobre respostas HTTP de erro é tolerado.
function testarPagina(nome, corpo, { falhasEsperadas = false } = {}) {
  test(nome, async () => {
    const pagina = await navegador.newPage({ viewport: { width: 1280, height: 800 } });
    const errosDeConsole = [];
    pagina.on("pageerror", (erro) => errosDeConsole.push(erro.message));
    pagina.on("console", (mensagem) => {
      const tolerado = falhasEsperadas && mensagem.text().includes("Failed to load resource");
      if (mensagem.type() === "error" && !tolerado) errosDeConsole.push(mensagem.text());
    });

    try {
      await corpo(pagina);
      assert.deepEqual(errosDeConsole, []);
    } finally {
      await pagina.close();
    }
  });
}

// As capturas só são regravadas com "npm run evidencias" (argumento --evidencias), para
// os testes comuns não alterarem as evidências já entregues. A espera é o fade de
// entrada das telas (0,28 s), para a captura não sair escurecida.
async function capturar(pagina, arquivo) {
  if (!process.argv.includes("--evidencias")) return;
  fs.mkdirSync(EVIDENCIAS, { recursive: true });
  await pagina.waitForTimeout(350);
  await pagina.screenshot({ path: path.join(EVIDENCIAS, arquivo), animations: "disabled" });
}

// Segura as respostas de uma rota até a função devolvida ser chamada.
async function atrasarRota(pagina, rota, metodo) {
  let soltar;
  const portao = new Promise((resolver) => { soltar = resolver; });
  await pagina.route(rota, async (requisicao) => {
    if (requisicao.request().method() === metodo) await portao;
    await requisicao.continue();
  });
  return soltar;
}

const responderErro500 = (rota) =>
  rota.fulfill({ status: 500, json: { error: "Erro interno do servidor." } });

const apiJson = (metodo, caminho, corpo) =>
  fetch(`${URL_BASE}/api${caminho}`, {
    method: metodo,
    headers: { "Content-Type": "application/json" },
    body: typeof corpo === "string" ? corpo : JSON.stringify(corpo),
  });

const obterTreinoCriado = async (dados) =>
  (await apiJson("POST", "/workouts", { dias: [0], ...dados })).json();

// O toast some sozinho: confere o texto, que continua no elemento depois de oculto,
// para uma pausa momentânea da máquina não reprovar o teste.
const confirmarToast = (pagina, texto) =>
  pagina.locator("#toast", { hasText: texto }).waitFor({ state: "attached" });

const abrirCartaoTreino = async (pagina, nome) => {
  await pagina.goto(URL_BASE);
  await pagina.locator(".treino", { hasText: nome }).first().click();
  await pagina.locator("#titulo-treino", { hasText: nome }).waitFor();
};

/* --- Arquivos estáticos --- */

test("a interface compilada é servida com o tipo MIME correto", async () => {
  const pagina = await fetch(URL_BASE);
  assert.ok(pagina.headers.get("content-type").startsWith("text/html"));
  const html = await pagina.text();

  // O Vite gera os arquivos com um código no nome (index-AbC123.js), que muda a cada build.
  const esperados = [
    [html.match(/src="(\/assets\/[^"]+\.js)"/)?.[1], "text/javascript"],
    [html.match(/href="(\/assets\/[^"]+\.css)"/)?.[1], "text/css"],
  ];
  for (const [caminho, tipo] of esperados) {
    assert.ok(caminho, `o index.html deveria referenciar um arquivo ${tipo}`);
    const resposta = await fetch(URL_BASE + caminho);
    assert.equal(resposta.status, 200, caminho);
    assert.ok(resposta.headers.get("content-type").startsWith(tipo), caminho);
  }
  assert.equal((await fetch(`${URL_BASE}/server/server.py`)).status, 404, "o código do servidor não é público");
});

/* --- Consulta --- */

// Botão de opção (tipo de treino, exercício do catálogo ou sugestão) pelo texto exato.
const clicarChip = (pagina, texto) => pagina.locator(".chip", { hasText: new RegExp(`^(\\+ )?${texto}$`) }).click();

const nomesDosExercicios = (pagina) =>
  pagina.locator("#lista-exercicios .cartao__titulo").allTextContents();

testarPagina("consulta inicial mostra carregamento e depois os treinos", async (pagina) => {
  const soltar = await atrasarRota(pagina, "**/api/workouts", "GET");
  await pagina.goto(URL_BASE);

  const lista = pagina.locator("#lista-treinos");
  await pagina.getByText("Carregando treinos...").waitFor();
  assert.equal(await lista.getAttribute("aria-busy"), "true");

  soltar();
  await pagina.locator(".treino", { hasText: "Treino A" }).first().waitFor();
  assert.equal(await lista.getAttribute("aria-busy"), "false");
  assert.equal(await pagina.locator(".carregando").count(), 0);
  assert.equal(await pagina.locator(".dia").count(), 7);
  assert.ok(await pagina.locator(".treino", { hasText: "Treino C" }).count());
});

testarPagina("abrir um treino mostra carregamento e as métricas", async (pagina) => {
  await pagina.goto(URL_BASE);
  const soltar = await atrasarRota(pagina, "**/api/workouts/*", "GET");
  await pagina.locator(".treino", { hasText: "Treino A" }).first().click();

  await pagina.getByText("Carregando treino...").waitFor();
  assert.equal(await pagina.locator("#estado-treino").getAttribute("aria-busy"), "true");
  assert.equal(await pagina.locator("#conteudo-treino").isVisible(), false);

  soltar();
  await pagina.locator("#titulo-treino", { hasText: "Treino A" }).waitFor();
  assert.equal(await pagina.locator("#estado-treino").getAttribute("aria-busy"), "false");
  assert.equal(await pagina.locator("#metrica-exercicios").textContent(), "3");
  assert.equal(await pagina.locator("#metrica-series").textContent(), "5");
  assert.equal(await pagina.locator("#metrica-repeticoes").textContent(), "52");
});

testarPagina("lista vazia mostra o estado vazio", async (pagina) => {
  await pagina.route("**/api/workouts", (rota) => rota.fulfill({ json: [] }));
  await pagina.goto(URL_BASE);
  await pagina.getByText("Nenhum treino cadastrado ainda.").waitFor();
});

/* --- Erros de comunicação --- */

testarPagina("erro 500 na consulta oferece Tentar novamente", async (pagina) => {
  await pagina.route("**/api/workouts", responderErro500);
  await pagina.goto(URL_BASE);

  await pagina.getByRole("alert").getByText("Erro interno do servidor.").waitFor();
  assert.equal(await pagina.locator("#lista-treinos").getAttribute("aria-busy"), "false");

  await pagina.unroute("**/api/workouts");
  await pagina.getByRole("button", { name: "Tentar novamente" }).click();
  await pagina.locator(".treino", { hasText: "Treino A" }).first().waitFor();
}, { falhasEsperadas: true });

testarPagina("falha de rede mostra mensagem amigável e permite tentar de novo", async (pagina) => {
  await pagina.route("**/api/workouts", (rota) => rota.abort());
  await pagina.goto(URL_BASE);

  await pagina.getByText("Não foi possível conectar ao servidor. Verifique se ele está em execução.").waitFor();

  await pagina.unroute("**/api/workouts");
  await pagina.getByRole("button", { name: "Tentar novamente" }).click();
  await pagina.locator(".treino", { hasText: "Treino A" }).first().waitFor();
}, { falhasEsperadas: true });

testarPagina("erro ao abrir um treino oferece Tentar novamente", async (pagina) => {
  await pagina.goto(URL_BASE);
  await pagina.route("**/api/workouts/*", responderErro500);
  await pagina.locator(".treino", { hasText: "Treino A" }).first().click();
  await pagina.locator("#estado-treino").getByText("Erro interno do servidor.").waitFor();

  await pagina.unroute("**/api/workouts/*");
  await pagina.locator("#estado-treino").getByRole("button", { name: "Tentar novamente" }).click();
  await pagina.locator("#titulo-treino", { hasText: "Treino A" }).waitFor();
  assert.equal(await pagina.locator("#estado-treino").count(), 1);
  assert.equal(await pagina.getByRole("alert").count(), 0);
}, { falhasEsperadas: true });

testarPagina("treino inexistente (404) volta para a lista", async (pagina) => {
  await pagina.goto(URL_BASE);
  await pagina.route("**/api/workouts/*", (rota) =>
    rota.fulfill({ status: 404, json: { error: "Treino não encontrado." } }));
  await pagina.locator(".treino", { hasText: "Treino A" }).first().click();

  await confirmarToast(pagina, "Treino não encontrado.");
  await pagina.locator("#tela-treinos").waitFor();
  await pagina.locator(".treino", { hasText: "Treino A" }).first().waitFor();
}, { falhasEsperadas: true });

testarPagina("resposta que nunca chega é interrompida pelo tempo limite", async (pagina) => {
  await pagina.route("**/api/workouts", () => { /* nunca responde */ });
  await pagina.goto(URL_BASE);
  await pagina.getByText("O servidor demorou demais para responder.").waitFor({ timeout: 10000 });
  assert.equal(await pagina.locator("#lista-treinos").getAttribute("aria-busy"), "false");
});

/* --- Submissão --- */

testarPagina("validação no cliente bloqueia o envio", async (pagina) => {
  let envios = 0;
  pagina.on("request", (r) => { if (r.method() !== "GET") envios++; });

  await pagina.goto(URL_BASE);
  await pagina.locator("#btn-novo-treino").click();
  await pagina.getByRole("button", { name: "Criar treino" }).click();
  await pagina.locator("#erro-novo-treino", { hasText: "O nome do treino não pode estar vazio." }).waitFor();

  await pagina.locator("#input-nome-treino").fill("Sem dias");
  await pagina.locator('input[name="dia"]:checked').uncheck();
  await pagina.getByRole("button", { name: "Criar treino" }).click();
  await pagina.locator("#erro-novo-treino", { hasText: "Selecione pelo menos um dia da semana." }).waitFor();

  assert.equal(envios, 0);
});

testarPagina("criar treino, exercício e série com sucesso", async (pagina) => {
  let envios = 0;
  pagina.on("request", (r) => { if (r.method() === "POST") envios++; });

  await pagina.goto(URL_BASE);
  await pagina.locator("#btn-novo-treino").click();
  await pagina.locator("#input-nome-treino").fill("Treino Etapa 05");
  await pagina.locator("#input-descricao-treino").fill("Criado pelo teste");

  // Enquanto envia: botão desabilitado, "Salvando..." e sem envio duplicado.
  const soltar = await atrasarRota(pagina, "**/api/workouts", "POST");
  await pagina.getByRole("button", { name: "Criar treino" }).click();
  const botao = pagina.locator('#form-novo-treino [type="submit"]');
  await pagina.getByRole("button", { name: "Salvando..." }).waitFor();
  assert.equal(await botao.isDisabled(), true);
  await pagina.locator("#input-nome-treino").press("Enter");
  soltar();

  await pagina.locator("#titulo-treino", { hasText: "Treino Etapa 05" }).waitFor();
  await confirmarToast(pagina, "Treino criado.");
  assert.equal(envios, 1);

  // Treino novo: sem exercícios e sem painel de métricas.
  await pagina.getByText("Nenhum exercício adicionado ainda.").waitFor();
  assert.equal(await pagina.locator("#resumo-treino").isVisible(), false);

  await pagina.locator("#btn-novo-exercicio").click();
  await pagina.locator("#input-nome-exercicio").fill("Remada Curvada");
  await pagina.locator('#form-novo-exercicio [type="submit"]').click();
  await pagina.locator(".cartao__titulo", { hasText: "Remada Curvada" }).waitFor();
  await confirmarToast(pagina, "Exercício adicionado.");

  await pagina.getByRole("button", { name: "Abrir" }).click();
  await pagina.getByText("Nenhuma série registrada ainda.").waitFor();
  await pagina.locator("#btn-nova-serie").click();
  await pagina.locator("#input-peso-serie").fill("70");
  await pagina.locator("#input-repeticoes-serie").fill("8");
  await pagina.locator('#form-nova-serie [type="submit"]').click();
  await pagina.locator("#corpo-tabela-series tr", { hasText: "70 kg" }).waitFor();
  await confirmarToast(pagina, "Série registrada.");

  assert.equal(await pagina.locator('#corpo-tabela-series [data-celula="numero"]').textContent(), "1");
  assert.equal(await pagina.locator("#melhor-serie-peso").textContent(), "70");

  // Os dados sobrevivem ao recarregamento: estão no servidor, não na página.
  await pagina.reload();
  await pagina.locator(".treino", { hasText: "Treino Etapa 05" }).first().locator('[data-resumo="repeticoes"]', { hasText: "8" }).waitFor();
});

testarPagina("erro do servidor no envio mantém o que foi digitado", async (pagina) => {
  await pagina.goto(URL_BASE);
  await pagina.locator("#btn-novo-treino").click();
  await pagina.locator("#input-nome-treino").fill("Treino Digitado");

  const erro500 = (rota) =>
    rota.request().method() === "POST" ? responderErro500(rota) : rota.continue();
  await pagina.route("**/api/workouts", erro500);
  const botao = pagina.locator('#form-novo-treino [type="submit"]');
  await botao.click();

  await pagina.locator("#erro-novo-treino", { hasText: "Erro interno do servidor." }).waitFor();
  assert.equal(await pagina.locator("#input-nome-treino").inputValue(), "Treino Digitado");
  assert.equal(await botao.isEnabled(), true);
  assert.equal(await botao.textContent(), "Criar treino");

  await pagina.unroute("**/api/workouts", erro500);
  await botao.click();
  await pagina.locator("#titulo-treino", { hasText: "Treino Digitado" }).waitFor();
}, { falhasEsperadas: true });

/* --- Regressão da etapa anterior --- */

testarPagina("séries: marcar, repetir, remover e renumerar", async (pagina) => {
  const treino = await obterTreinoCriado({ nome: "Regressão Séries" });
  await apiJson("POST", `/workouts/${treino.id}/exercises`, { nome: "Rosca" });

  await abrirCartaoTreino(pagina, "Regressão Séries");
  await pagina.getByRole("button", { name: "Abrir" }).click();

  const linhas = pagina.locator("#corpo-tabela-series tr");
  await pagina.locator("#btn-nova-serie").click();
  await pagina.locator("#input-peso-serie").fill("0");
  await pagina.locator("#input-repeticoes-serie").fill("10");
  await pagina.locator('#form-nova-serie [type="submit"]').click();
  await pagina.locator("#erro-nova-serie", { hasText: "O peso deve ser um número maior que zero." }).waitFor();

  await pagina.locator("#input-peso-serie").fill("20");
  await pagina.locator('#form-nova-serie [type="submit"]').click();
  await linhas.filter({ hasText: "20 kg" }).waitFor();
  assert.equal(await pagina.locator("#erro-nova-serie").isVisible(), false);

  await pagina.locator("#btn-repetir-serie").click();
  await pagina.waitForFunction(() => document.querySelectorAll("#corpo-tabela-series tr").length === 2);

  await linhas.first().locator("input").check();
  await pagina.getByText("1 de 2 séries feitas (faltam 1)").waitFor();

  await linhas.first().locator('[data-acao="remover-serie"]').click();
  await pagina.waitForFunction(() => document.querySelectorAll("#corpo-tabela-series tr").length === 1);
  assert.equal(await linhas.first().locator('[data-celula="numero"]').textContent(), "1");

  // Remover exercício pede confirmação e volta ao estado vazio.
  await pagina.locator("#btn-voltar-treino").click();
  pagina.once("dialog", (dialogo) => dialogo.accept());
  await pagina.locator('[data-acao="remover-exercicio"]').click();
  await pagina.getByText("Nenhum exercício adicionado ainda.").waitFor();
});

testarPagina("checkbox volta ao estado anterior se o servidor falhar", async (pagina) => {
  const treino = await obterTreinoCriado({ nome: "Regressão Checkbox" });
  const { exercicios } = await (await apiJson("POST", `/workouts/${treino.id}/exercises`, { nome: "Rosca" })).json();
  await apiJson("POST", `/workouts/${treino.id}/exercises/${exercicios[0].id}/sets`, { peso: 10, repeticoes: 10 });

  await abrirCartaoTreino(pagina, "Regressão Checkbox");
  await pagina.getByRole("button", { name: "Abrir" }).click();

  await pagina.route("**/sets/*", responderErro500);
  await pagina.locator("#corpo-tabela-series input").click();
  await confirmarToast(pagina, "Erro interno do servidor.");
  await pagina.waitForFunction(() => !document.querySelector("#corpo-tabela-series input").checked);
}, { falhasEsperadas: true });

testarPagina("cardio: rascunho, meta, sessões e cálculo do progresso", async (pagina) => {
  await obterTreinoCriado({ nome: "Regressão Cardio" });
  await abrirCartaoTreino(pagina, "Regressão Cardio");

  // Cancelar o rascunho não cria nada no servidor.
  await pagina.getByRole("button", { name: "+ Adicionar cardio" }).click();
  await pagina.locator("#btn-cancelar-meta").click();
  await pagina.getByRole("button", { name: "+ Adicionar cardio" }).waitFor();

  await pagina.getByRole("button", { name: "+ Adicionar cardio" }).click();
  await pagina.locator('#form-meta [type="submit"]').click();
  await pagina.locator("#erro-meta", { hasText: "A modalidade não pode estar vazia." }).waitFor();

  await pagina.locator("#input-modalidade").fill("Esteira");
  await pagina.locator("#input-meta-tempo").fill("30");
  await pagina.locator('#form-meta [type="submit"]').click();
  await confirmarToast(pagina, "Meta salva.");
  await pagina.getByText("Nenhuma sessão registrada ainda.").waitFor();

  await pagina.locator("#btn-nova-sessao").click();
  await pagina.locator("#input-tempo-sessao").fill("10");
  await pagina.locator('#form-nova-sessao [type="submit"]').click();
  await pagina.locator("#corpo-tabela-sessoes tr", { hasText: "10 min" }).waitFor();

  await pagina.locator("#btn-repetir-sessao").click();
  await pagina.waitForFunction(() => document.querySelectorAll("#corpo-tabela-sessoes tr").length === 2);

  // Só sessões concluídas contam para a meta.
  await pagina.locator("#corpo-tabela-sessoes input").first().check();
  await pagina.locator('[data-meta="tempo"]', { hasText: "faltam 20 min" }).waitFor();

  await pagina.locator('[data-acao="remover-sessao"]').last().click();
  await pagina.waitForFunction(() => document.querySelectorAll("#corpo-tabela-sessoes tr").length === 1);

  // Os dados persistem após sair e voltar pelo servidor.
  await pagina.locator("#btn-voltar-treino-cardio").click();
  await pagina.locator("#bloco-cardio-treino .cardio-dia", { hasText: "Esteira" }).click();
  await pagina.locator("#titulo-cardio", { hasText: "Esteira" }).waitFor();
  await pagina.locator('[data-meta="tempo"]', { hasText: "faltam 20 min" }).waitFor();
});

testarPagina("cancelar e voltar retornam à lista", async (pagina) => {
  await pagina.goto(URL_BASE);
  await pagina.locator("#btn-novo-treino").click();
  await pagina.locator("#btn-cancelar-novo-treino").click();
  await pagina.locator(".treino").first().waitFor();

  await pagina.locator(".treino", { hasText: "Treino B" }).first().click();
  await pagina.locator("#titulo-treino", { hasText: "Treino B" }).waitFor();
  await pagina.locator("#btn-voltar-treinos").click();
  await pagina.locator(".treino").first().waitFor();
  assert.equal(await pagina.locator("#tela-treino").isVisible(), false);
});

/* --- Jornada completa (Etapa 08) --- */

testarPagina("jornada: consultar → visualizar → criar → editar → excluir", async (pagina) => {
  pagina.on("dialog", (dialogo) => dialogo.accept());

  // Consultar
  await pagina.goto(URL_BASE);
  await pagina.locator(".treino", { hasText: "Treino A" }).first().waitFor();
  await capturar(pagina, "01-consultar.png");

  // Visualizar
  await pagina.locator(".treino", { hasText: "Treino B" }).first().click();
  await pagina.locator("#titulo-treino", { hasText: "Treino B" }).waitFor();
  assert.equal(await pagina.locator("#metrica-exercicios").textContent(), "3");
  await capturar(pagina, "02-visualizar.png");

  // Criar
  await pagina.locator("#btn-voltar-treinos").click();
  await pagina.locator("#btn-novo-treino").click();
  await pagina.locator("#input-nome-treino").fill("Treino Jornada");
  // Exercícios escolhidos no catálogo, sem digitar; a descrição acompanha os tipos.
  await clicarChip(pagina, "Peito");
  await clicarChip(pagina, "Tríceps");
  await clicarChip(pagina, "Supino Reto");
  await clicarChip(pagina, "Tríceps Corda");
  assert.equal(await pagina.locator("#input-descricao-treino").inputValue(), "Peito + Tríceps");
  await capturar(pagina, "03-criar.png");
  await pagina.locator('#form-novo-treino [type="submit"]').click();
  await pagina.locator("#titulo-treino", { hasText: "Treino Jornada" }).waitFor();
  await confirmarToast(pagina, "Treino criado.");
  assert.deepEqual(await nomesDosExercicios(pagina), ["Supino Reto", "Tríceps Corda"]);

  // Editar: o formulário abre preenchido com os dados atuais
  await pagina.locator("#btn-editar-treino").click();
  assert.equal(await pagina.locator("#input-nome-treino").inputValue(), "Treino Jornada");
  assert.equal(await pagina.locator("#input-descricao-treino").inputValue(), "Peito + Tríceps");
  await pagina.locator("#input-nome-treino").fill("Treino Jornada Editado");
  await pagina.locator("#input-descricao-treino").fill("Editado na jornada");
  await pagina.locator('input[name="dia"]').nth(6).check();
  await clicarChip(pagina, "Crucifixo"); // os tipos do treino já vêm abertos
  await pagina.locator("#toast").waitFor({ state: "hidden" }); // a captura sem o aviso anterior
  await capturar(pagina, "04-editar.png");

  // A validação também vale na edição
  await pagina.locator("#input-nome-treino").fill("");
  await pagina.locator('#form-editar-treino [type="submit"]').click();
  await pagina.locator("#erro-editar-treino", { hasText: "O nome do treino não pode estar vazio." }).waitFor();
  await pagina.locator("#input-nome-treino").fill("Treino Jornada Editado");
  await pagina.locator('#form-editar-treino [type="submit"]').click();
  await pagina.locator("#titulo-treino", { hasText: "Treino Jornada Editado" }).waitFor();
  await confirmarToast(pagina, "Treino atualizado.");
  assert.equal(await pagina.locator("#descricao-treino").textContent(), "Editado na jornada");
  assert.ok((await pagina.locator("#dia-treino").textContent()).includes("Domingo"));
  assert.deepEqual(await nomesDosExercicios(pagina), ["Supino Reto", "Tríceps Corda", "Crucifixo"]);

  // A lista reflete a edição, sem recarregar a página
  await pagina.locator("#btn-voltar-treinos").click();
  await pagina.locator(".treino", { hasText: "Treino Jornada Editado" }).first().waitFor();

  // Excluir
  await pagina.locator(".treino", { hasText: "Treino Jornada Editado" }).first().click();
  await pagina.locator("#titulo-treino", { hasText: "Treino Jornada Editado" }).waitFor();
  await pagina.locator("#btn-excluir-treino").click();
  await confirmarToast(pagina, "Treino excluído.");
  await pagina.locator("#tela-treinos").waitFor();
  await pagina.locator(".treino", { hasText: "Treino A" }).first().waitFor();
  assert.equal(await pagina.locator(".treino", { hasText: "Treino Jornada" }).count(), 0);
  await capturar(pagina, "05-excluir.png");

  // A exclusão chegou ao servidor
  const resposta = await fetch(`${URL_BASE}/api/workouts`);
  assert.ok(!(await resposta.json()).some((t) => t.nome.startsWith("Treino Jornada")));
});

testarPagina("seletor de exercícios: catálogo, escrita livre e edição", async (pagina) => {
  await pagina.goto(URL_BASE);
  await pagina.locator("#btn-novo-treino").click();
  await pagina.locator("#input-nome-treino").fill("Treino Catálogo");

  // Tipo marcado mostra os exercícios dele; tocar de novo desmarca o exercício
  await clicarChip(pagina, "Costas");
  await clicarChip(pagina, "Remada Baixa");
  await clicarChip(pagina, "Puxada Frontal");
  await clicarChip(pagina, "Remada Baixa");
  assert.equal(await pagina.locator(".chip", { hasText: "Remada Baixa" }).getAttribute("aria-pressed"), "false");

  // Escrita livre: sugestão sem diferenciar acento, e Enter adiciona sem enviar o formulário
  const campo = pagina.locator("#input-exercicio-personalizado");
  await campo.fill("rosca mar");
  await clicarChip(pagina, "Rosca Martelo");
  assert.equal(await campo.inputValue(), "");
  await campo.fill("triceps corda"); // igual a um do catálogo: usa a grafia dele
  await campo.press("Enter");
  await campo.fill("Pullover com Halter");
  await campo.press("Enter");
  await pagina.locator("#tela-novo-treino").waitFor(); // o Enter não enviou o formulário

  // Tirar um da lista de escolhidos
  await pagina.locator('[aria-label="Tirar Rosca Martelo"]').click();
  assert.deepEqual(
    await pagina.locator("#lista-exercicios-escolhidos li > span:first-child").allTextContents(),
    ["Puxada Frontal", "Tríceps Corda", "Pullover com Halter"]
  );

  await pagina.locator('#form-novo-treino [type="submit"]').click();
  await pagina.locator("#titulo-treino", { hasText: "Treino Catálogo" }).waitFor();
  assert.deepEqual(await nomesDosExercicios(pagina), ["Puxada Frontal", "Tríceps Corda", "Pullover com Halter"]);
  assert.equal(await pagina.locator("#descricao-treino").textContent(), "Costas");

  // Na edição, os exercícios do treino aparecem marcados e travados (sair apagaria as séries)
  await pagina.locator("#btn-editar-treino").click();
  const existente = pagina.locator(".chip", { hasText: "Puxada Frontal" });
  assert.equal(await existente.getAttribute("aria-pressed"), "true");
  assert.equal(await existente.isDisabled(), true);
  assert.equal(await pagina.locator(".selecionado--existente").count(), 3);
});

testarPagina("editar treino com erro do servidor mantém o formulário preenchido", async (pagina) => {
  await abrirCartaoTreino(pagina, "Treino C");
  await pagina.locator("#btn-editar-treino").click();
  await pagina.locator("#input-nome-treino").fill("Nome que não será salvo");

  await pagina.route("**/api/workouts/*", (rota) =>
    rota.request().method() === "PUT" ? responderErro500(rota) : rota.continue());
  const botao = pagina.locator('#form-editar-treino [type="submit"]');
  await botao.click();

  await pagina.locator("#erro-editar-treino", { hasText: "Erro interno do servidor." }).waitFor();
  assert.equal(await pagina.locator("#input-nome-treino").inputValue(), "Nome que não será salvo");
  assert.equal(await botao.textContent(), "Salvar alterações");

  // Cancelar volta ao treino com os dados salvos
  await pagina.locator("#btn-cancelar-editar-treino").click();
  await pagina.locator("#titulo-treino", { hasText: "Treino C" }).waitFor();
}, { falhasEsperadas: true });

testarPagina("erro ao excluir treino mantém o treino na tela", async (pagina) => {
  pagina.on("dialog", (dialogo) => dialogo.accept());
  await abrirCartaoTreino(pagina, "Treino C");
  await pagina.route("**/api/workouts/*", (rota) =>
    rota.request().method() === "DELETE" ? responderErro500(rota) : rota.continue());

  await pagina.locator("#btn-excluir-treino").click();
  await confirmarToast(pagina, "Erro interno do servidor.");
  await pagina.locator("#titulo-treino", { hasText: "Treino C" }).waitFor();
  assert.equal(await pagina.locator("#btn-excluir-treino").isEnabled(), true);
}, { falhasEsperadas: true });
