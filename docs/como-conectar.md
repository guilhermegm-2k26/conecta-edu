# Como conectar a sua escola ou universidade

Este guia é para a equipe técnica da instituição. Não é preciso trocar
o sistema que vocês já usam: o ConectaEdu se pluga a ele.

## Passo 1 — Implemente um ProvedorDados

Crie uma classe que implemente a interface `ProvedorDados`
(`src/providers/types.ts`) sobre o sistema atual de vocês — API interna,
banco de dados, planilha ou o que existir. Os métodos são:

- `listarTurmas()`, `listarAlunos(turmaId?)`
- `consultarNotas({ alunoId?, turmaId? })`
- `consultarProvas(turmaId?)`, `consultarPrazos(turmaId?)`
- `listarFaltas(alunoId)`
- `registrarCorrecao(correcao)` — deve persistir a correção **e** o
  registro de auditoria
- `listarAuditoria()`

O provedor é o lugar certo para aplicar as regras de acesso aos dados
reais (por exemplo: um professor só enxerga as turmas que leciona). O
hub confia no provedor para isso.

## Passo 2 — Troque o provedor no servidor

Em `src/server.ts`, substitua o `MockProvedor` pela sua implementação:

```ts
import { MeuProvedor } from "./providers/meu-provedor.js";
const provedor = new MeuProvedor(/* configuração da instituição */);
```

## Passo 3 — Configure os papéis

O servidor lê o papel da sessão da variável `CONECTA_EDU_ROLE`
(`coordenador`, `professor` ou `aluno`). Numa integração real, quem
define esse valor é a autenticação da instituição — por exemplo, o
login do portal do aluno/professor — nunca o usuário final nem o modelo.

Quando o papel for `aluno`, informe também `CONECTA_EDU_ALUNO_ID` com
o identificador do aluno autenticado.

## Passo 4 — Configure o Claude

Aponte o Claude Desktop (ou outro cliente MCP) para o servidor. Exemplo
em `examples/claude_desktop_config.json` — ajuste o caminho de
`dist/src/server.js` e o papel da sessão.

## Passo 5 — Teste antes de liberar

1. Rode `npm test` — os testes cobrem o controle de papéis.
2. Teste como aluno: peça a nota de outro aluno e confirme que só vêm
   os dados do aluno da sessão.
3. Teste como aluno tentando `registrar_correcao` e confirme o erro de
   acesso negado.
4. Confira o log de auditoria depois de uma correção de teste.

## Checklist LGPD (resumo)

- [ ] Base legal definida para o tratamento (ex.: execução de contrato
      educacional / legítimo interesse documentado).
- [ ] Minimização: o provedor só expõe os campos que cada papel precisa.
- [ ] Nada de dado de aluno sai da instituição: o hub não armazena nada.
- [ ] Auditoria ativa para escritas (correções).
- [ ] Aluno (ou responsável, se menor) informado sobre o uso da IA.
- [ ] Contrato/termo com a instituição cobrindo o tratamento de dados.

Detalhes em `docs/privacidade-lgpd.md`.
