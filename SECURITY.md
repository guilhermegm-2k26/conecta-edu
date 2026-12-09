# Política de segurança

## Reportando uma vulnerabilidade

Se você encontrar uma falha de segurança, **não abra uma issue pública**.
Envie um e-mail para o mantenedor descrevendo o problema e, se possível,
os passos para reproduzir. Responderemos o quanto antes e combinaremos a
correção antes de qualquer divulgação.

## Escopo

Este projeto é um hub de integração. A segurança dos dados reais depende
da implementação do `ProvedorDados` de cada instituição e da autenticação
dela — o hub, sozinho, não autentica usuários nem guarda dados de alunos.

## Boas práticas para quem integra

- Nunca exponha o servidor MCP diretamente na internet sem autenticação
  na frente dele.
- O papel da sessão (`CONECTA_EDU_ROLE`) deve ser definido pela
  autenticação da instituição, nunca por entrada do usuário final.
- Revise o que o seu provedor expõe: só os campos necessários para cada
  papel (minimização de dados, LGPD).
- Mantenha o log de auditoria de escritas ativo e protegido.
