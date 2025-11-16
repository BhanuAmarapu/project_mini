import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth';
import { 
  BookOpen, 
  Upload, 
  User, 
  LogOut, 
  Shield,
  GraduationCap
} from 'lucide-react';

export const Layout = ({ children }: { children: React.ReactNode }) => {
  const { user, role, signOut } = useAuth();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-gradient-hero">
      <nav className="bg-card border-b border-border sticky top-0 z-50 backdrop-blur-sm bg-card/80">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-10 h-10 rounded-lg bg-gradient-primary flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold text-foreground">AcademicHub</span>
            </Link>

            <div className="flex items-center space-x-2">
              {user ? (
                <>
                  <Button
                    variant={isActive('/') ? 'default' : 'ghost'}
                    asChild
                    className="gap-2"
                  >
                    <Link to="/">
                      <BookOpen className="w-4 h-4" />
                      <span className="hidden sm:inline">Materials</span>
                    </Link>
                  </Button>

                  {role === 'cr' && (
                    <Button
                      variant={isActive('/upload') ? 'default' : 'ghost'}
                      asChild
                      className="gap-2"
                    >
                      <Link to="/upload">
                        <Upload className="w-4 h-4" />
                        <span className="hidden sm:inline">Upload</span>
                      </Link>
                    </Button>
                  )}

                  {role === 'admin' && (
                    <Button
                      variant={isActive('/admin') ? 'default' : 'ghost'}
                      asChild
                      className="gap-2"
                    >
                      <Link to="/admin">
                        <Shield className="w-4 h-4" />
                        <span className="hidden sm:inline">Admin</span>
                      </Link>
                    </Button>
                  )}

                  <Button
                    variant={isActive('/profile') ? 'default' : 'ghost'}
                    asChild
                    className="gap-2"
                  >
                    <Link to="/profile">
                      <User className="w-4 h-4" />
                      <span className="hidden sm:inline">Profile</span>
                    </Link>
                  </Button>

                  <Button
                    variant="ghost"
                    onClick={signOut}
                    className="gap-2"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="hidden sm:inline">Logout</span>
                  </Button>
                </>
              ) : (
                <Button asChild>
                  <Link to="/auth">Login</Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  );
};
