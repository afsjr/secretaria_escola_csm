import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  "https://sistemacsm.vercel.app",
  "https://afsjr.github.io",
  "https://afsjr.github.io/secretaria_escola_csm"
]

const getCorsHeaders = (requestOrigin: string | null) => {
  const origin =
    requestOrigin && allowedOrigins.includes(requestOrigin)
      ? requestOrigin
      : allowedOrigins[0]
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Max-Age": "86400",
  }
}

serve(async (req) => {
  const requestOrigin = req.headers.get("Origin")
  const corsHeaders = getCorsHeaders(requestOrigin)

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    )

    const authHeader = req.headers.get("Authorization")
    console.log('Auth header presente:', !!authHeader)
    
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: { message: "Não autorizado." } }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      )
    }

    const token = authHeader.replace("Bearer ", "")
    console.log('Token extraído,长度:', token.length)
    
    const supabaseVerify = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? ""
    )
    const { data: { user }, error: authError } = await supabaseVerify.auth.getUser(token)
    console.log('Auth verify:', { userId: user?.id, authError })
    
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: { message: "Token inválido." } }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      )
    }

    const { data: userPerfil, error: perfilError } = await supabaseAdmin
      .from("perfis")
      .select("perfil")
      .eq("id", user.id)
      .single()

    console.log('Perfil buscar:', { perfil: userPerfil?.perfil, perfilError })

    if (perfilError || !userPerfil) {
      return new Response(
        JSON.stringify({ error: { message: "Perfil não encontrado." } }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      )
    }

    const perfisAutorizados = ["admin", "master_admin", "secretaria", "coordenacao"]
    if (!perfisAutorizados.includes(userPerfil.perfil)) {
      return new Response(
        JSON.stringify({ error: { message: "Acesso negado." } }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      )
    }

    let targetUserId = null
    try {
      const body = await req.json()
      targetUserId = body?.targetUserId
    } catch (e) {
      console.error('Erro ao fazer parse do JSON:', e)
      return new Response(
        JSON.stringify({ error: { message: "Erro ao processar dados da requisição." } }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      )
    }

    if (!targetUserId) {
      return new Response(
        JSON.stringify({ error: { message: "ID do usuário é obrigatório." } }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      )
    }

    const { data: targetPerfil, error: targetPerfilError } = await supabaseAdmin
      .from("perfis")
      .select("perfil")
      .eq("id", targetUserId)
      .single()

    if (targetPerfilError || !targetPerfil) {
      return new Response(
        JSON.stringify({ error: { message: "Usuário alvo não encontrado." } }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      )
    }

    const callerRole = userPerfil.perfil
    const targetRole = targetPerfil.perfil
    const canResetTarget =
      callerRole === "master_admin" ||
      (callerRole === "admin" && !["master_admin", "admin"].includes(targetRole)) ||
      (["secretaria", "coordenacao"].includes(callerRole) && ["aluno", "professor"].includes(targetRole))

    if (!canResetTarget) {
      return new Response(
        JSON.stringify({ error: { message: "Permissão insuficiente para resetar a senha deste perfil." } }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      )
    }

    console.log('Resetando senha para usuário:', targetUserId)

    const { data, error } = await supabaseAdmin.auth.admin.updateUserById(targetUserId, {
      password: "csm1983#",
      user_metadata: { force_password_change: true }
    })

    if (error) {
      return new Response(
        JSON.stringify({ error: { message: error.message } }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      )
    }

    return new Response(
      JSON.stringify({ data: { success: true, message: "Senha resetada com sucesso." } }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    )

  } catch (error) {
    console.error('Erro geral no reset:', error)
    return new Response(
      JSON.stringify({ error: { message: "Erro interno do servidor: " + (error as Error).message } }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    )
  }
})