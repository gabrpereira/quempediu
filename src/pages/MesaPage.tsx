import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useMesas } from '@/hooks/useMesas';
import { gerarId, totalMesa } from '@/types/mesa';
import Header from '@/components/Header';
import PessoaCard from '@/components/PessoaCard';
import AddPessoaDialog from '@/components/AddPessoaDialog';
import AddItemDialog from '@/components/AddItemDialog';
import { Button } from '@/components/ui/button';
import { UserPlus, Copy, Check, Share2 } from 'lucide-react';
import { toast } from 'sonner';

const CopyButton = ({ text }: { text: string }) => {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('Código copiado!');
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button onClick={handleCopy} className="text-dark-foreground/40 hover:text-primary transition-colors">
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  );
};

const formatCurrency = (v: number) =>
  v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const MesaPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { mesas, atualizarMesa } = useMesas();
  const mesa = mesas.find(m => m.id === id);

  const [showAddPessoa, setShowAddPessoa] = useState(false);
  const [addItemPessoaId, setAddItemPessoaId] = useState<string | null>(null);

  if (!mesa) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center text-center p-6">
          <div>
            <p className="font-display font-bold text-xl mb-2">Mesa não encontrada 😕</p>
            <Button onClick={() => navigate('/')} variant="outline">Voltar</Button>
          </div>
        </div>
      </div>
    );
  }

  const addPessoa = (nome: string, emoji: string, cor: string) => {
    atualizarMesa({
      ...mesa,
      pessoas: [...mesa.pessoas, { id: gerarId(), nome, emoji, cor, itens: [] }],
    });
  };

  const removePessoa = (pessoaId: string) => {
    atualizarMesa({
      ...mesa,
      pessoas: mesa.pessoas.filter(p => p.id !== pessoaId),
    });
  };

  const addItem = (pessoaId: string, nome: string, valor: number) => {
    atualizarMesa({
      ...mesa,
      pessoas: mesa.pessoas.map(p =>
        p.id === pessoaId
          ? { ...p, itens: [...p.itens, { id: gerarId(), nome, valor }] }
          : p
      ),
    });
  };

  const removeItem = (pessoaId: string, itemId: string) => {
    atualizarMesa({
      ...mesa,
      pessoas: mesa.pessoas.map(p =>
        p.id === pessoaId
          ? { ...p, itens: p.itens.filter(i => i.id !== itemId) }
          : p
      ),
    });
  };

  const total = totalMesa(mesa);
  const pessoaParaItem = mesa.pessoas.find(p => p.id === addItemPessoaId);

  return (
    <div className="min-h-screen flex flex-col pb-24">
      <Header title={mesa.nome} />

      {/* Mesa info bar */}
      <div className="bg-dark px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-primary/20 flex items-center justify-center text-2xl">
            {mesa.emoji}
          </div>
          <div className="flex-1">
            <h1 className="font-display font-black text-lg text-dark-foreground leading-tight">{mesa.nome}</h1>
            <p className="text-dark-foreground/40 text-xs">
              {mesa.pessoas.length} {mesa.pessoas.length === 1 ? 'pessoa' : 'pessoas'}
            </p>
          </div>
          <Button
            size="sm"
            onClick={() => setShowAddPessoa(true)}
            className="font-display font-bold rounded-xl"
          >
            <UserPlus className="h-4 w-4 mr-1" />
            Pessoa
          </Button>
        </div>
        {/* Code share bar */}
        <div className="mt-3 flex items-center gap-2 bg-dark-foreground/5 rounded-xl px-3 py-2">
          <Share2 className="h-3.5 w-3.5 text-dark-foreground/40 shrink-0" />
          <p className="text-dark-foreground/40 text-xs flex-1">Código da mesa:</p>
          <span className="font-mono text-sm font-bold tracking-[0.2em] text-primary">{mesa.codigo}</span>
          <CopyButton text={mesa.codigo} />
        </div>
      </div>

      {/* People list */}
      <div className="flex-1 px-4 py-4">
        {mesa.pessoas.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <p className="text-4xl mb-3">👥</p>
            <p className="font-display font-bold mb-1">Ninguém na mesa ainda</p>
            <p className="text-sm">Adicione as pessoas para começar!</p>
          </div>
        ) : (
          <div className="space-y-3 max-w-lg mx-auto">
            <p className="text-xs uppercase tracking-widest text-muted-foreground font-medium">
              O que cada um pediu
            </p>
            {mesa.pessoas.map(pessoa => (
              <PessoaCard
                key={pessoa.id}
                pessoa={pessoa}
                onAddItem={() => setAddItemPessoaId(pessoa.id)}
                onRemoveItem={(itemId) => removeItem(pessoa.id, itemId)}
                onRemovePessoa={() => removePessoa(pessoa.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Total bar */}
      {mesa.pessoas.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-primary rounded-t-2xl px-5 py-4 flex items-center justify-between shadow-xl shadow-primary/20">
          <p className="text-primary-foreground/70 text-sm">Total da mesa</p>
          <p className="font-display font-black text-xl text-primary-foreground">
            {formatCurrency(total)}
          </p>
        </div>
      )}

      {/* Dialogs */}
      <AddPessoaDialog
        open={showAddPessoa}
        onClose={() => setShowAddPessoa(false)}
        onAdd={addPessoa}
        pessoasCount={mesa.pessoas.length}
      />
      {pessoaParaItem && (
        <AddItemDialog
          open={!!addItemPessoaId}
          onClose={() => setAddItemPessoaId(null)}
          onAdd={(nome, valor) => addItem(addItemPessoaId!, nome, valor)}
          pessoaNome={pessoaParaItem.nome}
        />
      )}
    </div>
  );
};

export default MesaPage;
