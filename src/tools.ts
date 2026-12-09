/**
 * Ferramentas MCP do ConectaEdu.
 *
 * Cada ferramenta declara:
 * - nome, descrição e esquema de entrada (JSON Schema);
 * - quais papéis podem chamá-la (a matriz vive em roles.ts);
 * - um handler que fala apenas com o ProvedorDados.
 *
 * Regra de ouro: o aluno só enxerga os próprios dados. Quando o papel é
 * "aluno", os filtros de aluno são forçados para o aluno da sessão
 * (no mock: o aluno demo). Professor e coordenador informam turma/aluno.
 */

import { PERMISSOES, podeChamar, type NomeFerramenta, type Papel } from "./roles.js";
import type { ProvedorDados } from "./providers/types.js";

export interface ContextoSessao {
  papel: Papel;
  /** Identificador do aluno da sessão (só faz sentido quando papel = aluno). */
  alunoId?: string;
  /** Identificador de quem está falando (para auditoria). */
  ator: string;
}

export interface DefinicaoFerramenta {
  nome: NomeFerramenta;
  descricao: string;
  inputSchema: Record<string, unknown>;
  papeis: Papel[];
  executar: (args: Record<string, unknown>, ctx: ContextoSessao) => Promise<unknown>;
}

function erroAcesso(ferramenta: NomeFerramenta, papel: Papel): Error {
  return new Error(
    `Acesso negado: o papel "${papel}" não pode usar a ferramenta "${ferramenta}". ` +
      `Papéis permitidos: ${PERMISSOES[ferramenta].join(", ")}.`,
  );
}

function texto(v: unknown): string | undefined {
  return typeof v === "string" && v.trim() !== "" ? v.trim() : undefined;
}

function numero(v: unknown): number | undefined {
  return typeof v === "number" && Number.isFinite(v) ? v : undefined;
}

export function criarFerramentas(provedor: ProvedorDados): DefinicaoFerramenta[] {
  const definir = (
    nome: NomeFerramenta,
    descricao: string,
    inputSchema: Record<string, unknown>,
    executar: (args: Record<string, unknown>, ctx: ContextoSessao) => Promise<unknown>,
  ): DefinicaoFerramenta => ({ nome, descricao, inputSchema, papeis: PERMISSOES[nome], executar });

  return [
    definir(
      "listar_turmas",
      "Lista as turmas da instituição (nome, ano e professor responsável).",
      { type: "object", properties: {}, additionalProperties: false },
      async () => provedor.listarTurmas(),
    ),

    definir(
      "consultar_notas",
      "Consulta notas. Aluno: só as próprias notas. Professor/coordenador: por turma ou por aluno.",
      {
        type: "object",
        properties: {
          turmaId: { type: "string", description: "ID da turma (professor/coordenador)." },
          alunoId: { type: "string", description: "ID do aluno (professor/coordenador)." },
        },
        additionalProperties: false,
      },
      async (args, ctx) => {
        if (ctx.papel === "aluno") {
          return provedor.consultarNotas({ alunoId: ctx.alunoId });
        }
        return provedor.consultarNotas({ turmaId: texto(args.turmaId), alunoId: texto(args.alunoId) });
      },
    ),

    definir(
      "consultar_provas",
      "Lista as provas marcadas, com disciplina, data e peso. Pode filtrar por turma.",
      {
        type: "object",
        properties: {
          turmaId: { type: "string", description: "ID da turma (opcional)." },
        },
        additionalProperties: false,
      },
      async (args, ctx) => {
        if (ctx.papel === "aluno" && ctx.alunoId) {
          const alunos = await provedor.listarAlunos();
          const aluno = alunos.find((a) => a.id === ctx.alunoId);
          return provedor.consultarProvas(aluno?.turmaId);
        }
        return provedor.consultarProvas(texto(args.turmaId));
      },
    ),

    definir(
      "consultar_prazos",
      "Lista prazos (trabalhos, inscrições, entregas). Pode filtrar por turma.",
      {
        type: "object",
        properties: {
          turmaId: { type: "string", description: "ID da turma (opcional)." },
        },
        additionalProperties: false,
      },
      async (args, ctx) => {
        if (ctx.papel === "aluno" && ctx.alunoId) {
          const alunos = await provedor.listarAlunos();
          const aluno = alunos.find((a) => a.id === ctx.alunoId);
          return provedor.consultarPrazos(aluno?.turmaId);
        }
        return provedor.consultarPrazos(texto(args.turmaId));
      },
    ),

    definir(
      "listar_faltas",
      "Lista as faltas de um aluno. Aluno: só as próprias faltas.",
      {
        type: "object",
        properties: {
          alunoId: { type: "string", description: "ID do aluno (professor/coordenador)." },
        },
        additionalProperties: false,
      },
      async (args, ctx) => {
        const alunoId = ctx.papel === "aluno" ? ctx.alunoId : texto(args.alunoId);
        if (!alunoId) {
          throw new Error('Informe "alunoId" para listar as faltas.');
        }
        return provedor.listarFaltas(alunoId);
      },
    ),

    definir(
      "registrar_correcao",
      "Registra a correção de uma nota de prova. Só professor e coordenador. A correção fica registrada no log de auditoria.",
      {
        type: "object",
        properties: {
          provaId: { type: "string" },
          alunoId: { type: "string" },
          notaAnterior: { type: "number" },
          notaNova: { type: "number" },
          motivo: { type: "string" },
        },
        required: ["provaId", "alunoId", "notaAnterior", "notaNova", "motivo"],
        additionalProperties: false,
      },
      async (args, ctx) => {
        const provaId = texto(args.provaId);
        const alunoId = texto(args.alunoId);
        const notaAnterior = numero(args.notaAnterior);
        const notaNova = numero(args.notaNova);
        const motivo = texto(args.motivo);
        if (!provaId || !alunoId || notaAnterior === undefined || notaNova === undefined || !motivo) {
          throw new Error("provaId, alunoId, notaAnterior, notaNova e motivo são obrigatórios.");
        }
        if (notaNova < 0 || notaNova > 10) {
          throw new Error("A nota nova deve estar entre 0 e 10.");
        }
        return provedor.registrarCorrecao({
          provaId,
          alunoId,
          notaAnterior,
          notaNova,
          motivo,
          registradoPor: `${ctx.papel}:${ctx.ator}`,
        });
      },
    ),
  ];
}

/**
 * Executa uma ferramenta com checagem de papel. É o único ponto de
 * entrada das chamadas — servidor MCP e testes usam este mesmo caminho.
 * Retorna { ok: true, resultado } ou { ok: false, erro }.
 */
export async function executarFerramenta(
  ferramentas: DefinicaoFerramenta[],
  nome: string,
  args: Record<string, unknown>,
  ctx: ContextoSessao,
): Promise<{ ok: boolean; resultado?: unknown; erro?: string }> {
  const ferramenta = ferramentas.find((f) => f.nome === nome);
  if (!ferramenta) {
    return { ok: false, erro: `Ferramenta desconhecida: "${nome}".` };
  }
  if (!podeChamar(ferramenta.nome, ctx.papel)) {
    return { ok: false, erro: erroAcesso(ferramenta.nome, ctx.papel).message };
  }
  try {
    const resultado = await ferramenta.executar(args, ctx);
    return { ok: true, resultado };
  } catch (e) {
    return { ok: false, erro: e instanceof Error ? e.message : String(e) };
  }
}
