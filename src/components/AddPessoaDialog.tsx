import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { EMOJIS_PESSOA, CORES_AVATAR } from '@/types/mesa';

interface Props {
  open: boolean;
  onClose: () => void;
  onAdd: (nome: string, emoji: string, cor: string) => void;
  pessoasCount: number;
}

const AddPessoaDialog = ({ open, onClose, onAdd, pessoasCount }: Props) => {
  const [nome, setNome] = useState('');
  const [emojiIdx, setEmojiIdx] = useState(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (nome.trim()) {
      onAdd(nome.trim(), EMOJIS_PESSOA[emojiIdx], CORES_AVATAR[pessoasCount % CORES_AVATAR.length]);
      setNome('');
      setEmojiIdx(prev => (prev + 1) % EMOJIS_PESSOA.length);
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="font-display">Adicionar pessoa</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Escolha um emoji</Label>
            <div className="flex flex-wrap gap-2">
              {EMOJIS_PESSOA.map((e, i) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => setEmojiIdx(i)}
                  className={`w-10 h-10 rounded-full text-xl flex items-center justify-center transition-all ${
                    i === emojiIdx ? 'ring-2 ring-primary scale-110 bg-primary/10' : 'bg-muted hover:bg-muted/80'
                  }`}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="pessoa-nome">Nome</Label>
            <Input
              id="pessoa-nome"
              placeholder="Ex: João"
              value={nome}
              onChange={e => setNome(e.target.value)}
              autoFocus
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

export default AddPessoaDialog;
