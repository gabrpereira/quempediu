import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useMesa } from '@/hooks/useMesas';
import { totalMesa, CORES_AVATAR, EMOJIS_PESSOA } from '@/types/mesa';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Header';
import PessoaCard from '@/components/PessoaCard';
import AddItemDialog from '@/components/AddItemDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { UserPlus, Copy, Check, Share2, Loader2, Lock } from 'lucide-react';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
} from '@/components/ui/alert-dialog';

const formatCurrency = (v: number) =>
  v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const CopyButton = ({ text }: { text: string }) => {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('Código copiado!');
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button onClick={handleCopy} className="text-muted-foreground hover:text-primary transition-colors">
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  );
};

const MesaPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { mesa, isLoading, addPessoa, removePessoa, addItem, removeItem, updateItemQtd, togglePago } = useMesa(id);

  const [addItemPessoaId, setAddItemPessoaId] = useState<string | null>(null);
  const [codigoInput, setCodigoInput] = useState('');
  const [showJaSentado, setShowJaSentado] = useState(false);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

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

  // Check if user has access: is creator or has a pessoa in the mesa
  const isCreator = mesa.creator_id === user?.id;
  const minhaPessoa = mesa.pessoas.find(p => p.user_id === user?.id);
  const hasAccess = isCreator || !!minhaPessoa;

  if (!hasAccess) {
    const handleCodeSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (codigoInput.trim().toUpperCase() === mesa.codigo) {
        // Code is correct — auto-join the user
        const nome = profile?.display_name || user?.email?.split('@')[0] || 'Anônimo';
        const emojiIdx = mesa.pessoas.length % EMOJIS_PESSOA.length;
        const corIdx = mesa.pessoas.length % CORES_AVATAR.length;
        if (user) {
          addPessoa(nome, EMOJIS_PESSOA[emojiIdx], CORES_AVATAR[corIdx], user.id);
        }
        setCodigoInput('');
      } else {
        toast.error('Código incorreto', { description: 'Verifique o código e tente novamente.' });
      }
    };

    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center text-center p-6">
          <div className="max-w-sm w-full">
            <Lock className="h-12 w-12 text-primary mx-auto mb-4" />
            <p className="font-display font-bold text-xl mb-2">Mesa protegida</p>
            <p className="text-muted-foreground text-sm mb-6">
              Digite o código de acesso para entrar nesta mesa.
            </p>
            <form onSubmit={handleCodeSubmit} className="space-y-4">
              <Input
                placeholder="Ex: A3K7M2"
                value={codigoInput}
                onChange={e => setCodigoInput(e.target.value.toUpperCase())}
                maxLength={6}
                className="text-center font-mono text-2xl tracking-[0.3em] h-14 uppercase"
                autoFocus
              />
              <Button type="submit" className="w-full font-display font-bold" disabled={codigoInput.trim().length < 6}>
                Entrar na Mesa
              </Button>
              <Button variant="outline" className="w-full" onClick={() => navigate('/')}>
                Voltar
              </Button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const isOwner = (pessoaUserId: string | null) => user?.id === pessoaUserId;

  const handleEntrarNaMesa = () => {
    if (!user) return;
    if (minhaPessoa) {
      setShowJaSentado(true);
      return;
    }
    const nome = profile?.display_name || user.email?.split('@')[0] || 'Anônimo';
    const emojiIdx = mesa.pessoas.length % EMOJIS_PESSOA.length;
    const corIdx = mesa.pessoas.length % CORES_AVATAR.length;
    addPessoa(nome, EMOJIS_PESSOA[emojiIdx], CORES_AVATAR[corIdx], user.id);
  };

  const handleAddItem = (pessoaId: string, nome: string, valor: number) => {
    addItem(pessoaId, nome, valor);
    setAddItemPessoaId(null);
  };

  const total = totalMesa(mesa);
  const pessoaParaItem = mesa.pessoas.find(p => p.id === addItemPessoaId);

  return (
    <div className="min-h-screen flex flex-col pb-24">
      <Header />

      {/* Mesa info bar */}
      <div className="bg-background border-b border-border px-4 py-4 space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-primary/20 flex items-center justify-center text-2xl shrink-0">
            {mesa.emoji}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="font-display font-black text-base text-foreground leading-tight truncate">{mesa.nome}</h1>
            <p className="text-muted-foreground text-xs">
              {mesa.pessoas.length} {mesa.pessoas.length === 1 ? 'pessoa' : 'pessoas'}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0 mr-1">
            <span className="font-mono text-sm font-bold tracking-[0.2em] text-primary bg-primary/10 px-2 py-0.5 rounded-md">{mesa.codigo}</span>
            <CopyButton text={mesa.codigo} />
          </div>
        </div>
        {!minhaPessoa && (
          <Button
            onClick={handleEntrarNaMesa}
            className="w-full font-display font-bold rounded-xl"
          >
            <UserPlus className="h-4 w-4 mr-2" />
            Sentar na Mesa
          </Button>
        )}
      </div>

      {/* People list */}
      <div className="flex-1 px-4 py-4">
        {mesa.pessoas.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <p className="text-4xl mb-3">👥</p>
            <p className="font-display font-bold mb-1">Ninguém na mesa ainda</p>
            <p className="text-sm">Clique em "Entrar" para se adicionar!</p>
          </div>
        ) : (
          <div className="max-w-6xl mx-auto">
            <p className="text-xs uppercase tracking-widest text-muted-foreground font-medium mb-4">
              O que cada um pediu
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-start">
              {mesa.pessoas.map(pessoa => {
              const canEdit = isOwner(pessoa.user_id);
              return (
                <PessoaCard
                  key={pessoa.id}
                  pessoa={pessoa}
                  canEdit={canEdit}
                  isCreator={isCreator}
                  onAddItem={() => setAddItemPessoaId(pessoa.id)}
                  onRemoveItem={(itemId) => removeItem(itemId)}
                  onRemovePessoa={() => removePessoa(pessoa.id)}
                  onUpdateQtd={(itemId, qtd) => updateItemQtd(itemId, qtd)}
                  onTogglePago={() => togglePago(pessoa.id, !pessoa.pago)}
                />
              );
            })}
            </div>
          </div>
        )}
      </div>

      {/* Total bar */}
      {mesa.pessoas.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-primary/95 backdrop-blur-sm rounded-t-3xl px-6 py-5 shadow-2xl md:bottom-6 md:left-1/2 md:-translate-x-1/2 md:w-[400px] md:rounded-3xl border-t border-white/10">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/60 text-xs uppercase tracking-widest font-bold">Total da mesa</p>
              <p className="font-display font-black text-2xl text-white">
                {formatCurrency(total)}
              </p>
            </div>
            <Button variant="secondary" className="font-display font-bold rounded-xl h-12 px-6 shadow-lg shadow-black/10">
              Fechar Conta
            </Button>
          </div>
        </div>
      )}

      {/* Add item dialog */}
      {pessoaParaItem && (
        <AddItemDialog
          open={!!addItemPessoaId}
          onClose={() => setAddItemPessoaId(null)}
          onAdd={(nome, valor) => handleAddItem(addItemPessoaId!, nome, valor)}
          pessoaNome={pessoaParaItem.nome}
        />
      )}

      {/* Modal já sentado */}
      <AlertDialog open={showJaSentado} onOpenChange={setShowJaSentado}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">Você já está na mesa! 😄</AlertDialogTitle>
            <AlertDialogDescription>
              Você já está sentado nesta mesa. Não é necessário entrar novamente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction className="font-display font-bold" onClick={() => setShowJaSentado(false)}>
              Entendi
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default MesaPage;
