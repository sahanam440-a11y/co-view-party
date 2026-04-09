import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MoonlightBackground } from '@/components/MoonlightBackground';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const MGMT_USERNAME = 'Ahensneha';
const MGMT_PASSWORD = 'Sneha@6361#rk';

const ManagementLogin = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = () => {
    if (!username.trim() || !password.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      if (username === MGMT_USERNAME && password === MGMT_PASSWORD) {
        sessionStorage.setItem('mgmt_auth', 'true');
        toast.success('Login successful!');
        navigate('/management/dashboard');
      } else {
        toast.error('Invalid credentials');
      }
      setIsLoading(false);
    }, 800);
  };

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center">
      <MoonlightBackground />
      <div className="relative z-10 w-full max-w-md mx-auto px-4">
        <div
          className={cn(
            'relative overflow-hidden rounded-2xl',
            'bg-card/60 backdrop-blur-lg',
            'border border-primary/20',
            'p-6 md:p-8',
            'animate-fade-in-up'
          )}
        >
          <span className="pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full bg-primary/10 blur-3xl" />

          <div className="relative space-y-6">
            <div className="flex flex-col items-center text-center gap-3">
              <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center">
                <Lock className="h-7 w-7 text-primary" />
              </div>
              <h1 className="text-xl font-bold tracking-tight text-foreground">Management Login</h1>
              <p className="text-sm text-muted-foreground">Sign in to manage access requests</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium mb-1.5 block text-muted-foreground uppercase tracking-wider">Username</label>
                <Input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  className="rounded-xl border-border/50 bg-background/50 transition-all focus:border-primary/50"
                  onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                />
              </div>
              <div>
                <label className="text-xs font-medium mb-1.5 block text-muted-foreground uppercase tracking-wider">Password</label>
                <div className="relative">
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="rounded-xl border-border/50 bg-background/50 pr-10 transition-all focus:border-primary/50"
                    onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <Button
                onClick={handleLogin}
                disabled={isLoading}
                className="w-full rounded-xl min-h-[44px] shadow-md hover:shadow-lg transition-all duration-300"
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    Signing in…
                  </span>
                ) : (
                  <>
                    Login
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </>
                )}
              </Button>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/')}
              className="w-full text-xs text-muted-foreground"
            >
              ← Back to Home
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManagementLogin;
