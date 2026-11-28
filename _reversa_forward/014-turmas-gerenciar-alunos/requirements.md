# Requirements: Identificação de Turmas em Gerenciar Alunos

> Identificador: `014-turmas-gerenciar-alunos`
> Data: `2026-11-28`
> Pasta da extração reversa: `_reversa_sdd/`
> Confidência: 🟢 CONFIRMADO, 🟡 INFERIDO, 🔴 LACUNA / DÚVIDA

## 1. Resumo executivo

A tela "Gerenciar Alunos" do Painel da Secretaria do Sistema de Gestão Escolar (SGE) atualmente lista cada aluno com seus dados básicos de contato e situação administrativa, sem informar em qual turma o estudante está inscrito. Esta funcionalidade adiciona a identificação explícita da turma vinculada a cada aluno diretamente nessa visualização, além de um filtro por status de matrícula para permitir consultar também matrículas concluídas, trancadas, evadidas ou o histórico completo. Quando o aluno estiver inscrito simultaneamente em um Curso Técnico (curso profissionalizante avaliado por notas numéricas) e em um Curso Livre (curso de formação complementar avaliado por conceitos), a tela exibe ambas as turmas. Quando o aluno não possuir vínculo elegível com nenhuma turma, a tela exibe explicitamente a indicação "Sem turma associada".

## 2. Contexto a partir do legado

| Fonte | Trecho relevante | Confidência |
|-------|------------------|-------------|
| `_reversa_sdd/architecture.md#camadas` | O Painel da Secretaria concentra as abas administrativas da secretaria escolar na camada de apresentação, consumindo serviços de domínio. | 🟢 |
| `_reversa_sdd/architecture.md#módulos-principais` | O módulo Admin gerencia a listagem de usuários/alunos e o módulo Academic gerencia turmas e matrículas. | 🟢 |
| `_reversa_sdd/inventory.md#views-pages-identificadas` | A aba "Gerenciar Alunos" integra o Painel da Secretaria e exibe a lista de alunos cadastrados com busca e ações rápidas. | 🟢 |
| `_reversa_sdd/domain.md#rb01-um-aluno-pode-ter-apenas-uma-matrícula-ativa-por-vez` | Regra original que limitava o aluno a uma única matrícula ativa simultânea antes da introdução dos tipos de curso. | 🟡 |
| `_reversa_sdd/domain.md#rb13-tipos-de-curso-determinam-sistema-de-avaliação-técnico-vs-formação` | Classifica os cursos em dois tipos: técnico e formação complementar, cada qual com modelo avaliativo próprio. | 🟡 |
| `_reversa_sdd/addenda/001-tipos-curso.md#resumo-da-entrega` | Adendo vigente que introduziu o tipo de curso (`tecnico` e `formacao`), definiu `'tecnico'` como padrão para cursos antigos sem classificação e liberou matrícula simultânea quando um dos cursos é de formação. | 🟢 |
| `_reversa_sdd/database/erd.md#domínio-acadêmico` | Define os relacionamentos entre alunos (`perfis`), matrículas (`matriculas`, com `status_aluno`), turmas (`turmas`, com nome e período) e cursos (`cursos`, com tipo do curso). | 🟢 |
| `_reversa_sdd/permissions.md#matriz-de-permissões` | Define que o acesso ao Painel da Secretaria (`view_secretaria`) é permitido aos papéis `master_admin`, `admin`, `secretaria`, `coordenacao` e `financeiro`, sendo negado a `professor` e `aluno`. | 🟡 |

## 3. Personas e cenários de uso

| Persona | Objetivo | Cenário-chave |
|---------|----------|---------------|
| Equipe de Secretaria (`secretaria`) | Conferir rapidamente em qual turma cada aluno está inscrito durante atendimentos e auditorias diárias, podendo também verificar quem já concluiu ou está trancado/evadido. | A secretaria abre a aba "Gerenciar Alunos", localiza um estudante e identifica de imediato se ele cursa técnico, curso livre, ambos ou se está sem turma associada, ou aplica o filtro de status de matrícula para listar concluídos. |
| Coordenação Pedagógica (`coordenacao`) | Identificar alunos sem enturmação, em dupla matrícula (técnico e curso livre) ou em situação de conclusão/trancamento/evasão para acompanhamento acadêmico. | A coordenação percorre a lista de alunos em "Gerenciar Alunos" filtrando por status de matrícula ou buscando pelo nome da turma. |
| Administração Escolar (`admin` / `master_admin`) | Ter visão consolidada do vínculo acadêmico dos alunos na tela principal de gestão de cadastros. | A administração revisa a lista geral de alunos e valida a distribuição de matrículas sem precisar abrir a ficha individual de cada estudante. |
| Equipe Financeira (`financeiro`) | Consultar a situação cadastral e o vínculo de turma de um aluno ao conferir bloqueios financeiros no Painel da Secretaria. | O setor financeiro acessa a aba "Gerenciar Alunos" para verificar a qual turma pertence um aluno com pendência financeira. |

## 4. Regras de negócio novas ou alteradas

1. **RN-01:** Todo aluno listado na visualização "Gerenciar Alunos" deve apresentar a identificação explícita de seu vínculo com turma(s). 🟢
   - Origem no legado: `_reversa_sdd/inventory.md#views-pages-identificadas`
   - Tipo: nova

2. **RN-02:** A classificação de modalidade de cada turma exibida deriva do tipo do curso associado à turma: cursos do tipo técnico recebem o rótulo `"Técnico"` e cursos do tipo formação complementar recebem o rótulo `"Curso Livre"`; turmas cujo curso não possua tipo preenchido (registro legado nulo) recebem o rótulo `"Técnico"`. 🟢
   - Origem no legado: `_reversa_sdd/domain.md#rb13-tipos-de-curso-determinam-sistema-de-avaliação-técnico-vs-formação` e `_reversa_sdd/addenda/001-tipos-curso.md#impacto-por-artefato-da-extração`
   - Tipo: nova

3. **RN-03:** Quando o aluno possuir matrícula elegível em uma turma de Curso Técnico e também em turma(s) de Curso Livre, a visualização deve informar ambos os vínculos simultaneamente, distinguindo claramente a modalidade de cada turma com o formato `<Modalidade>: <Nome da turma>`. 🟢
   - Origem no legado: `_reversa_sdd/domain.md#rb01-um-aluno-pode-ter-apenas-uma-matrícula-ativa-por-vez` e `_reversa_sdd/addenda/001-tipos-curso.md#resumo-da-entrega`
   - Tipo: nova

4. **RN-04:** Quando o aluno possuir matrícula elegível em mais de uma turma de Curso Livre simultaneamente, todas as turmas elegíveis devem ser listadas sem omissão. 🟡
   - Origem no legado: `_reversa_sdd/addenda/001-tipos-curso.md#resumo-da-entrega`
   - Tipo: nova

5. **RN-05:** Quando o aluno não possuir nenhuma matrícula elegível para o modo de visualização ativo, a identificação de turma deve exibir exatamente o texto `"Sem turma associada"`. 🟢
   - Origem no legado: `_reversa_sdd/database/erd.md#domínio-acadêmico`
   - Tipo: nova

6. **RN-06:** Por padrão, ao abrir "Gerenciar Alunos", a visualização considera apenas matrículas com status `ativo` (exibindo todos os alunos cadastrados e marcando como `"Sem turma associada"` aqueles sem matrícula ativa, mesmo que tenham matrículas anteriores com status `concluido`, `trancado` ou `evadido`). 🟢
   - Origem no legado: `_reversa_sdd/domain.md#regras-de-domínio-por-tipo-de-entidade`
   - Tipo: nova

7. **RN-07:** A funcionalidade é estritamente somente leitura: a exibição e a filtragem das turmas em "Gerenciar Alunos" não criam, alteram nem removem matrículas ou cadastros de alunos. 🟢
   - Origem no legado: `_reversa_sdd/permissions.md#matriz-de-permissões`
   - Tipo: nova

8. **RN-08:** O segundo filtro da aba ("Status de matrícula") permite alternar a visualização entre: `Ativas` (padrão — lista todos os alunos mostrando apenas vínculos ativos), `Todas (com histórico)` (lista todos os alunos mostrando matrículas de qualquer status, sinalizando o status nas não-ativas), `Concluídas` (lista apenas alunos com ao menos uma matrícula `concluido`), `Trancadas` (lista apenas alunos com ao menos uma matrícula `trancado`), `Evadidas` (lista apenas alunos com ao menos uma matrícula `evadido`) e `Sem turma ativa` (lista apenas alunos sem matrícula `ativo`). 🟢
   - Origem no legado: `_reversa_sdd/domain.md#regras-de-domínio-por-tipo-de-entidade`
   - Tipo: nova

## 5. Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de aceite | Confidência |
|----|-----------|------------|--------------------|-------------|
| RF-01 | A visualização "Gerenciar Alunos" deve exibir, para 100% dos alunos listados, uma coluna dedicada à identificação da(s) turma(s) em que o aluno está inscrito. | Must | Ao abrir a aba "Gerenciar Alunos" com alunos cadastrados, cada linha de aluno exibe a coluna de turma(s) ou a indicação de ausência de turma, mantendo todas as informações pré-existentes (aluno, Cadastro de Pessoas Físicas — CPF, contato, status e ações). | 🟢 |
| RF-02 | Para aluno inscrito apenas em turma de Curso Técnico, a visualização deve identificar a turma no formato `Técnico: <Nome da turma>`. | Must | Dado um aluno com matrícula elegível apenas em uma turma de Curso Técnico, a linha do aluno exibe `Técnico: <Nome da turma>` e não exibe `"Sem turma associada"`. | 🟢 |
| RF-03 | Para aluno inscrito apenas em turma(s) de Curso Livre (formação complementar), a visualização deve identificar cada turma no formato `Curso Livre: <Nome da turma>`. | Must | Dado um aluno com matrícula elegível em uma ou mais turmas de Curso Livre, a linha do aluno exibe todas as turmas no formato `Curso Livre: <Nome da turma>` e não exibe `"Sem turma associada"`. | 🟢 |
| RF-04 | Para aluno inscrito simultaneamente em Curso Técnico e em Curso Livre, a visualização deve exibir ambas as identificações de turma de forma clara e distinguível. | Must | Dado um aluno com matrícula elegível em uma turma de Curso Técnico e em pelo menos uma turma de Curso Livre, a linha do aluno exibe simultaneamente `Técnico: <Nome da turma>` e `Curso Livre: <Nome da turma>`, com distinção visual entre as modalidades. | 🟢 |
| RF-05 | Para aluno sem vínculo elegível com nenhuma turma, a visualização deve exibir o texto `"Sem turma associada"`. | Must | Dado um aluno sem matrícula elegível (por padrão, sem matrícula `ativo`), a linha do aluno exibe `"Sem turma associada"` de forma legível. | 🟢 |
| RF-06 | Cada turma exibida deve utilizar o rótulo padronizado `"Técnico"` (para cursos técnicos ou sem tipo definido) ou `"Curso Livre"` (para cursos de formação complementar), seguido do nome da turma; quando a matrícula exibida tiver status diferente de `ativo` (nos filtros de histórico/outros status), deve exibir também o indicador do status (`Concluída`, `Trancada` ou `Evadida`). | Must | Toda turma exibida segue exatamente o padrão `<Modalidade>: <Nome da turma>`, com destaque visual por modalidade e indicação explícita de status quando não for `ativo`. | 🟢 |
| RF-07 | O campo de busca de "Gerenciar Alunos" deve filtrar alunos por nome, CPF, nome da turma exibida, rótulo de modalidade ou pelo texto `"Sem turma associada"`, atuando em conjunto (interseção) com o filtro de status de matrícula. | Must | Digitar nome, CPF, nome de turma (ex.: `"Enfermagem"`) ou `"Sem turma associada"` filtra corretamente as linhas visíveis respeitando também o filtro de status de matrícula selecionado, com placeholder atualizado indicando busca por nome, CPF ou turma. | 🟢 |
| RF-08 | Quando a aba "Gerenciar Alunos" não possuir nenhum aluno cadastrado ou quando ocorrer falha ao consultar os vínculos de turma, a interface deve degradar de forma segura sem quebrar a listagem de alunos. | Should | Com lista vazia (0 alunos), a tela renderiza sem erro; em caso de falha na consulta de matrículas, os alunos continuam listados com indicação de indisponibilidade das turmas (sem exibir `"Sem turma associada"` indevidamente) e a ação "Atualizar" permite nova tentativa. | 🟡 |
| RF-09 | A barra de controles da tabela "Lista de Alunos" em "Gerenciar Alunos" deve oferecer um filtro de status de matrícula com as opções `Ativas` (padrão), `Todas (com histórico)`, `Concluídas`, `Trancadas`, `Evadidas` e `Sem turma ativa`. | Must | Ao alternar o filtro de status de matrícula, a tabela atualiza imediatamente as linhas visíveis e as turmas exibidas conforme a regra RN-08, sem recarregar a página e preservando o termo digitado no campo de busca. | 🟢 |

## 6. Requisitos Não Funcionais

| Tipo | Requisito | Evidência ou justificativa | Confidência |
|------|-----------|----------------------------|-------------|
| Desempenho | O carregamento das matrículas e turmas de todos os alunos listados (incluindo todos os status para suportar o filtro sem novas requisições a cada troca) deve ser feito em lote (número constante de consultas independente da quantidade de alunos, sem consulta individual por aluno — problema N+1), adicionando no máximo 500 milissegundos ao carregamento da tela em listagens de até 500 alunos em condições normais de rede. | `_reversa_sdd/architecture.md#fluxo-de-dados-típico` — evitar consultas repetidas por linha na listagem completa de alunos e manter troca de filtro instantânea no cliente. | 🟢 |
| Segurança | A visualização deve respeitar integralmente o Controle de Acesso Baseado em Papéis (RBAC) do Painel da Secretaria e as políticas de Segurança em Nível de Linha (RLS) existentes para alunos, matrículas, turmas e cursos, além de neutralizar caracteres especiais nos nomes de turmas e cursos exibidos. | `_reversa_sdd/permissions.md#matriz-de-permissões` e `_reversa_sdd/permissions.md#via-rls-row-level-security` — apenas papéis autorizados no Painel da Secretaria acessam os dados, prevenindo injeção de conteúdo na interface. | 🟢 |
| Confiabilidade | Falhas transitórias ou tempo limite excedido na consulta de matrículas não podem impedir a visualização dos dados cadastrais dos alunos nem travar as ações da aba, permitindo retentativa pelo botão "Atualizar". | `_reversa_sdd/architecture.md#camadas` — manter disponibilidade operacional da secretaria mesmo sob falha parcial de leitura. | 🟡 |
| Usabilidade | A identificação das turmas e a barra de controles (busca + filtro de status de matrícula) devem permanecer legíveis em telas de largura desktop e reduzida, sem estourar o layout da tabela quando um aluno possuir duas ou mais turmas simultâneas. | `_reversa_sdd/inventory.md#views-pages-identificadas` — a tabela de "Gerenciar Alunos" acomoda nova coluna e o segundo filtro mantendo clareza visual. | 🟡 |

## 7. Critérios de Aceitação

```gherkin
Cenário: Aluno matriculado apenas em turma de Curso Técnico (cobre RF-01, RF-02, RF-06)
  Dado que o usuário tem permissão de acesso ao Painel da Secretaria
  E existe um aluno cadastrado com matrícula ativa apenas na turma "Enfermagem 2026 - Noite", cujo curso é do tipo técnico
  Quando o usuário acessa a aba "Gerenciar Alunos" com o filtro padrão "Ativas"
  Então a linha desse aluno exibe "Técnico: Enfermagem 2026 - Noite"
  E a linha desse aluno não exibe "Sem turma associada"

Cenário: Aluno matriculado apenas em turma de Curso Livre (cobre RF-01, RF-03, RF-06)
  Dado que o usuário tem permissão de acesso ao Painel da Secretaria
  E existe um aluno cadastrado com matrícula ativa apenas na turma "Cuidador de Idosos 2026", cujo curso é do tipo formação complementar
  Quando o usuário acessa a aba "Gerenciar Alunos" com o filtro padrão "Ativas"
  Então a linha desse aluno exibe "Curso Livre: Cuidador de Idosos 2026"
  E a linha desse aluno não exibe "Sem turma associada"

Cenário: Aluno matriculado simultaneamente em Curso Técnico e Curso Livre (cobre RF-01, RF-04, RF-06)
  Dado que o usuário tem permissão de acesso ao Painel da Secretaria
  E existe um aluno cadastrado com matrícula ativa na turma "Enfermagem 2026 - Noite" (Curso Técnico)
  E esse mesmo aluno possui matrícula ativa na turma "Cuidador de Idosos 2026" (Curso Livre)
  Quando o usuário acessa a aba "Gerenciar Alunos" com o filtro padrão "Ativas"
  Então a linha desse aluno exibe simultaneamente "Técnico: Enfermagem 2026 - Noite" e "Curso Livre: Cuidador de Idosos 2026"
  E cada turma aparece distinguida visualmente pela sua modalidade

Cenário: Aluno matriculado em múltiplas turmas de Curso Livre (cobre RF-01, RF-03)
  Dado que o usuário tem permissão de acesso ao Painel da Secretaria
  E existe um aluno cadastrado com matrículas ativas em duas turmas de Curso Livre distintas: "Primeiros Socorros 2026" e "Injetáveis 2026"
  Quando o usuário acessa a aba "Gerenciar Alunos"
  Então a linha desse aluno exibe "Curso Livre: Primeiros Socorros 2026" e "Curso Livre: Injetáveis 2026"

Cenário: Aluno sem matrícula ativa no filtro padrão (cobre RF-01, RF-05)
  Dado que o usuário tem permissão de acesso ao Painel da Secretaria
  E existe um aluno cadastrado sem nenhuma matrícula com status "ativo" (mesmo que possua matrícula concluída anterior)
  Quando o usuário acessa a aba "Gerenciar Alunos" com o filtro padrão "Ativas"
  Então a linha desse aluno exibe exatamente o texto "Sem turma associada"

Cenário: Turma pertencente a curso legado sem tipo preenchido (cobre RF-02, RF-06)
  Dado que o usuário tem permissão de acesso ao Painel da Secretaria
  E existe um aluno com matrícula ativa em uma turma cujo curso possui o campo de tipo nulo
  Quando o usuário acessa a aba "Gerenciar Alunos"
  Então a turma é exibida com o rótulo "Técnico: <Nome da turma>"

Cenário: Filtrar alunos com matrícula concluída pelo filtro de status (cobre RF-06, RF-09)
  Dado que existem um aluno A com matrícula "concluido" em "Enfermagem 2025" e um aluno B apenas com matrícula "ativo" em "Enfermagem 2026"
  Quando o usuário seleciona "Concluídas" no filtro de status de matrícula em "Gerenciar Alunos"
  Então apenas o aluno A permanece visível na tabela
  E sua linha exibe "Técnico: Enfermagem 2025" com o indicador de status "Concluída"

Cenário: Visualizar todas as matrículas com histórico (cobre RF-06, RF-09)
  Dado que um aluno possui matrícula "concluido" em "Cuidador 2025" (Curso Livre) e matrícula "ativo" em "Enfermagem 2026" (Curso Técnico)
  Quando o usuário seleciona "Todas (com histórico)" no filtro de status de matrícula em "Gerenciar Alunos"
  Então a linha desse aluno exibe "Técnico: Enfermagem 2026" e "Curso Livre: Cuidador 2025" (com indicação de "Concluída")

Cenário: Busca textual por nome da turma combinada com filtro de status (cobre RF-07, RF-09)
  Dado que existem alunos listados com suas respectivas turmas na aba "Gerenciar Alunos"
  Quando o usuário digita "Cuidador" no campo de busca
  Então apenas as linhas que correspondem ao termo (por nome do aluno, CPF ou turma exibida) permanecem visíveis
  E quando o usuário digita "Sem turma associada" no filtro padrão "Ativas", apenas os alunos sem turma ativa permanecem visíveis

Cenário: Caso negativo — falha ou tempo limite ao consultar vínculos de turma (cobre RF-08)
  Dado que o usuário acessa o Painel da Secretaria
  E a consulta de vínculos de matrículas retorna erro ou excede o tempo limite enquanto a lista de alunos carrega normalmente
  Quando a aba "Gerenciar Alunos" é renderizada
  Então a lista de alunos continua visível com nome, contato, status e ações preservados
  E a interface informa que não foi possível carregar as turmas, sem confundir o erro com "Sem turma associada"
  E o usuário pode acionar "Atualizar" para tentar novamente

Cenário: Caso negativo — nenhum aluno cadastrado (cobre RF-08)
  Dado que não existem alunos ativos cadastrados no sistema (0 registros)
  Quando o usuário acessa a aba "Gerenciar Alunos"
  Então a tela renderiza sem erros e sem disparar consultas desnecessárias de matrículas
```

## 8. Prioridade MoSCoW

| Item | MoSCoW | Justificativa |
|------|--------|---------------|
| RF-01 | Must | Entrega principal solicitada: visibilidade imediata das turmas em "Gerenciar Alunos". |
| RF-02 | Must | Cobre o caso principal de alunos em Curso Técnico. |
| RF-03 | Must | Cobre o caso de alunos em Curso Livre (formação complementar). |
| RF-04 | Must | Requisito explícito do usuário: exibir ambos quando o aluno cursar técnico e curso livre. |
| RF-05 | Must | Requisito explícito do usuário: informar "Sem turma associada" quando não houver vínculo. |
| RF-06 | Must | Garante padrão consistente (`Técnico: <Nome>` / `Curso Livre: <Nome>` e selo de status para histórico). |
| RF-07 | Must | Permite localizar alunos também pelo nome da turma ou por "Sem turma associada" em conjunto com o filtro de status. |
| RF-08 | Should | Evita que uma falha parcial na leitura de matrículas bloqueie o trabalho diário da secretaria. |
| RF-09 | Must | Atende à necessidade levantada no esclarecimento de identificar também alunos com matrículas concluídas, trancadas, evadidas ou histórico completo. |
| RNF de Desempenho | Must | Evita degradação grave (consultas por aluno) numa tabela que lista toda a base de alunos e garante filtragem instantânea. |
| RNF de Segurança | Must | Preserva permissões RBAC/RLS e proteção contra injeção de conteúdo na interface. |
| RNF de Confiabilidade | Should | Garante continuidade operacional sob falhas temporárias de comunicação. |
| RNF de Usabilidade | Should | Mantém leitura limpa da tabela mesmo com múltiplas turmas por aluno e segundo filtro. |

## 9. Esclarecimentos

### Sessão 2026-11-28

- **Q:** Quais status de matrícula devem ser considerados ao exibir a turma em "Gerenciar Alunos"?
  **R:** Manter por padrão apenas matrículas ativas (mostrando `"Sem turma associada"` quando o aluno não tiver matrícula ativa) e adicionar um segundo filtro de status de matrícula (`Ativas` padrão, `Todas (com histórico)`, `Concluídas`, `Trancadas`, `Evadidas` e `Sem turma ativa`) para identificar quando o aluno já concluiu ou possui matrícula em outro status.
- **Q:** Qual formato e rótulo prefere para identificar cada turma na tabela?
  **R:** Rótulo `"Técnico"` / `"Curso Livre"` seguido do nome da turma (ex.: `Técnico: Enfermagem 2026` e `Curso Livre: Cuidador 2026`).
- **Q:** O campo de busca de "Gerenciar Alunos" deve filtrar também pelas turmas exibidas?
  **R:** Sim — buscar por nome, CPF, nome da turma ou `"Sem turma associada"`, atuando em conjunto com o filtro de status de matrícula.

## 10. Lacunas

Nenhuma lacuna pendente.

## 11. Histórico de alterações

| Data | Alteração | Autor |
|------|-----------|-------|
| 2026-11-28 | Versão inicial gerada por `/reversa-requirements` | reversa |
| 2026-11-28 | Esclarecimentos integrados por `/reversa-clarify` (3 dúvidas resolvidas; incluído filtro de status de matrícula RF-09/RN-08) | reversa |
