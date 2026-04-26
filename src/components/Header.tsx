import Logo from './Logo';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, LogOut, Menu, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const Header = ({ title }: { title?: string }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const isHome = location.pathname === '/';
  const { user, profile, signOut } = useAuth();

  return (
    <header className="sticky top-0 z-50 bg-primary shadow-lg">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center">
      {/* Left spacer / back button */}
      <div className="w-10 flex items-center justify-start">
        {!isHome && (
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="text-primary-foreground hover:bg-primary-foreground/10">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        )}
      </div>
      {/* Center logo */}
      <div className="flex-1 flex items-center justify-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
        <Logo size={32} variant="light" />
        <div className="font-display font-black text-primary-foreground leading-none">
          <span>quem</span>{' '}
          <span>pediu</span>
          <span className="text-verde">?</span>
        </div>
      </div>
      {/* Right menu */}
      <div className="w-10 flex items-center justify-end">
        {title && (
          <span className="text-sm text-primary-foreground/60 font-body truncate max-w-[120px]">
            {title}
          </span>
        )}
        {user && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="text-primary-foreground hover:bg-primary-foreground/10 h-9 w-9">
                {profile?.avatar_url ? (
                  <img src={profile.avatar_url} alt="" className="w-7 h-7 rounded-full border border-primary-foreground/20" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <div className="px-3 py-2">
                <p className="font-display font-bold text-sm truncate">
                  {profile?.display_name || user.email?.split('@')[0]}
                </p>
                <p className="text-xs text-muted-foreground truncate">{user.email}</p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={signOut} className="text-destructive focus:text-destructive cursor-pointer">
                <LogOut className="h-4 w-4 mr-2" />
                Sair
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
      </div>
    </header>
  );
};

export default Header;
