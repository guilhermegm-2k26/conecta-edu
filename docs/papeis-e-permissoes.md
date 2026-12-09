# Papéis e permissões

O acesso no ConectaEdu é por **papel**. O papel é informado pela
instituição no momento da autenticação e vale para a sessão inteira.

## Papéis

| Papel | Quem é | Vê o quê |
| --- | --- | --- |
| **coordenador** | Coordenação da escola/universidade | O conjunto da instituição: todas as turmas, provas, prazos e correções |
| **professor** | Professor(a) | As turmas que leciona: notas, faltas, prazos e provas delas |
| **aluno** | Aluno(a) | **Apenas os próprios dados**: suas notas, provas, prazos e faltas |

## Matriz de permissões

| Ferramenta | coordenador | professor | aluno |
| --- | :---: | :---: | :---: |
| `listar_turmas` | ✅ | ✅ | ✅ |
| `consultar_notas` | ✅ todas | ✅ suas turmas | ✅ só as dele |
| `consultar_provas` | ✅ | ✅ | ✅ só a turma dele |
| `consultar_prazos` | ✅ | ✅ | ✅ só a turma dele |
| `listar_faltas` | ✅ | ✅ | ✅ só as dele |
| `registrar_correcao` | ✅ | ✅ | ❌ |

## Regras que valem sempre

1. **Negar por padrão.** Papel inválido ou ausente vira `aluno` (o mais
   restrito). Nada é liberado por engano.
2. **O aluno nunca vê dado de outra pessoa.** Mesmo que ele peça outro
   `alunoId`, o filtro é forçado para o aluno da sessão.
3. **Escrita é só para professor e coordenador.** `registrar_correcao`
   exige motivo e nota entre 0 e 10, e toda correção gera um registro de
   auditoria com quem registrou, quando e o que mudou.
4. **O hub não substitui a regra da instituição.** O provedor de dados
   da escola aplica as regras finais de acesso aos dados reais — o
   controle de papéis do hub é a primeira barreira, não a única.
