-- =====================================================
-- SUPABASE SECURITY HARDENING - ONDA 1
-- Data: 2026-12-09
-- Bugs: BUG-20261209-R7P2, BUG-20261209-B4M6
-- =====================================================

-- 1. BUG-20261209-R7P2: Impedir auto-escalada de privilegios e alteracao
--    de campos protegidos em public.perfis por usuarios nao-administrativos.
CREATE OR REPLACE FUNCTION public.protect_perfis_sensitive_columns()
RETURNS TRIGGER AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.check_user_is_admin_or_secretaria() THEN
    IF NEW.perfil IS DISTINCT FROM OLD.perfil
       OR NEW.bloqueio_financeiro IS DISTINCT FROM OLD.bloqueio_financeiro
       OR NEW.email IS DISTINCT FROM OLD.email
       OR NEW.cadastro_desativado IS DISTINCT FROM OLD.cadastro_desativado THEN
      RAISE EXCEPTION 'Permissao negada para alterar campos protegidos do perfil.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS trg_protect_perfis_sensitive_columns ON public.perfis;
CREATE TRIGGER trg_protect_perfis_sensitive_columns
  BEFORE UPDATE ON public.perfis
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_perfis_sensitive_columns();

-- 2. BUG-20261209-B4M6: Alinhar policies do bucket 'instituicao-assets'
--    para contemplar o perfil 'master_admin' (dono exclusivo de configuracoes).
DROP POLICY IF EXISTS "Admin upload for instituicao-assets" ON storage.objects;
DROP POLICY IF EXISTS "Admin update for instituicao-assets" ON storage.objects;
DROP POLICY IF EXISTS "Admin delete for instituicao-assets" ON storage.objects;

CREATE POLICY "Admin upload for instituicao-assets"
ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'instituicao-assets'
  AND auth.uid() IN (
    SELECT id FROM public.perfis WHERE perfil IN ('master_admin', 'admin')
  )
);

CREATE POLICY "Admin update for instituicao-assets"
ON storage.objects
FOR UPDATE
USING (
  bucket_id = 'instituicao-assets'
  AND auth.uid() IN (
    SELECT id FROM public.perfis WHERE perfil IN ('master_admin', 'admin')
  )
);

CREATE POLICY "Admin delete for instituicao-assets"
ON storage.objects
FOR DELETE
USING (
  bucket_id = 'instituicao-assets'
  AND auth.uid() IN (
    SELECT id FROM public.perfis WHERE perfil IN ('master_admin', 'admin')
  )
);
