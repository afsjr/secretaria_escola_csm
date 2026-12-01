import { describe, it, expect, vi, beforeEach } from 'vitest'

let currentMockDoc: any
let nextMockImageProperties = { width: 100, height: 100 }

vi.mock('jspdf', () => {
  function MockJsPDF() {
    let currentFontSize = 12
    currentMockDoc = {
      text: vi.fn().mockReturnThis(),
      save: vi.fn(),
      output: vi.fn(),
      addPage: vi.fn(),
      setFontSize: vi.fn((size: number) => {
        currentFontSize = size
        return currentMockDoc
      }),
      setFont: vi.fn().mockReturnThis(),
      setTextColor: vi.fn().mockReturnThis(),
      setDrawColor: vi.fn().mockReturnThis(),
      setFillColor: vi.fn().mockReturnThis(),
      line: vi.fn().mockReturnThis(),
      rect: vi.fn().mockReturnThis(),
      roundedRect: vi.fn().mockReturnThis(),
      internal: {
        pageSize: { getWidth: () => 210, getHeight: () => 297 },
        getNumberOfPages: () => 1,
      },
      lastAutoTable: { finalY: 50 },
      splitTextToSize: vi.fn().mockReturnValue(['mocked split text']),
      addImage: vi.fn(),
      getImageProperties: vi.fn(() => nextMockImageProperties),
      getTextWidth: vi.fn((text: string) => String(text).length * currentFontSize * 0.165),
    }
    return currentMockDoc
  }
  return { jsPDF: MockJsPDF }
})

vi.mock('jspdf-autotable', () => ({
  autoTable: vi.fn(),
}))

vi.mock('./instituicao-service', () => ({
  InstituicaoService: {
    getPDFHeader: vi.fn().mockResolvedValue({
      nome: 'Colégio Santa Mônica',
      endereco: 'Rua Exemplo, 123 - Limoeiro/PE',
    }),
  },
}))

import { PDFService } from './pdf-service'
import { InstituicaoService } from './instituicao-service'
import { autoTable } from 'jspdf-autotable'

describe('PDFService - generateDiarioClassePDF', () => {
  const mockTurmaInfo = {
    turma_nome: 'Técnico em Enfermagem - 1º Ano',
    periodo: 'Manhã',
    curso_nome: 'Técnico em Enfermagem',
  }

  const mockData = {
    turma_nome: 'Técnico em Enfermagem - 1º Ano',
    periodo: '01/01/2026 a 31/12/2026',
    curso_nome: 'Técnico em Enfermagem',
    disciplinas: [
      {
        disciplina_nome: 'Anatomia e Fisiologia Humana',
        carga_horaria: 80,
        professor_nome: 'João Silva',
        aulas: [
          { data: '05/02/2026', conteudo: 'Sistema esquelético' },
          { data: '12/02/2026', conteudo: 'Sistema muscular' },
        ],
        total_aulas: 2,
      },
      {
        disciplina_nome: 'Microbiologia',
        carga_horaria: 60,
        professor_nome: 'Maria Santos',
        aulas: [
          { data: '10/02/2026', conteudo: 'Bactérias Gram-positivas' },
        ],
        total_aulas: 1,
      },
    ],
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('deve gerar PDF sem erro com dados válidos', async () => {
    const doc = await PDFService.generateDiarioClassePDF(mockData, mockTurmaInfo) as any

    expect(doc).toBeDefined()
    expect(typeof doc.save).toBe('function')
    expect(typeof doc.output).toBe('function')
    expect(typeof doc.text).toBe('function')
  })

  it('deve chamar text com o título DIÁRIO DE CLASSE', async () => {
    const doc = await PDFService.generateDiarioClassePDF(mockData, mockTurmaInfo) as any

    expect(doc.text).toHaveBeenCalledWith(
      expect.stringContaining('DIÁRIO DE CLASSE'),
      expect.any(Number),
      expect.any(Number),
      expect.any(Object),
    )
  })

  it('deve chamar text com o nome da turma', async () => {
    const doc = await PDFService.generateDiarioClassePDF(mockData, mockTurmaInfo) as any

    expect(doc.text).toHaveBeenCalledWith(
      expect.stringContaining('Técnico em Enfermagem - 1º Ano'),
      expect.any(Number),
      expect.any(Number),
    )
  })

  it('deve chamar text com o nome de cada disciplina', async () => {
    const doc = await PDFService.generateDiarioClassePDF(mockData, mockTurmaInfo) as any

    const textCalls = doc.text.mock.calls
    const allText = textCalls.map((c: any[]) => String(c[0])).join(' ')

    expect(allText).toContain('Anatomia e Fisiologia Humana')
    expect(allText).toContain('Microbiologia')
  })

  it('deve chamar text com o nome do professor', async () => {
    const doc = await PDFService.generateDiarioClassePDF(mockData, mockTurmaInfo) as any

    const textCalls = doc.text.mock.calls
    const allText = textCalls.map((c: any[]) => String(c[0])).join(' ')

    expect(allText).toContain('João Silva')
    expect(allText).toContain('Maria Santos')
  })

  it('deve lançar erro se lista de disciplinas estiver vazia', async () => {
    const dataVazia = { ...mockData, disciplinas: [] }

    await expect(PDFService.generateDiarioClassePDF(dataVazia, mockTurmaInfo)).rejects.toThrow(
      'Nenhuma disciplina',
    )
  })

  it('deve lançar erro se turma_nome estiver vazio', async () => {
    const dataInvalida = { ...mockData, turma_nome: '' }

    await expect(PDFService.generateDiarioClassePDF(dataInvalida, mockTurmaInfo)).rejects.toThrow(
      'Nome da turma',
    )
  })
})

describe('PDFService - generateDeclaracaoPDF', () => {
  const aluno = {
    nome_completo: 'Maysa Freires da Silva',
    cpf: '11144477735',
  }
  const turma = {
    curso_nome: 'Técnico em Enfermagem',
    turma_nome: 'Enfermagem 2026 - Noite',
    periodo: 'Noite',
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  function textoGerado(): string {
    return currentMockDoc.splitTextToSize.mock.calls
      .map((c: any[]) => String(c[0]))
      .join(' ')
  }

  it('renderiza nome, curso, turma e turno dinâmicos com INEP fixo', async () => {
    await PDFService.generateDeclaracaoPDF(aluno as any, turma as any)

    const texto = textoGerado()
    expect(texto).toContain('Maysa Freires da Silva')
    expect(texto).toContain('Curso Técnico em Enfermagem')
    expect(texto).toContain('Enfermagem 2026 - Noite')
    expect(texto).toContain('no turno Noite')
    expect(texto).toContain('INEP 26069679')
    expect(texto).toContain('Nada mais a declarar.')
  })

  it('mascara o CPF e não expõe o número completo', async () => {
    await PDFService.generateDeclaracaoPDF(aluno as any, turma as any)

    const texto = textoGerado()
    expect(texto).toContain('***.444.777-**')
    expect(texto).not.toContain('111.444.777-35')
    expect(texto).not.toContain('11144477735')
  })

  it('omite o trecho de turno quando o período não está informado', async () => {
    await PDFService.generateDeclaracaoPDF(aluno as any, { ...turma, periodo: '' } as any)

    expect(textoGerado()).not.toContain('no turno')
  })
})

describe('PDFService - generateAtaResultadosPDF', () => {
  const mockPayload = {
    turma_id: 't1',
    turma_nome: 'TÉCNICO EM ENFERMAGEM 2026.1',
    periodo: '2026.1',
    ano_letivo: 2026,
    curso_nome: 'Técnico em Enfermagem',
    polo: null,
    alunos: [
      {
        matricula_id: 'm1',
        aluno_id: 'a1',
        nome_completo: 'Maria da Silva',
        status_aluno: 'ativo',
        situacao_final: 'Aprovado',
        frequencia_geral: 90,
        componentes: [
          {
            disciplina_base_id: 'db1',
            nome: 'Anatomia e Fisiologia Humana',
            modulo: 'I Módulo',
            carga_horaria: 80,
            nota_final: 8,
            nota_final_texto: '8.0',
            faltas: 8,
            percentual_frequencia: 90,
            nota_estagio: null,
            tem_estagio: false,
            status: 'Aprovado',
          },
          {
            disciplina_base_id: 'db2',
            nome: 'Farmacologia',
            modulo: 'II Módulo',
            carga_horaria: 40,
            nota_final: 5,
            nota_final_texto: '5.0',
            faltas: 4,
            percentual_frequencia: 90,
            nota_estagio: 'AP',
            tem_estagio: true,
            status: 'Reprovado',
          },
        ],
      },
    ],
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('deve gerar PDF sem erro com payload válido', async () => {
    const doc = await PDFService.generateAtaResultadosPDF(mockPayload as any) as any

    expect(doc).toBeDefined()
    expect(typeof doc.save).toBe('function')
    expect(typeof doc.text).toBe('function')
  })

  it('deve renderizar o título ATA DE RESULTADOS FINAIS', async () => {
    const doc = await PDFService.generateAtaResultadosPDF(mockPayload as any) as any

    const allText = doc.text.mock.calls.map((c: any[]) => String(c[0])).join(' ')
    expect(allText).toContain('ATA DE RESULTADOS FINAIS')
  })

  it('deve renderizar turma, curso, nome do aluno e situação final', async () => {
    const doc = await PDFService.generateAtaResultadosPDF(mockPayload as any) as any

    const allText = doc.text.mock.calls.map((c: any[]) => String(c[0])).join(' ')
    expect(allText).toContain('TÉCNICO EM ENFERMAGEM 2026.1')
    expect(allText).toContain('Técnico em Enfermagem')

    const config = (autoTable as any).mock.calls[0][1]
    const bodyJson = JSON.stringify(config.body)
    expect(bodyJson).toContain('Maria da Silva')
    expect(bodyJson).toContain('Situação Final')
    expect(bodyJson).toContain('Aprovado')
  })

  it('deve ativar repetição de cabeçalho e paginação (showHead everyPage + didDrawPage)', async () => {
    await PDFService.generateAtaResultadosPDF(mockPayload as any) as any

    const config = (autoTable as any).mock.calls[0][1]
    expect(config.showHead).toBe('everyPage')
    expect(typeof config.didDrawPage).toBe('function')
  })

  it('deve montar a linha de cada aluno como array de células com colSpan (BUG-20261001-RFHD)', async () => {
    await PDFService.generateAtaResultadosPDF(mockPayload as any)

    const config = (autoTable as any).mock.calls[0][1]
    const linhaAluno = config.body.find(
      (r: any) => Array.isArray(r) && r.some((c: any) => String(c?.content || '').includes('Maria da Silva')),
    )

    expect(linhaAluno).toBeTruthy()
    expect(linhaAluno[0].colSpan).toBe(8)
  })

  it('deve lançar erro se turma_nome estiver vazio', async () => {
    const invalido = { ...mockPayload, turma_nome: '' }

    await expect(PDFService.generateAtaResultadosPDF(invalido as any)).rejects.toThrow('Nome da turma')
  })

  it('deve lançar erro se não houver alunos', async () => {
    const invalido = { ...mockPayload, alunos: [] }

    await expect(PDFService.generateAtaResultadosPDF(invalido as any)).rejects.toThrow('Nenhum aluno')
  })
})

describe('PDFService - generateRelatorioNotasDisciplinaPDF', () => {
  const mockTurmaInfo = {
    turma_nome: 'Técnico em Enfermagem - 1º Ano',
    periodo: 'Manhã',
    curso_nome: 'Técnico em Enfermagem',
  }

  const mockAlunos = [
    { nome: 'Maria da Silva', faltas: 2, n1: 8, n2: 7, n3: 9, rec: 0, media_parcial: 8, media_final: 8, status: 'Aprovado' },
    { nome: 'João Pereira', faltas: 5, n1: 4, n2: 5, n3: 6, rec: 5, media_parcial: 5, media_final: 5, status: 'Reprovado' },
  ]

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('deve gerar PDF sem erro com payload válido', async () => {
    const doc = await PDFService.generateRelatorioNotasDisciplinaPDF('Psicologia Aplicada', mockTurmaInfo, mockAlunos as any) as any

    expect(doc).toBeDefined()
    expect(typeof doc.save).toBe('function')
    expect(typeof doc.text).toBe('function')
  })

  it('deve renderizar título RELATÓRIO DE NOTAS (não DECLARAÇÃO DE MATRÍCULA)', async () => {
    const doc = await PDFService.generateRelatorioNotasDisciplinaPDF('Psicologia Aplicada', mockTurmaInfo, mockAlunos as any) as any

    const allText = doc.text.mock.calls.map((c: any[]) => String(c[0])).join(' ')
    expect(allText).toContain('RELATÓRIO DE NOTAS')
    expect(allText).not.toContain('DECLARAÇÃO DE MATRÍCULA')
  })

  it('deve renderizar disciplina, turma e alunos na tabela', async () => {
    const doc = await PDFService.generateRelatorioNotasDisciplinaPDF('Psicologia Aplicada', mockTurmaInfo, mockAlunos as any) as any

    const allText = doc.text.mock.calls.map((c: any[]) => String(c[0])).join(' ')
    expect(allText).toContain('Psicologia Aplicada')
    expect(allText).toContain('Técnico em Enfermagem - 1º Ano')

    const config = (autoTable as any).mock.calls[0][1]
    const bodyJson = JSON.stringify(config.body)
    expect(bodyJson).toContain('Maria da Silva')
    expect(bodyJson).toContain('João Pereira')
    expect(bodyJson).toContain('Aprovado')
    expect(bodyJson).toContain('Reprovado')
  })

  it('deve lançar erro se disciplina sem nome', async () => {
    await expect(PDFService.generateRelatorioNotasDisciplinaPDF('', mockTurmaInfo, mockAlunos as any)).rejects.toThrow('Nome da disciplina')
  })

  it('deve lançar erro se não houver alunos', async () => {
    await expect(PDFService.generateRelatorioNotasDisciplinaPDF('Psicologia Aplicada', mockTurmaInfo, [] as any)).rejects.toThrow('Nenhum aluno')
  })
})

describe('PDFService - _renderLogo e cabeçalho com logo', () => {
  function instComLogo() {
    return { nome: 'Colégio Santa Mônica', logo_url: 'data:image/png;base64,AAAA' }
  }

  it('_renderLogo retorna 0 quando não há logo_url', () => {
    const w = PDFService._renderLogo(currentMockDoc, { nome: 'Colégio' }, 10, 38)

    expect(w).toBe(0)
    expect(currentMockDoc.addImage).not.toHaveBeenCalled()
  })

  it('_renderLogo retorna 0 quando logo_url não é data URL', () => {
    const w = PDFService._renderLogo(
      currentMockDoc,
      { nome: 'Colégio', logo_url: 'http://x/logo.png' },
      10,
      38,
    )

    expect(w).toBe(0)
  })

  it('_renderLogo preserva a proporção real e chama addImage com o data URL', () => {
    ;(currentMockDoc.getImageProperties as any).mockReturnValueOnce({ width: 200, height: 100 })

    const logoTargetHeight = 38 * 0.55
    const w = PDFService._renderLogo(currentMockDoc, instComLogo(), 10, 38)

    expect(w).toBeCloseTo((200 / 100) * logoTargetHeight, 5)
    expect(currentMockDoc.addImage).toHaveBeenCalledWith(
      'data:image/png;base64,AAAA',
      'PNG',
      10,
      (38 - logoTargetHeight) / 2,
      (200 / 100) * logoTargetHeight,
      logoTargetHeight,
    )
  })

  it('_renderLogo retorna 0 quando a imagem não pode ser lida', () => {
    ;(currentMockDoc.getImageProperties as any).mockImplementationOnce(() => {
      throw new Error('imagem inválida')
    })

    const w = PDFService._renderLogo(currentMockDoc, instComLogo(), 10, 38)

    expect(w).toBe(0)
  })

  it('generateAtaResultadosPDF desenha a logo no cabeçalho quando há logo (RF-01)', async () => {
    vi.resetModules()
    const { PDFService: freshPDF } = await import('./pdf-service')
    const { InstituicaoService: freshInst } = await import('./instituicao-service')

    vi.mocked(freshInst.getPDFHeader).mockResolvedValueOnce({
      nome: 'Colégio Santa Mônica',
      cnpj: '',
      endereco: 'Rua Exemplo, 123 - Limoeiro/PE',
      cidade_uf: '',
      telefone: '',
      email: '',
      logo_url: 'data:image/png;base64,AAAA',
      cor_primaria: '#C41E3A',
    } as any)

    const payload = {
      turma_nome: 'TÉCNICO EM ENFERMAGEM 2026.1',
      alunos: [{ matricula_id: 'm1', nome_completo: 'Maria da Silva', componentes: [] }],
    }

    const doc = await freshPDF.generateAtaResultadosPDF(payload as any) as any

    expect(doc.addImage).toHaveBeenCalled()
    expect(doc.addImage).toHaveBeenCalledWith(
      'data:image/png;base64,AAAA',
      'PNG',
      expect.any(Number),
      expect.any(Number),
      expect.any(Number),
      expect.any(Number),
    )
  })

  it('_renderLogo limita imagem muito larga a maxWidth preservando proporção e centralização vertical', () => {
    ;(currentMockDoc.getImageProperties as any).mockReturnValueOnce({ width: 500, height: 100 })

    const maxWidth = 44
    const expectedHeight = (100 / 500) * maxWidth
    const w = PDFService._renderLogo(currentMockDoc, instComLogo(), 12, 35, maxWidth)

    expect(w).toBeCloseTo(maxWidth, 5)
    expect(currentMockDoc.addImage).toHaveBeenCalledWith(
      'data:image/png;base64,AAAA',
      'PNG',
      12,
      (35 - expectedHeight) / 2,
      maxWidth,
      expectedHeight,
    )
  })
})

describe('PDFService - posicionamento do cabeçalho institucional sem sobreposição', () => {
  const realLogoDims = { width: 1984, height: 873 }

  beforeEach(() => {
    nextMockImageProperties = { width: 100, height: 100 }
  })

  async function loadFreshPDFWithHeader(headerOverride: Record<string, any>) {
    vi.resetModules()
    const { PDFService: freshPDF } = await import('./pdf-service')
    const { InstituicaoService: freshInst } = await import('./instituicao-service')
    vi.mocked(freshInst.getPDFHeader).mockResolvedValueOnce({
      nome: 'Colégio Santa Mônica',
      cnpj: '70.077.433/0001-20',
      endereco: 'Avenida Jerônimo Heráclio – s/n, Ponto Certo, Limoeiro-PE - CEP: 55704-138',
      cidade_uf: 'Limoeiro/PE',
      telefone: '81 999658648',
      email: 'secretaria@csm.edu.br',
      logo_url: null,
      cor_primaria: '#C41E3A',
      ...headerOverride,
    } as any)
    return freshPDF
  }

  it('generateDeclaracaoPDF com logo real não sobrepõe endereço à logo e mantém dentro das margens', async () => {
    const freshPDF = await loadFreshPDFWithHeader({ logo_url: 'data:image/png;base64,LOGO' })
    nextMockImageProperties = realLogoDims

    const doc = await freshPDF.generateDeclaracaoPDF(
      { nome_completo: 'Maria Silva', cpf: '11144477735' } as any,
      { curso_nome: 'Técnico em Enfermagem', turma_nome: 'Turma A', periodo: 'Manhã' } as any,
    ) as any

    const [, , logoX, logoY, logoW, logoH] = doc.addImage.mock.calls[0]
    const logoRightX = logoX + logoW
    expect(logoX).toBe(12)
    expect(logoW).toBeCloseTo(Math.min(44, (1984 / 873) * (35 * 0.55)), 4)
    expect(logoY + logoH / 2).toBeCloseTo(35 / 2, 4)

    const bannerTexts = doc.text.mock.calls.filter(
      (c: any[]) => typeof c[2] === 'number' && c[2] < 35 && c[3]?.align === 'center',
    )
    expect(bannerTexts.length).toBe(4)

    const textCenterX = bannerTexts[0][1]
    expect(textCenterX).toBeGreaterThan(logoRightX)
    expect(textCenterX).toBeCloseTo((logoRightX + 8 + (210 - 12)) / 2, 4)

    const enderecoCall = bannerTexts.find((c: any[]) => String(c[0]).includes('Avenida Jerônimo Heráclio'))
    expect(enderecoCall).toBeTruthy()
    const enderecoWidth = 109.19
    const enderecoLeftX = enderecoCall[1] - enderecoWidth / 2
    const enderecoRightX = enderecoCall[1] + enderecoWidth / 2
    expect(enderecoLeftX).toBeGreaterThan(logoRightX)
    expect(enderecoRightX).toBeLessThanOrEqual(210 - 12)
  })

  it('generateDeclaracaoPDF sem logo centraliza textos do cabeçalho na página inteira', async () => {
    const freshPDF = await loadFreshPDFWithHeader({ logo_url: null })

    const doc = await freshPDF.generateDeclaracaoPDF(
      { nome_completo: 'Maria Silva', cpf: '11144477735' } as any,
      { curso_nome: 'Técnico em Enfermagem', turma_nome: 'Turma A', periodo: 'Manhã' } as any,
    ) as any

    expect(doc.addImage).not.toHaveBeenCalled()
    const bannerTexts = doc.text.mock.calls.filter(
      (c: any[]) => typeof c[2] === 'number' && c[2] < 35 && c[3]?.align === 'center',
    )
    expect(bannerTexts.length).toBe(4)
    bannerTexts.forEach((c: any[]) => {
      expect(c[1]).toBe(105)
    })
  })

  it('generateTermoAcordoPDF limita logo larga a 44mm e centraliza texto à direita da logo', async () => {
    const freshPDF = await loadFreshPDFWithHeader({ logo_url: 'data:image/png;base64,LOGO' })
    nextMockImageProperties = realLogoDims

    const doc = await freshPDF.generateTermoAcordoPDF(
      { nome_completo: 'Maria Silva', cpf: '11144477735' } as any,
      { valorOriginal: 500, multa: 10, juros: 5, desconto: 0, valorFinal: 515 },
    ) as any

    const [, , logoX, , logoW] = doc.addImage.mock.calls[0]
    expect(logoX).toBe(12)
    expect(logoW).toBe(44)

    const bannerTexts = doc.text.mock.calls.filter(
      (c: any[]) => typeof c[2] === 'number' && c[2] < 40 && c[3]?.align === 'center',
    )
    expect(bannerTexts.length).toBe(3)
    expect(bannerTexts[0][1]).toBeCloseTo((12 + 44 + 8 + (210 - 12)) / 2, 4)
  })

  it('centraliza verticalmente o bloco de textos do cabeçalho com margens superior e inferior equilibradas', async () => {
    const freshPDF = await loadFreshPDFWithHeader({ logo_url: 'data:image/png;base64,LOGO' })
    nextMockImageProperties = realLogoDims

    const doc = await freshPDF.generateDeclaracaoPDF(
      { nome_completo: 'Maria Silva', cpf: '11144477735' } as any,
      { curso_nome: 'Técnico em Enfermagem', turma_nome: 'Turma A', periodo: 'Manhã' } as any,
    ) as any

    const bannerTexts = doc.text.mock.calls.filter(
      (c: any[]) => typeof c[2] === 'number' && c[2] < 35 && c[3]?.align === 'center',
    )
    const ys = bannerTexts.map((c: any[]) => c[2] as number)
    const ptToMm = 0.3528
    const topOpticalMargin = ys[0] - 16 * ptToMm * 0.72
    const bottomOpticalMargin = 35 - (ys[ys.length - 1] + 8.5 * ptToMm * 0.22)

    expect(Math.abs(topOpticalMargin - bottomOpticalMargin)).toBeLessThan(1)
    expect(topOpticalMargin).toBeGreaterThan(5)
    expect(bottomOpticalMargin).toBeGreaterThan(5)
  })
})
