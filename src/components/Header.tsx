import Logo from './Logo';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

const Header = ({ title }: { title?: string }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const isHome = location.pathname === '/';

  return (
    <header className="sticky top-0 z-50 bg-dark px-4 py-3 flex items-center gap-3 shadow-lg">
      {!isHome && (
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="text-dark-foreground hover:bg-dark/80">
          <ArrowLeft className="h-5 w-5" />
        </Button>
      )}
      <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
        <Logo size={32} />
        <div className="font-display font-black text-dark-foreground leading-none">
          <span className="text-primary">quem</span>{' '}
          <span>pediu</span>
          <span className="text-verde">?</span>
        </div>
      </div>
      {title && (
        <span className="ml-auto text-sm text-dark-foreground/50 font-body truncate">
          {title}
        </span>
      )}
    </header>
  );
};

export default Header;
