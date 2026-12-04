import { AuthProvider, useAuth } from './contexts/AuthContext';
import { supabaseConfigurado } from './lib/supabase';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';

const Tela = ({ children }) => (
  <div className="min-h-screen flex items-center justify-center p-6 text-center font-mono text-xs font-bold">
    {children}
  </div>
);

// Rota protegida: o painel só é renderizado com usuário autenticado
function Rotas() {
  const { user, loading } = useAuth();
  if (loading) return <Tela>CARREGANDO SESSÃO...</Tela>;
  return user ? <DashboardPage /> : <LoginPage />;
}

export default function App() {
  if (!supabaseConfigurado) {
    return <Tela>Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no arquivo .env e reinicie o app.</Tela>;
  }
  return (
    <AuthProvider>
      <Rotas />
    </AuthProvider>
  );
}
