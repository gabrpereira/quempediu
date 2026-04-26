import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMesas } from '@/hooks/useMesas';
import { useAuth } from '@/contexts/AuthContext';
import { totalMesa } from '@/types/mesa';
import Header from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Trash2, Users, ChevronRight, LogIn, Copy, Check, Loader2 } from 'lucide-react';
import Logo from '@/components/Logo';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from '@/components/ui/alert-dialog';

const formatCurrency = (v: number) =>
  v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const Index = () => {
  const navigate = useNavigate();
  const { mesas, isLoading, criarMesa, removerMesa, buscarPorCodigo } = useMesas();
  const [showDialog, setShowDialog] = useState(false);
  const [showEntrar, setShowEntrar] = useState(false);
  const [showCodigo, setShowCodigo] = useState<string | null>(null);
  const [nomeMesa, setNomeMesa] = useState('');
  const [codigoInput, setCodigoInput] = useState('');
  const [copiado, setCopiado] = useState(false);
  const [criando, setCriando] = useState(false);
  const [mesaParaExcluir, setMesaParaExcluir] = useState<{ id: string; nome: string } | null>(null);
  const [showJaSentado, setShowJaSentado] = useState<{ id: string; nome: string } | null>(null);
  const { user } = useAuth();

  const handleCriar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (nomeMesa.trim()) {
      setCriando(true);
      try {
        const { id, codigo } = await criarMesa(nomeMesa.trim());
        setNomeMesa('');
        setShowDialog(false);
        setShowCodigo(codigo);
      } catch {
        toast.error('Erro ao criar mesa');
      } finally {
        setCriando(false);
      }
    }
  };

  const handleEntrar = async (e: React.FormEvent) => {
    e.preventDefault();
    const mesa = await buscarPorCodigo(codigoInput.trim());
    if (mesa) {
      setCodigoInput('');
      setShowEntrar(false);
      const jaSentado = mesa.pessoas.some(p => p.user_id === user?.id);
      if (jaSentado) {
        setShowJaSentado({ id: mesa.id, nome: mesa.nome });
      } else {
        navigate(`/mesa/${mesa.id}`);
      }
    } else {
      toast.error('Mesa não encontrada', { description: 'Verifique o código e tente novamente.' });
    }
  };

  const copiarCodigo = async (codigo: string) => {
    await navigator.clipboard.writeText(codigo);
    setCopiado(true);
    toast.success('Código copiado!');
    setTimeout(async () => {
      setCopiado(false);
      const mesa = await buscarPorCodigo(codigo);
      setShowCodigo(null);
      if (mesa) navigate(`/mesa/${mesa.id}`);
    }, 2000);
  };

  const handleFecharCodigo = async () => {
    if (showCodigo) {
      const mesa = await buscarPorCodigo(showCodigo);
      setShowCodigo(null);
      if (mesa) navigate(`/mesa/${mesa.id}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      {/* Hero */}
      <div className="bg-background px-6 pt-8 pb-12 text-center md:pt-16 md:pb-20">
        <div className="animate-float inline-block mb-4 md:mb-6">
          <Logo size={64} className="md:w-24 md:h-24" />
        </div>
        <h1 className="font-display font-black text-2xl text-foreground leading-tight tracking-tight mb-2 md:text-5xl md:mb-4">
          <span>Cada um</span> paga<br className="md:hidden" />
          <span className="hidden md:inline"> </span>só o que <span className="text-primary">pediu</span>.
        </h1>
        <p className="text-muted-foreground text-sm max-w-xs mx-auto md:text-lg md:max-w-md">
          Sem rolo na hora de fechar a conta. Comanda organizada, amizade preservada.
        </p>
        <div className="flex flex-col gap-3 items-center mt-6 max-w-xs mx-auto md:flex-row md:max-w-none md:justify-center md:gap-4 md:mt-10">
          <Button
            onClick={() => setShowDialog(true)}
            className="font-display font-bold text-base px-6 h-12 rounded-2xl shadow-lg"
          >
            <Plus className="h-5 w-5 mr-2" />
            Nova Mesa
          </Button>
          <Button
            onClick={() => setShowEntrar(true)}
            variant="outline"
            className="font-display font-bold text-base px-6 h-12 rounded-2xl border-2"
          >
            <LogIn className="h-5 w-5 mr-2" />
            Sentar na Mesa
          </Button>
        </div>
      </div>

      {/* Lista de mesas */}
      <div className="flex-1 px-4 py-6 -mt-4">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : mesas.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <p className="text-lg font-display font-bold mb-1">Nenhuma mesa aberta</p>
            <p className="text-sm">Crie uma mesa para começar a dividir a conta!</p>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto">
            <p className="text-xs uppercase tracking-widest text-muted-foreground font-medium mb-4">
              Mesas abertas
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {mesas.map(mesa => (
              <div
                key={mesa.id}
                className="bg-card rounded-2xl p-4 shadow-sm border border-border flex items-center gap-3 cursor-pointer hover:shadow-md transition-all active:scale-[0.98]"
                onClick={() => navigate(`/mesa/${mesa.id}`)}
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-2xl shrink-0">
                  {mesa.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-display font-bold truncate">{mesa.nome}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[10px] font-mono bg-muted px-1.5 py-0.5 rounded text-muted-foreground tracking-wider shrink-0">
                      {mesa.codigo}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Users className="h-3 w-3" />
                    <span>{mesa.pessoas.length} {mesa.pessoas.length === 1 ? 'pessoa' : 'pessoas'}</span>
                    <span>·</span>
                    <span className="font-medium text-primary">{formatCurrency(totalMesa(mesa))}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                    onClick={e => { e.stopPropagation(); setMesaParaExcluir({ id: mesa.id, nome: mesa.nome }); }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </div>
              </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Dialog nova mesa */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-display">Nova Mesa</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCriar} className="space-y-4">
            <Input
              placeholder="Ex: Mesa 7, Churrasco do Zé..."
              value={nomeMesa}
              onChange={e => setNomeMesa(e.target.value)}
              autoFocus
            />
            <DialogFooter>
              <Button type="submit" className="w-full font-display font-bold" disabled={criando}>
                {criando && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Criar Mesa
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog entrar com código */}
      <Dialog open={showEntrar} onOpenChange={setShowEntrar}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-display">Entrar na Mesa</DialogTitle>
            <DialogDescription>
              Digite o código de 6 caracteres compartilhado pelo amigo.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEntrar} className="space-y-4">
            <Input
              placeholder="Ex: A3K7M2"
              value={codigoInput}
              onChange={e => setCodigoInput(e.target.value.toUpperCase())}
              maxLength={6}
              className="text-center font-mono text-2xl tracking-[0.3em] h-14 uppercase"
              autoFocus
            />
            <DialogFooter>
              <Button type="submit" className="w-full font-display font-bold" disabled={codigoInput.trim().length < 6}>
                Entrar
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog código gerado */}
      <Dialog open={!!showCodigo} onOpenChange={handleFecharCodigo}>
        <DialogContent className="sm:max-w-sm text-center">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">Mesa criada! 🎉</DialogTitle>
            <DialogDescription>
              Compartilhe este código com seus amigos para que eles entrem na mesa.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <p className="text-xs uppercase tracking-widest text-muted-foreground font-medium mb-2">Código da mesa:</p>
            <div className="bg-muted rounded-2xl p-6 inline-block">
              <p className="font-mono text-4xl font-bold tracking-[0.4em] text-primary">
                {showCodigo}
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            className="mx-auto font-display font-bold"
            onClick={() => showCodigo && copiarCodigo(showCodigo)}
          >
            {copiado ? <Check className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
            {copiado ? 'Copiado!' : 'Copiar código'}
          </Button>
        </DialogContent>
      </Dialog>

      {/* Dialog confirmação excluir mesa */}
      <AlertDialog open={!!mesaParaExcluir} onOpenChange={(open) => !open && setMesaParaExcluir(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">Excluir mesa?</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir a mesa <strong>{mesaParaExcluir?.nome}</strong>? Essa ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="font-display">Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90 font-display font-bold"
              onClick={() => {
                if (mesaParaExcluir) removerMesa(mesaParaExcluir.id);
                setMesaParaExcluir(null);
              }}
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Modal já sentado */}
      <AlertDialog open={!!showJaSentado} onOpenChange={(open) => !open && setShowJaSentado(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">Você já está na mesa! 😄</AlertDialogTitle>
            <AlertDialogDescription>
              Você já está sentado na mesa <strong>{showJaSentado?.nome}</strong>. Deseja ir para ela?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="font-display">Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="font-display font-bold"
              onClick={() => {
                if (showJaSentado) navigate(`/mesa/${showJaSentado.id}`);
                setShowJaSentado(null);
              }}
            >
              Ir para a mesa
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Index;
