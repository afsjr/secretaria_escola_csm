import { describe, it, expect, vi, beforeEach } from 'vitest'
import { AcademicService } from './academic-service'
import { supabase } from './supabase'

vi.mock('./supabase', () => ({
  supabase: {
    from: vi.fn(),
  },
}))

describe('AcademicService.getVinculosTurmasPorAlunos', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('retorna mapa vazio sem disparar consultas quando alunoIds está vazio', async () => {
    const result = await AcademicService.getVinculosTurmasPorAlunos([])
    expect(result).toEqual({ data: {}, error: null })
    expect(supabase.from).not.toHaveBeenCalled()
  })

  it('consulta em lote único (sem N+1), normaliza objeto/array, tipo nulo e ordena técnico antes de curso livre', async () => {
    const inMock = vi.fn().mockResolvedValue({
      data: [
        {
          aluno_id: 'a1',
          turma_id: 't-livre',
          status_aluno: 'ativo',
          turmas: [{ id: 't-livre', nome: 'Cuidador 2026', periodo: '2026.1', cursos: [{ tipo_curso: 'formacao' }] }],
        },
        {
          aluno_id: 'a1',
          turma_id: 't-tec',
          status_aluno: 'ativo',
          turmas: { id: 't-tec', nome: 'Enfermagem 2026', periodo: '2026.1', cursos: { tipo_curso: 'tecnico' } },
        },
        {
          aluno_id: 'a1',
          turma_id: 't-tec',
          status_aluno: 'ativo',
          turmas: { id: 't-tec', nome: 'Enfermagem 2026', periodo: '2026.1', cursos: { tipo_curso: 'tecnico' } },
        },
        {
          aluno_id: 'a2',
          turma_id: 't-legado',
          status_aluno: 'concluido',
          turmas: { id: 't-legado', nome: 'Radiologia 2024', periodo: '2024.1', cursos: { tipo_curso: null } },
        },
        {
          aluno_id: 'a3',
          turma_id: 't-orfa',
          status_aluno: 'ativo',
          turmas: null,
        },
      ],
      error: null,
    })
    const selectMock = vi.fn().mockReturnValue({ in: inMock })
    vi.mocked(supabase.from).mockReturnValue({ select: selectMock } as any)

    const result = await AcademicService.getVinculosTurmasPorAlunos(['a1', 'a2', 'a3', 'a1'])

    expect(supabase.from).toHaveBeenCalledTimes(1)
    expect(supabase.from).toHaveBeenCalledWith('matriculas')
    expect(inMock).toHaveBeenCalledWith('aluno_id', ['a1', 'a2', 'a3'])
    expect(result.error).toBeNull()
    expect(result.data).toEqual({
      a1: [
        {
          turma_id: 't-tec',
          turma_nome: 'Enfermagem 2026',
          periodo: '2026.1',
          tipo_curso: 'tecnico',
          status_aluno: 'ativo',
        },
        {
          turma_id: 't-livre',
          turma_nome: 'Cuidador 2026',
          periodo: '2026.1',
          tipo_curso: 'formacao',
          status_aluno: 'ativo',
        },
      ],
      a2: [
        {
          turma_id: 't-legado',
          turma_nome: 'Radiologia 2024',
          periodo: '2024.1',
          tipo_curso: 'tecnico',
          status_aluno: 'concluido',
        },
      ],
    })
  })

  it('divide em chunks de até 200 IDs quando a lista excede 200 alunos', async () => {
    const inMock = vi.fn().mockResolvedValue({ data: [], error: null })
    const selectMock = vi.fn().mockReturnValue({ in: inMock })
    vi.mocked(supabase.from).mockReturnValue({ select: selectMock } as any)

    const ids = Array.from({ length: 250 }, (_, i) => `aluno-${i + 1}`)
    const result = await AcademicService.getVinculosTurmasPorAlunos(ids)

    expect(result.error).toBeNull()
    expect(supabase.from).toHaveBeenCalledTimes(2)
    expect(inMock.mock.calls[0][1]).toHaveLength(200)
    expect(inMock.mock.calls[1][1]).toHaveLength(50)
  })

  it('propaga erro quando a consulta de matrículas falha', async () => {
    const erro = { message: 'timeout na consulta' }
    const inMock = vi.fn().mockResolvedValue({ data: null, error: erro })
    const selectMock = vi.fn().mockReturnValue({ in: inMock })
    vi.mocked(supabase.from).mockReturnValue({ select: selectMock } as any)

    const result = await AcademicService.getVinculosTurmasPorAlunos(['a1'])

    expect(result.data).toBeNull()
    expect(result.error).toEqual(erro)
  })
})
