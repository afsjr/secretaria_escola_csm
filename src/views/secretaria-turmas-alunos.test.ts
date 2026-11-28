import { describe, it, expect, vi, beforeEach } from 'vitest'
import { SecretariaView } from './secretaria'
import { AcademicService } from '../lib/academic-service'
import { AdminService } from '../lib/admin-service'

vi.mock('../lib/supabase', () => ({
  supabase: {
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockResolvedValue({ data: [], error: null }),
    }),
  },
}))
vi.mock('../lib/documents-service', () => ({
  DocumentsService: { getAllOpenRequests: vi.fn().mockResolvedValue({ data: [], error: null }) },
}))
vi.mock('../lib/admin-service', () => ({
  AdminService: { listAlunos: vi.fn() },
}))
vi.mock('../lib/professor-service', () => ({
  ProfessorService: { getProfessores: vi.fn().mockResolvedValue({ data: [], error: null }) },
}))
vi.mock('../lib/course-service', () => ({
  CourseService: { getCursos: vi.fn().mockResolvedValue({ data: [], error: null }) },
}))
vi.mock('../lib/academic-service', () => ({
  AcademicService: {
    getTurmas: vi.fn().mockResolvedValue({ data: [], error: null }),
    getVinculosTurmasPorAlunos: vi.fn(),
  },
}))
vi.mock('../components/RequestTable', () => ({
  RequestTableComponent: vi.fn().mockResolvedValue(document.createElement('div')),
}))
vi.mock('../components/Tabs/OverviewTab', () => ({
  OverviewTab: vi.fn().mockReturnValue(document.createElement('div')),
}))
vi.mock('../components/Tabs/NotasEstagioTab', () => ({
  NotasEstagioTab: vi.fn().mockReturnValue(document.createElement('div')),
}))
vi.mock('../components/Tabs/CadastroAlunoTab', () => ({
  CadastroAlunoTab: vi.fn().mockReturnValue(document.createElement('div')),
}))
vi.mock('../components/Tabs/CadastroProfessorTab', () => ({
  CadastroProfessorTab: vi.fn().mockReturnValue(document.createElement('div')),
}))
vi.mock('../components/Tabs/GerenciarProfessoresTab', () => ({
  GerenciarProfessoresTab: vi.fn().mockReturnValue(document.createElement('div')),
}))
vi.mock('../components/Tabs/GerenciarCursosTab', () => ({
  GerenciarCursosTab: vi.fn().mockReturnValue(document.createElement('div')),
}))
vi.mock('../components/Tabs/GerenciarCertificadosTab', () => ({
  GerenciarCertificadosTab: vi.fn().mockReturnValue(document.createElement('div')),
}))
vi.mock('../components/Tabs/DiarioClasseTab', () => ({
  DiarioClasseTab: vi.fn().mockReturnValue(document.createElement('div')),
}))
vi.mock('../components/Tabs/DocumentosTab', () => ({
  DocumentosTab: vi.fn().mockReturnValue(document.createElement('div')),
}))

describe('SecretariaView — Integração de turmas em Gerenciar Alunos', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('não dispara consulta de matrículas quando não há alunos cadastrados', async () => {
    vi.mocked(AdminService.listAlunos).mockResolvedValue({ data: [], error: null } as any)

    const view = await SecretariaView({ id: 'sec-1', perfil: 'secretaria' })
    expect(AcademicService.getVinculosTurmasPorAlunos).not.toHaveBeenCalled()
    expect(view.querySelector('#tab-gerenciar')).not.toBeNull()
  })

  it('carrega vínculos em lote único e exibe turmas de Técnico, Curso Livre e Sem turma associada', async () => {
    vi.mocked(AdminService.listAlunos).mockResolvedValue({
      data: [
        { id: 'a1', nome_completo: 'Maria', email: 'maria@test.com', cpf: '111', bloqueio_financeiro: false },
        { id: 'a2', nome_completo: 'José', email: 'jose@test.com', cpf: '222', bloqueio_financeiro: false },
      ],
      error: null,
    } as any)

    vi.mocked(AcademicService.getVinculosTurmasPorAlunos).mockResolvedValue({
      data: {
        a1: [
          {
            turma_id: 't1',
            turma_nome: 'Enfermagem 2026',
            periodo: '2026.1',
            tipo_curso: 'tecnico',
            status_aluno: 'ativo',
          },
          {
            turma_id: 't2',
            turma_nome: 'Cuidador 2026',
            periodo: '2026.1',
            tipo_curso: 'formacao',
            status_aluno: 'ativo',
          },
        ],
      },
      error: null,
    })

    const view = await SecretariaView({ id: 'sec-1', perfil: 'secretaria' })

    expect(AcademicService.getVinculosTurmasPorAlunos).toHaveBeenCalledTimes(1)
    expect(AcademicService.getVinculosTurmasPorAlunos).toHaveBeenCalledWith(['a1', 'a2'])

    const cellA1 = view.querySelector('tr.aluno-row[data-aluno-id="a1"] .ga-turmas-cell')?.textContent || ''
    const cellA2 = view.querySelector('tr.aluno-row[data-aluno-id="a2"] .ga-turmas-cell')?.textContent || ''
    expect(cellA1).toContain('Técnico: Enfermagem 2026')
    expect(cellA1).toContain('Curso Livre: Cuidador 2026')
    expect(cellA2).toContain('Sem turma associada')
  })

  it('degrada com segurança quando getVinculosTurmasPorAlunos falha sem quebrar a listagem', async () => {
    vi.mocked(AdminService.listAlunos).mockResolvedValue({
      data: [
        { id: 'a1', nome_completo: 'Maria', email: 'maria@test.com', cpf: '111', bloqueio_financeiro: false },
      ],
      error: null,
    } as any)
    vi.mocked(AcademicService.getVinculosTurmasPorAlunos).mockResolvedValue({
      data: null,
      error: { message: 'Falha de rede' },
    })

    const view = await SecretariaView({ id: 'sec-1', perfil: 'secretaria' })

    expect(view.querySelector('.ga-erro-banner')).not.toBeNull()
    expect(view.querySelector('tr.aluno-row[data-aluno-id="a1"]')?.textContent).toContain('Maria')
    expect(view.querySelector('tr.aluno-row[data-aluno-id="a1"] .ga-turmas-cell')?.textContent).toContain(
      'Turmas indisponíveis'
    )
  })
})
