# Privacidade e LGPD

O ConectaEdu foi desenhado para que **os dados dos estudantes nunca
saiam da instituição**. Privacidade aqui não é um recurso — é a
arquitetura.

## Princípios

### 1. O hub não armazena dados de alunos
Cada consulta passa pelo provedor da instituição na hora e a resposta
vai direto para a sessão. O hub não tem banco de dados, não grava
histórico de consultas e não mantém cópia de notas, faltas ou provas.
(O provedor de demonstração guarda dados **fictícios** só em memória,
enquanto o processo roda.)

### 2. Minimização de dados
Cada papel recebe só o que precisa para a sua função:
- o aluno vê apenas os próprios dados;
- o professor vê as turmas que leciona;
- a coordenação vê o conjunto necessário à gestão.
O provedor da instituição deve expor só os campos necessários — nada de
"devolver tudo e filtrar depois".

### 3. Finalidade e base legal
O tratamento de dados acontece para fins educacionais, dentro da
relação entre estudante e instituição. Cabe à instituição definir e
documentar a base legal (Lei nº 13.709/2018 — LGPD) e informar alunos
(ou responsáveis, no caso de menores) sobre o uso da IA.

### 4. Auditoria de escritas
Toda correção de nota gera um registro de auditoria: quem registrou,
quando, qual prova, qual aluno, nota anterior e nota nova, e o motivo.
A auditoria é responsabilidade do provedor da instituição, que deve
persisti-la.

### 5. Sem dados sensíveis no prompt por padrão
As ferramentas devolvem dados estruturados (JSON), não texto livre com
histórico. Evite enviar ao modelo documentos inteiros, observações
pessoais ou dados de saúde — se a instituição precisar disso, que seja
uma decisão consciente dela, com base legal e registro.

## O que a instituição precisa garantir

- Autenticação de quem usa (o hub confia no papel informado na sessão).
- Base legal e informação aos titulares (alunos/responsáveis).
- Retenção e eliminação de dados segundo a política da instituição.
- Canal para o titular exercer seus direitos (arts. 18 a 20 da LGPD).

## Limites deste projeto

O ConectaEdu é um hub open source em estágio inicial (v0.1). Ele oferece
as travas técnicas descritas aqui, mas **não substitui** a avaliação
jurídica da instituição nem um encarregado de dados (DPO). Antes de
colocar em produção, a instituição deve revisar a integração com sua
equipe jurídica e de segurança.
