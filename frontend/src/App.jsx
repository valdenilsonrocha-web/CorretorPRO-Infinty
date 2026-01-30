import React, { useState, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import ConsentBanner from './components/ConsentBanner.jsx';
import { SettingsProvider } from './context/SettingsContext.jsx';
import { SupportAIProvider } from './context/SupportAIContext.jsx';
import SupportAIChatWidget from './components/SupportAIChatWidget.jsx';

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

  return (
    <SettingsProvider>
      <SupportAIProvider>
        <Router>
          <WatermarkContent />
          <ConsentBanner />
          <SupportAIChatWidget />
          <Suspense fallback={<LoadingFallback />}>
            <Routes>
              <Route path="/" element={<Navigate to="/login" />} />
              <Route path="/login" element={<LoginScreen setIsAuthenticated={setIsAuthenticated} />} />
              <Route path="/select-user-type" element={<UserTypeSelectionScreen />} />
              <Route path="/dashboard" element={<DashboardScreen />} />
              <Route path="/clients" element={<ClientListScreen />} />
              <Route path="/clients/new" element={<AddClientScreen />} />
              <Route path="/client/:id" element={<ClientDetailScreen />} />
              <Route path="/properties" element={<PropertyListScreen />} />
              <Route path="/property/:id" element={<PropertyDetailScreen />} />
              <Route path="/subscription" element={<SubscriptionScreen />} />
              <Route path="/lessons" element={<LessonScreen />} />
              <Route path="/financing" element={<FinancingSimulatorScreen />} />
              <Route path="/team" element={<TeamManagementScreen />} />
              <Route path="/privacidade" element={<PrivacyCenterScreen />} />
              <Route path="/pipeline" element={<PipelineScreen />} />
              <Route path="/gamification" element={<GamificationScreen />} />
              <Route path="/proposals" element={<ProposalGeneratorScreen />} />
              <Route path="/tasks" element={<TaskManagerScreen />} />
              <Route path="/analytics" element={<AnalyticsDashboardScreen />} />
              <Route path="/goals" element={<GoalsScreen />} />
              <Route path="/construtora" element={<EnterpriseSuiteScreen />} />
              <Route path="/empreendimento/novo" element={<EmpreendimentoFormScreen />} />
              <Route path="/empreendimento/:empreendimentoId/unidades" element={<UnidadesFormScreen />} />
              <Route path="/settings" element={<SettingsScreen />} />
              <Route path="/support" element={<SupportScreen />} />
            </Routes>
          </Suspense>
        </Router>
      </SupportAIProvider>
    </SettingsProvider>
  );
}

export default App;
