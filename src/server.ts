#!/usr/bin/env node
/**
 * ConectaEdu — servidor MCP (Model Context Protocol).
 *
 * Como rodar (com o provedor de demonstração):
 *   npm install
 *   npm run build
 *   CONECTA_EDU_ROLE=aluno npm start
 *
 * O papel da sessão vem da variável de ambiente CONECTA_EDU_ROLE
 * (coordenador | professor | aluno). Numa integração real, a instituição
 * define esse papel no momento da autenticação do usuário — nunca é o
 * modelo quem escolhe o próprio papel.
 *
 * Opcional: CONECTA_EDU_ALUNO_ID define qual aluno a sessão representa
 * quando o papel é "aluno" (padrão: o aluno demo do MockProvedor).
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { MockProvedor } from "./providers/mock.js";
import { papelDaSessao, type Papel } from "./roles.js";
import { criarFerramentas, executarFerramenta, type ContextoSessao } from "./tools.js";

const NOME = "conecta-edu";
const VERSAO = "0.1.0";

async function main(): Promise<void> {
  const papel: Papel = papelDaSessao();
  const provedor = new MockProvedor();

  const ctx: ContextoSessao = {
    papel,
    alunoId: papel === "aluno" ? process.env.CONECTA_EDU_ALUNO_ID || provedor.alunoDemoId : undefined,
    ator: process.env.CONECTA_EDU_ATOR || "sessao-demo",
  };

  const ferramentas = criarFerramentas(provedor);

  const server = new Server(
    { name: NOME, version: VERSAO },
    { capabilities: { tools: {} } },
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: ferramentas.map((f) => ({
      name: f.nome,
      description: `${f.descricao} (papéis permitidos: ${f.papeis.join(", ")})`,
      inputSchema: f.inputSchema,
    })),
  }));

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const nome = request.params.name;
    const args = (request.params.arguments ?? {}) as Record<string, unknown>;
    const saida = await executarFerramenta(ferramentas, nome, args, ctx);
    if (!saida.ok) {
      return {
        content: [{ type: "text", text: `Erro: ${saida.erro}` }],
        isError: true,
      };
    }
    return {
      content: [{ type: "text", text: JSON.stringify(saida.resultado, null, 2) }],
    };
  });

  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error(
    `[${NOME}] rodando como "${papel}" no provedor "${provedor.nomeInstituicao}".`,
  );
}

main().catch((e: unknown) => {
  console.error("Falha ao iniciar o servidor ConectaEdu:", e);
  process.exit(1);
});
