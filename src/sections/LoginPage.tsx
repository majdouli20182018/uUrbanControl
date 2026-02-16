import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Shield, Building2, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils';

export function LoginPage() {
  const { t } = useTranslation();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const success = await login(email, password);
      if (!success) {
        setError(t('auth.loginError'));
      }
    } catch (err) {
      setError(t('auth.loginError'));
    } finally {
      setIsLoading(false);
    }
  };

  // Comptes de démo
  const demoAccounts = [
    { email: 'superadmin@provincex.ma', role: 'Super Administrateur', nom: 'Super Admin' },
    { email: 'm.alami@provincex.ma', role: 'Administrateur', nom: 'Mohammed Alami' },
    { email: 'k.benkirane@provincex.ma', role: 'Chef de service', nom: 'Karim Benkirane' },
    { email: 'y.chraibi@provincex.ma', role: 'Agent de contrôle', nom: 'Youssef Chraibi' },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-900 p-4">
      <div className="w-full max-w-5xl grid lg:grid-cols-2 gap-8 items-center">
        {/* Left side - Branding */}
        <div className="text-white space-y-6 hidden lg:block">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-emerald-500/20 rounded-2xl">
              <Shield className="h-16 w-16 text-emerald-400" />
            </div>
            <div>
              <Building2 className="h-8 w-8 text-emerald-400 mb-2" />
              <h1 className="text-3xl font-bold">Province X</h1>
            </div>
          </div>
          
          <div>
            <h2 className="text-4xl font-bold mb-4">
              Système de Contrôle de l'Urbanisme
            </h2>
            <p className="text-lg text-slate-300">
              Gestion des infractions, suivi des procédures et appui à la décision 
              pour le service provincial de contrôle de l'urbanisme.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-4">
            <div className="bg-white/10 backdrop-blur rounded-lg p-4 text-center">
              <p className="text-3xl font-bold text-emerald-400">150+</p>
              <p className="text-sm text-slate-300">Infractions gérées</p>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-lg p-4 text-center">
              <p className="text-3xl font-bold text-emerald-400">4</p>
              <p className="text-sm text-slate-300">Communes couvertes</p>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-lg p-4 text-center">
              <p className="text-3xl font-bold text-emerald-400">24%</p>
              <p className="text-sm text-slate-300">Taux de régularisation</p>
            </div>
          </div>
        </div>

        {/* Right side - Login form */}
        <Card className="w-full shadow-2xl border-0">
          <CardHeader className="space-y-1">
            <div className="flex items-center justify-center lg:hidden mb-4">
              <Shield className="h-12 w-12 text-emerald-600" />
            </div>
            <CardTitle className="text-2xl text-center">{t('common.login')}</CardTitle>
            <CardDescription className="text-center">
              Connectez-vous pour accéder à l'application
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">{t('auth.email')}</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="nom@provincex.ma"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">{t('auth.password')}</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="h-11 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" className="rounded border-slate-300" />
                  <span className="text-slate-600">{t('auth.rememberMe')}</span>
                </label>
                <a href="#" className="text-sm text-emerald-600 hover:text-emerald-700">
                  {t('auth.forgotPassword')}
                </a>
              </div>

              <Button
                type="submit"
                className="w-full h-11 bg-emerald-600 hover:bg-emerald-700"
                disabled={isLoading}
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    {t('common.loading')}
                  </span>
                ) : (
                  t('common.login')
                )}
              </Button>
            </form>

            {/* Demo accounts */}
            <div className="mt-6 pt-6 border-t border-slate-200">
              <p className="text-xs text-slate-500 text-center mb-3">
                Comptes de démonstration (mot de passe: password)
              </p>
              <div className="space-y-2">
                {demoAccounts.map((account) => (
                  <button
                    key={account.email}
                    type="button"
                    onClick={() => setEmail(account.email)}
                    className={cn(
                      'w-full text-left p-2 rounded-lg border text-sm transition-colors',
                      email === account.email
                        ? 'border-emerald-500 bg-emerald-50'
                        : 'border-slate-200 hover:border-emerald-300 hover:bg-slate-50'
                    )}
                  >
                    <div className="font-medium">{account.nom}</div>
                    <div className="text-xs text-slate-500">{account.role}</div>
                    <div className="text-xs text-emerald-600">{account.email}</div>
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
