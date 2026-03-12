
ALTER TABLE public.mesas ADD COLUMN creator_id uuid REFERENCES auth.users(id) ON DELETE SET NULL;
