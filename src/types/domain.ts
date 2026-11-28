/**
 * Interfaces de Domínio - Sistema CSM
 * Substitui uso de "any" para melhor type safety
 */

import type { UserProfile, UserRole } from './index'

// =====================================================
// PERFIL / USUÁRIO
// =====================================================

export interface PerfilCompleto extends UserProfile {
  data_nascimento?: string | null
  genero?: string | null
  estado_civil?: string | null
  cidade_natal?: string | null
  nacionalidade?: string | null
  profissao?: string | null
  graduacao?: string | null
  data_conclusao_graduacao?: string | null
  rg?: string | null
  orgao_expedidor?: string | null
  data_expedicao_rg?: string | null
  whatsapp?: string | null
  bloqueio_financeiro?: boolean
  updated_at?: string
}

// =====================================================
// ENDEREÇO
// =====================================================

export interface Endereco {
  id?: string
  user_id?: string
  cep?: string
  bairro?: string
  logradouro?: string
  numero?: string
  complemento?: string
  cidade?: string
  uf?: string
  created_at?: string
}

// =====================================================
// CURSO
// =====================================================

export interface Curso {
  id: string
  nome: string
  descricao?: string | null
  tipo_curso?: 'tecnico' | 'formacao'
  ativo?: boolean
  created_at?: string
}

// =====================================================
// TURMA
// =====================================================

export interface Turma {
  id: string
  nome: string
  periodo: string
  status_ingresso?: 'aberta' | 'fechada'
  curso_id?: string | null
  created_at?: string
  cursos?: Curso
}

export interface TurmaCompleta extends Turma {
  curso_nome?: string
  total_alunos?: number
  disciplinas_count?: number
}

// =====================================================
// DISCIPLINA
// =====================================================

export interface Disciplina {
  id: string
  nome: string
  modulo?: string | null
  turma_id?: string | null
  professor_id?: string | null
  curso_id?: string | null
  created_at?: string
  turmas?: Pick<Turma, 'id' | 'nome' | 'periodo'>
  cursos?: Pick<Curso, 'id' | 'nome'>
}

export interface DisciplinaComProfessor extends Disciplina {
  professor?: Pick<UserProfile, 'id' | 'nome_completo' | 'email'>
}

// =====================================================
// MATRÍCULA
// =====================================================

export interface Matricula {
  id: string
  aluno_id: string
  turma_id: string
  status_aluno?: 'ativo' | 'trancado' | 'evadido' | 'concluido'
  created_at?: string
  turmas?: Pick<Turma, 'id' | 'nome' | 'periodo'>
  perfis?: Pick<UserProfile, 'id' | 'nome_completo' | 'email' | 'cpf'>
}

export interface MatriculaDetalhada extends Matricula {
  aluno?: UserProfile
  turma?: Turma
  curso?: Curso
}

// =====================================================
// BOLETIM / NOTAS
// =====================================================

export interface Boletim {
  id: string
  aluno_id: string
  disciplina: string
  disciplina_base_id?: string | null
  faltas?: number
  n1?: number | null
  n2?: number | null
  n3?: number | null
  rec?: number | null
  nota_estagio?: 'AP' | 'REP' | number | string | null
  estagio_parecer?: string | null
  status?: string | null
  versao?: number
  created_at?: string
  disciplinas_base?: { id: string; nome: string; modulo: string } | null
}

export interface NotaEstagioLoteItem {
  aluno_id: string
  disciplina_base_id: string
  nota: number | string
  estagio_parecer?: string | null
}

export interface NotaEstagioLotePayload {
  turma_id: string
  notas: NotaEstagioLoteItem[]
}


// =====================================================
// ATA DE RESULTADOS FINAIS
// =====================================================

export type AtaStatusAluno = 'ativo' | 'trancado' | 'evadido' | 'concluido'
export type AtaSituacaoComponente = 'Aprovado' | 'Reprovado' | 'Cursando'

export interface AtaComponenteResultado {
  disciplina_base_id: string | null
  nome: string
  modulo: string | null
  carga_horaria: number
  nota_final: number
  nota_final_texto: string
  faltas: number
  percentual_frequencia: number
  nota_estagio: string | null
  tem_estagio: boolean
  status: AtaSituacaoComponente
}

export interface AtaAlunoResultado {
  matricula_id: string
  aluno_id: string
  nome_completo: string
  status_aluno: AtaStatusAluno
  situacao_final: string
  frequencia_geral: number
  componentes: AtaComponenteResultado[]
}

export interface AtaResultadosData {
  turma_id: string
  turma_nome: string
  periodo: string
  ano_letivo: number
  curso_nome: string
  polo?: string | null
  alunos: AtaAlunoResultado[]
}

// =====================================================
// INDICADORES PEDAGÓGICOS DA TURMA
// =====================================================

export interface IndicadorDisciplina {
  disciplina_base_id: string
  nome: string
  modulo: string | null
  carga_horaria: number
  media: number | null
  maior: number | null
  menor: number | null
  presenca_media: number | null
  alunos_com_nota: number
  alunos_com_boletim: number
}

export interface IndicadoresPedagogicosTurma {
  turma_id: string
  turma_nome: string
  periodo: string
  tipo_curso: string | null
  total_alunos_ativos: number
  alunos_com_dados: number
  total_disciplinas: number
  media_geral: number | null
  media_maior: number | null
  media_menor: number | null
  presenca_geral: number | null
  presenca_maior: number | null
  presenca_menor: number | null
  disciplinas: IndicadorDisciplina[]
}

// =====================================================
// VÍNCULOS DE TURMAS DO ALUNO (GERENCIAR ALUNOS)
// =====================================================

export type ModalidadeTurma = 'tecnico' | 'formacao'

export type FiltroStatusMatricula =
  | 'ativo'
  | 'todas'
  | 'concluido'
  | 'trancado'
  | 'evadido'
  | 'sem_turma_ativa'

export interface VinculoTurmaAluno {
  turma_id: string
  turma_nome: string
  periodo?: string | null
  tipo_curso: ModalidadeTurma
  status_aluno: AtaStatusAluno
}

// =====================================================
// FREQUENCIA
// =====================================================

export interface Frequencia {
  id: string
  aula_id: string
  aluno_id: string
  ausente: boolean
  justificativa?: string | null
  created_at?: string
}

// =====================================================
// AULA
// =====================================================

export interface Aula {
  id: string
  disciplina_id: string
  turma_disciplina_id?: string | null
  professor_id?: string | null
  data: string
  conteudo: string
  created_at?: string
}

export interface AulaCompleta extends Aula {
  disciplina?: Pick<Disciplina, 'id' | 'nome'>
  professor?: Pick<UserProfile, 'id' | 'nome_completo'>
}

// =====================================================
// CERTIFICADOS
// =====================================================

export interface CertificadoModelo {
  id: string
  nome: string
  tipo_curso: 'tecnico' | 'formacao'
  logo_path?: string | null
  assinatura_path?: string | null
  ativo?: boolean
  created_at?: string
  updated_at?: string
}

export interface ConteudoProgramatico {
  id: string
  curso_id: string
  disciplina: string
  carga_horaria: number
  modulo?: string | null
  ordem?: number
  created_at?: string
}

export interface Certificado {
  id: string
  aluno_id: string
  curso_id: string
  data_conclusao: string
  carga_horaria: number
  codigo_autenticacao: string
  emitido_por: string
  emitido_em?: string
  template_id?: string | null
}

// =====================================================
// SOLICITAÇÕES DE DOCUMENTOS
// =====================================================

export interface Solicitacao {
  id: string
  user_id: string
  tipo: string
  status?: 'pendente' | 'concluido'
  criado_em?: string
  perfis?: Pick<UserProfile, 'id' | 'nome_completo' | 'email'>
}

// =====================================================
// RESULTADOS COMUNS
// =====================================================

export interface DbResult<T> {
  data: T | null
  error: { message: string; code?: string; details?: string } | null
}

export interface DbResultSingle<T> extends DbResult<T> {
  data: T | null
}

export interface DbResultList<T> extends DbResult<T[]> {
  data: T[] | null
  count?: number
}

// =====================================================
// VIEW MODELS (Retornos de Views)
// =====================================================

export interface DadosProfessorCompleto {
  perfil: PerfilCompleto
  endereco: Endereco | null
  disciplinas: Disciplina[]
  disciplinasError?: { message: string } | null
}

export interface AlunoComNotas {
  aluno_id: string
  aluno_nome: string
  nota?: Partial<Boletim>
}

export interface DadosAlunoCompleto {
  perfil: UserProfile
  endereco: Endereco | null
  responsaveis: unknown[]
  observacoes: unknown[]
  matricula: unknown | null
}

// =====================================================
// SERVICE RESULT TYPES
// =====================================================

export interface ServiceResult<T> {
  data: T | null
  error: { message: string } | null
}

export interface ServiceResultList<T> extends ServiceResult<T[]> {
  count?: number
}

export interface CreateTurmaResult {
  id: string
  nome: string
  periodo: string
}

export interface UpdateTurmaResult {
  id: string
  nome: string
  periodo: string
}

// =====================================================
// SERVICE RESPONSE TYPES (para uso em views)
// =====================================================

export interface GestaoTurmasResponse {
  turmas: { id: string; nome: string; periodo: string }[]
  turmasError?: { message: string }
  turmaData?: UpdateTurmaResult
  error?: { message: string }
}

export interface VinculacaoResponse {
  error?: { message: string }
}

export interface MatriculaResponse {
  id?: string
  status_aluno?: string
  error?: { message: string }
}

export interface DadosAlunoCompleto {
  perfil: UserProfile
  matriculas: MatriculaDetalhada[]
 boletim: Boletim[]
  endereco: Endereco | null
}

// =====================================================
// FILTROS DE CONSULTA
// =====================================================

export interface FiltroAluno {
  nome?: string
  cpf?: string
  turma_id?: string
  status?: string
  curso_id?: string
}

export interface FiltroTurma {
  periodo?: string
  curso_id?: string
  status?: string
}

export interface FiltroDisciplina {
  modulo?: string
  turma_id?: string
  professor_id?: string
}

// =====================================================
// VALidaÇÕES
// =====================================================

export const GENERO_OPCOES = [
  { value: 'masculino', label: 'Masculino' },
  { value: 'feminino', label: 'Feminino' },
  { value: 'outro', label: 'Outro' },
  { value: 'prefiro_nao_informar', label: 'Prefiro não informar' },
] as const

export const ESTADO_CIVIL_OPCOES = [
  { value: 'solteiro', label: 'Solteiro(a)' },
  { value: 'casado', label: 'Casado(a)' },
  { value: 'divorciado', label: 'Divorciado(a)' },
  { value: 'viuvo', label: 'Viúvo(a)' },
  { value: 'uniao_estavel', label: 'União Estável' },
] as const

export const STATUS_ALUNO_OPCOES = [
  { value: 'ativo', label: 'Ativo' },
  { value: 'trancado', label: 'Trancado' },
  { value: 'evadido', label: 'Evadido' },
  { value: 'concluido', label: 'Concluído' },
] as const

export const PERFIL_LABELS: Record<UserRole, string> = {
  admin: 'Administrador',
  master_admin: 'Gestor do Sistema',
  secretaria: 'Secretaria',
  coordenacao: 'Coordenação',
  financeiro: 'Financeiro',
  professor: 'Professor',
  aluno: 'Aluno',
}