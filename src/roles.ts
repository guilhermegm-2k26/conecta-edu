/**
 * Papéis (roles) do ConectaEdu.
 *
 * Quem usa o hub é sempre uma pessoa com um papel dentro da instituição:
 * coordenação, professor(a) ou aluno(a). O papel é informado na sessão
 * (variável de ambiente CONECTA_EDU_ROLE) e nunca é decidido pelo modelo:
 * é a instituição que diz quem está falando, no momento da autenticação.
 */

export type Papel = "coordenador" | "professor" | "aluno";

export const PAPEIS: Papel[] = ["coordenador", "professor", "aluno"];

/** Nome de cada ferramenta MCP exposta pelo servidor. */
export type NomeFerramenta =
  | "listar_turmas"
  | "consultar_notas"
  | "consultar_provas"
  | "consultar_prazos"
  | "listar_faltas"
  | "registrar_correcao";

export const FERRAMENTAS: NomeFerramenta[] = [
  "listar_turmas",
  "consultar_notas",
  "consultar_provas",
  "consultar_prazos",
  "listar_faltas",
  "registrar_correcao",
];

/**
 * Matriz de permissões: quem pode chamar cada ferramenta.
 *
 * - aluno: só vê os próprios dados (notas, provas, prazos e faltas dele).
 * - professor: vê os dados das turmas que leciona.
 * - coordenador: vê o conjunto da instituição.
 * - registrar_correcao é escrita: só professor e coordenador, e tudo fica
 *   registrado no log de auditoria do provedor.
 */
export const PERMISSOES: Record<NomeFerramenta, Papel[]> = {
  listar_turmas: ["coordenador", "professor", "aluno"],
  consultar_notas: ["coordenador", "professor", "aluno"],
  consultar_provas: ["coordenador", "professor", "aluno"],
  consultar_prazos: ["coordenador", "professor", "aluno"],
  listar_faltas: ["coordenador", "professor", "aluno"],
  registrar_correcao: ["coordenador", "professor"],
};

/** Descrição curta de cada papel, usada nos logs e na documentação. */
export const DESCRICAO_PAPEIS: Record<Papel, string> = {
  coordenador:
    "Coordenação da escola/universidade: visão do conjunto (turmas, professores, provas, prazos e correções).",
  professor:
    "Professor(a): acompanha as turmas que leciona — notas, faltas, prazos e correções.",
  aluno:
    "Aluno(a): vê apenas os próprios dados — suas notas, provas, prazos e faltas.",
};

/** Verdadeiro quando o papel pode chamar a ferramenta. */
export function podeChamar(ferramenta: NomeFerramenta, papel: Papel): boolean {
  return PERMISSOES[ferramenta].includes(papel);
}

/**
 * Lê o papel da sessão a partir do ambiente. Valor inválido ou ausente
 * cai para "aluno" (o papel mais restrito) em vez de falhar — o princípio
 * é negar por padrão.
 */
export function papelDaSessao(env: NodeJS.ProcessEnv = process.env): Papel {
  const valor = (env.CONECTA_EDU_ROLE ?? "").trim().toLowerCase();
  if (valor === "coordenador" || valor === "professor" || valor === "aluno") {
    return valor;
  }
  return "aluno";
}
