import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { InfractionProvider } from '@/contexts/InfractionContext';
import { Sidebar } from '@/sections/Sidebar';
import { Header } from '@/sections/Header';
import { LoginPage } from '@/sections/LoginPage';
import { Dashboard } from '@/sections/Dashboard';
import { InfractionsList } from '@/sections/InfractionsList';
import { InfractionForm } from '@/sections/InfractionForm';
import { InfractionDetails } from '@/sections/InfractionDetails';
import { PVView } from '@/sections/PVView';
import { MapView } from '@/sections/MapView';
import { TourneesList } from '@/sections/TourneesList';
import { TourneeDetails } from '@/sections/TourneeDetails';
import { TourneeForm } from '@/sections/TourneeForm';
import { Statistics } from '@/sections/Statistics';
import { cn } from '@/lib/utils';
import './App.css';

// Layout principal avec sidebar
function MainLayout({ children }: { children: React.ReactNode }) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar 
        isCollapsed={isSidebarCollapsed} 
        onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)} 
      />
      <Header isSidebarCollapsed={isSidebarCollapsed} />
      <main
        className={cn(
          'pt-16 transition-all duration-300',
          isSidebarCollapsed ? 'ml-16' : 'ml-64'
        )}
      >
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  );
}

// Route protégée
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <MainLayout>{children}</MainLayout>;
}

// Route publique (redirige vers dashboard si déjà connecté)
function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

// Contenu de l'application avec routes
function AppContent() {
  return (
    <Routes>
      {/* Route publique - Login */}
      <Route 
        path="/login" 
        element={
          <PublicRoute>
            <LoginPage />
          </PublicRoute>
        } 
      />

      {/* Routes protégées */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      {/* Infractions */}
      <Route
        path="/infractions"
        element={
          <ProtectedRoute>
            <InfractionsList />
          </ProtectedRoute>
        }
      />
      <Route
        path="/infractions/nouvelle"
        element={
          <ProtectedRoute>
            <InfractionForm />
          </ProtectedRoute>
        }
      />
      <Route
        path="/infractions/:id"
        element={
          <ProtectedRoute>
            <InfractionDetails />
          </ProtectedRoute>
        }
      />
      <Route
        path="/infractions/:id/modifier"
        element={
          <ProtectedRoute>
            <InfractionForm />
          </ProtectedRoute>
        }
      />
      <Route
        path="/infractions/:id/pv"
        element={
          <ProtectedRoute>
            <PVView />
          </ProtectedRoute>
        }
      />

      {/* Carte */}
      <Route
        path="/carte"
        element={
          <ProtectedRoute>
            <MapView />
          </ProtectedRoute>
        }
      />

      {/* Tournées */}
      <Route
        path="/tournees"
        element={
          <ProtectedRoute>
            <TourneesList />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tournees/nouvelle"
        element={
          <ProtectedRoute>
            <TourneeForm />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tournees/:id"
        element={
          <ProtectedRoute>
            <TourneeDetails />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tournees/:id/modifier"
        element={
          <ProtectedRoute>
            <TourneeForm />
          </ProtectedRoute>
        }
      />

      {/* Statistiques */}
      <Route
        path="/statistiques"
        element={
          <ProtectedRoute>
            <Statistics />
          </ProtectedRoute>
        }
      />

      {/* Rapports */}
      <Route
        path="/rapports"
        element={
          <ProtectedRoute>
            <div className="flex flex-col items-center justify-center py-12">
              <h2 className="text-2xl font-bold text-slate-700 mb-4">Rapports</h2>
              <p className="text-slate-500">Module de génération de rapports avancés</p>
            </div>
          </ProtectedRoute>
        }
      />

      {/* Utilisateurs */}
      <Route
        path="/utilisateurs"
        element={
          <ProtectedRoute>
            <div className="flex flex-col items-center justify-center py-12">
              <h2 className="text-2xl font-bold text-slate-700 mb-4">Gestion des utilisateurs</h2>
              <p className="text-slate-500">Module de gestion des utilisateurs et des permissions</p>
            </div>
          </ProtectedRoute>
        }
      />

      {/* Notifications */}
      <Route
        path="/notifications"
        element={
          <ProtectedRoute>
            <div className="flex flex-col items-center justify-center py-12">
              <h2 className="text-2xl font-bold text-slate-700 mb-4">Notifications</h2>
              <p className="text-slate-500">Centre de notifications</p>
            </div>
          </ProtectedRoute>
        }
      />

      {/* Paramètres */}
      <Route
        path="/parametres"
        element={
          <ProtectedRoute>
            <div className="flex flex-col items-center justify-center py-12">
              <h2 className="text-2xl font-bold text-slate-700 mb-4">Paramètres</h2>
              <p className="text-slate-500">Configuration de l'application</p>
            </div>
          </ProtectedRoute>
        }
      />

      {/* Route 404 */}
      <Route
        path="*"
        element={
          <ProtectedRoute>
            <div className="flex flex-col items-center justify-center py-12">
              <h2 className="text-2xl font-bold text-slate-700 mb-4">Page non trouvée</h2>
              <p className="text-slate-500">La page demandée n'existe pas</p>
            </div>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <InfractionProvider>
          <AppContent />
        </InfractionProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
