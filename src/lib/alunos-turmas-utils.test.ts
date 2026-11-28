import { describe, it, expect } from 'vitest'
import {
  normalizarModalidadeTurma,
  normalizarStatusMatricula,
  formatarRotuloModalidade,
  formatarStatusMatricula,
  ordenarVinculosTurma,
  filtrarVinculosParaExibicao,
  alunoCorrespondeFiltroStatus,
  formatarTextoTurma,
  renderCelulaTurmasAluno,
} from './alunos-turmas-utils'
import type { VinculoTurmaAluno } from '../types/domain'

describe('alunos-turmas-utils', () => {
  const vinculoTecnicoAtivo: VinculoTurmaAluno = {
    turma_id: 't-tec-1',
    turma_nome: 'Enfermagem 2026 - Noite',
    periodo: '2026.1',
    tipo_curso: 'tecnico',
    status_aluno: 'ativo',
  }

  const vinculoLivreAtivoA: VinculoTurmaAluno = {
    turma_id: 't-liv-1',
    turma_nome: 'Cuidador de Idosos 2026',
    periodo: '2026.1',
    tipo_curso: 'formacao',
    status_aluno: 'ativo',
  }

  const vinculoLivreAtivoB: VinculoTurmaAluno = {
    turma_id: 't-liv-2',
    turma_nome: 'Primeiros Socorros 2026',
    periodo: '2026.1',
    tipo_curso: 'formacao',
    status_aluno: 'ativo',
  }

  const vinculoConcluido: VinculoTurmaAluno = {
    turma_id: 't-conc-1',
    turma_nome: 'Radiologia 2025',
    periodo: '2025.1',
    tipo_curso: 'tecnico',
    status_aluno: 'concluido',
  }

  const vinculoTrancado: VinculoTurmaAluno = {
    turma_id: 't-tranc-1',
    turma_nome: 'Injetáveis 2025',
    periodo: '2025.2',
    tipo_curso: 'formacao',
    status_aluno: 'trancado',
  }

  const vinculoEvadido: VinculoTurmaAluno = {
    turma_id: 't-evad-1',
    turma_nome: 'Farmácia 2024',
    periodo: '2024.1',
    tipo_curso: 'tecnico',
    status_aluno: 'evadido',
  }

  it('normaliza tipo_curso nulo ou técnico para tecnico e formacao para formacao', () => {
    expect(normalizarModalidadeTurma('tecnico')).toBe('tecnico')
    expect(normalizarModalidadeTurma(null)).toBe('tecnico')
    expect(normalizarModalidadeTurma(undefined)).toBe('tecnico')
    expect(normalizarModalidadeTurma('formacao')).toBe('formacao')
  })

  it('normaliza status_aluno inválido ou nulo para ativo', () => {
    expect(normalizarStatusMatricula('ativo')).toBe('ativo')
    expect(normalizarStatusMatricula('concluido')).toBe('concluido')
    expect(normalizarStatusMatricula('trancado')).toBe('trancado')
    expect(normalizarStatusMatricula('evadido')).toBe('evadido')
    expect(normalizarStatusMatricula(null)).toBe('ativo')
    expect(normalizarStatusMatricula('desconhecido')).toBe('ativo')
  })

  it('formata rótulos de modalidade e status corretamente', () => {
    expect(formatarRotuloModalidade('tecnico')).toBe('Técnico')
    expect(formatarRotuloModalidade('formacao')).toBe('Curso Livre')
    expect(formatarStatusMatricula('ativo')).toBe('Ativa')
    expect(formatarStatusMatricula('concluido')).toBe('Concluída')
    expect(formatarStatusMatricula('trancado')).toBe('Trancada')
    expect(formatarStatusMatricula('evadido')).toBe('Evadida')
  })

  it('ordena Técnico antes de Curso Livre, ativo antes de histórico e por nome pt-BR', () => {
    const ordenados = ordenarVinculosTurma([
      vinculoLivreAtivoB,
      vinculoConcluido,
      vinculoLivreAtivoA,
      vinculoTecnicoAtivo,
    ])

    expect(ordenados.map((v) => v.turma_id)).toEqual([
      't-tec-1',
      't-conc-1',
      't-liv-1',
      't-liv-2',
    ])
  })

  it('filtra vínculos e correspondência de aluno para todos os 6 modos de FiltroStatusMatricula', () => {
    const todos = [vinculoTecnicoAtivo, vinculoConcluido, vinculoTrancado, vinculoEvadido]

    expect(filtrarVinculosParaExibicao(todos, 'ativo')).toEqual([vinculoTecnicoAtivo])
    expect(filtrarVinculosParaExibicao(todos, 'todas')).toEqual(todos)
    expect(filtrarVinculosParaExibicao(todos, 'concluido')).toEqual([vinculoConcluido])
    expect(filtrarVinculosParaExibicao(todos, 'trancado')).toEqual([vinculoTrancado])
    expect(filtrarVinculosParaExibicao(todos, 'evadido')).toEqual([vinculoEvadido])
    expect(filtrarVinculosParaExibicao(todos, 'sem_turma_ativa')).toEqual([])

    expect(alunoCorrespondeFiltroStatus(todos, 'ativo')).toBe(true)
    expect(alunoCorrespondeFiltroStatus(todos, 'todas')).toBe(true)
    expect(alunoCorrespondeFiltroStatus(todos, 'concluido')).toBe(true)
    expect(alunoCorrespondeFiltroStatus(todos, 'trancado')).toBe(true)
    expect(alunoCorrespondeFiltroStatus(todos, 'evadido')).toBe(true)
    expect(alunoCorrespondeFiltroStatus(todos, 'sem_turma_ativa')).toBe(false)

    expect(alunoCorrespondeFiltroStatus([vinculoConcluido], 'sem_turma_ativa')).toBe(true)
    expect(alunoCorrespondeFiltroStatus([], 'concluido')).toBe(false)
    expect(alunoCorrespondeFiltroStatus([], 'ativo')).toBe(true)
  })

  it('formata texto da turma com ou sem indicador de status não-ativo', () => {
    expect(formatarTextoTurma(vinculoTecnicoAtivo, false)).toBe('Técnico: Enfermagem 2026 - Noite')
    expect(formatarTextoTurma(vinculoTecnicoAtivo, true)).toBe('Técnico: Enfermagem 2026 - Noite')
    expect(formatarTextoTurma(vinculoLivreAtivoA, false)).toBe('Curso Livre: Cuidador de Idosos 2026')
    expect(formatarTextoTurma(vinculoConcluido, true)).toBe('Técnico: Radiologia 2025 (Concluída)')
    expect(formatarTextoTurma(vinculoTrancado, true)).toBe('Curso Livre: Injetáveis 2025 (Trancada)')
  })

  it('renderiza célula para técnico, curso livre, ambos, múltiplos livres, vazio e erro', () => {
    const htmlTecnico = renderCelulaTurmasAluno([vinculoTecnicoAtivo], 'ativo')
    expect(htmlTecnico).toContain('Técnico: Enfermagem 2026 - Noite')
    expect(htmlTecnico).not.toContain('Sem turma associada')

    const htmlLivre = renderCelulaTurmasAluno([vinculoLivreAtivoA, vinculoLivreAtivoB], 'ativo')
    expect(htmlLivre).toContain('Curso Livre: Cuidador de Idosos 2026')
    expect(htmlLivre).toContain('Curso Livre: Primeiros Socorros 2026')

    const htmlAmbos = renderCelulaTurmasAluno([vinculoLivreAtivoA, vinculoTecnicoAtivo], 'ativo')
    expect(htmlAmbos).toContain('ga-turma-badge--tecnico')
    expect(htmlAmbos).toContain('ga-turma-badge--formacao')
    expect(htmlAmbos.indexOf('Técnico: Enfermagem 2026 - Noite')).toBeLessThan(
      htmlAmbos.indexOf('Curso Livre: Cuidador de Idosos 2026')
    )

    const htmlVazio = renderCelulaTurmasAluno([vinculoConcluido], 'ativo')
    expect(htmlVazio).toContain('Sem turma associada')

    const htmlHistorico = renderCelulaTurmasAluno([vinculoConcluido], 'concluido')
    expect(htmlHistorico).toContain('Técnico: Radiologia 2025 (Concluída)')

    const htmlErro = renderCelulaTurmasAluno([], 'ativo', true)
    expect(htmlErro).toContain('Turmas indisponíveis')
    expect(htmlErro).not.toContain('Sem turma associada')
  })

  it('aplica escape HTML em nomes de turma maliciosos', () => {
    const xssVinculo: VinculoTurmaAluno = {
      turma_id: 't-xss',
      turma_nome: '<script>alert("xss")</script>',
      tipo_curso: 'tecnico',
      status_aluno: 'ativo',
    }
    const html = renderCelulaTurmasAluno([xssVinculo], 'ativo')
    expect(html).not.toContain('<script>')
    expect(html).toContain('&lt;script&gt;')
  })
})
