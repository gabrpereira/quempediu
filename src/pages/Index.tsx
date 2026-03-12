import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMesas } from '@/hooks/useMesas';
import { totalMesa } from '@/types/mesa';
import Header from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Trash2, Users, ChevronRight } from 'lucide-react';
import Logo from '@/components/Logo';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';

const formatCurrency = (v: number) =>
  v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const Index = () => {
  const navigate = useNavigate();
  const { mesas, criarMesa, removerMesa } = useMesas();
  const [showDialog, setShowDialog] = useState(false);
  const [nomeMesa, setNomeMesa] = useState('');

  const handleCriar = (e: React.FormEvent) => {
    e.preventDefault();
    if (nomeMesa.trim()) {
      const id = criarMesa(nomeMesa.trim());
      setNomeMesa('');
      setShowDialog(false);
      navigate(`/mesa/${id}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      {/* Hero */}
      <div className="bg-dark px-6 pt-8 pb-12 text-center">
        <div className="animate-float inline-block mb-4">
          <Logo size={64} />
        </div>
        <h1 className="font-display font-black text-3xl text-dark-foreground leading-tight tracking-tight mb-2">
          <span className="text-primary">Cada um</span> paga<br />
          só o que <span className="text-verde">pediu</span>.
        </h1>
        <p className="text-dark-foreground/50 text-sm max-w-xs mx-auto">
          Sem rolo na hora de fechar a conta. Comanda organizada, amizade preservada.
        </p>
        <Button
          onClick={() => setShowDialog(true)}
          className="mt-6 font-display font-bold text-base px-8 h-12 rounded-2xl shadow-lg shadow-primary/30"
        >
          <Plus className="h-5 w-5 mr-2" />
          Nova Mesa
        </Button>
      </div>

      {/* Lista de mesas */}
      <div className="flex-1 px-4 py-6 -mt-4">
        {mesas.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <p className="text-lg font-display font-bold mb-1">Nenhuma mesa aberta</p>
            <p className="text-sm">Crie uma mesa para começar a dividir a conta!</p>
          </div>
        ) : (
          <div className="space-y-3 max-w-lg mx-auto">
            <p className="text-xs uppercase tracking-widest text-muted-foreground font-medium mb-2">
              Mesas abertas
            </p>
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
                    onClick={e => { e.stopPropagation(); removerMesa(mesa.id); }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </div>
              </div>
            ))}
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
              <Button type="submit" className="w-full font-display font-bold">
                Criar Mesa
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Index;
