import { useState } from 'react';
import { Pessoa, totalPessoa } from '@/types/mesa';
import { Button } from '@/components/ui/button';
import { Plus, Trash2, X, Minus, Lock, CheckCircle2 } from 'lucide-react';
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

interface Props {
  pessoa: Pessoa;
  canEdit: boolean;
  isCreator: boolean;
  onAddItem: () => void;
  onRemoveItem: (itemId: string) => void;
  onRemovePessoa: () => void;
  onUpdateQtd?: (itemId: string, quantidade: number) => void;
  onTogglePago?: () => void;
}

const formatCurrency = (v: number) =>
  v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const PessoaCard = ({ pessoa, canEdit, isCreator, onAddItem, onRemoveItem, onRemovePessoa, onUpdateQtd, onTogglePago }: Props) => {
  const total = totalPessoa(pessoa);
  const [confirmRemovePessoa, setConfirmRemovePessoa] = useState(false);
  const [confirmRemoveItem, setConfirmRemoveItem] = useState<{ id: string; nome: string } | null>(null);
  const [confirmPago, setConfirmPago] = useState(false);

  return (
    <>
      <div className={`bg-card rounded-2xl p-4 shadow-sm border transition-all hover:shadow-md ${pessoa.pago ? 'border-green-500/40 bg-green-50/30 dark:bg-green-950/10' : canEdit ? 'border-primary/30' : 'border-border'}`}>
        <div className="flex items-center gap-3 mb-3">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-lg shrink-0"
            style={{ backgroundColor: pessoa.cor }}
          >
            {pessoa.emoji}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="font-display font-bold text-sm truncate">{pessoa.nome}</p>
              {canEdit && (
                <span className="text-[9px] bg-primary/10 text-primary px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">Você</span>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              {pessoa.itens.length} {pessoa.itens.length === 1 ? 'item' : 'itens'}
            </p>
          </div>
          {pessoa.pago && (
            <span className="text-[9px] bg-green-500/10 text-green-600 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">Pago ✓</span>
          )}

          {(canEdit || isCreator) && !pessoa.pago && (
            <span></span>
          )}
          {canEdit && (
            <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => setConfirmRemovePessoa(true)}>
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>

        {pessoa.itens.length > 0 && (
          <>
            <div className="space-y-1.5 mb-2">
              {pessoa.itens.map(item => (
                <div key={item.id} className="flex items-center gap-2 text-sm bg-muted/50 rounded-lg px-3 py-1.5">
                  <span className="flex-1 truncate">{item.nome}</span>
                  {canEdit ? (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => {
                          if (item.quantidade <= 1) {
                            setConfirmRemoveItem({ id: item.id, nome: item.nome });
                          } else {
                            onUpdateQtd?.(item.id, item.quantidade - 1);
                          }
                        }}
                        className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
                      >
                        {item.quantidade <= 1 ? <X className="h-3 w-3" /> : <Minus className="h-3 w-3" />}
                      </button>
                      <span className="w-6 text-center font-display font-bold text-xs">
                        {item.quantidade}
                      </span>
                      <button
                        onClick={() => onUpdateQtd?.(item.id, item.quantidade + 1)}
                        className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-primary hover:bg-primary/20 transition-colors"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs text-muted-foreground shrink-0">×{item.quantidade}</span>
                  )}
                  <span className="text-muted-foreground font-medium shrink-0 min-w-[60px] text-right">
                    {formatCurrency(item.valor * item.quantidade)}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between px-3 py-1.5 mb-2 border-t border-border">
              <span className="text-xs font-medium text-muted-foreground">Total</span>
              <span className={`font-display font-bold text-sm ${pessoa.pago ? 'text-green-600 line-through' : 'text-primary'}`}>
                {formatCurrency(total)}
              </span>
            </div>
          </>
        )}

        {canEdit ? (
          <div className="space-y-2">
            <Button
              variant="outline"
              size="sm"
              className="w-full text-xs font-medium border-dashed"
              onClick={onAddItem}
            >
              <Plus className="h-3.5 w-3.5 mr-1" />
              Adicionar item
            </Button>
            {(canEdit || isCreator) && (
              <Button
                variant="outline"
                size="sm"
                className={`w-full text-xs font-medium border-dashed ${pessoa.pago ? 'border-green-500 bg-green-500/10 text-green-600 hover:bg-green-500/20 hover:text-green-700' : 'border-green-500/50 text-green-600 hover:bg-green-500/10 hover:text-green-700'}`}
                onClick={() => pessoa.pago ? onTogglePago?.() : setConfirmPago(true)}
              >
                <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                {pessoa.pago ? 'Pago ✓' : 'Confirmar pagamento'}
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground py-1">
              <Lock className="h-3 w-3" />
              <span>Só visualização</span>
            </div>
            {isCreator && (
              <Button
                variant="outline"
                size="sm"
                className={`w-full text-xs font-medium border-dashed ${pessoa.pago ? 'border-green-500 bg-green-500/10 text-green-600 hover:bg-green-500/20 hover:text-green-700' : 'border-green-500/50 text-green-600 hover:bg-green-500/10 hover:text-green-700'}`}
                onClick={() => pessoa.pago ? onTogglePago?.() : setConfirmPago(true)}
              >
                <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                {pessoa.pago ? 'Pago ✓' : 'Confirmar pagamento'}
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Confirmação para remover pessoa */}
      <AlertDialog open={confirmRemovePessoa} onOpenChange={setConfirmRemovePessoa}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">Sair da mesa?</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja remover <strong>{pessoa.nome}</strong> da mesa? Todos os itens serão apagados.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="font-display">Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90 font-display font-bold"
              onClick={() => { onRemovePessoa(); setConfirmRemovePessoa(false); }}
            >
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Confirmação para remover item */}
      <AlertDialog open={!!confirmRemoveItem} onOpenChange={(open) => !open && setConfirmRemoveItem(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">Remover item?</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja remover <strong>{confirmRemoveItem?.nome}</strong>?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="font-display">Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90 font-display font-bold"
              onClick={() => { if (confirmRemoveItem) onRemoveItem(confirmRemoveItem.id); setConfirmRemoveItem(null); }}
            >
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Confirmação para confirmar pagamento */}
      <AlertDialog open={confirmPago} onOpenChange={setConfirmPago}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">Confirmar pagamento?</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja marcar <strong>{pessoa.nome}</strong> como pago? O total é <strong>{formatCurrency(total)}</strong>.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="font-display border-border hover:bg-muted hover:text-foreground">Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-green-600 text-white hover:bg-green-700 font-display font-bold"
              onClick={() => { onTogglePago?.(); setConfirmPago(false); }}
            >
              Confirmar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default PessoaCard;
