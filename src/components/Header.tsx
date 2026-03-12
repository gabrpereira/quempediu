import Logo from './Logo';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';

const Header = ({ title }: { title?: string }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const isHome = location.pathname === '/';
  const { user, profile, signOut } = useAuth();

  return (
    <header className="sticky top-0 z-50 bg-primary px-4 py-3 flex items-center gap-3 shadow-lg">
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
      <div className="ml-auto flex items-center gap-2">
        {title && (
          <span className="text-sm text-dark-foreground/50 font-body truncate max-w-[120px]">
            {title}
          </span>
        )}
        {user && (
          <>
            {profile?.avatar_url && (
              <img src={profile.avatar_url} alt="" className="w-7 h-7 rounded-full" />
            )}
            <Button variant="ghost" size="icon" onClick={signOut} className="text-dark-foreground/50 hover:text-dark-foreground hover:bg-dark/80 h-8 w-8">
              <LogOut className="h-4 w-4" />
            </Button>
          </>
        )}
      </div>
    </header>
  );
};

export default Header;
