import React, { useState, lazy, Suspense, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import ConsentBanner from './components/ConsentBanner.jsx';
import { SettingsProvider } from './context/SettingsContext.jsx';
import { SupportAIProvider } from './context/SupportAIContext.jsx';
import SupportAIChatWidget from './components/SupportAIChatWidget.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

// Lazy loading de componentes para melhor performance
const LoginScreen = lazy(() => import('./screens/LoginScreen.jsx'));
const DashboardScreen = lazy(() => import('./screens/DashboardScreen.jsx'));
const ClientListScreen = lazy(() => import('./screens/ClientListScreen.jsx'));
const ClientDetailScreen = lazy(() => import('./screens/ClientDetailScreen.jsx'));
const PropertyListScreen = lazy(() => import('./screens/PropertyListScreen.jsx'));
const PropertyDetailScreen = lazy(() => import('./screens/PropertyDetailScreen.jsx'));
const SubscriptionScreen = lazy(() => import('./screens/SubscriptionScreen.jsx'));
const LessonScreen = lazy(() => import('./screens/LessonScreen.jsx'));
const FinancingSimulatorScreen = lazy(() => import('./screens/FinancingSimulatorScreen.jsx'));
const TeamManagementScreen = lazy(() => import('./screens/TeamManagementScreen.jsx'));
const PrivacyCenterScreen = lazy(() => import('./screens/PrivacyCenterScreen.jsx'));
const AddClientScreen = lazy(() => import('./screens/AddClientScreen.jsx'));
const PipelineScreen = lazy(() => import('./screens/PipelineScreen.jsx'));
const GamificationScreen = lazy(() => import('./screens/GamificationScreen.jsx'));
const ProposalGeneratorScreen = lazy(() => import('./screens/ProposalGeneratorScreen.jsx'));
const TaskManagerScreen = lazy(() => import('./screens/TaskManagerScreen.jsx'));
const AnalyticsDashboardScreen = lazy(() => import('./screens/AnalyticsDashboardScreen.jsx'));
const GoalsScreen = lazy(() => import('./screens/GoalsScreen.jsx'));
const EmpreendimentoFormScreen = lazy(() => import('./screens/EmpreendimentoFormScreen.jsx'));
const UnidadesFormScreen = lazy(() => import('./screens/UnidadesFormScreen.jsx'));
const EnterpriseSuiteScreen = lazy(() => import('./screens/EnterpriseSuiteScreen.jsx'));
const SettingsScreen = lazy(() => import('./screens/SettingsScreen.jsx'));
const UserTypeSelectionScreen = lazy(() => import('./screens/UserTypeSelectionScreen.jsx'));
const SupportScreen = lazy(() => import('./pages/SupportScreen.jsx'));

// Lazy loading for watermark images
const WatermarkContent = () => {
  const [loaded, setLoaded] = React.useState(false);
  return (
    <div className="watermark-container" style={{ opacity: loaded ? 1 : 0, transition: 'opacity 0.3s' }}>
      <div className="watermark watermark-1">
        <img src="/infinito.svg" alt="" loading="lazy" onLoad={() => setLoaded(true)} style={{ width: '100%', height: '100%' }} />
      </div>
      <div className="watermark watermark-2">
        <img src="/infinito.svg" alt="" loading="lazy" style={{ width: '100%', height: '100%' }} />
      </div>
      <div className="watermark watermark-3">
        <img src="/infinito.svg" alt="" loading="lazy" style={{ width: '100%', height: '100%' }} />
      </div>
    </div>
  );
};

// Loading component otimizado
const LoadingFallback = () => (
  <div style={{ 
    minHeight: '100vh', 
    display: 'flex', 
    alignItems: 'center', 
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #003d82 0%, #1563ba 50%, #2d7fd1 100%)'
  }}>
    <div style={{ textAlign: 'center', color: 'white' }}>
      <div style={{ 
        fontSize: '48px', 
        marginBottom: '20px', 
        animation: 'spin 1s linear infinite',
        willChange: 'transform'
      }}>⏳</div>
      <p style={{ fontSize: '18px' }}>Carregando...</p>
    </div>
  </div>
);

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check if user is already authenticated on mount
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setIsAuthenticated(true);
    }
  }, []);

  return (
    <SettingsProvider>
      <SupportAIProvider>
        <Router>
          <WatermarkContent />
          <ConsentBanner />
          <SupportAIChatWidget />
          <Suspense fallback={<LoadingFallback />}>
            <Routes>
              <Route path="/" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Navigate to="/login" />} />
              <Route path="/login" element={<LoginScreen setIsAuthenticated={setIsAuthenticated} />} />
              <Route path="/select-user-type" element={<UserTypeSelectionScreen />} />
              <Route path="/dashboard" element={<ProtectedRoute element={<DashboardScreen />} isAuthenticated={isAuthenticated} />} />
              <Route path="/clients" element={<ProtectedRoute element={<ClientListScreen />} isAuthenticated={isAuthenticated} />} />
              <Route path="/clients/new" element={<ProtectedRoute element={<AddClientScreen />} isAuthenticated={isAuthenticated} />} />
              <Route path="/client/:id" element={<ProtectedRoute element={<ClientDetailScreen />} isAuthenticated={isAuthenticated} />} />
              <Route path="/properties" element={<ProtectedRoute element={<PropertyListScreen />} isAuthenticated={isAuthenticated} />} />
              <Route path="/property/:id" element={<ProtectedRoute element={<PropertyDetailScreen />} isAuthenticated={isAuthenticated} />} />
              <Route path="/subscription" element={<ProtectedRoute element={<SubscriptionScreen />} isAuthenticated={isAuthenticated} />} />
              <Route path="/lessons" element={<ProtectedRoute element={<LessonScreen />} isAuthenticated={isAuthenticated} />} />
              <Route path="/financing" element={<ProtectedRoute element={<FinancingSimulatorScreen />} isAuthenticated={isAuthenticated} />} />
              <Route path="/team" element={<ProtectedRoute element={<TeamManagementScreen />} isAuthenticated={isAuthenticated} />} />
              <Route path="/privacidade" element={<ProtectedRoute element={<PrivacyCenterScreen />} isAuthenticated={isAuthenticated} />} />
              <Route path="/pipeline" element={<ProtectedRoute element={<PipelineScreen />} isAuthenticated={isAuthenticated} />} />
              <Route path="/gamification" element={<ProtectedRoute element={<GamificationScreen />} isAuthenticated={isAuthenticated} />} />
              <Route path="/proposals" element={<ProtectedRoute element={<ProposalGeneratorScreen />} isAuthenticated={isAuthenticated} />} />
              <Route path="/tasks" element={<ProtectedRoute element={<TaskManagerScreen />} isAuthenticated={isAuthenticated} />} />
              <Route path="/analytics" element={<ProtectedRoute element={<AnalyticsDashboardScreen />} isAuthenticated={isAuthenticated} />} />
              <Route path="/goals" element={<ProtectedRoute element={<GoalsScreen />} isAuthenticated={isAuthenticated} />} />
              <Route path="/construtora" element={<ProtectedRoute element={<EnterpriseSuiteScreen />} isAuthenticated={isAuthenticated} />} />
              <Route path="/empreendimento/novo" element={<ProtectedRoute element={<EmpreendimentoFormScreen />} isAuthenticated={isAuthenticated} />} />
              <Route path="/empreendimento/:empreendimentoId/unidades" element={<ProtectedRoute element={<UnidadesFormScreen />} isAuthenticated={isAuthenticated} />} />
              <Route path="/settings" element={<ProtectedRoute element={<SettingsScreen />} isAuthenticated={isAuthenticated} />} />
              <Route path="/support" element={<ProtectedRoute element={<SupportScreen />} isAuthenticated={isAuthenticated} />} />
            </Routes>
          </Suspense>
        </Router>
      </SupportAIProvider>
    </SettingsProvider>
  );
}

export default App;
