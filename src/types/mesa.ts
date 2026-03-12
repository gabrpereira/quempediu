export interface Item {
  id: string;
  nome: string;
  valor: number;
  quantidade: number;
  pessoa_id: string;
}

export interface Pessoa {
  id: string;
  mesa_id: string;
  user_id: string | null;
  nome: string;
  emoji: string;
  cor: string;
  pago: boolean;
  itens: Item[];
}

export interface Mesa {
  id: string;
  codigo: string;
  nome: string;
  emoji: string;
  creator_id: string | null;
  pessoas: Pessoa[];
  criado_em: string;
}

export const EMOJIS_MESA = ['🍕', '🍔', '🍺', '🥗', '🍣', '🌮', '🍝', '☕', '🥩', '🍻'];
export const EMOJIS_PESSOA = ['🧑', '👩', '🧔', '👧', '👨', '👩‍🦱', '🧑‍🦰', '👴', '👵', '🧒'];
export const CORES_AVATAR = [
  'hsl(22 80% 90%)',
  'hsl(152 60% 90%)',
  'hsl(220 60% 90%)',
  'hsl(280 60% 90%)',
  'hsl(45 80% 90%)',
  'hsl(0 60% 90%)',
  'hsl(180 60% 90%)',
  'hsl(310 60% 90%)',
];

export function gerarCodigo(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export function totalPessoa(pessoa: Pessoa): number {
  return pessoa.itens.reduce((acc, item) => acc + item.valor * item.quantidade, 0);
}

export function totalMesa(mesa: Mesa): number {
  return mesa.pessoas.reduce((acc, p) => acc + totalPessoa(p), 0);
}
