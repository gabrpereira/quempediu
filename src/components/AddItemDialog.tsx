import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface Props {
  open: boolean;
  onClose: () => void;
  onAdd: (nome: string, valor: number) => void;
  pessoaNome: string;
}

const AddItemDialog = ({ open, onClose, onAdd, pessoaNome }: Props) => {
  const [nome, setNome] = useState('');
  const [valor, setValor] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const v = parseFloat(valor.replace(',', '.'));
    if (nome.trim() && v > 0) {
      onAdd(nome.trim(), v);
      setNome('');
      setValor('');
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="font-display">Adicionar item para {pessoaNome}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="item-nome">O que pediu?</Label>
            <Input
              id="item-nome"
              placeholder="Ex: Pizza calabresa"
              value={nome}
              onChange={e => setNome(e.target.value)}
              autoFocus
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="item-valor">Valor (R$)</Label>
            <Input
              id="item-valor"
              placeholder="0,00"
              type="text"
              inputMode="decimal"
              pattern="[0-9]*[,.]?[0-9]*"
              value={valor}
              onChange={e => {
                const v = e.target.value.replace(/[^0-9.,]/g, '');
                setValor(v);
              }}
            />
          </div>
          <DialogFooter>
            <Button type="submit" className="w-full font-display font-bold">
              Adicionar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddItemDialog;
