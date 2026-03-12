
DROP POLICY "Owner can update their pessoa" ON public.pessoas;

CREATE POLICY "Owner or mesa creator can update pessoa"
ON public.pessoas
FOR UPDATE
TO public
USING (
  auth.uid() = user_id
  OR EXISTS (
    SELECT 1 FROM public.mesas
    WHERE mesas.id = pessoas.mesa_id
    AND mesas.creator_id = auth.uid()
  )
);
