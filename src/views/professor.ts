import { ProfessorService } from "../lib/professor-service";
import { formatDateBR } from "../lib/date-utils";
import { toast } from "../lib/toast";
import { UserProfile } from "../types";
import { skeletonCard } from "../components/skeleton";

// Helper para prevenir XSS
const escapeHTML = (str: unknown): string => {
  if (!str) return "";
  return String(str).replace(/[&<>'"]/g, (tag) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "'": "&#39;",
    '"': "&quot;",
  }[tag] || ""));
};

interface DisciplinaData {
  id: string;
  nome: string;
  modulo: string;
  turma_id?: string;
  turmas?: {
    id: string;
    nome: string;
    periodo?: string;
    cursos?: {
      id: string;
      nome: string;
      tipo_curso?: string;
    };
  };
  cursos?: {
    nome: string;
  };
  disciplinas_base?: {
    nome: string;
    modulo: string;
  };
}

interface AlunoNota {
  aluno_id: string;
  aluno_nome: string;
  versao?: number;
  nota?: {
    faltas?: number;
    n1?: number;
    n2?: number;
    n3?: number;
    rec?: number;
  };
}

interface AulaData {
  id: string;
  data: string;
  conteudo: string;
  turma_disciplina_id: string;
}

export async function ProfessorView(
  profile: UserProfile,
): Promise<HTMLElement> {
  const container = document.createElement("div");
  container.className = "professor-view animate-in";

  // Buscar ofertas (turma + disciplina) do professor
  const { data: disciplinas, error: errorDisciplinas } = await ProfessorService
    .getDisciplinasDoProfessor(profile.id);

  if (errorDisciplinas) {
    toast.error("Erro ao carregar disciplinas: " + errorDisciplinas.message);
  }

  // =====================================================
  // ABA 1: MINHAS DISCIPLINAS (Agrupadas por Período)
  // =====================================================
  const renderMinhasDisciplinas = (): string => {
    if (errorDisciplinas) {
      return `<p class="error-text">Erro ao carregar disciplinas.</p>`;
    }
    if (!disciplinas || disciplinas.length === 0) {
      return "<p>Você não possui disciplinas vinculadas.</p>";
    }

    // Agrupar disciplinas por período
    const disciplinasPorPeriodo: Record<string, DisciplinaData[]> = {};
    disciplinas.forEach((d) => {
      const periodo = d.turmas?.periodo || "Sem Turma";
      if (!disciplinasPorPeriodo[periodo]) {
        disciplinasPorPeriodo[periodo] = [];
      }
      disciplinasPorPeriodo[periodo].push(d);
    });

    // Ordenar períodos (mais recente primeiro)
    const periodos = Object.keys(disciplinasPorPeriodo).sort((a, b) => {
      if (a === "Sem Turma") return 1;
      if (b === "Sem Turma") return -1;
      return b.localeCompare(a);
    });

    return `
      <div style="display: flex; flex-direction: column; gap: 2rem;">
        ${
      periodos.map((periodo) => `
          <div style="background: var(--white); padding: 1.5rem; border-radius: var(--radius-lg); box-shadow: var(--shadow-sm);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
              <h3 style="margin: 0; color: var(--text-main);">
                <span style="color: var(--primary);">Período:</span> ${
        escapeHTML(periodo)
      }
              </h3>
              <span class="badge" style="background: var(--secondary); color: var(--text-main);">
                ${disciplinasPorPeriodo[periodo].length} disciplina(s)
              </span>
            </div>

            <div class="table-responsive">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Disciplina</th>
                    <th>Módulo</th>
                    <th>Turma</th>
                    <th>Alunos</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  ${
        disciplinasPorPeriodo[periodo].map((d) => `
                    <tr>
                      <td>
                        <div class="fw-600 text-main">${
          escapeHTML(d.disciplinas_base?.nome)
        }</div>
                      </td>
                      <td>${escapeHTML(d.disciplinas_base?.modulo)}</td>
                      <td>${
          d.turmas
            ? escapeHTML(d.turmas.nome)
            : '<span style="color: var(--text-muted);">—</span>'
        }</td>
                      <td>
                        ${
          d.turmas
            ? `
                          <button class="btn btn-secondary btn-sm btn-contar-alunos" data-turma="${d.turmas.id}" style="padding: 0.2rem 0.5rem; font-size: 0.75rem;">
                            Ver Alunos
                          </button>
                        `
            : '<span style="color: var(--text-muted);">—</span>'
        }
                      </td>
                      <td>
                        <div style="display: flex; gap: 5px;">
                          <button class="btn btn-primary btn-sm btn-lancar-notas" data-disciplina="${
          escapeHTML(d.disciplinas_base?.nome)
        }" data-disciplina-id="${d.id}" data-turma="${d.turmas?.id || ""}" ${
          !d.turmas ? "disabled" : ""
        } style="font-size: 0.75rem;">
                            Notas
                          </button>
                          <button class="btn btn-secondary btn-sm btn-registrar-aula" data-id="${d.id}" data-nome="${
          escapeHTML(d.disciplinas_base?.nome)
        }" style="font-size: 0.75rem;">
                            Aulas
                          </button>
                        </div>
                      </td>
                    </tr>
                  `).join("")
      }
                </tbody>
              </table>
            </div>
          </div>
        `).join("")
    }
      </div>
    `;
  };

  // =====================================================
  // ABA 2: LANÇAR NOTAS (Fluxo Otimizado)
  // =====================================================
  const renderLancarNotas = (): string => `
    <div id="painel-notas">
      <div style="background: var(--white); padding: 1.5rem; border-radius: var(--radius-lg); box-shadow: var(--shadow-sm);">
        <div style="margin-bottom: 1.5rem;">
          <h3 style="margin: 0 0 0.5rem 0; color: var(--text-main);">Lançar Notas</h3>
          <p style="margin: 0; color: var(--text-muted); font-size: 0.9rem;">Selecione uma disciplina para ver e editar as notas dos alunos.</p>
        </div>

        <!-- Seletor de Disciplina -->
        <div style="display: flex; gap: 1rem; margin-bottom: 1.5rem;">
          <div class="form-group" style="flex: 1; margin: 0;">
            <label class="label" for="select-disciplina-notas">Selecione a Disciplina:</label>
            <select id="select-disciplina-notas" class="input">
              <option value="">-- Escolha uma disciplina com turma vinculada --</option>
              ${
    disciplinas?.filter((d) => d.turmas).map((d) => `
                <option value="${d.id}" data-nome="${
      escapeHTML(d.disciplinas_base?.nome)
    }" data-turma="${d.turmas!.id}" data-turma-nome="${
      escapeHTML(d.turmas!.nome)
    }" data-tipo-curso="${d.turmas?.cursos?.tipo_curso || 'tecnico'}">
                  ${escapeHTML(d.disciplinas_base?.nome)} (${escapeHTML(d.disciplinas_base?.modulo)}) - ${
      escapeHTML(d.turmas!.nome)
    }
                </option>
              `).join("") || ""
  }
            </select>
          </div>
        </div>

        <div id="tabela-notas-container">
          <div style="text-align: center; padding: 2rem; color: var(--text-muted);">
            <p>Selecione uma disciplina acima para carregar os alunos.</p>
          </div>
        </div>
      </div>
    </div>
  `;

  // =====================================================
  // ABA 3: REGISTRO DE AULAS (Melhorada)
  // =====================================================
  const renderRegistroAulas = (): string => `
    <div id="painel-aulas">
      <div style="background: var(--white); padding: 1.5rem; border-radius: var(--radius-lg); box-shadow: var(--shadow-sm);">
        <div style="margin-bottom: 1.5rem;">
          <h3 style="margin: 0 0 0.5rem 0; color: var(--text-main);">Diário de Aulas</h3>
          <p style="margin: 0; color: var(--text-muted); font-size: 0.9rem;">Registre o conteúdo ministrado em cada aula.</p>
        </div>

        <!-- Seletor de Disciplina -->
        <div style="display: flex; gap: 1rem; margin-bottom: 1.5rem;">
          <div class="form-group" style="flex: 1; margin: 0;">
            <label class="label" for="select-disciplina-aulas">Selecione a Disciplina:</label>
            <select id="select-disciplina-aulas" class="input">
              <option value="">-- Escolha uma disciplina --</option>
              ${
    disciplinas?.map((d) => `
                <option value="${d.id}" data-nome="${
      escapeHTML(d.disciplinas_base?.nome)
    }" data-modulo="${escapeHTML(d.disciplinas_base?.modulo)}">
                  ${escapeHTML(d.disciplinas_base?.nome)} (${escapeHTML(d.disciplinas_base?.modulo)})
                </option>
              `).join("") || ""
  }
            </select>
          </div>
        </div>

        <div id="tabela-aulas-container">
          <div style="text-align: center; padding: 2rem; color: var(--text-muted);">
            <p>Selecione uma disciplina acima para ver e registrar aulas.</p>
          </div>
        </div>
      </div>
    </div>
  `;

  // =====================================================
  // ESTRUTURA PRINCIPAL
  // =====================================================
  container.innerHTML = `
    <header class="view-header">
      <h1 class="title">Painel do Professor</h1>
      <p class="subtitle">Gerencie suas disciplinas, notas e registros de aulas.</p>
    </header>

    <div class="tabs-container">
      <button class="tab-btn active" data-tab="disciplinas">Minhas Disciplinas</button>
      <button class="tab-btn" data-tab="notas">Lançar Notas</button>
      <button class="tab-btn" data-tab="aulas">Diário de Aulas</button>
    </div>

    <div id="tab-disciplinas" class="tab-content">
      ${renderMinhasDisciplinas()}
    </div>

    <div id="tab-notas" class="tab-content" style="display: none;">
      ${renderLancarNotas()}
    </div>

    <div id="tab-aulas" class="tab-content" style="display: none;">
      ${renderRegistroAulas()}
    </div>
  `;

  // =====================================================
  // LÓGICA DAS TABS
  // =====================================================
  const tabBtns = container.querySelectorAll(".tab-btn");
  const tabContents = container.querySelectorAll(".tab-content");

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const tab = (btn as HTMLButtonElement).getAttribute("data-tab");

      tabBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      tabContents.forEach((content) => {
        const el = content as HTMLElement;
        el.style.display = "none";
        el.classList.remove("tab-enter");
      });
      const target = container.querySelector(`#tab-${tab}`) as HTMLElement | null;
      if (target) {
        target.style.display = "block";
        void target.offsetWidth;
        target.classList.add("tab-enter");
      }
    });
  });

  // =====================================================
  // LÓGICA DA ABA 1: CONTAR ALUNOS POR TURMA
  // =====================================================
  const btnsContarAlunos = container.querySelectorAll(".btn-contar-alunos");
  btnsContarAlunos.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const turmaId = (btn as HTMLButtonElement).getAttribute("data-turma");
      (btn as HTMLButtonElement).disabled = true;
      (btn as HTMLButtonElement).textContent = "...";

      const { count, error } = await ProfessorService.contarAlunosTurma(
        turmaId!,
      ) as { count: number; error: { message: string } | null };

      if (error) {
        toast.error("Erro ao contar alunos: " + error.message);
        (btn as HTMLButtonElement).textContent = "Erro";
      } else {
        (btn as HTMLButtonElement).textContent = `${count} aluno(s)`;
      }

      setTimeout(() => {
        (btn as HTMLButtonElement).disabled = false;
        (btn as HTMLButtonElement).textContent = "Ver Alunos";
      }, 3000);
    });
  });

  // =====================================================
  // LÓGICA DA ABA 2: LANÇAR NOTAS (Otimizada)
  // =====================================================
  const selectDisciplinaNotas = container.querySelector(
    "#select-disciplina-notas",
  ) as HTMLSelectElement;
  const tabelaNotasContainer = container.querySelector(
    "#tabela-notas-container",
  ) as HTMLElement;

  selectDisciplinaNotas.addEventListener("change", async () => {
    const selectedOption =
      selectDisciplinaNotas.options[selectDisciplinaNotas.selectedIndex];

    if (!selectedOption.value) {
      tabelaNotasContainer.innerHTML = `
        <div style="text-align: center; padding: 2rem; color: var(--text-muted);">
          <p>Selecione uma disciplina acima para carregar os alunos.</p>
        </div>
      `;
      return;
    }

    const disciplinaNome = selectedOption.getAttribute("data-nome")!;
    const turmaId = selectedOption.getAttribute("data-turma")!;
    const tipoCurso = selectedOption.getAttribute("data-tipo-curso")!;
    const isFormacao = tipoCurso === 'formacao';

    tabelaNotasContainer.innerHTML = skeletonCard();

    const { data: alunosComNotas, error } = await ProfessorService
      .getNotasDaDisciplina(disciplinaNome, turmaId) as {
        data: AlunoNota[] | null;
        error: { message: string } | null;
      };

    if (error) {
      tabelaNotasContainer.innerHTML =
        `<p class="error-text">Erro ao carregar alunos: ${error.message}</p>`;
      return;
    }

    if (!alunosComNotas || alunosComNotas.length === 0) {
      tabelaNotasContainer.innerHTML = `
        <div style="text-align: center; padding: 2rem; color: var(--text-muted);">
          <p>Não há alunos matriculados nesta turma.</p>
        </div>
      `;
      return;
    }

    // Filtrar alunos pendentes (matrícula tardia — disciplina já encerrada)
    const alunosAtivos = alunosComNotas.filter((a: any) => !a.pendente)
    const alunosPendentes = alunosComNotas.filter((a: any) => a.pendente)

    if (alunosAtivos.length === 0) {
      tabelaNotasContainer.innerHTML = `
        <div style="text-align: center; padding: 2rem; color: var(--text-muted);">
          <p>Todos os alunos desta disciplina estão pendentes (matrícula tardia).</p>
          <p style="font-size: 0.85rem;">Eles precisarão cursar esta disciplina em uma turma futura.</p>
        </div>
      `;
      return;
    }

    // Renderizar tabela de notas
    let pendentesAlert = ''
    if (alunosPendentes.length > 0) {
      pendentesAlert = `
        <div style="background: #FEF3C7; padding: 0.75rem 1rem; border-radius: 6px; margin-bottom: 1rem; font-size: 0.85rem; color: #92400E;">
          <strong>⚠️ ${alunosPendentes.length} aluno(s)</strong> com matrícula tardia não aparecem na lista abaixo. 
          Eles cursarão esta disciplina em turma futura (status: Falta cursar).
        </div>
      `
    }

    const renderNotaInput = (a: any) => {
      if (isFormacao) {
        const conceitoAtual = a.nota?.conceito || ''
        return `
          <td colspan="5" style="text-align: center;">
            <select class="input conceito-input" style="width: 120px; padding: 0.5rem; text-align: center; font-size: 1rem;">
              <option value="">—</option>
              <option value="A" ${conceitoAtual === 'A' ? 'selected' : ''}>A — Excelente</option>
              <option value="B" ${conceitoAtual === 'B' ? 'selected' : ''}>B — Bom</option>
              <option value="C" ${conceitoAtual === 'C' ? 'selected' : ''}>C — Regular</option>
            </select>
          </td>
          <td class="media-teoria" style="text-align: center; font-weight: bold; background: #f0f8ff;">
            ${conceitoAtual ? ({ 'A': '10.0', 'B': '7.5', 'C': '5.0' })[conceitoAtual] + ' (' + conceitoAtual + ')' : '—'}
          </td>
          <td style="text-align: center;">—</td>
          <td class="media-final" style="text-align: center; font-weight: bold; color: var(--primary); background: #fff8e6;">
            ${conceitoAtual ? ({ 'A': '10.0', 'B': '7.5', 'C': '5.0' })[conceitoAtual] : '—'}
          </td>
        `
      }
      return `
        <td style="text-align: center;">
          <input type="number" class="input nota-input" min="0" max="10" step="0.1" value="${
        a.nota?.n1 || ""
      }" placeholder="—" style="width: 70px; padding: 0.5rem; text-align: center; font-size: 1rem;">
        </td>
        <td style="text-align: center;">
          <input type="number" class="input nota-input" min="0" max="10" step="0.1" value="${
        a.nota?.n2 || ""
      }" placeholder="—" style="width: 70px; padding: 0.5rem; text-align: center; font-size: 1rem;">
        </td>
        <td style="text-align: center;">
          <input type="number" class="input nota-input" min="0" max="10" step="0.1" value="${
        a.nota?.n3 || ""
      }" placeholder="—" style="width: 70px; padding: 0.5rem; text-align: center; font-size: 1rem;">
        </td>
        <td class="media-teoria" style="text-align: center; font-weight: bold; background: #f0f8ff;">
          —
        </td>
        <td style="text-align: center;">
          <input type="number" class="input rec-input" min="0" max="10" step="0.1" value="${
        a.nota?.rec || ""
      }" placeholder="—" style="width: 70px; padding: 0.5rem; text-align: center; font-size: 1rem;">
        </td>
        <td class="media-final" style="text-align: center; font-weight: bold; color: var(--primary); background: #fff8e6;">
          —
        </td>
      `
    }

    const headerNotas = isFormacao
      ? `<th style="text-align: center;" colspan="5">Conceito</th>
         <th style="text-align: center; background: var(--secondary);">Equiv.</th>
         <th style="text-align: center;">Rec.</th>`
      : `<th style="text-align: center;">N1</th>
         <th style="text-align: center;">N2</th>
         <th style="text-align: center;">N3</th>
         <th style="text-align: center; background: var(--secondary);">Média</th>
         <th style="text-align: center;">Rec.</th>`

    const legendFooter = isFormacao
      ? `<span style="color: var(--success);">■</span> Aprovado (≥ B) &nbsp;
         <span style="color: var(--danger);">■</span> Reprovado (< B) &nbsp;
         <small>Equivalência: A=10, B=7.5, C=5</small>`
      : `<span style="color: var(--success);">■</span> Aprovado (≥ 7.0) &nbsp;
         <span style="color: var(--danger);">■</span> Reprovado (< 7.0)`

    const btnLabel = isFormacao ? 'Salvar Conceitos' : 'Salvar Todas as Notas'

    tabelaNotasContainer.innerHTML = pendentesAlert + `
      <div class="table-responsive" data-tipo-curso="${tipoCurso}">
        <table class="data-table">
          <thead>
            <tr>
              <th style="width: 25%;">Aluno</th>
              <th style="text-align: center;">Faltas</th>
              ${headerNotas}
              <th style="text-align: center; background: var(--accent-light);">Final</th>
            </tr>
          </thead>
          <tbody>
            ${
      alunosAtivos.map((a: any) => `
              <tr class="nota-row" data-aluno-id="${a.aluno_id}">
                <td>
                  <div class="fw-600 text-main" style="font-size: 0.9rem;">${
        escapeHTML(a.aluno_nome)
      }</div>
                </td>
                <td style="text-align: center;">
                  <input type="number" class="input faltas-input" min="0" value="${
        a.nota?.faltas || 0
      }" style="width: 50px; padding: 0.3rem; text-align: center;">
                </td>
                ${renderNotaInput(a)}
              </tr>
            `).join("")
    }
          </tbody>
        </table>
      </div>

      <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--secondary);">
        <div style="font-size: 0.8rem; color: var(--text-muted);">
          ${legendFooter}
        </div>
        <button class="btn btn-primary" id="btn-salvar-todas-notas">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-right: 8px;">
            <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
            <polyline points="17 21 17 13 7 13 7 21"/>
            <polyline points="7 3 7 8 15 8"/>
          </svg>
          ${btnLabel}
        </button>
      </div>
    `;

    // Configurar cálculo automático de médias
    const rows = tabelaNotasContainer.querySelectorAll(".nota-row");
    const isFormacaoTable = isFormacao;

    if (isFormacaoTable) {
      rows.forEach((row) => {
        const conceitoSelect = row.querySelector(".conceito-input") as HTMLSelectElement;
        const mediaTeoriaCell = row.querySelector(".media-teoria");
        const mediaFinalCell = row.querySelector(".media-final");

        const calcConceito = () => {
          const val = conceitoSelect?.value as 'A' | 'B' | 'C' | '';
          if (!val) {
            if (mediaTeoriaCell) {
              (mediaTeoriaCell as HTMLElement).textContent = '—';
              (mediaTeoriaCell as HTMLElement).style.color = 'inherit';
            }
            if (mediaFinalCell) {
              (mediaFinalCell as HTMLElement).textContent = '—';
              (mediaFinalCell as HTMLElement).style.color = 'inherit';
            }
            return;
          }
          const equiv = { 'A': 10, 'B': 7.5, 'C': 5 }[val];
          const color = equiv >= 7.5 ? 'var(--success)' : 'var(--danger)';
          if (mediaTeoriaCell) {
            (mediaTeoriaCell as HTMLElement).textContent = equiv.toFixed(1) + ' (' + val + ')';
            (mediaTeoriaCell as HTMLElement).style.color = color;
            (mediaTeoriaCell as HTMLElement).style.fontWeight = 'bold';
          }
          if (mediaFinalCell) {
            (mediaFinalCell as HTMLElement).textContent = equiv.toFixed(1);
            (mediaFinalCell as HTMLElement).style.color = color;
            (mediaFinalCell as HTMLElement).style.fontWeight = 'bold';
          }
        };

        conceitoSelect?.addEventListener('change', calcConceito);
        calcConceito();
      });
    } else {
      rows.forEach((row) => {
        const notasInputs = row.querySelectorAll(".nota-input");
        const mediaTeoriaCell = row.querySelector(".media-teoria");
        const recInput = row.querySelector(".rec-input") as HTMLInputElement;
        const mediaFinalCell = row.querySelector(".media-final");

        const calculateGrades = () => {
          let sum = 0;
          let count = 0;
          notasInputs.forEach((input) => {
            const val = parseFloat((input as HTMLInputElement).value);
            if (!isNaN(val) && val > 0) {
              sum += val;
              count++;
            }
          });

          if (count === 0) {
            (mediaTeoriaCell as HTMLElement).textContent = "—";
            (mediaTeoriaCell as HTMLElement).style.color = "inherit";
            (mediaFinalCell as HTMLElement).textContent = "—";
            (mediaFinalCell as HTMLElement).style.color = "inherit";
            return;
          }

          const mediaTeoria = sum / count;
          const colorTeoria = mediaTeoria >= 7 ? "var(--success)" : "var(--danger)";

          (mediaTeoriaCell as HTMLElement).textContent = mediaTeoria.toFixed(1);
          (mediaTeoriaCell as HTMLElement).style.color = colorTeoria;
          (mediaTeoriaCell as HTMLElement).style.fontWeight = "bold";

          const recVal = parseFloat(recInput.value);
          const hasRec = !isNaN(recVal) && recVal > 0;
          const mediaFinalVal = hasRec ? (mediaTeoria + recVal) / 2 : mediaTeoria;
          const colorFinal = mediaFinalVal >= 7 ? "var(--success)" : "var(--danger)";

          (mediaFinalCell as HTMLElement).textContent = mediaFinalVal.toFixed(1);
          (mediaFinalCell as HTMLElement).style.color = colorFinal;
          (mediaFinalCell as HTMLElement).style.fontWeight = "bold";
        };

        notasInputs.forEach((input) =>
          (input as HTMLInputElement).addEventListener("input", calculateGrades)
        );
        recInput.addEventListener("input", calculateGrades);

        // Trigger initial calculation
        calculateGrades();
      });
    }

    // Lógica de salvar todas as notas
    const btnSalvarTodas = tabelaNotasContainer.querySelector(
      "#btn-salvar-todas-notas",
    ) as HTMLButtonElement;
    if (btnSalvarTodas) {
      btnSalvarTodas.addEventListener("click", async () => {
        btnSalvarTodas.disabled = true;
        btnSalvarTodas.innerHTML =
          '<span class="spinner" style="width: 16px; height: 16px; border-width: 2px;"></span> Salvando...';

        const notasArray: any[] = [];
        rows.forEach((row) => {
          const alunoId = (row as HTMLElement).getAttribute("data-aluno-id")!;
          const alunoData = alunosComNotas?.find(a => a.aluno_id === alunoId);
          const faltas =
            (row.querySelector(".faltas-input") as HTMLInputElement).value;

          if (isFormacao) {
            const conceito =
              (row.querySelector(".conceito-input") as HTMLSelectElement).value as 'A' | 'B' | 'C';
            notasArray.push({
              aluno_id: alunoId,
              faltas,
              conceito: conceito || undefined,
              versao: alunoData?.versao ?? 1
            });
          } else {
            const n1 =
              (row.querySelectorAll(".nota-input")[0] as HTMLInputElement).value;
            const n2 =
              (row.querySelectorAll(".nota-input")[1] as HTMLInputElement).value;
            const n3 =
              (row.querySelectorAll(".nota-input")[2] as HTMLInputElement).value;
            const rec =
              (row.querySelector(".rec-input") as HTMLInputElement).value;

            notasArray.push({ 
              aluno_id: alunoId, 
              faltas, 
              n1, 
              n2, 
              n3, 
              rec,
              versao: alunoData?.versao ?? 1 
            });
          }
        });

        const { error } = await ProfessorService.salvarNotasEmLote(
          disciplinaNome,
          notasArray,
        );

        if (error) {
          if (error.code === 'CONFLICT') {
            toast.error("Conflito de edição: alguns dados foram modificados por outro usuário. Recarregue a página e tente novamente.");
            setTimeout(() => selectDisciplinaNotas.dispatchEvent(new Event('change')), 2000);
          } else {
            toast.error("Erro ao salvar notas: " + error.message);
          }
          return;
        }
        toast.success("Todas as notas foram salvas com sucesso!");

        btnSalvarTodas.disabled = false;
        btnSalvarTodas.innerHTML = `
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-right: 8px;">
            <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
            <polyline points="17 21 17 13 7 13 7 21"/>
            <polyline points="7 3 7 8 15 8"/>
          </svg>
          Salvar Todas as Notas
        `;
      });
    }
  });

  // =====================================================
  // LÓGICA DA ABA 3: REGISTRO DE AULAS
  // =====================================================
  const selectDisciplinaAulas = container.querySelector(
    "#select-disciplina-aulas",
  ) as HTMLSelectElement;
  const tabelaAulasContainer = container.querySelector(
    "#tabela-aulas-container",
  ) as HTMLElement;

  selectDisciplinaAulas.addEventListener("change", async () => {
    const selectedOption =
      selectDisciplinaAulas.options[selectDisciplinaAulas.selectedIndex];

    if (!selectedOption.value) {
      tabelaAulasContainer.innerHTML = `
        <div style="text-align: center; padding: 2rem; color: var(--text-muted);">
          <p>Selecione uma disciplina acima para ver e registrar aulas.</p>
        </div>
      `;
      return;
    }

    const disciplinaId = selectedOption.value;
    const disciplinaNome = selectedOption.getAttribute("data-nome")!;

    tabelaAulasContainer.innerHTML = skeletonCard();

    const { data: aulas, error } = await ProfessorService.getAulasDaDisciplina(
      disciplinaId,
    ) as { data: AulaData[] | null; error: { message: string } | null };

    if (error) {
      tabelaAulasContainer.innerHTML =
        `<p class="error-text">Erro ao carregar aulas: ${error.message}</p>`;
      return;
    }

    // Renderizar formulário e histórico
    tabelaAulasContainer.innerHTML = `
      <!-- Formulário Nova Aula -->
      <div style="background: #f8fafc; padding: 1.5rem; border-radius: 8px; margin-bottom: 1.5rem; border: 1px solid var(--secondary);">
        <h4 style="margin: 0 0 1rem 0; color: var(--text-main);">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-right: 8px; vertical-align: text-bottom;">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="16"/>
            <line x1="8" y1="12" x2="16" y2="12"/>
          </svg>
          Registrar Nova Aula
        </h4>
        <form id="form-nova-aula" style="display: flex; gap: 1rem; align-items: flex-end; flex-wrap: wrap;">
          <input type="hidden" name="turma_disciplina_id" value="${disciplinaId}">
          <input type="hidden" name="professor_id" value="${profile.id}">

          <div class="form-group" style="flex: 0; margin: 0; min-width: 140px;">
            <label class="label" for="aula-data">Data</label>
            <input type="date" id="aula-data" name="data" class="input" value="${
      new Date().toISOString().split("T")[0]
    }" required>
          </div>

          <div class="form-group" style="flex: 1; margin: 0; min-width: 250px;">
            <label class="label" for="aula-conteudo">Conteúdo Ministrado</label>
            <input type="text" id="aula-conteudo" name="conteudo" class="input" placeholder="Descreva o conteúdo da aula..." required>
          </div>

          <button type="submit" class="btn btn-primary" style="height: 42px;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-right: 6px;">
              <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
              <polyline points="17 21 17 13 7 13 7 21"/>
              <polyline points="7 3 7 8 15 8"/>
            </svg>
            Registrar
          </button>
        </form>
      </div>

      <!-- Histórico de Aulas -->
      <div style="background: var(--white); padding: 1.5rem; border-radius: var(--radius-md); border: 1px solid var(--border);">
        <h4 style="margin: 0 0 1rem 0; color: var(--text-main);">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-right: 8px; vertical-align: text-bottom;">
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12 6 12 12 16 14"/>
          </svg>
          Histórico de Aulas
          <span style="font-size: 0.8rem; color: var(--text-muted); font-weight: normal;">(${
      aulas?.length || 0
    } registro(s))</span>
        </h4>

        ${
      !aulas || aulas.length === 0
        ? `
          <div style="text-align: center; padding: 2rem; color: var(--text-muted);">
            <p>Nenhuma aula registrada ainda.</p>
            <p style="font-size: 0.8rem;">Use o formulário acima para registrar a primeira aula.</p>
          </div>
        `
        : `
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th style="width: 120px;">Data</th>
                  <th>Conteúdo</th>
                  <th style="width: 100px;">Ações</th>
                </tr>
              </thead>
              <tbody>
                ${
          aulas.map((a) => `
                  <tr data-aula-id="${a.id}">
                    <td>
                      <div style="font-weight: 600; color: var(--primary);">
                        ${formatDateBR(a.data)}
                      </div>
                    </td>
                    <td>
                      <div class="aula-conteudo" style="color: var(--text-main);">
                        ${escapeHTML(a.conteudo)}
                      </div>
                    </td>
                    <td>
                      <div style="display: flex; gap: 0.5rem;">
                        <button class="btn btn-editar-aula" data-id="${a.id}" data-conteudo="${escapeHTML(a.conteudo).replace(/"/g, '&quot;')}" data-data="${a.data}" style="background: transparent; border: 1px solid var(--primary); color: var(--primary); font-size: 0.7rem; padding: 0.3rem 0.5rem; border-radius: 4px; cursor: pointer;">
                          Editar
                        </button>
                        <button class="btn btn-remover-aula" data-id="${a.id}" style="background: transparent; border: 1px solid var(--danger); color: var(--danger); font-size: 0.7rem; padding: 0.3rem 0.5rem; border-radius: 4px; cursor: pointer;">
                          Remover
                        </button>
                      </div>
                    </td>
                  </tr>
                `).join("")
        }
              </tbody>
            </table>
          </div>
        `
    }
      </div>
    `;

    // Lógica de registro de nova aula
    const formNovaAula = tabelaAulasContainer.querySelector(
      "#form-nova-aula",
    ) as HTMLFormElement;
    if (formNovaAula) {
      formNovaAula.addEventListener("submit", async (e: Event) => {
        e.preventDefault();

        const formData = new FormData(formNovaAula);
        const data = formData.get("data") as string;
        const conteudo = formData.get("conteudo") as string;

        const btn = formNovaAula.querySelector(
          'button[type="submit"]',
        ) as HTMLButtonElement;
        btn.disabled = true;
        btn.textContent = "Registrando...";

        const { error } = await ProfessorService.registrarAula({
          turma_disciplina_id: disciplinaId, // No UI disciplinaId refere-se ao ID da oferta
          professor_id: profile.id,
          data: data,
          conteudo: conteudo,
        });

        if (error) {
          toast.error("Erro ao registrar aula: " + error.message);
        } else {
          toast.success("Aula registrada com sucesso!");
          formNovaAula.reset();
          (container.querySelector("#aula-data") as HTMLInputElement).value =
            new Date().toISOString().split("T")[0];
          // Recarregar aulas
          selectDisciplinaAulas.dispatchEvent(new Event("change"));
        }

        btn.disabled = false;
        btn.innerHTML = `
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-right: 6px;">
            <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
            <polyline points="17 21 17 13 7 13 7 21"/>
            <polyline points="7 3 7 8 15 8"/>
          </svg>
          Registrar
        `;
      });
    }

    // Lógica de editar aula - Modal
    const btnsEditarAula = tabelaAulasContainer.querySelectorAll(".btn-editar-aula");
    btnsEditarAula.forEach((btn) => {
      btn.addEventListener("click", () => {
        const aulaId = btn.getAttribute("data-id");
        const conteudo = btn.getAttribute("data-conteudo") || "";
        const data = btn.getAttribute("data-data") || "";

        const existingModal = document.getElementById("modal-edit-aula-prof");
        if (existingModal) existingModal.remove();

        const modal = document.createElement("div");
        modal.id = "modal-edit-aula-prof";
        modal.style.cssText = `
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 10000;
        `;

        modal.innerHTML = `
          <div style="background: var(--white); padding: 2rem; border-radius: var(--radius-lg); border: 1px solid var(--border); max-width: 500px; width: 90%; max-height: 80vh; overflow-y: auto; box-shadow: var(--shadow-lg);">
            <h3 style="margin: 0 0 1.5rem 0; color: var(--text-main);">Editar Aula</h3>
            <form id="form-edit-aula-prof">
              <div class="form-group">
                <label class="label" for="edit-aula-data">Data da Aula</label>
                <input type="date" id="edit-aula-data" class="input" value="${escapeHTML(data)}" required>
              </div>
              <div class="form-group">
                <label class="label" for="edit-aula-conteudo">Conteúdo Ministrado</label>
                <textarea id="edit-aula-conteudo" class="input" rows="6" required></textarea>
              </div>
              <div style="display: flex; gap: 1rem; margin-top: 1.5rem;">
                <button type="submit" class="btn btn-primary" style="flex: 1;">Salvar Alterações</button>
                <button type="button" id="btn-cancel-edit" class="btn" style="flex: 1; background: var(--secondary); color: var(--text-main);">Cancelar</button>
              </div>
            </form>
          </div>
        `;

        const conteudoInput = modal.querySelector("#edit-aula-conteudo") as HTMLTextAreaElement | null;
        if (conteudoInput) conteudoInput.value = String(conteudo ?? "");

        document.body.appendChild(modal);

        const closeModal = () => modal.remove();
        modal.querySelector("#btn-cancel-edit")?.addEventListener("click", closeModal);
        modal.addEventListener("click", (e) => {
          if (e.target === modal) closeModal();
        });

        modal.querySelector("#form-edit-aula-prof")?.addEventListener("submit", async (e: Event) => {
          e.preventDefault();
          const novaData = (modal.querySelector("#edit-aula-data") as HTMLInputElement).value;
          const novoConteudo = (modal.querySelector("#edit-aula-conteudo") as HTMLTextAreaElement).value;

          if (!novaData || !novoConteudo) {
            toast.error("Preencha todos os campos!");
            return;
          }

          const submitBtn = modal.querySelector('button[type="submit"]') as HTMLButtonElement;
          submitBtn.disabled = true;
          submitBtn.textContent = "Salvando...";

          try {
            const { error } = await ProfessorService.atualizarAula(aulaId!, { data: novaData, conteudo: novoConteudo });
            if (error) throw error;
            toast.success("Aula atualizada com sucesso!");
            closeModal();
            selectDisciplinaAulas.dispatchEvent(new Event("change"));
          } catch (err: any) {
            toast.error("Erro ao atualizar: " + err.message);
          }

          submitBtn.disabled = false;
          submitBtn.textContent = "Salvar Alterações";
        });
      });
    });

    // Lógica de remover aula
    const btnsRemoverAula = tabelaAulasContainer.querySelectorAll(
      ".btn-remover-aula",
    );
    btnsRemoverAula.forEach((btn) => {
      btn.addEventListener("click", async () => {
        const aulaId = (btn as HTMLButtonElement).getAttribute("data-id");

        if (
          !window.confirm(
            "Certeza que deseja remover esta aula? Esta ação não pode ser desfeita.",
          )
        ) return;
        (btn as HTMLButtonElement).disabled = true;
        (btn as HTMLButtonElement).textContent = "...";

        const { error } = await ProfessorService.excluirAula(aulaId!);

        if (error) {
          toast.error("Erro ao remover aula: " + error.message);
          (btn as HTMLButtonElement).disabled = false;
          (btn as HTMLButtonElement).textContent = "Remover";
        } else {
          toast.success("Aula removida com sucesso!");
          // Recarregar aulas
          selectDisciplinaAulas.dispatchEvent(new Event("change"));
        }
      });
    });
  });

  // =====================================================
  // LÓGICA DOS BOTÕES DA ABA 1 (direcionar para outras abas)
  // =====================================================
  const btnsLancarNotas = container.querySelectorAll(".btn-lancar-notas");
  btnsLancarNotas.forEach((btn) => {
    btn.addEventListener("click", () => {
      // Mudar para aba de notas
      tabBtns.forEach((b) => b.classList.remove("active"));
      (container.querySelector('[data-tab="notas"]') as HTMLElement).classList
        .add("active");
      tabContents.forEach((content) =>
        (content as HTMLElement).style.display = "none"
      );
      (container.querySelector("#tab-notas") as HTMLElement).style.display =
        "block";

      // Selecionar a disciplina no dropdown
      const disciplinaId = (btn as HTMLButtonElement).getAttribute(
        "data-disciplina-id",
      )!;
      selectDisciplinaNotas.value = disciplinaId;
      selectDisciplinaNotas.dispatchEvent(new Event("change"));
    });
  });

  const btnsRegistrarAula = container.querySelectorAll(".btn-registrar-aula");
  btnsRegistrarAula.forEach((btn) => {
    btn.addEventListener("click", () => {
      // Mudar para aba de aulas
      tabBtns.forEach((b) => b.classList.remove("active"));
      (container.querySelector('[data-tab="aulas"]') as HTMLElement).classList
        .add("active");
      tabContents.forEach((content) =>
        (content as HTMLElement).style.display = "none"
      );
      (container.querySelector("#tab-aulas") as HTMLElement).style.display =
        "block";

      // Selecionar a disciplina no dropdown
      const disciplinaId = (btn as HTMLButtonElement).getAttribute("data-id")!;
      selectDisciplinaAulas.value = disciplinaId;
      selectDisciplinaAulas.dispatchEvent(new Event("change"));
    });
  });

  return container;
}
