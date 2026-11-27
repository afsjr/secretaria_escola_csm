import './styles/main.css'
import { supabase } from './lib/supabase'
import { LoginView } from './views/login'
import { SignupView } from './views/signup'
import { DashboardView } from './views/dashboard'
import { HomeView } from './views/home'
import { ForgotPasswordView } from './views/forgot-password'
import { ResetPasswordView } from './views/reset-password'
import { ForceChangePasswordView } from './views/force-change-password'
import { StudentDetailsView } from './views/student-details'
import { ProfessorDetailsView } from './views/professor-details'
import { GestaoTurmasView } from './views/gestao-turmas'
import { initKeyboardShortcuts } from './lib/keyboard-shortcuts'

// Keyboard shortcuts (only once)
initKeyboardShortcuts()

// Dark Mode initialization
function initTheme(): void {
  const stored = localStorage.getItem('theme')
  if (stored === 'dark') {
    document.documentElement.classList.add('dark')
  } else if (stored === 'light') {
    document.documentElement.classList.remove('dark')
  } else {
    // Follow system preference
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    document.documentElement.classList.toggle('dark', prefersDark)
  }
}

// Listen for system theme changes
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
  if (!localStorage.getItem('theme')) {
    document.documentElement.classList.toggle('dark', e.matches)
  }
})

initTheme()

const app = document.querySelector('#app') as HTMLElement | null

if (!app) {
  document.body.innerHTML = '<div style="padding:2rem;text-align:center;color:red;">Erro: elemento #app não encontrado</div>'
  throw new Error('#app element not found')
}

async function router(): Promise<void> {
  const hash = window.location.hash || '#/'
  const path = hash.split('&')[0].split('?')[0]

  if (!app) return

  try {
    const { data: { session } } = await supabase.auth.getSession()

    app.innerHTML = ''

    const isRecoveryFlow = hash.includes('type=recovery') || hash.includes('type=email')

    if (isRecoveryFlow && path !== '#/reset-password') {
      console.log('[router] Detected recovery flow, redirecting to #/reset-password')
      window.location.hash = '#/reset-password'
      return
    }

    // Se já está na página de reset-password, deixar renderizar normalmente
    // O token de recovery será processado automaticamente pelo Supabase

    // Check if user needs to change password (primeiro acesso)
    let precisaTrocarSenha = false
    if (session) {
      // Verificar se usuário já completou a troca de senha nesta sessão
      const senhaTrocadaNaSessao = sessionStorage.getItem('senha_trocada_sucesso')
      
      if (senhaTrocadaNaSessao) {
        console.log('[router] Senha trocada nesta sessão, removendo flag')
        sessionStorage.removeItem('senha_trocada_sucesso')
      } else {
        const { data: perfil } = await supabase
          .from('perfis')
          .select('primeiro_acesso')
          .eq('id', session.user.id)
          .single()
        
        if (perfil?.primeiro_acesso === true && path !== '#/force-change-password') {
          console.log('[router] Usuário precisa trocar senha (primeiro acesso)')
          app.appendChild(ForceChangePasswordView({ userId: session.user.id }))
          return
        }
      }
    }

    if (path.startsWith('#/dashboard') && !session) {
      window.location.hash = '#/'
      return
    }

    const isAuthRoute = path === '#/' || path === '#/signup' || path === '#/forgot-password'
    if (isAuthRoute && session) {
      window.location.hash = '#/dashboard'
      return
    }

    // Force password change route
    if (path === '#/force-change-password') {
      if (!session) {
        window.location.hash = '#/'
        return
      }
      app.appendChild(ForceChangePasswordView({ userId: session.user.id }))
      return
    }

    try {
      if (path === '#/') {
        app.appendChild(LoginView())
      } else if (path === '#/signup') {
        app.appendChild(SignupView())
      } else if (path === '#/home') {
        app.appendChild(HomeView())
      } else if (path === '#/forgot-password') {
        app.appendChild(ForgotPasswordView())
      } else if (path === '#/reset-password') {
        app.appendChild(ResetPasswordView())
      } else if (path.startsWith('#/dashboard')) {
        const subPath = path.replace('#/dashboard', '') || '/'
        app.appendChild(await DashboardView(session as any, subPath))
      } else if (path.startsWith('#/student-details')) {
        app.appendChild(await StudentDetailsView())
      } else if (path.startsWith('#/professor-details')) {
        app.appendChild(await ProfessorDetailsView())
      } else if (path.startsWith('#/gestao-turmas')) {
        app.appendChild(await GestaoTurmasView())
      } else {
        app.innerHTML = '<div style="padding: 2rem; text-align: center;"><h1>404</h1><p>Página não encontrada</p><a href="#/">Voltar para o início</a></div>'
      }
    } catch (err) {
      console.error('Render error:', err)
      app.innerHTML = `
        <div style="padding: 2rem; text-align: center; color: var(--danger); background: var(--white); border: 1px solid var(--danger); border-radius: 8px; margin: 20px;">
          <h2 style="margin-top: 0;">Erro ao carregar página</h2>
          <p>${err instanceof Error ? err.message : 'Erro desconhecido'}</p>
          <button onclick="window.location.reload()" style="background: var(--danger); color: var(--white); border: none; padding: 8px 16px; border-radius: 4px; cursor: pointer; margin-top: 10px;">
            Tentar Novamente
          </button>
        </div>
      `
    }
  } catch (err) {
    console.error('Initial router error:', err)
    app.innerHTML = '<p style="padding:20px; color:red;">Erro crítico na inicialização do sistema.</p>'
  }
}

// Listen for hash changes
window.addEventListener('hashchange', router)
window.addEventListener('load', router)

// Listen for Auth state changes (login/logout redirect)
supabase.auth.onAuthStateChange((event, session) => {
  console.log('[onAuthStateChange]', event, session?.user?.email)

  if (event === 'SIGNED_IN') {
    if (window.location.hash === '#/' || window.location.hash === '') {
      window.location.hash = '#/dashboard'
    }
  } else if (event === 'SIGNED_OUT') {
    window.location.hash = '#/'
  } else if (event === 'PASSWORD_RECOVERY') {
    console.log('[onAuthStateChange] PASSWORD_RECOVERY event detected')
    window.location.hash = '#/reset-password'
  } else if (event === 'USER_UPDATED' || event === 'TOKEN_REFRESHED') {
    // Some Supabase versions fire these events instead of PASSWORD_RECOVERY
    const hash = window.location.hash
    if (hash.includes('type=recovery') || hash.includes('access_token=')) {
      console.log('[onAuthStateChange] Recovery via hash detected')
      window.location.hash = '#/reset-password'
    }
  }
})
