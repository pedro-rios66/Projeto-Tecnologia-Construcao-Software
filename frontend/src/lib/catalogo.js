// Catálogo de tipos de treino (grupos musculares) e seus exercícios mais comuns.
// Serve para o usuário montar um treino tocando em opções, sem digitar tudo do zero.
// Os primeiros exercícios de cada tipo são os mais usados e aparecem primeiro.

export const TIPOS_DE_TREINO = [
  {
    nome: "Peito",
    exercicios: ["Supino Reto", "Supino Inclinado", "Crucifixo", "Crossover", "Supino Declinado", "Peck Deck", "Flexão de Braço"],
  },
  {
    nome: "Costas",
    exercicios: ["Puxada Frontal", "Remada Curvada", "Remada Baixa", "Barra Fixa", "Remada Unilateral", "Pulldown", "Levantamento Terra"],
  },
  {
    nome: "Ombros",
    exercicios: ["Desenvolvimento", "Elevação Lateral", "Elevação Frontal", "Crucifixo Inverso", "Remada Alta", "Encolhimento"],
  },
  {
    nome: "Bíceps",
    exercicios: ["Rosca Direta", "Rosca Alternada", "Rosca Martelo", "Rosca Scott", "Rosca Concentrada"],
  },
  {
    nome: "Tríceps",
    exercicios: ["Tríceps Pulley", "Tríceps Corda", "Tríceps Testa", "Tríceps Francês", "Mergulho"],
  },
  {
    nome: "Pernas",
    exercicios: ["Agachamento", "Leg Press", "Cadeira Extensora", "Mesa Flexora", "Afundo", "Stiff", "Panturrilha em Pé"],
  },
  {
    nome: "Glúteos",
    exercicios: ["Elevação Pélvica", "Agachamento Búlgaro", "Cadeira Abdutora", "Glúteo na Polia", "Agachamento Sumô"],
  },
  {
    nome: "Abdômen",
    exercicios: ["Prancha", "Abdominal Supra", "Abdominal Infra", "Abdominal Oblíquo", "Abdominal na Polia"],
  },
];

// Compara sem diferenciar maiúsculas nem acentos: "supino", "Supino" e "SÚPINO" se encontram.
export const normalizar = (texto) =>
  texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

const TODOS_OS_EXERCICIOS = [...new Set(TIPOS_DE_TREINO.flatMap((tipo) => tipo.exercicios))];

// Exercícios do catálogo que contêm o texto digitado, para completar o nome.
export function buscarExercicios(texto, limite = 6) {
  const busca = normalizar(texto);
  if (!busca) return [];
  return TODOS_OS_EXERCICIOS.filter((nome) => normalizar(nome).includes(busca)).slice(0, limite);
}

// Tipos que contêm algum dos exercícios: na edição, abre já os grupos do treino.
export const tiposDosExercicios = (nomes) =>
  TIPOS_DE_TREINO.filter((tipo) => tipo.exercicios.some((nome) => nomes.includes(nome))).map((tipo) => tipo.nome);

// Descrição sugerida a partir dos tipos escolhidos: "Peito + Tríceps".
export const descreverTipos = (tipos) => tipos.join(" + ");
