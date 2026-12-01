import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { ProfessorTurmasView } from './professor-turmas'

const {
  mockFrom,
  mockGetAlunosDaTurma,
  mockGetDisciplinasDoProfessor,
  mockSalvarNotasEmLote,
  mockSalvarFrequencia,
} = vi.hoisted(() => ({
  mockFrom: vi.fn(),
  mockGetAlunosDaTurma: vi.fn(),
  mockGetDisciplinasDoProfessor: vi.fn(),
  mockSalvarNotasEmLote: vi.fn(),
  mockSalvarFrequencia: vi.fn(),
}))

vi.mock('../lib/supabase', () => ({
  supabase: { from: mockFrom },
}))

vi.mock('../lib/academic-service', () => ({
  AcademicService: { getAlunosDaTurma: mockGetAlunosDaTurma },
}))

vi.mock('../lib/professor-service', () => ({
  ProfessorService: {
    getDisciplinasDoProfessor: mockGetDisciplinasDoProfessor,
    salvarNotasEmLote: mockSalvarNotasEmLote,
    salvarFrequencia: mockSalvarFrequencia,
  },
}))

vi.mock('../lib/toast', () => ({
  toast: { error: vi.fn(), success: vi.fn() },
}))

vi.mock('../lib/pdf-service', () => ({
  PDFService: {
    generateRelatorioNotasDisciplinaPDF: vi.fn(),
    downloadPDF: vi.fn(),
  },
}))

function criarOferta(
  ofertaId: string,
  turmaId: string,
  turmaNome: string,
  discBaseId: string,
  discNome: string,
) {
  return {
    id: ofertaId,
    turmas: {
      id: turmaId,
      nome: turmaNome,
      periodo: 'Noite',
      cursos: { nome: 'Técnico em Enfermagem' },
    },
    disciplinas_base: {
      id: discBaseId,
      nome: discNome,
      modulo: 'I Módulo',
    },
  }
}

function configurarSupabase(boletimRows: any[] = []) {
  mockFrom.mockImplementation((table: string) => {
    if (table === 'boletim') {
      return {
        select: () => ({
          in: () => ({
            eq: () => Promise.resolve({ data: boletimRows }),
          }),
        }),
      }
    }
    if (table === 'aulas') {
      return {
        select: () => ({
          eq: () => ({
            eq: () => ({
              maybeSingle: () => Promise.resolve({ data: null }),
            }),
          }),
        }),
      }
    }
    return {
      select: () => ({
        eq: () => Promise.resolve({ data: [] }),
      }),
    }
  })
}

const profile = {
  id: 'prof-1',
  nome_completo: 'Prof. Teste',
  perfil: 'professor',
} as any

beforeEach(() => {
  vi.clearAllMocks()
  configurarSupabase([])
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('ProfessorTurmasView - caracterizacao de saida (OPP-20261030-OFZQ)', () => {
  it('renderiza ativos na ordem recebida, marca matricula tardia e exclui trancados em notas e frequencia', async () => {
    const ofertas = [1, 2, 3, 4, 5].map((n) =>
      criarOferta(`td-${n}`, 'turma-1', 'Turma 1', `db-${n}`, `Disciplina ${n}`),
    )
    mockGetDisciplinasDoProfessor.mockResolvedValue({ data: ofertas, error: null })
    mockGetAlunosDaTurma.mockResolvedValue({
      data: [
        { id: 'm1', status_aluno: 'ativo', perfis: { id: 'a1', nome_completo: 'Ana' } },
        { id: 'm2', status_aluno: 'ativo', perfis: { id: 'a2', nome_completo: 'Bruno' } },
        { id: 'm3', status_aluno: 'trancado', perfis: { id: 'a3', nome_completo: 'Carlos' } },
      ],
      error: null,
    })
    configurarSupabase([
      { aluno_id: 'a1', disciplina: 'Disciplina', versao: 1, faltas: 0, n1: 8, n2: 8, n3: 8, rec: 0, status: null },
      { aluno_id: 'a2', disciplina: 'Disciplina', versao: 1, faltas: 0, n1: 0, n2: 0, n3: 0, rec: 0, status: 'pendente' },
    ])

    const view = await ProfessorTurmasView(profile)

    await vi.waitFor(() => {
      const tbodies = Array.from(view.querySelectorAll('.notas-tbody'))
      expect(tbodies).toHaveLength(5)
      tbodies.forEach((tb) => {
        expect(tb.textContent).toContain('Ana')
        expect(tb.textContent).toContain('Bruno')
      })
      const freqList = view.querySelector('.frequencia-list[data-turma-id="turma-1"]') as HTMLElement
      expect(freqList.textContent).toContain('Ana')
      expect(freqList.textContent).toContain('Bruno')
    })

    view.querySelectorAll('.notas-tbody').forEach((tb) => {
      const nomes = Array.from(tb.querySelectorAll('.aluno-nome')).map((el) => el.textContent || '')
      expect(nomes).toHaveLength(2)
      expect(nomes[0]).toContain('Ana')
      expect(nomes[1]).toContain('Bruno')
      expect(nomes[1].toLowerCase()).toContain('matrícula tardia')
      expect(tb.innerHTML).not.toContain('Carlos')
    })

    const freqList = view.querySelector('.frequencia-list[data-turma-id="turma-1"]') as HTMLElement
    const nomesFreq = Array.from(freqList.querySelectorAll('.pt-freq-nome')).map((el) => el.textContent?.trim())
    expect(nomesFreq).toEqual(['Ana', 'Bruno'])
    expect(freqList.innerHTML).not.toContain('Carlos')
  }, 15000)

  it('isola alunos por turma quando o professor possui multiplas turmas', async () => {
    const ofertas = [
      criarOferta('tda-1', 'turma-a', 'Turma A', 'dba-1', 'Anatomia'),
      criarOferta('tda-2', 'turma-a', 'Turma A', 'dba-2', 'Fisiologia'),
      criarOferta('tda-3', 'turma-a', 'Turma A', 'dba-3', 'Microbiologia'),
      criarOferta('tdb-1', 'turma-b', 'Turma B', 'dbb-1', 'Farmacologia'),
      criarOferta('tdb-2', 'turma-b', 'Turma B', 'dbb-2', 'Semiologia'),
    ]
    mockGetDisciplinasDoProfessor.mockResolvedValue({ data: ofertas, error: null })
    mockGetAlunosDaTurma.mockImplementation(async (turmaId: string) => {
      if (turmaId === 'turma-a') {
        return {
          data: [{ id: 'ma1', status_aluno: 'ativo', perfis: { id: 'aa1', nome_completo: 'Alice' } }],
          error: null,
        }
      }
      return {
        data: [{ id: 'mb1', status_aluno: 'ativo', perfis: { id: 'ab1', nome_completo: 'Beto' } }],
        error: null,
      }
    })

    const view = await ProfessorTurmasView(profile)

    await vi.waitFor(() => {
      expect(view.querySelector('.notas-tbody[data-disciplina-id="tda-1"]')?.textContent).toContain('Alice')
      expect(view.querySelector('.notas-tbody[data-disciplina-id="tda-2"]')?.textContent).toContain('Alice')
      expect(view.querySelector('.notas-tbody[data-disciplina-id="tda-3"]')?.textContent).toContain('Alice')
      expect(view.querySelector('.notas-tbody[data-disciplina-id="tdb-1"]')?.textContent).toContain('Beto')
      expect(view.querySelector('.notas-tbody[data-disciplina-id="tdb-2"]')?.textContent).toContain('Beto')
      expect(view.querySelector('.frequencia-list[data-turma-id="turma-a"]')?.textContent).toContain('Alice')
      expect(view.querySelector('.frequencia-list[data-turma-id="turma-b"]')?.textContent).toContain('Beto')
    })

    ;['tda-1', 'tda-2', 'tda-3'].forEach((id) => {
      const tb = view.querySelector(`.notas-tbody[data-disciplina-id="${id}"]`) as HTMLElement
      expect(tb.textContent).toContain('Alice')
      expect(tb.textContent).not.toContain('Beto')
    })
    ;['tdb-1', 'tdb-2'].forEach((id) => {
      const tb = view.querySelector(`.notas-tbody[data-disciplina-id="${id}"]`) as HTMLElement
      expect(tb.textContent).toContain('Beto')
      expect(tb.textContent).not.toContain('Alice')
    })
    expect(view.querySelector('.frequencia-list[data-turma-id="turma-a"]')?.textContent).not.toContain('Beto')
    expect(view.querySelector('.frequencia-list[data-turma-id="turma-b"]')?.textContent).not.toContain('Alice')
  })

  it('mantem saida para lista vazia de matriculas', async () => {
    const ofertas = [
      criarOferta('td-1', 'turma-1', 'Turma 1', 'db-1', 'Disciplina 1'),
    ]
    mockGetDisciplinasDoProfessor.mockResolvedValue({ data: ofertas, error: null })
    mockGetAlunosDaTurma.mockResolvedValue({ data: [], error: null })

    const view = await ProfessorTurmasView(profile)

    await vi.waitFor(() => {
      expect(view.querySelector('.notas-tbody')?.textContent).toContain('Nenhum aluno matriculado.')
      expect(view.querySelector('.frequencia-list')?.textContent).toContain('Nenhum aluno matriculado.')
    })
  })

  it('mantem saida quando o servico retorna erro estruturado', async () => {
    const ofertas = [
      criarOferta('td-1', 'turma-1', 'Turma 1', 'db-1', 'Disciplina 1'),
    ]
    mockGetDisciplinasDoProfessor.mockResolvedValue({ data: ofertas, error: null })
    mockGetAlunosDaTurma.mockResolvedValue({ data: null, error: { message: 'Falha SQL' } })

    const view = await ProfessorTurmasView(profile)

    await vi.waitFor(() => {
      expect(view.querySelector('.notas-tbody')?.textContent).toContain('Nenhum aluno matriculado.')
      expect(view.querySelector('.frequencia-list')?.textContent).toContain('Nenhum aluno matriculado.')
    })
  })

  it('mantem tratamento de erro quando getAlunosDaTurma rejeita a promise', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const ofertas = [
      criarOferta('td-1', 'turma-1', 'Turma 1', 'db-1', 'Disciplina 1'),
      criarOferta('td-2', 'turma-1', 'Turma 1', 'db-2', 'Disciplina 2'),
    ]
    mockGetDisciplinasDoProfessor.mockResolvedValue({ data: ofertas, error: null })
    mockGetAlunosDaTurma.mockRejectedValue(new Error('Rede indisponivel'))

    const view = await ProfessorTurmasView(profile)

    await vi.waitFor(() => {
      const tbodies = Array.from(view.querySelectorAll('.notas-tbody'))
      expect(tbodies).toHaveLength(2)
      tbodies.forEach((tb) => {
        expect(tb.textContent).toContain('Erro ao carregar dados.')
      })
      expect(view.querySelector('.frequencia-list')?.textContent).toContain('Erro ao carregar alunos.')
    })
  })
})

describe('ProfessorTurmasView - medicao de consultas getAlunosDaTurma (OPP-20261030-OFZQ)', () => {
  it('turma com 5 disciplinas consulta getAlunosDaTurma apenas 1 vez', async () => {
    const ofertas = [1, 2, 3, 4, 5].map((n) =>
      criarOferta(`td-${n}`, 'turma-1', 'Turma 1', `db-${n}`, `Disciplina ${n}`),
    )
    mockGetDisciplinasDoProfessor.mockResolvedValue({ data: ofertas, error: null })
    mockGetAlunosDaTurma.mockResolvedValue({
      data: [{ id: 'm1', status_aluno: 'ativo', perfis: { id: 'a1', nome_completo: 'Ana' } }],
      error: null,
    })

    const view = await ProfessorTurmasView(profile)

    await vi.waitFor(() => {
      const tbodies = Array.from(view.querySelectorAll('.notas-tbody'))
      expect(tbodies).toHaveLength(5)
      tbodies.forEach((tb) => {
        expect(tb.textContent).toContain('Ana')
      })
      expect(view.querySelector('.frequencia-list[data-turma-id="turma-1"]')?.textContent).toContain('Ana')
    })

    expect(mockGetAlunosDaTurma).toHaveBeenCalledTimes(1)
    expect(mockGetAlunosDaTurma).toHaveBeenCalledWith('turma-1')
  })

  it('2 turmas com 3 e 2 disciplinas consultam getAlunosDaTurma apenas 2 vezes (1 por turma)', async () => {
    const ofertas = [
      criarOferta('tda-1', 'turma-a', 'Turma A', 'dba-1', 'Anatomia'),
      criarOferta('tda-2', 'turma-a', 'Turma A', 'dba-2', 'Fisiologia'),
      criarOferta('tda-3', 'turma-a', 'Turma A', 'dba-3', 'Microbiologia'),
      criarOferta('tdb-1', 'turma-b', 'Turma B', 'dbb-1', 'Farmacologia'),
      criarOferta('tdb-2', 'turma-b', 'Turma B', 'dbb-2', 'Semiologia'),
    ]
    mockGetDisciplinasDoProfessor.mockResolvedValue({ data: ofertas, error: null })
    mockGetAlunosDaTurma.mockResolvedValue({
      data: [{ id: 'm1', status_aluno: 'ativo', perfis: { id: 'a1', nome_completo: 'Ana' } }],
      error: null,
    })

    const view = await ProfessorTurmasView(profile)

    await vi.waitFor(() => {
      const tbodies = Array.from(view.querySelectorAll('.notas-tbody'))
      expect(tbodies).toHaveLength(5)
      tbodies.forEach((tb) => {
        expect(tb.textContent).toContain('Ana')
      })
      expect(view.querySelector('.frequencia-list[data-turma-id="turma-a"]')?.textContent).toContain('Ana')
      expect(view.querySelector('.frequencia-list[data-turma-id="turma-b"]')?.textContent).toContain('Ana')
    })

    expect(mockGetAlunosDaTurma).toHaveBeenCalledTimes(2)
    expect(mockGetAlunosDaTurma.mock.calls.filter((c) => c[0] === 'turma-a')).toHaveLength(1)
    expect(mockGetAlunosDaTurma.mock.calls.filter((c) => c[0] === 'turma-b')).toHaveLength(1)
  })
})
