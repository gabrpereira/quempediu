import { supabase } from '@/integrations/supabase/client';
import { Mesa, Pessoa, Item, gerarCodigo, EMOJIS_MESA, CORES_AVATAR } from '@/types/mesa';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';

// Fetch a single mesa with pessoas and itens
async function fetchMesa(id: string): Promise<Mesa | null> {
  const { data: mesa, error } = await supabase
    .from('mesas')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (error || !mesa) return null;

  const { data: pessoas } = await supabase
    .from('pessoas')
    .select('*')
    .eq('mesa_id', id)
    .order('criado_em', { ascending: true });

  const pessoasComItens: Pessoa[] = [];
  for (const p of pessoas || []) {
    const { data: itens } = await supabase
      .from('itens')
      .select('*')
      .eq('pessoa_id', p.id)
      .order('criado_em', { ascending: true });
    pessoasComItens.push({
      ...p,
      itens: (itens || []).map(i => ({ ...i, valor: Number(i.valor) })),
    });
  }

  return { ...mesa, pessoas: pessoasComItens };
}

// Fetch all mesas the user has access to (created or joined)
async function fetchMyMesas(userId: string): Promise<Mesa[]> {
  // Get mesa IDs where user has a pessoa
  const { data: minhasPessoas } = await supabase
    .from('pessoas')
    .select('mesa_id')
    .eq('user_id', userId);
  const joinedMesaIds = (minhasPessoas || []).map(p => p.mesa_id);

  // Get mesas user created
  const { data: createdMesas } = await supabase
    .from('mesas')
    .select('*')
    .eq('creator_id', userId)
    .order('criado_em', { ascending: false });

  // Get mesas user joined
  let joinedMesas: any[] = [];
  if (joinedMesaIds.length > 0) {
    const { data } = await supabase
      .from('mesas')
      .select('*')
      .in('id', joinedMesaIds)
      .order('criado_em', { ascending: false });
    joinedMesas = data || [];
  }

  // Merge and deduplicate
  const allMesas = [...(createdMesas || []), ...joinedMesas];
  const seen = new Set<string>();
  const unique = allMesas.filter(m => {
    if (seen.has(m.id)) return false;
    seen.add(m.id);
    return true;
  });

  const result: Mesa[] = [];
  for (const mesa of unique) {
    const { data: pessoas } = await supabase
      .from('pessoas')
      .select('*')
      .eq('mesa_id', mesa.id);

    const pessoasComItens: Pessoa[] = [];
    for (const p of pessoas || []) {
      const { data: itens } = await supabase
        .from('itens')
        .select('*')
        .eq('pessoa_id', p.id);
      pessoasComItens.push({
        ...p,
        itens: (itens || []).map(i => ({ ...i, valor: Number(i.valor) })),
      });
    }
    result.push({ ...mesa, pessoas: pessoasComItens });
  }
  return result;
}

async function fetchMesaPorCodigo(codigo: string): Promise<Mesa | null> {
  const { data: mesa } = await supabase
    .from('mesas')
    .select('*')
    .eq('codigo', codigo.toUpperCase())
    .maybeSingle();
  if (!mesa) return null;
  return fetchMesa(mesa.id);
}

export function useMesas() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const { data: mesas = [], isLoading } = useQuery<Mesa[]>({
    queryKey: ['mesas', user?.id],
    queryFn: () => (user ? fetchMyMesas(user.id) : Promise.resolve([])),
    enabled: !!user,
  });

  const criarMesaMut = useMutation({
    mutationFn: async (nome: string) => {
      const { data, error } = await supabase
        .from('mesas')
        .insert({
          nome,
          codigo: gerarCodigo(),
          emoji: EMOJIS_MESA[Math.floor(Math.random() * EMOJIS_MESA.length)],
          creator_id: user?.id,
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['mesas'] }),
  });

  const removerMesaMut = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('mesas').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['mesas'] }),
  });

  return {
    mesas,
    isLoading,
    criarMesa: async (nome: string) => {
      const data = await criarMesaMut.mutateAsync(nome);
      return { id: data.id, codigo: data.codigo };
    },
    removerMesa: (id: string) => removerMesaMut.mutate(id),
    buscarPorCodigo: fetchMesaPorCodigo,
  };
}

export function useMesa(id: string | undefined) {
  const queryClient = useQueryClient();

  const { data: mesa, isLoading } = useQuery({
    queryKey: ['mesa', id],
    queryFn: () => (id ? fetchMesa(id) : null),
    enabled: !!id,
    refetchInterval: 5000, // Poll every 5s for real-time updates
  });

  const addPessoaMut = useMutation({
    mutationFn: async ({ nome, emoji, cor, userId }: { nome: string; emoji: string; cor: string; userId: string }) => {
      const { error } = await supabase
        .from('pessoas')
        .insert({ mesa_id: id!, nome, emoji, cor, user_id: userId });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mesa', id] });
      queryClient.invalidateQueries({ queryKey: ['mesas'] });
    },
  });

  const removePessoaMut = useMutation({
    mutationFn: async (pessoaId: string) => {
      const { error } = await supabase.from('pessoas').delete().eq('id', pessoaId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mesa', id] });
      queryClient.invalidateQueries({ queryKey: ['mesas'] });
    },
  });

  const addItemMut = useMutation({
    mutationFn: async ({ pessoaId, nome, valor }: { pessoaId: string; nome: string; valor: number }) => {
      const { error } = await supabase
        .from('itens')
        .insert({ pessoa_id: pessoaId, nome, valor });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mesa', id] });
      queryClient.invalidateQueries({ queryKey: ['mesas'] });
    },
  });

  const removeItemMut = useMutation({
    mutationFn: async (itemId: string) => {
      const { error } = await supabase.from('itens').delete().eq('id', itemId);
      if (error) throw error;
    },
    onMutate: async (itemId: string) => {
      await queryClient.cancelQueries({ queryKey: ['mesa', id] });
      const prev = queryClient.getQueryData<Mesa>(['mesa', id]);
      if (prev) {
        queryClient.setQueryData<Mesa>(['mesa', id], {
          ...prev,
          pessoas: prev.pessoas.map(p => ({
            ...p,
            itens: p.itens.filter(i => i.id !== itemId),
          })),
        });
      }
      return { prev };
    },
    onError: (_err, _vars, context) => {
      if (context?.prev) queryClient.setQueryData(['mesa', id], context.prev);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['mesa', id] });
      queryClient.invalidateQueries({ queryKey: ['mesas'] });
    },
  });

  const togglePagoMut = useMutation({
    mutationFn: async ({ pessoaId, pago }: { pessoaId: string; pago: boolean }) => {
      const { error } = await supabase
        .from('pessoas')
        .update({ pago })
        .eq('id', pessoaId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mesa', id] });
      queryClient.invalidateQueries({ queryKey: ['mesas'] });
    },
  });

  const updateItemQtdMut = useMutation({
    mutationFn: async ({ itemId, quantidade }: { itemId: string; quantidade: number }) => {
      const { error } = await supabase
        .from('itens')
        .update({ quantidade })
        .eq('id', itemId);
      if (error) throw error;
    },
    onMutate: async ({ itemId, quantidade }) => {
      await queryClient.cancelQueries({ queryKey: ['mesa', id] });
      const prev = queryClient.getQueryData<Mesa>(['mesa', id]);
      if (prev) {
        queryClient.setQueryData<Mesa>(['mesa', id], {
          ...prev,
          pessoas: prev.pessoas.map(p => ({
            ...p,
            itens: p.itens.map(i => i.id === itemId ? { ...i, quantidade } : i),
          })),
        });
      }
      return { prev };
    },
    onError: (_err, _vars, context) => {
      if (context?.prev) queryClient.setQueryData(['mesa', id], context.prev);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['mesa', id] });
      queryClient.invalidateQueries({ queryKey: ['mesas'] });
    },
  });

  return {
    mesa,
    isLoading,
    addPessoa: (nome: string, emoji: string, cor: string, userId: string) => addPessoaMut.mutate({ nome, emoji, cor, userId }),
    removePessoa: (pessoaId: string) => removePessoaMut.mutate(pessoaId),
    addItem: (pessoaId: string, nome: string, valor: number) => addItemMut.mutate({ pessoaId, nome, valor }),
    removeItem: (itemId: string) => removeItemMut.mutate(itemId),
    updateItemQtd: (itemId: string, quantidade: number) => updateItemQtdMut.mutate({ itemId, quantidade }),
    togglePago: (pessoaId: string, pago: boolean) => togglePagoMut.mutate({ pessoaId, pago }),
  };
}
