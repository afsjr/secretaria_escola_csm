import { escapeHTML } from './security'
import type {
  AtaStatusAluno,
  FiltroStatusMatricula,
  ModalidadeTurma,
  VinculoTurmaAluno,
} from '../types/domain'

const STATUS_VALIDOS: ReadonlySet<string> = new Set([
  'ativo',
  'trancado',
  'evadido',
  'concluido',
])

const STATUS_ORDEM: Record<AtaStatusAluno, number> = {
  ativo: 0,
  concluido: 1,
  trancado: 2,
  evadido: 3,
}

export const FILTRO_STATUS_MATRICULA_OPCOES: ReadonlyArray<{
  value: FiltroStatusMatricula
  label: string
}> = [
  { value: 'ativo', label: 'Matrículas: Ativas' },
  { value: 'todas', label: 'Matrículas: Todas (com histórico)' },
  { value: 'concluido', label: 'Matrículas: Concluídas' },
  { value: 'trancado', label: 'Matrículas: Trancadas' },
  { value: 'evadido', label: 'Matrículas: Evadidas' },
  { value: 'sem_turma_ativa', label: 'Sem turma ativa' },
]

export function normalizarModalidadeTurma(tipoCurso?: string | null): ModalidadeTurma {
  return tipoCurso === 'formacao' ? 'formacao' : 'tecnico'
}

export function normalizarStatusMatricula(status?: string | null): AtaStatusAluno {
  if (status && STATUS_VALIDOS.has(status)) {
    return status as AtaStatusAluno
  }
  return 'ativo'
}

export function formatarRotuloModalidade(tipo: ModalidadeTurma): string {
  return tipo === 'formacao' ? 'Curso Livre' : 'Técnico'
}

export function formatarStatusMatricula(status: AtaStatusAluno): string {
  switch (status) {
    case 'ativo':
      return 'Ativa'
    case 'concluido':
      return 'Concluída'
    case 'trancado':
      return 'Trancada'
    case 'evadido':
      return 'Evadida'
  }
}

export function ordenarVinculosTurma(vinculos: VinculoTurmaAluno[]): VinculoTurmaAluno[] {
  return [...vinculos].sort((a, b) => {
    const modalidadeA = a.tipo_curso === 'tecnico' ? 0 : 1
    const modalidadeB = b.tipo_curso === 'tecnico' ? 0 : 1
    if (modalidadeA !== modalidadeB) return modalidadeA - modalidadeB

    const statusA = STATUS_ORDEM[a.status_aluno] ?? 99
    const statusB = STATUS_ORDEM[b.status_aluno] ?? 99
    if (statusA !== statusB) return statusA - statusB

    return a.turma_nome.localeCompare(b.turma_nome, 'pt-BR')
  })
}

export function filtrarVinculosParaExibicao(
  vinculos: VinculoTurmaAluno[],
  filtro: FiltroStatusMatricula
): VinculoTurmaAluno[] {
  switch (filtro) {
    case 'ativo':
      return vinculos.filter((v) => v.status_aluno === 'ativo')
    case 'todas':
      return vinculos
    case 'concluido':
      return vinculos.filter((v) => v.status_aluno === 'concluido')
    case 'trancado':
      return vinculos.filter((v) => v.status_aluno === 'trancado')
    case 'evadido':
      return vinculos.filter((v) => v.status_aluno === 'evadido')
    case 'sem_turma_ativa':
      return []
  }
}

export function alunoCorrespondeFiltroStatus(
  vinculos: VinculoTurmaAluno[],
  filtro: FiltroStatusMatricula
): boolean {
  switch (filtro) {
    case 'ativo':
    case 'todas':
      return true
    case 'concluido':
      return vinculos.some((v) => v.status_aluno === 'concluido')
    case 'trancado':
      return vinculos.some((v) => v.status_aluno === 'trancado')
    case 'evadido':
      return vinculos.some((v) => v.status_aluno === 'evadido')
    case 'sem_turma_ativa':
      return !vinculos.some((v) => v.status_aluno === 'ativo')
  }
}

export function formatarTextoTurma(
  vinculo: VinculoTurmaAluno,
  mostrarStatusNaoAtivo: boolean
): string {
  const base = `${formatarRotuloModalidade(vinculo.tipo_curso)}: ${vinculo.turma_nome}`
  if (mostrarStatusNaoAtivo && vinculo.status_aluno !== 'ativo') {
    return `${base} (${formatarStatusMatricula(vinculo.status_aluno)})`
  }
  return base
}

export function renderCelulaTurmasAluno(
  vinculos: VinculoTurmaAluno[] | undefined,
  filtro: FiltroStatusMatricula,
  matriculasErro = false
): string {
  if (matriculasErro) {
    return `<div class="ga-turmas-list"><span class="ga-turma-badge ga-turma-badge--erro"><span class="ga-turma-dot" aria-hidden="true"></span>Turmas indisponíveis</span></div>`
  }

  const lista = ordenarVinculosTurma(filtrarVinculosParaExibicao(vinculos || [], filtro))
  if (lista.length === 0) {
    return `<div class="ga-turmas-list"><span class="ga-turma-badge ga-turma-badge--vazio">Sem turma associada</span></div>`
  }

  const mostrarStatusNaoAtivo = filtro !== 'ativo'
  const badges = lista
    .map((v) => {
      const texto = formatarTextoTurma(v, mostrarStatusNaoAtivo)
      const statusClass = v.status_aluno !== 'ativo' ? ' ga-turma-badge--historico' : ''
      return `<span class="ga-turma-badge ga-turma-badge--${v.tipo_curso}${statusClass}" title="${escapeHTML(texto)}"><span class="ga-turma-dot" aria-hidden="true"></span><span class="ga-turma-text">${escapeHTML(texto)}</span></span>`
    })
    .join('')

  return `<div class="ga-turmas-list">${badges}</div>`
}
