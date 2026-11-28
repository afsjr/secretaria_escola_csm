import { ICONS } from '../../lib/icons'
import { escapeHTML } from '../../lib/security'
import { CpfService, type InconsistenciasCPF } from '../../lib/cpf-service'
import { ExcelService } from '../../lib/excel-service'
import { toast } from '../../lib/toast'
import {
  FILTRO_STATUS_MATRICULA_OPCOES,
  alunoCorrespondeFiltroStatus,
  renderCelulaTurmasAluno,
} from '../../lib/alunos-turmas-utils'
import type { FiltroStatusMatricula, VinculoTurmaAluno } from '../../types/domain'

interface Aluno {
  id: string
  nome_completo: string
  email: string
  cpf?: string
  telefone?: string
  bloqueio_financeiro: boolean
}

interface Turma {
  id: string
  nome: string
  periodo: string
}

interface GerenciarAlunosProps {
  alunos: Aluno[]
  turmas: Turma[]
  vinculosPorAluno?: Record<string, VinculoTurmaAluno[]>
  matriculasErro?: boolean
  onRefresh?: () => void
  onEdit?: (aluno: Aluno) => void
  onView?: (aluno: Aluno) => void
  onMatricular?: (aluno: Aluno) => void
}

export function GerenciarAlunosTab({ 
  alunos, 
  turmas,
  vinculosPorAluno = {},
  matriculasErro = false,
  onRefresh, 
  onEdit, 
  onView, 
  onMatricular 
}: GerenciarAlunosProps): HTMLDivElement {
  const container = document.createElement('div')
  container.className = 'animate-in'

  const totalAlunos = alunos.length
  const bloqueadosFinanc = alunos.filter(a => a.bloqueio_financeiro).length
  const regularFinanc = totalAlunos - bloqueadosFinanc

  const formatarContagem = (visiveis: number, total: number): string => {
    const sufixo = total === 1 ? 'aluno' : 'alunos'
    return visiveis === total ? `${total} ${sufixo}` : `${visiveis} de ${total} ${sufixo}`
  }

  const renderStats = () => `
    <div class="ga-stats-grid">
      <div class="stat-card">
        <div class="stat-label">Total de Alunos</div>
        <div class="stat-value">${escapeHTML(String(totalAlunos))}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Financeiro OK</div>
        <div class="stat-value ga-stat-success">${escapeHTML(String(regularFinanc))}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Bloqueios</div>
        <div class="stat-value ga-stat-danger">${escapeHTML(String(bloqueadosFinanc))}</div>
      </div>
    </div>
  `

  const renderPainelCPF = () => `
    <div class="ga-card ga-cpf-card">
      <div class="ga-cpf-header">
        <div>
          <h3 class="ga-section-title">Inconsistências de CPF</h3>
          <p class="ga-section-subtitle">Perfis sem CPF e CPFs duplicados. Nenhum registro é alterado.</p>
        </div>
        <button class="btn btn-primary ga-toolbar-btn" id="btn-verificar-cpf">Verificar inconsistências de CPF</button>
      </div>
      <div id="painel-cpf-conteudo" style="margin-top: 1.5rem; display: none;"></div>
    </div>
  `

  const renderTable = () => `
    <div class="ga-card ga-table-card">
      <div class="ga-toolbar">
        <div class="ga-toolbar-heading">
          <h3 class="ga-section-title">Lista de Alunos</h3>
          <span class="ga-count-pill" id="ga-alunos-count">${escapeHTML(formatarContagem(totalAlunos, totalAlunos))}</span>
        </div>
        <div class="ga-toolbar-controls">
          <input type="text" id="busca-aluno" class="input ga-busca-input" placeholder="Buscar por nome, CPF ou turma..." aria-label="Buscar por nome, CPF ou turma">
          <select id="filtro-status-matricula" class="input ga-filtro-status" aria-label="Filtrar por status de matrícula">
            ${FILTRO_STATUS_MATRICULA_OPCOES.map(
              (op) => `<option value="${escapeHTML(op.value)}">${escapeHTML(op.label)}</option>`
            ).join('')}
          </select>
          <button class="btn btn-primary ga-toolbar-btn" id="btn-refresh-alunos">${ICONS.refresh} Atualizar</button>
        </div>
      </div>

      ${matriculasErro ? `<div class="ga-erro-banner" role="alert">Não foi possível carregar os vínculos de turma no momento. Os dados cadastrais seguem disponíveis — clique em Atualizar para tentar novamente.</div>` : ''}

      <div class="table-responsive">
        <table class="data-table ga-alunos-table">
          <thead>
            <tr>
              <th class="ga-col-aluno">Aluno</th>
              <th class="ga-col-turmas">Turmas</th>
              <th class="ga-col-contato">Contato</th>
              <th class="ga-col-status">Status 360°</th>
              <th class="ga-col-acoes">Ações</th>
            </tr>
          </thead>
          <tbody class="ga-alunos-tbody">
            ${alunos.map(aluno => `
              <tr class="aluno-row" data-aluno-id="${escapeHTML(aluno.id)}">
                <td class="ga-col-aluno">
                  <div class="ga-aluno-ident">
                    <div class="avatar-circle ga-avatar">${escapeHTML(aluno.nome_completo.charAt(0).toUpperCase())}</div>
                    <div class="ga-aluno-meta">
                      <div class="ga-aluno-nome">${escapeHTML(aluno.nome_completo)}</div>
                      <div class="ga-aluno-cpf">CPF: ${escapeHTML(aluno.cpf || '---')}</div>
                    </div>
                  </div>
                </td>
                <td class="ga-turmas-cell ga-col-turmas">
                  ${renderCelulaTurmasAluno(vinculosPorAluno[aluno.id], 'ativo', matriculasErro)}
                </td>
                <td class="ga-col-contato">
                  <div class="ga-contato-email">${escapeHTML(aluno.email)}</div>
                  <div class="ga-contato-tel">${escapeHTML(aluno.telefone || '---')}</div>
                </td>
                <td class="ga-col-status">
                  <div class="ga-status-chips">
                    ${aluno.bloqueio_financeiro 
                      ? `<span class="ga-status-chip ga-status-chip--danger"><span class="ga-status-dot" aria-hidden="true"></span>Bloqueado</span>`
                      : `<span class="ga-status-chip ga-status-chip--success"><span class="ga-status-dot" aria-hidden="true"></span>Regular</span>`}
                    <span class="ga-status-chip ga-status-chip--info"><span class="ga-status-dot" aria-hidden="true"></span>Estágio: OK</span>
                    <span class="ga-status-chip ga-status-chip--warning"><span class="ga-status-dot" aria-hidden="true"></span>Docs Pend.</span>
                  </div>
                </td>
                <td class="ga-col-acoes">
                  <div class="ga-acoes-group">
                    <button class="btn btn-sm btn-secondary ga-action-btn" onclick="window.location.hash='#/student-details?id=${escapeHTML(aluno.id)}'" title="Ver Ficha" aria-label="Ver Ficha">${ICONS.eye}</button>
                    <button class="btn btn-sm btn-primary btn-editar-aluno ga-action-btn" onclick="window.location.hash='#/student-details?edit=true&id=${escapeHTML(aluno.id)}'" title="Editar" aria-label="Editar">${ICONS.edit}</button>
                    <button class="btn btn-sm btn-accent btn-vincular-turma ga-action-btn" onclick="window.location.hash='#/gestao-turmas?matricular=${escapeHTML(aluno.id)}'" title="Matricular" aria-label="Matricular">${ICONS.graduation}</button>
                  </div>
                </td>
              </tr>
            `).join('')}
            <tr class="ga-empty-row" style="display: none;">
              <td colspan="5">Nenhum aluno encontrado para os filtros aplicados.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `

  container.innerHTML = `
    ${renderStats()}
    ${renderPainelCPF()}
    ${renderTable()}
  `

  let lastInconsistencias: InconsistenciasCPF | null = null

  function renderLinhaPerfil(p: any): string {
    return `<tr>
      <td style="padding:0.5rem;">${escapeHTML(p.nome_completo || '---')}</td>
      <td style="padding:0.5rem;">${escapeHTML(p.email || '---')}</td>
      <td style="padding:0.5rem;">${escapeHTML(p.perfil || '---')}</td>
      <td style="padding:0.5rem;">${escapeHTML(p.cpf || '---')}</td>
    </tr>`
  }

  function exportarInconsistencias(): void {
    if (!lastInconsistencias) return
    const columns = [
      { header: 'Nome Completo', key: 'nome_completo' },
      { header: 'E-mail', key: 'email' },
      { header: 'Perfil', key: 'perfil' },
      { header: 'CPF', key: 'cpf' },
    ]
    const duplicadosPlanos = lastInconsistencias.duplicados.flatMap(d =>
      d.perfis.map(p => ({ ...p, cpf: p.cpf || d.cpf }))
    )
    try {
      ExcelService.exportMultipleSheets([
        { name: 'Sem CPF', data: lastInconsistencias.semCpf as any[], columns },
        { name: 'Duplicados', data: duplicadosPlanos, columns },
      ], `inconsistencias_cpf_${new Date().toISOString().slice(0, 10)}`)
      toast.success('Planilha exportada com sucesso!')
    } catch (err: any) {
      toast.error('Erro ao exportar: ' + (err?.message || String(err)))
    }
  }

  async function carregarInconsistencias(): Promise<void> {
    const alvo = container.querySelector('#painel-cpf-conteudo') as HTMLElement | null
    if (!alvo) return
    alvo.style.display = 'block'
    alvo.innerHTML = '<p style="color:var(--text-muted);">Carregando...</p>'

    const { data, error } = await CpfService.listarInconsistenciasCPF()
    if (error || !data) {
      alvo.innerHTML = `<p style="color:var(--danger);">Erro ao carregar: ${escapeHTML(error?.message || 'desconhecido')}</p>`
      return
    }
    lastInconsistencias = data

    const totalDuplicados = data.duplicados.reduce((acc, d) => acc + d.perfis.length, 0)
    const tabelaSemCpf = data.semCpf.length
      ? `<div class="table-responsive"><table class="data-table"><thead><tr><th>Nome</th><th>E-mail</th><th>Perfil</th><th>CPF</th></tr></thead><tbody>${data.semCpf.map(renderLinhaPerfil).join('')}</tbody></table></div>`
      : '<p style="color:var(--text-muted);font-size:0.85rem;">Nenhum perfil sem CPF.</p>'

    const tabelaDuplicados = data.duplicados.length
      ? data.duplicados.map(d => `
          <div style="margin-bottom:1rem;">
            <div style="font-weight:600;margin-bottom:0.25rem;">CPF: ${escapeHTML(d.cpf)} — ${d.perfis.length} registros</div>
            <div class="table-responsive"><table class="data-table"><thead><tr><th>Nome</th><th>E-mail</th><th>Perfil</th><th>CPF</th></tr></thead><tbody>${d.perfis.map(renderLinhaPerfil).join('')}</tbody></table></div>
          </div>
        `).join('')
      : '<p style="color:var(--text-muted);font-size:0.85rem;">Nenhum CPF duplicado.</p>'

    alvo.innerHTML = `
      <div style="display:flex;justify-content:flex-end;margin-bottom:1rem;">
        <button class="btn btn-secondary" id="btn-exportar-cpf">Exportar Excel</button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:1rem;margin-bottom:1rem;">
        <div class="stat-card"><div class="stat-label">Sem CPF</div><div class="stat-value">${escapeHTML(String(data.semCpf.length))}</div></div>
        <div class="stat-card"><div class="stat-label">CPFs duplicados</div><div class="stat-value" style="color:var(--danger);">${escapeHTML(String(data.duplicados.length))}</div></div>
        <div class="stat-card"><div class="stat-label">Perfis em duplicidade</div><div class="stat-value" style="color:var(--danger);">${escapeHTML(String(totalDuplicados))}</div></div>
      </div>
      <h4 style="margin:1rem 0 0.5rem;">Perfis sem CPF (${escapeHTML(String(data.semCpf.length))})</h4>
      ${tabelaSemCpf}
      <h4 style="margin:1.5rem 0 0.5rem;">CPFs duplicados (${escapeHTML(String(data.duplicados.length))})</h4>
      ${tabelaDuplicados}
    `

    alvo.querySelector('#btn-exportar-cpf')?.addEventListener('click', exportarInconsistencias)
  }

  function aplicarFiltros(): void {
    const buscaInput = container.querySelector('#busca-aluno') as HTMLInputElement | null
    const statusSelect = container.querySelector('#filtro-status-matricula') as HTMLSelectElement | null
    const termo = (buscaInput?.value || '').toLowerCase().trim()
    const filtroStatus = (statusSelect?.value || 'ativo') as FiltroStatusMatricula

    const rows = container.querySelectorAll('tbody.ga-alunos-tbody tr.aluno-row')
    let visiveis = 0

    rows.forEach((row) => {
      const alunoId = row.getAttribute('data-aluno-id') || ''
      const vinculos = vinculosPorAluno[alunoId] || []
      const celulaTurmas = row.querySelector('.ga-turmas-cell')
      if (celulaTurmas) {
        celulaTurmas.innerHTML = renderCelulaTurmasAluno(vinculos, filtroStatus, matriculasErro)
      }

      const correspondeStatus = matriculasErro
        ? true
        : alunoCorrespondeFiltroStatus(vinculos, filtroStatus)
      const text = (row.textContent || '').toLowerCase()
      const correspondeTexto = !termo || text.includes(termo)
      const mostrar = correspondeStatus && correspondeTexto

      ;(row as HTMLElement).style.display = mostrar ? '' : 'none'
      if (mostrar) visiveis += 1
    })

    const emptyRow = container.querySelector('tbody.ga-alunos-tbody tr.ga-empty-row') as HTMLElement | null
    if (emptyRow) {
      emptyRow.style.display = alunos.length > 0 && visiveis === 0 ? '' : 'none'
    }

    const countPill = container.querySelector('#ga-alunos-count')
    if (countPill) {
      countPill.textContent = formatarContagem(visiveis, alunos.length)
    }
  }

  // Event Listeners (registrados diretamente no container)
  container.querySelector('#btn-refresh-alunos')?.addEventListener('click', () => onRefresh?.())
  container.querySelector('#btn-verificar-cpf')?.addEventListener('click', carregarInconsistencias)
  container.querySelector('#busca-aluno')?.addEventListener('input', aplicarFiltros)
  container.querySelector('#filtro-status-matricula')?.addEventListener('change', aplicarFiltros)

  return container
}
