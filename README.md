# ConectaEdu

**Hub open source de conectores para escolas e universidades brasileiras
conectarem seus sistemas à IA — com acesso por papéis e privacidade por
desenho.**

> Projeto novo: o ConectaEdu nasceu em dezembro de 2026, quando um
> repositório pessoal existente foi reaproveitado para ele. Estamos no
> começo: v0.1 é um ponto de partida funcional, procurando contribuidores
> e escolas-piloto.

## O problema

Em muitas escolas e universidades do Brasil, a informação que o estudante
precisa está espalhada: nota num portal, prazo num mural, prova num
e-mail. Coordenação, professores e alunos perdem tempo caçando dados em
vez de ensinar e aprender — e quem mais sofre é o estudante, que nem
sempre sabe o que falta entregar ou como está o próprio desempenho.

## O que o ConectaEdu faz

O ConectaEdu é um servidor MCP (Model Context Protocol) que conecta o
sistema que a escola **já usa** a um assistente de IA (Claude). Cada
pessoa pergunta em linguagem natural e recebe só o que pode ver:

- **Coordenação** — "como estão as turmas do 3º ano?", "quais provas
  estão marcadas esta semana?", "preciso corrigir uma nota".
- **Professores** — "quais alunos estão com nota abaixo da média?",
  "o que falta entregar na minha turma?", "quem faltou esta semana?".
- **Alunos** — "qual é a minha nota de matemática?", "quando é a próxima
  prova?", "o que eu ainda preciso entregar?".

A escola (ou o aplicativo dela) integra o hub uma vez, e cada papel passa
a ter esse acesso dentro do Claude — numa aba, num menu, do jeito que
fizer sentido para a instituição.

## Privacidade por desenho

- **O hub não armazena dados de alunos.** Cada consulta passa pelo
  sistema da instituição na hora; nada fica salvo aqui.
- **Acesso por papel.** Aluno vê só os próprios dados. Professor vê as
  turmas que leciona. Correção de nota é só para professor e coordenador
  — e fica registrada em auditoria.
- **LGPD em mente.** Minimização de dados, finalidade educacional e
  auditoria de escritas. Detalhes em `docs/privacidade-lgpd.md`.

## Arquitetura

```
Claude ◄── MCP (stdio) ──► ConectaEdu (ferramentas + papéis) ──► ProvedorDados da instituição
```

- `src/server.ts` — servidor MCP.
- `src/tools.ts` — ferramentas (`listar_turmas`, `consultar_notas`,
  `consultar_provas`, `consultar_prazos`, `listar_faltas`,
  `registrar_correcao`).
- `src/roles.ts` — papéis e matriz de permissões.
- `src/providers/` — contrato `ProvedorDados` + `MockProvedor` de
  demonstração (escola fictícia, dados inventados).

Mais detalhes em `docs/arquitetura.md`.

## Começo rápido (demonstração)

```bash
npm install
npm run build
npm test

# como aluno (vê só as próprias notas, provas e prazos)
CONECTA_EDU_ROLE=aluno npm start

# como professor
CONECTA_EDU_ROLE=professor npm start

# como coordenação
CONECTA_EDU_ROLE=coordenador npm start
```

Para usar no Claude Desktop, veja `examples/claude_desktop_config.json`
(ajuste o caminho de `dist/src/server.js`).

## Papéis e permissões

| Ferramenta | coordenador | professor | aluno |
| --- | :---: | :---: | :---: |
| `listar_turmas` | ✅ | ✅ | ✅ |
| `consultar_notas` | ✅ | ✅ | ✅ só as dele |
| `consultar_provas` | ✅ | ✅ | ✅ só a turma dele |
| `consultar_prazos` | ✅ | ✅ | ✅ só a turma dele |
| `listar_faltas` | ✅ | ✅ | ✅ só as dele |
| `registrar_correcao` | ✅ | ✅ | ❌ |

Detalhes em `docs/papeis-e-permissoes.md`. Como plugar o sistema da sua
escola: `docs/como-conectar.md`.

## Roadmap (honesto)

- **v0.1 (agora)** — servidor MCP funcional, 6 ferramentas, controle de
  papéis com testes, provedor mock e documentação de integração.
- **Próximos passos** — provedor de exemplo com API REST, mais
  ferramentas (frequência, comunicados), testes de integração e uma
  escola-piloto real.
- **Queremos** — contribuidores e escolas/universidades interessadas em
  testar. Veja `CONTRIBUTING.md`.

## Contribuir

Contribuições são bem-vindas — código, documentação, revisão e ideias de
escolas-piloto. Leia `CONTRIBUTING.md` e abra uma issue ou um pull
request.

## Licença

MIT — veja `LICENSE`.
