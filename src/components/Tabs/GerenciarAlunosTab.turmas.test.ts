import { describe, it, expect, vi, beforeEach } from 'vitest'
import { GerenciarAlunosTab } from './GerenciarAlunosTab'
import { CpfService } from '../../lib/cpf-service'
import type { VinculoTurmaAluno } from '../../types/domain'

vi.mock('../../lib/cpf-service', () => ({
  CpfService: {
    listarInconsistenciasCPF: vi.fn(),
  },
}))
vi.mock('../../lib/excel-service', () => ({
  ExcelService: { exportMultipleSheets: vi.fn() },
}))
vi.mock('../../lib/toast', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}))

describe('GerenciarAlunosTab — Identificação de Turmas e Filtro de Status', () => {
  const alunos = [
    { id: 'a1', nome_completo: 'Ana Técnica', email: 'ana@test.com', cpf: '111', bloqueio_financeiro: false },
    { id: 'a2', nome_completo: 'Bruno Livre', email: 'bruno@test.com', cpf: '222', bloqueio_financeiro: false },
    { id: 'a3', nome_completo: 'Carla Dupla', email: 'carla@test.com', cpf: '333', bloqueio_financeiro: false },
    { id: 'a4', nome_completo: 'Diego Sem Turma', email: 'diego@test.com', cpf: '444', bloqueio_financeiro: true },
    { id: 'a5', nome_completo: 'Elena Concluída', email: 'elena@test.com', cpf: '555', bloqueio_financeiro: false },
  ]

  const vinculosPorAluno: Record<string, VinculoTurmaAluno[]> = {
    a1: [
      {
        turma_id: 't1',
        turma_nome: 'Enfermagem 2026 - Noite',
        periodo: '2026.1',
        tipo_curso: 'tecnico',
        status_aluno: 'ativo',
      },
    ],
    a2: [
      {
        turma_id: 't2',
        turma_nome: 'Cuidador de Idosos 2026',
        periodo: '2026.1',
        tipo_curso: 'formacao',
        status_aluno: 'ativo',
      },
      {
        turma_id: 't3',
        turma_nome: 'Primeiros Socorros 2026',
        periodo: '2026.1',
        tipo_curso: 'formacao',
        status_aluno: 'ativo',
      },
    ],
    a3: [
      {
        turma_id: 't1',
        turma_nome: 'Enfermagem 2026 - Noite',
        periodo: '2026.1',
        tipo_curso: 'tecnico',
        status_aluno: 'ativo',
      },
      {
        turma_id: 't2',
        turma_nome: 'Cuidador de Idosos 2026',
        periodo: '2026.1',
        tipo_curso: 'formacao',
        status_aluno: 'ativo',
      },
    ],
    a5: [
      {
        turma_id: 't4',
        turma_nome: 'Radiologia 2025',
        periodo: '2025.1',
        tipo_curso: 'tecnico',
        status_aluno: 'concluido',
      },
    ],
  }

  beforeEach(() => {
    vi.clearAllMocks()
    document.body.innerHTML = ''
  })

  it('exibe Técnico, Curso Livre, ambos, múltiplos livres e Sem turma associada no modo padrão Ativas', () => {
    const tab = GerenciarAlunosTab({ alunos, turmas: [], vinculosPorAluno })
    document.body.appendChild(tab)

    const getTurmaCell = (id: string) =>
      tab.querySelector(`tr.aluno-row[data-aluno-id="${id}"] .ga-turmas-cell`)?.textContent || ''

    expect(getTurmaCell('a1')).toContain('Técnico: Enfermagem 2026 - Noite')
    expect(getTurmaCell('a1')).not.toContain('Sem turma associada')

    expect(getTurmaCell('a2')).toContain('Curso Livre: Cuidador de Idosos 2026')
    expect(getTurmaCell('a2')).toContain('Curso Livre: Primeiros Socorros 2026')

    expect(getTurmaCell('a3')).toContain('Técnico: Enfermagem 2026 - Noite')
    expect(getTurmaCell('a3')).toContain('Curso Livre: Cuidador de Idosos 2026')

    expect(getTurmaCell('a4')).toContain('Sem turma associada')
    // Elena só tem concluída; no filtro padrão Ativas aparece como Sem turma associada
    expect(getTurmaCell('a5')).toContain('Sem turma associada')
  })

  it('alterna o filtro de status para Concluídas, Todas (com histórico) e Sem turma ativa', () => {
    const tab = GerenciarAlunosTab({ alunos, turmas: [], vinculosPorAluno })
    document.body.appendChild(tab)

    const select = tab.querySelector('#filtro-status-matricula') as HTMLSelectElement
    const getVisibleIds = () =>
      Array.from(tab.querySelectorAll('tbody.ga-alunos-tbody tr.aluno-row'))
        .filter((r) => (r as HTMLElement).style.display !== 'none')
        .map((r) => r.getAttribute('data-aluno-id'))

    select.value = 'concluido'
    select.dispatchEvent(new Event('change'))
    expect(getVisibleIds()).toEqual(['a5'])
    expect(tab.querySelector('#ga-alunos-count')?.textContent).toBe('1 de 5 alunos')
    expect(
      tab.querySelector('tr.aluno-row[data-aluno-id="a5"] .ga-turmas-cell')?.textContent
    ).toContain('Técnico: Radiologia 2025 (Concluída)')

    select.value = 'todas'
    select.dispatchEvent(new Event('change'))
    expect(getVisibleIds()).toEqual(['a1', 'a2', 'a3', 'a4', 'a5'])
    expect(
      tab.querySelector('tr.aluno-row[data-aluno-id="a4"] .ga-turmas-cell')?.textContent
    ).toContain('Sem turma associada')
    expect(
      tab.querySelector('tr.aluno-row[data-aluno-id="a5"] .ga-turmas-cell')?.textContent
    ).toContain('Técnico: Radiologia 2025 (Concluída)')

    select.value = 'sem_turma_ativa'
    select.dispatchEvent(new Event('change'))
    expect(getVisibleIds()).toEqual(['a4', 'a5'])
  })

  it('busca por nome da turma, Sem turma associada e combina com filtro de status', () => {
    const tab = GerenciarAlunosTab({ alunos, turmas: [], vinculosPorAluno })
    document.body.appendChild(tab)

    const busca = tab.querySelector('#busca-aluno') as HTMLInputElement
    const select = tab.querySelector('#filtro-status-matricula') as HTMLSelectElement
    const getVisibleIds = () =>
      Array.from(tab.querySelectorAll('tbody.ga-alunos-tbody tr.aluno-row'))
        .filter((r) => (r as HTMLElement).style.display !== 'none')
        .map((r) => r.getAttribute('data-aluno-id'))

    busca.value = 'Cuidador'
    busca.dispatchEvent(new Event('input'))
    expect(getVisibleIds()).toEqual(['a2', 'a3'])

    busca.value = 'Sem turma associada'
    busca.dispatchEvent(new Event('input'))
    expect(getVisibleIds()).toEqual(['a4', 'a5'])

    busca.value = 'Radiologia'
    select.value = 'concluido'
    select.dispatchEvent(new Event('change'))
    expect(getVisibleIds()).toEqual(['a5'])

    busca.value = 'inexistente-xyz'
    busca.dispatchEvent(new Event('input'))
    expect(getVisibleIds()).toEqual([])
    const emptyRow = tab.querySelector('.ga-empty-row') as HTMLElement
    expect(emptyRow.style.display).toBe('')
  })

  it('degrada de forma segura quando matriculasErro é true sem confundir com Sem turma associada', () => {
    const tab = GerenciarAlunosTab({
      alunos: alunos.slice(0, 2),
      turmas: [],
      vinculosPorAluno: {},
      matriculasErro: true,
    })
    document.body.appendChild(tab)

    expect(tab.querySelector('.ga-erro-banner')?.textContent).toContain(
      'Não foi possível carregar os vínculos de turma'
    )
    const cells = Array.from(tab.querySelectorAll('.ga-turmas-cell')).map((c) => c.textContent || '')
    expect(cells.every((t) => t.includes('Turmas indisponíveis'))).toBe(true)
    expect(cells.some((t) => t.includes('Sem turma associada'))).toBe(false)
  })

  it('não interfere nas linhas da tabela de inconsistências de CPF ao buscar alunos', async () => {
    vi.mocked(CpfService.listarInconsistenciasCPF).mockResolvedValue({
      data: {
        semCpf: [{ id: 'p99', nome_completo: 'Zeca Sem CPF', email: 'zeca@test.com', perfil: 'aluno', cpf: null }],
        duplicados: [],
      },
      error: null,
    } as any)

    const tab = GerenciarAlunosTab({ alunos: alunos.slice(0, 1), turmas: [], vinculosPorAluno })
    document.body.appendChild(tab)

    ;(tab.querySelector('#btn-verificar-cpf') as HTMLButtonElement).click()
    await vi.waitFor(() => {
      expect(tab.querySelector('#painel-cpf-conteudo tbody tr')).not.toBeNull()
    })

    const busca = tab.querySelector('#busca-aluno') as HTMLInputElement
    busca.value = 'Ana'
    busca.dispatchEvent(new Event('input'))

    const cpfRow = tab.querySelector('#painel-cpf-conteudo tbody tr') as HTMLElement
    expect(cpfRow.style.display).not.toBe('none')
  })
})
