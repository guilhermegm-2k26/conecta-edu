/**
 * Contrato do provedor de dados (ProvedorDados).
 *
 * O hub NUNCA fala direto com o banco da escola. Ele só chama estes
 * métodos no provedor que a instituição plugou. É o provedor quem decide
 * o que existe, o que pode ser lido e o que pode ser escrito — e é ele
 * quem aplica as regras de acesso aos dados reais.
 *
 * Uma escola integra o ConectaEdu implementando esta interface sobre o
 * sistema que ela já usa (ver docs/como-conectar.md).
 */

export interface Turma {
  id: string;
  nome: string;
  ano: string;
  professorId: string;
}

export interface Aluno {
  id: string;
  nome: string;
  turmaId: string;
}

export interface Nota {
  alunoId: string;
  disciplina: string;
  avaliacao: string;
  valor: number; // 0 a 10
  data: string; // ISO (YYYY-MM-DD)
}

export interface Prova {
  id: string;
  turmaId: string;
  disciplina: string;
  titulo: string;
  data: string; // ISO
  peso: number;
}

export interface Prazo {
  id: string;
  titulo: string;
  descricao: string;
  dataLimite: string; // ISO
  turmaId?: string; // ausente = prazo geral da instituição
}

export interface Falta {
  alunoId: string;
  disciplina: string;
  data: string; // ISO
  justificada: boolean;
}

export interface Correcao {
  id: string;
  provaId: string;
  alunoId: string;
  notaAnterior: number;
  notaNova: number;
  motivo: string;
  registradoPor: string; // papel + identificador de quem registrou
  registradoEm: string; // ISO com hora
}

export interface RegistroAuditoria {
  acao: string;
  papel: PapelAuditoria;
  detalhe: string;
  em: string; // ISO com hora
}

export type PapelAuditoria = "coordenador" | "professor" | "aluno" | "sistema";

export interface ProvedorDados {
  /** Nome de exibição da instituição (ex.: "Escola Demo ConectaEdu"). */
  nomeInstituicao: string;

  listarTurmas(): Promise<Turma[]>;
  listarAlunos(turmaId?: string): Promise<Aluno[]>;
  consultarNotas(filtro: { alunoId?: string; turmaId?: string }): Promise<Nota[]>;
  consultarProvas(turmaId?: string): Promise<Prova[]>;
  consultarPrazos(turmaId?: string): Promise<Prazo[]>;
  listarFaltas(alunoId: string): Promise<Falta[]>;

  /**
   * Registra uma correção de nota. Toda chamada gera um registro de
   * auditoria; implementações reais devem persistir isso.
   */
  registrarCorrecao(correcao: Omit<Correcao, "id" | "registradoEm">): Promise<Correcao>;

  /** Histórico de auditoria (leitura). */
  listarAuditoria(): Promise<RegistroAuditoria[]>;
}
