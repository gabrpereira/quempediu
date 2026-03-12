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
    <button onClick={handleCopy} className="text-dark-foreground/40 hover:text-primary transition-colors">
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
          {!minhaPessoa && (
            <Button
              size="sm"
              onClick={handleEntrarNaMesa}
              className="font-display font-bold rounded-xl"
            >
              <UserPlus className="h-4 w-4 mr-1" />
              Sentar na Mesa
            </Button>
          )}
        </div>
        {/* Code share bar */}
        <div className="mt-3 flex items-center gap-2 bg-dark-foreground/5 rounded-xl px-3 py-2">
          <Share2 className="h-3.5 w-3.5 text-dark-foreground/40 shrink-0" />
          <p className="text-dark-foreground/40 text-xs flex-1">Código da mesa:</p>
          <span className="font-mono text-sm font-bold tracking-[0.2em] text-primary">{mesa.codigo}</span>
          <CopyButton text={mesa.codigo} />
          <button
            onClick={() => {
              const text = encodeURIComponent(`Entra na minha mesa "${mesa.nome}" no QuemPediu! 🍕\n\nCódigo: ${mesa.codigo}\nLink: ${window.location.origin}/mesa/${mesa.id}`);
              window.open(`https://web.whatsapp.com/send?text=${text}`, '_blank');
            }}
            className="w-7 h-7 rounded-full bg-green-500/10 flex items-center justify-center text-green-600 hover:bg-green-500/20 transition-colors"
            title="Compartilhar no WhatsApp"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
          </button>
        </div>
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
          <div className="space-y-3 max-w-lg mx-auto">
            <p className="text-xs uppercase tracking-widest text-muted-foreground font-medium">
              O que cada um pediu
            </p>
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

      {/* Add item dialog */}
      {pessoaParaItem && (
        <AddItemDialog
          open={!!addItemPessoaId}
          onClose={() => setAddItemPessoaId(null)}
          onAdd={(nome, valor) => handleAddItem(addItemPessoaId!, nome, valor)}
          pessoaNome={pessoaParaItem.nome}
        />
      )}
    </div>
  );
};

export default MesaPage;
