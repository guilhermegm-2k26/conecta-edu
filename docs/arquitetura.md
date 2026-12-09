# Arquitetura

O ConectaEdu é um **hub de conectores MCP** (Model Context Protocol) entre
os sistemas que escolas e universidades já usam e um assistente de IA
(Claude). Ele não é um sistema escolar novo — ele conecta o que já existe.

```
  ┌──────────────────┐         ┌───────────────────┐         ┌──────────────────┐
  │  Claude (Desktop │  MCP    │   ConectaEdu      │ chama   │  ProvedorDados   │
  │  / Code / API)   │◄───────►│   servidor MCP    │────────►│  da instituição  │
  │                  │ stdio   │                   │         │  (API, banco,    │
  │  pergunta em     │         │  • ferramentas    │         │   planilha...)   │
  │  linguagem       │         │  • controle de    │         │                  │
  │  natural         │         │    papéis         │         │  decide o que    │
  └──────────────────┘         └───────────────────┘         │  existe e o que  │
                                                              │  pode ser lido   │
                                                              └──────────────────┘
```

## As três camadas

### 1. Servidor MCP (`src/server.ts`)
Fala o protocolo MCP por `stdio`. Recebe pedidos de ferramentas do Claude
e devolve JSON. Não conhece nenhum sistema escolar específico.

### 2. Ferramentas + papéis (`src/tools.ts`, `src/roles.ts`)
Cada ferramenta declara quem pode chamá-la. O papel da sessão vem de
`CONECTA_EDU_ROLE` (numa integração real, definido pela autenticação da
instituição — nunca pelo modelo). Chamadas sem permissão retornam erro
claro, antes de tocar em qualquer dado.

Ferramentas da v0.1:

| Ferramenta | O que faz |
| --- | --- |
| `listar_turmas` | Turmas da instituição |
| `consultar_notas` | Notas (aluno: só as dele) |
| `consultar_provas` | Provas marcadas |
| `consultar_prazos` | Prazos de trabalhos e inscrições |
| `listar_faltas` | Faltas de um aluno (aluno: só as dele) |
| `registrar_correcao` | Corrige uma nota (professor/coordenador), com auditoria |

### 3. Provedor de dados (`src/providers/`)
A interface `ProvedorDados` é o contrato que a instituição implementa
sobre o sistema que ela já usa. O hub só chama os métodos dessa interface
— nunca acessa banco, arquivo ou API diretamente.

O `MockProvedor` é a implementação de demonstração: dados fictícios em
memória da "Escola Demo ConectaEdu" (2 turmas, 5 alunos). Serve para
testar o hub sem integrar nada.

## O que o hub NÃO faz

- **Não armazena dados de alunos.** Cada consulta passa pelo provedor da
  instituição na hora; nada fica salvo no hub (o mock guarda dados
  fictícios só em memória, enquanto roda).
- **Não autentica ninguém.** Autenticação é responsabilidade da
  instituição, que informa o papel da sessão.
- **Não decide quem vê o quê sozinho.** O provedor da instituição aplica
  as regras finais de acesso aos dados reais.

## Fluxo de uma pergunta

1. A aluna pergunta no Claude: "qual é a minha nota de matemática?"
2. O Claude chama `consultar_notas` no servidor MCP.
3. O servidor confere o papel da sessão (`aluno`) e força o filtro para
   o aluno da sessão.
4. O provedor da escola devolve só as notas daquela aluna.
5. O Claude responde em linguagem natural, com os dados recebidos.

Se um aluno tentar pedir a nota de um colega, o filtro é forçado para o
aluno da sessão — o provedor nem recebe o outro ID. Se tentar chamar
`registrar_correcao`, recebe erro de acesso negado antes de qualquer
escrita.
