import { useState, useEffect, useCallback } from 'react';
import { Mesa, gerarId, gerarCodigo, EMOJIS_MESA } from '@/types/mesa';

const STORAGE_KEY = 'quem-pediu-mesas';

function loadMesas(): Mesa[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveMesas(mesas: Mesa[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(mesas));
}

export function useMesas() {
  const [mesas, setMesas] = useState<Mesa[]>(loadMesas);

  useEffect(() => {
    saveMesas(mesas);
  }, [mesas]);

  const criarMesa = useCallback((nome: string) => {
    const nova: Mesa = {
      id: gerarId(),
      codigo: gerarCodigo(),
      nome,
      emoji: EMOJIS_MESA[Math.floor(Math.random() * EMOJIS_MESA.length)],
      pessoas: [],
      criadoEm: new Date().toISOString(),
    };
    setMesas(prev => [nova, ...prev]);
    return nova.id;
  }, []);

  const removerMesa = useCallback((id: string) => {
    setMesas(prev => prev.filter(m => m.id !== id));
  }, []);

  const atualizarMesa = useCallback((mesa: Mesa) => {
    setMesas(prev => prev.map(m => m.id === mesa.id ? mesa : m));
  }, []);

  const buscarPorCodigo = useCallback((codigo: string): Mesa | undefined => {
    return mesas.find(m => m.codigo === codigo.toUpperCase());
  }, [mesas]);

  return { mesas, criarMesa, removerMesa, atualizarMesa, buscarPorCodigo };
}
