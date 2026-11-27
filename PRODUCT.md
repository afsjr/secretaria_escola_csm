# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary users — Secretaria Escolar e Coordenação Pedagógica:** operam a rotina administrativa e acadêmica do Colégio Santa Mônica (CSM) majoritariamente em desktop. Gerenciam cadastros de alunos e professores, cursos, matrizes curriculares, turmas, matrículas, solicitações de documentos, diário de classe, indicadores pedagógicos e emissão de documentos oficiais.
- **Primary users — Professores:** acessam o sistema em uso misto (desktop e celular) para consultar suas turmas e alunos, registrar aulas ministradas e lançar notas (incluindo estágio supervisionado e recuperação) sob controle de concorrência.
- **Secondary users — Financeiro:** controlam adimplência e bloqueios financeiros integrados às rotinas escolares.
- **Secondary users — Alunos:** acessam principalmente pelo celular ou desktop em modo somente-leitura para acompanhar o próprio boletim, consultar a matriz curricular e solicitar/acompanhar documentos.
- **Secondary users — Administração (`admin` e `master_admin`):** supervisionam auditoria, gestão global de acessos e, no caso de `master_admin`, configurações institucionais.

## Product Purpose

O Sistema de Gestão Escolar (SGE) da Secretaria CSM centraliza a operação acadêmica, documental e administrativa dos cursos técnicos e de formação do Colégio Santa Mônica em uma aplicação web própria.

Sucesso significa que a secretaria emite documentos oficiais com integridade acadêmica garantida, professores lançam notas e aulas com rapidez e sem conflito de edição, bloqueios financeiros e regras de aprovação são aplicados automaticamente, e cada perfil enxerga exatamente o que precisa para concluir sua tarefa sem atrito.

## Positioning

Um SGE construído sob medida para a realidade do ensino técnico e de formação do Colégio Santa Mônica:

- **Regras acadêmicas nativas da instituição:** suporta simultaneamente cursos técnicos (avaliação numérica de 0 a 10 + estágio supervisionado) e cursos de formação (conceitos A/B/C), integrados ao controle de bloqueio financeiro e à regra de matrícula única ativa.
- **Emissão oficial padronizada com validação de conclusão:** gera Certificados (frente e verso com conteúdo programático e hash de autenticidade SHA-256), Atas de Resultados Finais, Históricos e Boletins em PDF apenas quando os requisitos acadêmicos são cumpridos.
- **Operação enxuta e soberana:** elimina o custo recorrente por aluno e o excesso de módulos de ERPs escolares genéricos, mantendo evolução direta conforme os processos da escola.
- **Segurança e rastreabilidade por papel:** sete perfis hierárquicos (`master_admin`, `admin`, `secretaria`, `coordenacao`, `financeiro`, `professor`, `aluno`) protegidos por RLS no banco, Edge Functions administrativas e log de auditoria.

## Operating Context

- **Uso misto real:** Secretaria e Coordenação trabalham em sessões contínuas no desktop, lidando com tabelas densas, filtros e emissão em lote de PDFs; Professores e Alunos acessam frequentemente pelo celular para lançamentos rápidos, registros de aula e consultas.
- **Rotinas centrais:** fechamento de notas e médias (`src/lib/grades-utils.ts` como fonte única), verificação de inconsistências de CPF, acompanhamento de solicitações de documentos com notificações no topo, análise de indicadores pedagógicos por turma e impressão/exportação de documentos oficiais.
- **Capacitação integrada:** novos membros da equipe e usuários recorrem ao material de treinamento embutido (`public/apresentacao_treinamento.html`) e aos manuais em `docs/`.

## Capabilities and Constraints

- **Fluxos confirmados:** autenticação com rate limiting e timeout de inatividade (30 minutos, com exceção para fluxo de recuperação de senha); troca forçada de senha após reset administrativo; cadastro e gestão de cursos, matriz curricular, turmas, matrículas, professores e alunos; lançamento de notas com optimistic locking (campo `versao`); lançamento separado de notas de estágio; diário de classe / registro de aulas; solicitações de documentos com notificações em tempo real no header; gestão financeira (bloqueios); indicadores pedagógicos de turma; painel de auditoria; emissão de PDFs (Certificados, Ata de Resultados Finais, Histórico, Boletim) e exportação em planilhas.
- **Restrições técnicas e de segurança:** aplicação web SPA em TypeScript + Vite com backend Supabase (Auth, PostgreSQL com RLS e Edge Functions); sanitização obrigatória contra XSS (`escapeHTML`) em todo conteúdo vindo do banco; validação com Zod (CPF brasileiro, e-mail, notas 0–10, senhas com mínimo de 8 caracteres contendo letras e números); proibição de escalada de privilégios em atualizações de perfil; política de privacidade sem versionamento de dados pessoais (PII) no repositório.
- **Terminologia do domínio:** *SGE* (Sistema de Gestão Escolar), *CSM* (Colégio Santa Mônica — CSM Técnico), *Matrícula* (vínculo ativo aluno–turma; apenas uma ativa por aluno), *Oferta* (vínculo turma–disciplina–professor), *Disciplina Base* (catálogo do curso), *Boletim*, *Estágio* (disciplina com nota separada), *Turma Fechada* (sem novos ingressos), *Bloqueio Financeiro*.
- **Lacunas e pontos em aberto registrados no projeto:** controle de frequência ainda simplificado (sem tabela dedicada de presença completa); documentação da RPC `aluno_eh_menor`; indicadores financeiros detalhados no dashboard ainda pendentes de implementação.

## Brand Commitments

- **Nome institucional oficial:** Colégio Santa Mônica — CSM (Secretaria CSM / CSM Técnico). Nomes antigos presentes em documentos legados gerados automaticamente (como "Centro de Saúde Monteiro" ou "Centro de Serviços Múltiplos") são obsoletos e não devem ser reproduzidos.
- **Ativo institucional vinculante:** logotipo oficial em `public/logo.png`, exibido na autenticação, navegação e documentos emitidos.
- **Tom e postura:** institucional, claro, direto e operacional, voltado à equipe escolar e aos alunos em português do Brasil (`pt-BR`).
- **Apoio ao usuário:** acesso direto ao material de treinamento institucional preservado nos pontos de entrada e navegação.

## Evidence on Hand

- **Ativos reais:** logotipo oficial (`public/logo.png`) e apresentação interativa de treinamento (`public/apresentacao_treinamento.html`).
- **Documentação interna:** manual de excelência (`CSM_STANDARD_SKILL.md`), manual do usuário (`docs/MANUAL.md`), guia rápido (`docs/GUIA_RAPIDO.md`), matriz de permissões (`_reversa_sdd/permissions.md`) e especificações de domínio/arquitetura (`_reversa_sdd/`).
- **Ausências explícitas (não fabricar):** não há depoimentos públicos, estudos de caso externos, métricas comerciais de marketing ou promessas de SLA/certificação externa; futuros trabalhos não devem inventar números, clientes ou credenciais.

## Product Principles

1. **Precisão operacional acima de ornamento:** fluxos de secretaria, lançamento de notas e emissão de documentos precisam ser legíveis, previsíveis e resistentes a erro humano sob carga real de trabalho.
2. **Fonte única de verdade para regras acadêmicas:** cálculos de média, aprovação, elegibilidade de estágio e validação de conclusão devem refletir exatamente a mesma regra na interface, nos alertas e nos PDFs oficiais.
3. **Respeito rigoroso a papéis e integridade de dados:** cada perfil vê e executa apenas o que lhe compete, com proteção contra sobrescrita concorrente, bloqueios proativos e zero exposição indevida de dados pessoais.
4. **Eficiência real no desktop e no celular:** telas de gestão densa funcionam com fluidez em monitores de secretaria, enquanto ações frequentes de professores e alunos permanecem plenamente utilizáveis em telas móveis.

## Accessibility & Inclusion

- Conformidade visada com **WCAG 2.2 AA** já estabelecida no código: indicadores claros de foco por teclado (`:focus-visible`), skip link para o conteúdo principal, contraste mínimo AA em textos primários e secundários, atributos ARIA em estados interativos/erros e suporte nativo a modo claro e modo escuro.
- Idioma exclusivo: português do Brasil (`pt-BR`), respeitando formatação brasileira de datas, CPF e documentos escolares.
