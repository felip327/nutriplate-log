-- Aluno #06 • NutriPlate Log — Diário Fotográfico de Refeições e Calorias
-- Rodar inteiro no SQL Editor do Supabase (pode rodar mais de uma vez)

-- 1. Tabela (script do card)
CREATE TABLE IF NOT EXISTS public.refeicoes_diario (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tipo_refeicao TEXT NOT NULL,
  calorias_est TEXT NOT NULL,
  foto_url TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  criado_em TIMESTAMPTZ DEFAULT NOW()
);

-- Complemento: o escopo pede registrar o local (casa/restaurante)
ALTER TABLE public.refeicoes_diario
  ADD COLUMN IF NOT EXISTS local_refeicao TEXT NOT NULL DEFAULT 'Casa';

-- 2. Row Level Security
ALTER TABLE public.refeicoes_diario ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Usuarios autenticados visualizam refeicoes_diario" ON public.refeicoes_diario;
CREATE POLICY "Usuarios autenticados visualizam refeicoes_diario"
  ON public.refeicoes_diario FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Usuario insere proprio registro em refeicoes_diario" ON public.refeicoes_diario;
CREATE POLICY "Usuario insere proprio registro em refeicoes_diario"
  ON public.refeicoes_diario FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- Complemento para o CRUD completo
DROP POLICY IF EXISTS "Usuario atualiza proprio registro em refeicoes_diario" ON public.refeicoes_diario;
CREATE POLICY "Usuario atualiza proprio registro em refeicoes_diario"
  ON public.refeicoes_diario FOR UPDATE TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Usuario exclui proprio registro em refeicoes_diario" ON public.refeicoes_diario;
CREATE POLICY "Usuario exclui proprio registro em refeicoes_diario"
  ON public.refeicoes_diario FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- 3. Bucket público das fotos
INSERT INTO storage.buckets (id, name, public)
VALUES ('pratos-nutricao', 'pratos-nutricao', true)
ON CONFLICT (id) DO NOTHING;

-- 4. Políticas do Storage: cada usuário mexe só na própria pasta
DROP POLICY IF EXISTS "pratos upload na propria pasta" ON storage.objects;
CREATE POLICY "pratos upload na propria pasta"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'pratos-nutricao' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "pratos leitura da propria pasta" ON storage.objects;
CREATE POLICY "pratos leitura da propria pasta"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'pratos-nutricao' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "pratos exclusao na propria pasta" ON storage.objects;
CREATE POLICY "pratos exclusao na propria pasta"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'pratos-nutricao' AND (storage.foldername(name))[1] = auth.uid()::text);
