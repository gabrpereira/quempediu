import { Pessoa, totalPessoa } from '@/types/mesa';
import { Button } from '@/components/ui/button';
import { Plus, Trash2, X } from 'lucide-react';

interface Props {
  pessoa: Pessoa;
  onAddItem: () => void;
  onRemoveItem: (itemId: string) => void;
  onRemovePessoa: () => void;
}

const formatCurrency = (v: number) =>
  v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const PessoaCard = ({ pessoa, onAddItem, onRemoveItem, onRemovePessoa }: Props) => {
  const total = totalPessoa(pessoa);

  return (
    <div className="bg-card rounded-2xl p-4 shadow-sm border border-border transition-all hover:shadow-md">
      <div className="flex items-center gap-3 mb-3">
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center text-lg shrink-0"
          style={{ backgroundColor: pessoa.cor }}
        >
          {pessoa.emoji}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-display font-bold text-sm truncate">{pessoa.nome}</p>
          <p className="text-xs text-muted-foreground">
            {pessoa.itens.length} {pessoa.itens.length === 1 ? 'item' : 'itens'}
          </p>
        </div>
        <span className="font-display font-bold text-primary text-sm">
          {formatCurrency(total)}
        </span>
        <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={onRemovePessoa}>
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>

      {pessoa.itens.length > 0 && (
        <div className="space-y-1.5 mb-3">
          {pessoa.itens.map(item => (
            <div key={item.id} className="flex items-center gap-2 text-sm bg-muted/50 rounded-lg px-3 py-1.5">
              <span className="flex-1 truncate">{item.nome}</span>
              <span className="text-muted-foreground font-medium shrink-0">
                {formatCurrency(item.valor)}
              </span>
              <button
                onClick={() => onRemoveItem(item.id)}
                className="text-muted-foreground hover:text-destructive transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <Button
        variant="outline"
        size="sm"
        className="w-full text-xs font-medium border-dashed"
        onClick={onAddItem}
      >
        <Plus className="h-3.5 w-3.5 mr-1" />
        Adicionar item
      </Button>
    </div>
  );
};

export default PessoaCard;
