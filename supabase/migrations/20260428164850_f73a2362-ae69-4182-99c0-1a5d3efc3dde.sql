-- Drop existing overly permissive policies for the mesas table
DROP POLICY IF EXISTS "Anyone can create mesas" ON public.mesas;
DROP POLICY IF EXISTS "Anyone can update mesas" ON public.mesas;
DROP POLICY IF EXISTS "Anyone can delete mesas" ON public.mesas;

-- Create more secure policies
CREATE POLICY "Authenticated users can create mesas" 
ON public.mesas 
FOR INSERT 
TO authenticated 
WITH CHECK (auth.uid() = creator_id);

CREATE POLICY "Creators can update their own mesas" 
ON public.mesas 
FOR UPDATE 
TO authenticated 
USING (auth.uid() = creator_id);

CREATE POLICY "Creators can delete their own mesas" 
ON public.mesas 
FOR DELETE 
TO authenticated 
USING (auth.uid() = creator_id);
