-- Create profiles table
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL DEFAULT '',
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Profiles are viewable by everyone" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, display_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name', ''),
    COALESCE(NEW.raw_user_meta_data ->> 'avatar_url', NEW.raw_user_meta_data ->> 'picture', '')
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Add user_id to pessoas to link person to auth user
ALTER TABLE public.pessoas ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;

-- Update pessoas RLS: anyone can view, only owner can modify their own pessoa
DROP POLICY IF EXISTS "Anyone can create pessoas" ON public.pessoas;
DROP POLICY IF EXISTS "Anyone can update pessoas" ON public.pessoas;
DROP POLICY IF EXISTS "Anyone can delete pessoas" ON public.pessoas;

CREATE POLICY "Authenticated can create pessoas" ON public.pessoas FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owner can update their pessoa" ON public.pessoas FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Owner can delete their pessoa" ON public.pessoas FOR DELETE USING (auth.uid() = user_id);

-- Update itens RLS: anyone can view, only the pessoa owner can modify items
DROP POLICY IF EXISTS "Anyone can create itens" ON public.itens;
DROP POLICY IF EXISTS "Anyone can update itens" ON public.itens;
DROP POLICY IF EXISTS "Anyone can delete itens" ON public.itens;

CREATE POLICY "Owner can create itens" ON public.itens FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM public.pessoas WHERE id = pessoa_id AND user_id = auth.uid()));
CREATE POLICY "Owner can update itens" ON public.itens FOR UPDATE
  USING (EXISTS (SELECT 1 FROM public.pessoas WHERE id = pessoa_id AND user_id = auth.uid()));
CREATE POLICY "Owner can delete itens" ON public.itens FOR DELETE
  USING (EXISTS (SELECT 1 FROM public.pessoas WHERE id = pessoa_id AND user_id = auth.uid()));