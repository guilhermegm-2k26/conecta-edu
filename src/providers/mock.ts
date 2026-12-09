/**
 * MockProvedor — provedor de demonstração, em memória.
 *
 * Serve para rodar o hub sem nenhuma integração real: os dados são de uma
 * escola fictícia ("Escola Demo ConectaEdu") e NENHUM dado é de pessoa
 * real. Todos os nomes abaixo são inventados.
 *
 * Uma instituição real substitui este arquivo pela sua implementação de
 * ProvedorDados (ver docs/como-conectar.md).
 */

import type {
  Aluno,
  Correcao,
  Falta,
  Nota,
  Prazo,
  ProvedorDados,
  Prova,
  RegistroAuditoria,
  Turma,
} from "./types.js";

const TURMAS: Turma[] = [
  { id: "t-3a", nome: "3º ano A", ano: "2026", professorId: "prof-helena" },
  { id: "t-1b", nome: "1º ano B", ano: "2026", professorId: "prof-rafael" },
];

const ALUNOS: Aluno[] = [
  { id: "a-ana", nome: "Ana (demo)", turmaId: "t-3a" },
  { id: "a-beto", nome: "Beto (demo)", turmaId: "t-3a" },
  { id: "a-celia", nome: "Célia (demo)", turmaId: "t-3a" },
  { id: "a-davi", nome: "Davi (demo)", turmaId: "t-1b" },
  { id: "a-elisa", nome: "Elisa (demo)", turmaId: "t-1b" },
];

const NOTAS: Nota[] = [
  { alunoId: "a-ana", disciplina: "Matemática", avaliacao: "Prova 1", valor: 8.5, data: "2026-11-10" },
  { alunoId: "a-ana", disciplina: "Português", avaliacao: "Trabalho 2", valor: 9.0, data: "2026-11-18" },
  { alunoId: "a-beto", disciplina: "Matemática", avaliacao: "Prova 1", valor: 6.0, data: "2026-11-10" },
  { alunoId: "a-beto", disciplina: "Português", avaliacao: "Trabalho 2", valor: 7.5, data: "2026-11-18" },
  { alunoId: "a-celia", disciplina: "Matemática", avaliacao: "Prova 1", valor: 9.5, data: "2026-11-10" },
  { alunoId: "a-davi", disciplina: "Matemática", avaliacao: "Prova 1", valor: 7.0, data: "2026-11-12" },
  { alunoId: "a-elisa", disciplina: "Português", avaliacao: "Trabalho 1", valor: 8.0, data: "2026-11-14" },
];

const PROVAS: Prova[] = [
  { id: "p-1", turmaId: "t-3a", disciplina: "Matemática", titulo: "Prova 2 — Funções", data: "2026-12-15", peso: 2 },
  { id: "p-2", turmaId: "t-3a", disciplina: "Português", titulo: "Prova 2 — Redação", data: "2026-12-17", peso: 2 },
  { id: "p-3", turmaId: "t-1b", disciplina: "Matemática", titulo: "Prova 2 — Equações", data: "2026-12-16", peso: 2 },
];

const PRAZOS: Prazo[] = [
  { id: "z-1", titulo: "Entrega do trabalho de História", descricao: "Trabalho em grupo, 5 páginas.", dataLimite: "2026-12-12", turmaId: "t-3a" },
  { id: "z-2", titulo: "Inscrição na feira de ciências", descricao: "Inscrições abertas na secretaria.", dataLimite: "2026-12-20" },
  { id: "z-3", titulo: "Entrega do resumo de Biologia", descricao: "Resumo do capítulo 4.", dataLimite: "2026-12-14", turmaId: "t-1b" },
];

const FALTAS: Falta[] = [
  { alunoId: "a-beto", disciplina: "Matemática", data: "2026-11-20", justificada: false },
  { alunoId: "a-beto", disciplina: "Matemática", data: "2026-11-27", justificada: true },
  { alunoId: "a-ana", disciplina: "Português", data: "2026-11-25", justificada: true },
  { alunoId: "a-davi", disciplina: "Matemática", data: "2026-11-21", justificada: false },
];

export class MockProvedor implements ProvedorDados {
  readonly nomeInstituicao = "Escola Demo ConectaEdu";

  /** Aluno "logado" na demonstração (papel aluno vê só os dados dele). */
  readonly alunoDemoId = "a-ana";

  private correcoes: Correcao[] = [];
  private auditoria: RegistroAuditoria[] = [];

  async listarTurmas(): Promise<Turma[]> {
    return [...TURMAS];
  }

  async listarAlunos(turmaId?: string): Promise<Aluno[]> {
    return ALUNOS.filter((a) => !turmaId || a.turmaId === turmaId);
  }

  async consultarNotas(filtro: { alunoId?: string; turmaId?: string }): Promise<Nota[]> {
    let notas = [...NOTAS];
    if (filtro.alunoId) notas = notas.filter((n) => n.alunoId === filtro.alunoId);
    if (filtro.turmaId) {
      const ids = new Set(ALUNOS.filter((a) => a.turmaId === filtro.turmaId).map((a) => a.id));
      notas = notas.filter((n) => ids.has(n.alunoId));
    }
    return notas;
  }

  async consultarProvas(turmaId?: string): Promise<Prova[]> {
    return PROVAS.filter((p) => !turmaId || p.turmaId === turmaId);
  }

  async consultarPrazos(turmaId?: string): Promise<Prazo[]> {
    return PRAZOS.filter((p) => !p.turmaId || !turmaId || p.turmaId === turmaId);
  }

  async listarFaltas(alunoId: string): Promise<Falta[]> {
    return FALTAS.filter((f) => f.alunoId === alunoId);
  }

  async registrarCorrecao(
    correcao: Omit<Correcao, "id" | "registradoEm">,
  ): Promise<Correcao> {
    const registrada: Correcao = {
      ...correcao,
      id: `c-${this.correcoes.length + 1}`,
      registradoEm: new Date().toISOString(),
    };
    this.correcoes.push(registrada);
    this.auditoria.push({
      acao: "registrar_correcao",
      papel: correcao.registradoPor.startsWith("coordenador") ? "coordenador" : "professor",
      detalhe: `Prova ${correcao.provaId}, aluno ${correcao.alunoId}: ${correcao.notaAnterior} → ${correcao.notaNova} (${correcao.motivo})`,
      em: registrada.registradoEm,
    });
    return registrada;
  }

  async listarAuditoria(): Promise<RegistroAuditoria[]> {
    return [...this.auditoria];
  }
}
