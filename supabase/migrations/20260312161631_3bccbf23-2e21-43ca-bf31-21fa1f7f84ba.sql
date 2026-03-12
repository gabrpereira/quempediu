-- Create table for mesas
CREATE TABLE public.mesas (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  codigo TEXT NOT NULL UNIQUE,
  nome TEXT NOT NULL,
  emoji TEXT NOT NULL DEFAULT '🍕',
  criado_em TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create table for pessoas
CREATE TABLE public.pessoas (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  mesa_id UUID NOT NULL REFERENCES public.mesas(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  emoji TEXT NOT NULL DEFAULT '🧑',
  cor TEXT NOT NULL DEFAULT 'hsl(22 80% 90%)',
  criado_em TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create table for itens
CREATE TABLE public.itens (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  pessoa_id UUID NOT NULL REFERENCES public.pessoas(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  valor NUMERIC(10,2) NOT NULL DEFAULT 0,
  criado_em TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.mesas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pessoas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.itens ENABLE ROW LEVEL SECURITY;

-- Public access policies (no auth needed for this app)
CREATE POLICY "Anyone can view mesas" ON public.mesas FOR SELECT USING (true);
CREATE POLICY "Anyone can create mesas" ON public.mesas FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update mesas" ON public.mesas FOR UPDATE USING (true);
CREATE POLICY "Anyone can delete mesas" ON public.mesas FOR DELETE USING (true);

CREATE POLICY "Anyone can view pessoas" ON public.pessoas FOR SELECT USING (true);
CREATE POLICY "Anyone can create pessoas" ON public.pessoas FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update pessoas" ON public.pessoas FOR UPDATE USING (true);
CREATE POLICY "Anyone can delete pessoas" ON public.pessoas FOR DELETE USING (true);

CREATE POLICY "Anyone can view itens" ON public.itens FOR SELECT USING (true);
CREATE POLICY "Anyone can create itens" ON public.itens FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update itens" ON public.itens FOR UPDATE USING (true);
CREATE POLICY "Anyone can delete itens" ON public.itens FOR DELETE USING (true);

-- Index for fast code lookup
CREATE INDEX idx_mesas_codigo ON public.mesas(codigo);