/**
 * Testes do ConectaEdu — foco no que não pode falhar: o controle de papéis.
 *
 * Um aluno nunca pode corrigir nota nem ver nota de colega. Um professor
 * nunca pode se passar por coordenador. Estes testes cobrem exatamente isso.
 */

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { MockProvedor } from "../src/providers/mock.js";
import { papelDaSessao } from "../src/roles.js";
import { criarFerramentas, executarFerramenta, type ContextoSessao } from "../src/tools.js";

function contexto(papel: ContextoSessao["papel"]): ContextoSessao {
  return {
    papel,
    alunoId: papel === "aluno" ? "a-ana" : undefined,
    ator: `teste-${papel}`,
  };
}

describe("controle de papéis", () => {
  it("aluno NÃO pode registrar correção", async () => {
    const ferramentas = criarFerramentas(new MockProvedor());
    const saida = await executarFerramenta(
      ferramentas,
      "registrar_correcao",
      { provaId: "p-1", alunoId: "a-ana", notaAnterior: 8.5, notaNova: 9.0, motivo: "revisão" },
      contexto("aluno"),
    );
    assert.equal(saida.ok, false);
    assert.match(saida.erro ?? "", /Acesso negado/);
  });

  it("professor PODE registrar correção e ela entra na auditoria", async () => {
    const provedor = new MockProvedor();
    const ferramentas = criarFerramentas(provedor);
    const saida = await executarFerramenta(
      ferramentas,
      "registrar_correcao",
      { provaId: "p-1", alunoId: "a-beto", notaAnterior: 6.0, notaNova: 7.0, motivo: "questão anulada" },
      contexto("professor"),
    );
    assert.equal(saida.ok, true);
    const auditoria = await provedor.listarAuditoria();
    assert.equal(auditoria.length, 1);
    assert.equal(auditoria[0].acao, "registrar_correcao");
    assert.equal(auditoria[0].papel, "professor");
  });

  it("coordenador PODE registrar correção", async () => {
    const ferramentas = criarFerramentas(new MockProvedor());
    const saida = await executarFerramenta(
      ferramentas,
      "registrar_correcao",
      { provaId: "p-2", alunoId: "a-ana", notaAnterior: 9.0, notaNova: 9.5, motivo: "revisão de gabarito" },
      contexto("coordenador"),
    );
    assert.equal(saida.ok, true);
  });

  it("aluno vê SÓ as próprias notas", async () => {
    const ferramentas = criarFerramentas(new MockProvedor());
    const saida = await executarFerramenta(ferramentas, "consultar_notas", {}, contexto("aluno"));
    assert.equal(saida.ok, true);
    const notas = saida.resultado as { alunoId: string }[];
    assert.ok(notas.length > 0);
    assert.ok(notas.every((n) => n.alunoId === "a-ana"));
  });

  it("professor vê as notas da turma informada", async () => {
    const ferramentas = criarFerramentas(new MockProvedor());
    const saida = await executarFerramenta(
      ferramentas,
      "consultar_notas",
      { turmaId: "t-3a" },
      contexto("professor"),
    );
    assert.equal(saida.ok, true);
    const notas = saida.resultado as { alunoId: string }[];
    assert.ok(notas.length > 0);
    assert.ok(notas.every((n) => ["a-ana", "a-beto", "a-celia"].includes(n.alunoId)));
  });

  it("aluno vê só as próprias faltas mesmo pedindo outro aluno", async () => {
    const ferramentas = criarFerramentas(new MockProvedor());
    const saida = await executarFerramenta(
      ferramentas,
      "listar_faltas",
      { alunoId: "a-beto" },
      contexto("aluno"),
    );
    assert.equal(saida.ok, true);
    const faltas = saida.resultado as { alunoId: string }[];
    assert.ok(faltas.every((f) => f.alunoId === "a-ana"));
  });

  it("todos os papéis podem listar turmas", async () => {
    const ferramentas = criarFerramentas(new MockProvedor());
    for (const papel of ["coordenador", "professor", "aluno"] as const) {
      const saida = await executarFerramenta(ferramentas, "listar_turmas", {}, contexto(papel));
      assert.equal(saida.ok, true, `papel ${papel} deveria listar turmas`);
      assert.equal((saida.resultado as unknown[]).length, 2);
    }
  });

  it("ferramenta desconhecida retorna erro", async () => {
    const ferramentas = criarFerramentas(new MockProvedor());
    const saida = await executarFerramenta(ferramentas, "apagar_tudo", {}, contexto("coordenador"));
    assert.equal(saida.ok, false);
    assert.match(saida.erro ?? "", /desconhecida/);
  });

  it("correção com nota inválida é rejeitada", async () => {
    const ferramentas = criarFerramentas(new MockProvedor());
    const saida = await executarFerramenta(
      ferramentas,
      "registrar_correcao",
      { provaId: "p-1", alunoId: "a-ana", notaAnterior: 8.5, notaNova: 11, motivo: "teste" },
      contexto("professor"),
    );
    assert.equal(saida.ok, false);
    assert.match(saida.erro ?? "", /entre 0 e 10/);
  });
});

describe("papelDaSessao", () => {
  it("papel inválido ou ausente cai para aluno (negar por padrão)", () => {
    assert.equal(papelDaSessao({}), "aluno");
    assert.equal(papelDaSessao({ CONECTA_EDU_ROLE: "diretor" }), "aluno");
    assert.equal(papelDaSessao({ CONECTA_EDU_ROLE: "PROFESSOR" }), "professor");
    assert.equal(papelDaSessao({ CONECTA_EDU_ROLE: "coordenador" }), "coordenador");
  });
});
