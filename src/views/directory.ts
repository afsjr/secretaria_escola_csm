import { getAllProfiles, getUserProfile } from "../auth/session";
import { createBadge, escapeHTML } from "../lib/security";
import { AdminService } from "../lib/admin-service";
import { toast } from "../lib/toast";
import { isMasterAdmin } from "../lib/authz";
import { ICONS } from "../lib/icons";
import { agruparPorPessoa, type PersonGroup } from "../lib/person-groups";
import type { UserProfile, UserRole } from "../types";

// Ordem de apresentação: Alunos → Professores → Secretaria → Admin → Master Admin
const PROFILE_ORDER = [
  "aluno",
  "professor",
  "secretaria",
  "coordenacao",
  "admin",
  "master_admin",
];

const PROFILE_LABELS: Record<string, string> = {
  aluno: `${ICONS.user} Alunos`,
  professor: `${ICONS.users} Professores`,
  secretaria: `${ICONS.clipboard} Secretaria`,
  coordenacao: `${ICONS.book} Coordenação`,
  admin: `${ICONS.lock} Administradores`,
  master_admin: `${ICONS.shield} Gestor do Sistema`,
};

const PROFILE_COLORS: Record<string, string> = {
  aluno: "#3B82F6",
  professor: "#10B981",
  secretaria: "#F59E0B",
  coordenacao: "#EC4899",
  admin: "#8B5CF6",
  master_admin: "#DC2626",
};

function renderPersonCard(
  group: PersonGroup,
  viewerRole: string | undefined,
): string {
  const nome = escapeHTML(group.nomeExibido);
  const targetPerfil = group.perfil;
  const isTargetMaster = targetPerfil === "master_admin";
  const isTargetAdmin = targetPerfil === "admin" || isTargetMaster;
  const viewerIsMaster = isMasterAdmin(viewerRole as UserRole);
  const accentColor = PROFILE_COLORS[targetPerfil] || "#6B7280";
  const multi = group.ids.length > 1;

  // master_admin só pode ser resetado por ele próprio (nunca exibe botão)
  // admin pode ser resetado por master_admin
  // todos os outros podem ser resetados por admin ou master_admin
  let canReset = true;
  let restrictedLabel = "";
  if (isTargetMaster) {
    canReset = false;
    restrictedLabel = `${ICONS.shield} Proprietário do Sistema`;
  } else if (targetPerfil === "admin" && !viewerIsMaster) {
    canReset = false;
    restrictedLabel = `${ICONS.lock} Acesso Restrito`;
  }

  const badgeLabel = isTargetMaster
    ? "[MASTER]"
    : (isTargetAdmin ? "[ADM]" : "");
  const badgeColor = isTargetMaster
    ? "var(--danger, #DC2626)"
    : "var(--primary)";

  const subLinha = multi
    ? `<div style="font-size: 0.78rem; color: var(--text-muted); margin-top: 2px;">
        ${group.ids.length} contas${
        group.emails.length
          ? ` · e-mails: ${escapeHTML(group.emails.join(", "))}`
          : ""
      }${
        group.cpfConflitante
          ? ` <span style="color: var(--danger, #DC2626); font-weight: 600;">${ICONS.warning} revisar · CPFs divergentes</span>`
          : ""
      }
      </div>`
    : "";

  return `
    <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.9rem 1.2rem; background: var(--white); border: 1px solid var(--border); gap: 1rem; transition: all 0.15s ease;"
         onmouseover="this.style.background='var(--secondary)'"
         onmouseout="this.style.background='var(--white)'">
      <span aria-hidden="true" style="width: 8px; height: 8px; border-radius: 50%; background: ${accentColor}; flex: 0 0 auto;"></span>
      <div style="flex: 1;">
        <div style="font-weight: 600; font-size: 0.95rem; color: var(--text-main);">
          ${nome}
          ${
    badgeLabel
      ? `<span style="font-size: 0.65rem; color: ${badgeColor}; font-weight: 800; margin-left: 6px; letter-spacing: 0.5px;">${badgeLabel}</span>`
      : ""
  }
        </div>
        ${subLinha}
      </div>
      <div>
        ${
    !canReset
      ? `<span style="font-size: 0.7rem; color: var(--text-muted-strong); font-style: italic;">${restrictedLabel}</span>`
      : `<button class="btn-reset-password" data-ids='${JSON.stringify(group.ids)}' data-nome="${nome}" style="background: var(--secondary); color: var(--text-main); font-size: 0.75rem; padding: 0.4rem 0.8rem; border-radius: 4px; font-weight: 600; cursor: pointer; border: 1px solid var(--border); transition: all 0.15s ease;">
            ${ICONS.refresh} Resetar Senha
          </button>`
  }
      </div>
    </div>
  `;
}

function renderProfileSection(
  profiles: UserProfile[],
  perfilType: string,
  viewerRole: string | undefined,
): string {
  const filtered = profiles.filter((p) => p.perfil === perfilType);
  if (filtered.length === 0) return "";

  const label = PROFILE_LABELS[perfilType] || perfilType;
  const accentColor = PROFILE_COLORS[perfilType] || "#6B7280";
  const grupos = agruparPorPessoa(filtered).sort((a, b) =>
    (a.nomeExibido || "").localeCompare(b.nomeExibido || "")
  );
  const cards = grupos
    .map((g) => renderPersonCard(g, viewerRole))
    .join("");

  return `
    <section style="margin-bottom: 2rem;">
      <header style="display: flex; align-items: center; gap: 0.8rem; margin-bottom: 0.8rem; padding-bottom: 0.5rem; border-bottom: 2px solid ${accentColor}20;">
        <h2 style="font-size: 1.15rem; font-weight: 700; color: var(--text-main); margin: 0;">${label}</h2>
        <span style="background: ${accentColor}15; color: ${accentColor}; font-size: 0.75rem; font-weight: 700; padding: 0.2rem 0.6rem; border-radius: 12px;">
          ${grupos.length}
        </span>
      </header>
      <div style="background: var(--white); border-radius: 8px; box-shadow: var(--shadow-sm); overflow: hidden;">
        ${cards}
      </div>
    </section>
  `;
}

export async function DirectoryView(): Promise<HTMLElement> {
  const container = document.createElement("div");
  container.className = "directory-view animate-in";

  const { data: profiles, error } = await getAllProfiles();
  const { data: viewerProfile } = await getUserProfile();
  const viewerRole = viewerProfile?.perfil as string | undefined;

  let bodyHTML = "";

  if (error) {
    bodyHTML =
      `<p style="color: var(--danger); padding: 1.5rem; background: var(--white); border-radius: 8px;">
      ${ICONS.warning} Erro ao carregar lista: ${escapeHTML(error.message)}
    </p>`;
  } else {
    // Group by profile type in the defined order: Alunos → Professores → Secretaria → Admin
    bodyHTML = PROFILE_ORDER
      .map((type) => renderProfileSection(profiles || [], type, viewerRole))
      .filter(Boolean)
      .join("");
  }

  const totalUsers = agruparPorPessoa(profiles || []).length;

  container.innerHTML = `
    <header style="margin-bottom: 2rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
      <div>
        <h1 style="font-size: 2rem; color: var(--text-main);">Usuários do Sistema</h1>
        <p style="color: var(--text-muted);">Organizados por perfil de acesso.</p>
      </div>
      <div style="background: var(--white); padding: 0.5rem 1rem; border-radius: 8px; box-shadow: var(--shadow-sm); font-size: 0.85rem; font-weight: 600; color: var(--text-main); display:flex;align-items:center;gap:6px;">
        ${ICONS.users} Total: ${totalUsers}
      </div>
    </header>

    <div id="profiles-list">
      ${bodyHTML}
    </div>
  `;

  // Lógica de Reset
  container.querySelectorAll(".btn-reset-password").forEach((btn) => {
    (btn as HTMLButtonElement).onclick = async () => {
      let ids: string[];
      try {
        ids = JSON.parse((btn as any).dataset.ids || "[]");
      } catch {
        ids = [];
      }
      const nome = (btn as any).dataset.nome;

      if (ids.length === 0) {
        toast.error("Nenhuma conta vinculada para resetar.");
        return;
      }

      if (
        confirm(
          `Deseja resetar a senha de ${nome} para csm1983#?\n\nO reset vale para TODAS as ${ids.length} contas vinculadas.\nO usuário será obrigado a trocar a senha no próximo acesso.`,
        )
      ) {
        (btn as HTMLButtonElement).disabled = true;
        (btn as HTMLButtonElement).innerHTML = `${ICONS.clock} Processando...`;

        const result = await AdminService.resetUserPasswords(ids, nome);

        console.log('Resultado reset senhas:', { result });

        const total = ids.length;
        const resetados = result.resetados.length;

        if (result.ok) {
          toast.success(`Senha de ${resetados} de ${total} contas de ${nome} resetada!`);
          (btn as HTMLButtonElement).innerHTML = `${ICONS.check} Resetada`;
          (btn as HTMLButtonElement).style.background = "var(--success)";
          (btn as HTMLButtonElement).style.color = "white";
          (btn as HTMLButtonElement).style.pointerEvents = "none";
        } else {
          const falhas = result.erros.map((e) => e.id).join(", ");
          toast.error(
            `Erro ao resetar: ${resetados} de ${total} contas resetadas. Falhas: ${falhas}`,
          );
          (btn as HTMLButtonElement).disabled = false;
          (btn as HTMLButtonElement).innerHTML = `${ICONS.refresh} Resetar Senha`;
        }
      }
    };
  });

  return container;
}
