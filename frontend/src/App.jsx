import ProfileScreen from './screens/ProfileScreen.jsx';
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import { initPush } from './services/pushNotifications';
import { AuthProvider } from './context/AuthContext.jsx';
import { SupportAIProvider } from './context/SupportAIContext.jsx';
import { SettingsProvider } from './context/SettingsContext.jsx';
import { I18nProvider } from './context/I18nContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import SupportAIChatWidget from './components/SupportAIChatWidget.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';

// Direct imports - sem lazy loading
import LoginScreen from './screens/LoginScreen.jsx';
import ResetPasswordScreen from './screens/ResetPasswordScreen.jsx';
import ForgotPasswordScreen from './screens/ForgotPasswordScreen.jsx';
import DashboardScreen from './screens/DashboardScreen.jsx';
import ClientListScreen from './screens/ClientListScreen.jsx';
import ClientDetailScreen from './screens/ClientDetailScreen.jsx';
import AddClientScreen from './screens/AddClientScreen.jsx';
import PropertyListScreen from './screens/PropertyListScreen.jsx';
import PropertyDetailScreen from './screens/PropertyDetailScreen.jsx';
import PipelineScreen from './screens/PipelineScreen.jsx';
import ProposalGeneratorScreen from './screens/ProposalGeneratorScreen.jsx';
import TaskManagerScreen from './screens/TaskManagerScreen.jsx';
import AnalyticsDashboardScreen from './screens/AnalyticsDashboardScreen.jsx';
import GoalsScreen from './screens/GoalsScreen.jsx';
import GamificationScreen from './screens/GamificationScreen.jsx';
import FinancingSimulatorScreen from './screens/FinancingSimulatorScreen.jsx';
import TeamManagementScreen from './screens/TeamManagementScreen.jsx';
import SubscriptionScreen from './screens/SubscriptionScreen.jsx';
import SettingsScreen from './screens/SettingsScreen.jsx';
import LessonScreen from './screens/LessonScreen.jsx';
import CoachIAScreen from './screens/CoachIAScreen.jsx';
import MeuDiaScreen from './screens/MeuDiaScreen.jsx';
import EnterpriseSuiteScreen from './screens/EnterpriseSuiteScreen.jsx';
import EmpreendimentoFormScreen from './screens/EmpreendimentoFormScreen.jsx';
import UnidadesFormScreen from './screens/UnidadesFormScreen.jsx';
import EspelhoVendasScreen from './screens/EspelhoVendasScreen.jsx';
import PrivacyCenterScreen from './screens/PrivacyCenterScreen.jsx';
import UserTypeSelectionScreen from './screens/UserTypeSelectionScreen.jsx';
import MoreScreen from './screens/MoreScreen.jsx';
import ListingsScreen from './screens/ListingsScreen.jsx';
import ListingDetailScreen from './screens/ListingDetailScreen.jsx';
import AdvertiserListScreen from './screens/AdvertiserListScreen.jsx';
import CampaignCreateScreen from './screens/CampaignCreateScreen.jsx';
import CampaignAnalyticsDashboard from './screens/CampaignAnalyticsDashboard.jsx';
import BrokerRegistrationScreen from './screens/BrokerRegistrationScreen.jsx';
import AnuncianteTipoScreen from './screens/AnuncianteTipoScreen.jsx';
import ProprietarioScreen from './screens/ProprietarioScreen.jsx';
import ImobiliariaScreen from './screens/ImobiliariaScreen.jsx';
import DocumentListScreen from './screens/DocumentListScreen.jsx';
import DocumentGeneratorScreen from './screens/DocumentGeneratorScreen.jsx';
import DocumentDetailScreen from './screens/DocumentDetailScreen.jsx';
import DocumentSignScreen from './screens/DocumentSignScreen.jsx';

function App() {
  console.log('App component rendering...');

  React.useEffect(() => {
    initPush().catch((error) => {
      console.warn('Falha ao inicializar push:', error?.message || error);
    });
  }, []);
  
  return (
    <AuthProvider>
      <SupportAIProvider>
        <SettingsProvider>
          <I18nProvider>
            <Router>
              <Routes>
              <Route path="/" element={<Navigate to="/login" replace />} />
              <Route path="/login" element={<LoginScreen />} />
              <Route path="/forgot-password" element={<ForgotPasswordScreen />} />
              <Route path="/reset-password" element={<ResetPasswordScreen />} />
              <Route path="/dashboard" element={<ProtectedRoute element={<DashboardScreen />} />} />
              <Route path="/clients" element={<ProtectedRoute element={<ClientListScreen />} />} />
              <Route path="/clients/new" element={<ProtectedRoute element={<AddClientScreen />} />} />
              <Route path="/clients/:id" element={<ProtectedRoute element={<ClientDetailScreen />} />} />
              <Route path="/client/:id" element={<ProtectedRoute element={<ClientDetailScreen />} />} />
              <Route path="/clients/:id/edit" element={<ProtectedRoute element={<AddClientScreen />} />} />
              <Route path="/properties" element={<ProtectedRoute element={<PropertyListScreen />} />} />
              <Route path="/property/:id" element={<ProtectedRoute element={<PropertyDetailScreen />} />} />
              <Route path="/anuncios" element={<ProtectedRoute element={<ListingsScreen />} />} />
              <Route path="/anuncios/:id" element={<ProtectedRoute element={<ListingDetailScreen />} />} />
              <Route path="/pipeline" element={<ProtectedRoute element={<PipelineScreen />} />} />
              <Route path="/proposals" element={<ProtectedRoute element={<ProposalGeneratorScreen />} requiredPlans={["infinity", "team", "construtora", "enterprise"]} requiredUserTypes={["broker", "builder", "buyer", "advertiser_individual"]} />} />
              <Route path="/tasks" element={<ProtectedRoute element={<ErrorBoundary><TaskManagerScreen /></ErrorBoundary>} />} />
              <Route path="/analytics" element={<ProtectedRoute element={<AnalyticsDashboardScreen />} requiredPlans={["infinity", "team", "construtora", "enterprise"]} requiredUserTypes={["broker", "builder", "advertiser_individual"]} />} />
              <Route path="/goals" element={<ProtectedRoute element={<GoalsScreen />} requiredPlans={["infinity", "team", "construtora", "enterprise"]} requiredUserTypes={["broker", "builder", "advertiser_individual"]} />} />
              <Route path="/gamification" element={<ProtectedRoute element={<GamificationScreen />} requiredPlans={["infinity", "team", "construtora", "enterprise"]} requiredUserTypes={["broker", "builder", "advertiser_individual"]} />} />
              <Route path="/financing" element={<ProtectedRoute element={<FinancingSimulatorScreen />} />} />
              <Route path="/team" element={<ProtectedRoute element={<TeamManagementScreen />} requiredPlans={["team", "construtora", "enterprise"]} requiredUserTypes={["broker", "builder"]} />} />
              <Route path="/lessons" element={<ProtectedRoute element={<LessonScreen />} requiredPlans={["infinity", "team", "construtora", "enterprise"]} requiredUserTypes={["broker", "builder", "advertiser_individual"]} />} />
              <Route path="/coach-ia" element={<ProtectedRoute element={<CoachIAScreen />} />} />
              <Route path="/meu-dia" element={<ProtectedRoute element={<MeuDiaScreen />} />} />
              <Route path="/mais" element={<ProtectedRoute element={<MoreScreen />} />} />
              <Route path="/enterprise" element={<ProtectedRoute element={<EnterpriseSuiteScreen />} requiredPlans={["infinity", "team", "construtora", "enterprise"]} requiredUserTypes={["builder"]} />} />
              <Route path="/construtora" element={<ProtectedRoute element={<EnterpriseSuiteScreen />} requiredPlans={["infinity", "team", "construtora", "enterprise"]} requiredUserTypes={["builder"]} />} />
              <Route path="/anunciante" element={<ProtectedRoute element={<EnterpriseSuiteScreen />} requiredPlans={["infinity", "team", "construtora", "enterprise"]} requiredUserTypes={["builder", "advertiser_individual"]} />} />
              <Route path="/anunciantes" element={<ProtectedRoute element={<AdvertiserListScreen />} requiredPlans={["infinity", "team", "construtora", "enterprise"]} requiredUserTypes={["builder"]} />} />
              <Route path="/anunciante/tipo" element={<ProtectedRoute element={<AnuncianteTipoScreen />} requiredPlans={["infinity", "team", "construtora", "enterprise"]} requiredUserTypes={["builder", "advertiser_individual"]} />} />
              <Route path="/proprietario" element={<ProtectedRoute element={<ProprietarioScreen />} requiredUserTypes={["advertiser_individual"]} />} />
              <Route path="/imobiliaria" element={<ProtectedRoute element={<ImobiliariaScreen />} requiredPlans={["infinity", "team", "construtora", "enterprise"]} requiredUserTypes={["builder"]} />} />
              <Route path="/empreendimentos/novo" element={<ProtectedRoute element={<EmpreendimentoFormScreen />} requiredPlans={["infinity", "team", "construtora", "enterprise"]} requiredUserTypes={["builder"]} />} />
              <Route path="/empreendimento/novo" element={<ProtectedRoute element={<EmpreendimentoFormScreen />} requiredPlans={["infinity", "team", "construtora", "enterprise"]} requiredUserTypes={["builder"]} />} />
              <Route path="/empreendimento/:empreendimentoId/unidades" element={<ProtectedRoute element={<UnidadesFormScreen />} requiredPlans={["infinity", "team", "construtora", "enterprise"]} requiredUserTypes={["builder"]} />} />
              <Route path="/unidades/novo" element={<ProtectedRoute element={<UnidadesFormScreen />} requiredPlans={["infinity", "team", "construtora", "enterprise"]} requiredUserTypes={["builder"]} />} />
              <Route path="/campanhas/novo" element={<ProtectedRoute element={<CampaignCreateScreen />} requiredPlans={["infinity", "team", "construtora", "enterprise"]} requiredUserTypes={["builder", "advertiser_individual"]} />} />
              <Route path="/campanhas/analytics" element={<ProtectedRoute element={<CampaignAnalyticsDashboard />} requiredPlans={["infinity", "team", "construtora", "enterprise"]} requiredUserTypes={["builder", "advertiser_individual"]} />} />
              <Route path="/espelho-vendas" element={<ProtectedRoute element={<EspelhoVendasScreen />} requiredPlans={["infinity", "team", "construtora", "enterprise"]} requiredUserTypes={["builder"]} />} />
              <Route path="/privacy" element={<ProtectedRoute element={<PrivacyCenterScreen />} />} />
              <Route path="/user-type" element={<UserTypeSelectionScreen />} />
              <Route path="/select-user-type" element={<UserTypeSelectionScreen />} />
              <Route path="/profile" element={<ProtectedRoute element={<ProfileScreen />} />} />
              <Route path="/plans" element={<ProtectedRoute element={<SubscriptionScreen />} />} />
              <Route path="/subscription" element={<ProtectedRoute element={<SubscriptionScreen />} />} />
              <Route path="/settings" element={<ProtectedRoute element={<SettingsScreen />} />} />
              <Route path="/corretores/novo" element={<ProtectedRoute element={<BrokerRegistrationScreen />} />} />
              <Route path="/documents" element={<ProtectedRoute element={<DocumentListScreen />} />} />
              <Route path="/documents/new" element={<ProtectedRoute element={<DocumentGeneratorScreen />} />} />
              <Route path="/documents/:id/edit" element={<ProtectedRoute element={<DocumentGeneratorScreen />} />} />
              <Route path="/documents/:id" element={<ProtectedRoute element={<DocumentDetailScreen />} />} />
              <Route path="/sign/:id" element={<DocumentSignScreen />} />
              </Routes>
              <SupportAIChatWidget />
            </Router>
          </I18nProvider>
        </SettingsProvider>
      </SupportAIProvider>
    </AuthProvider>
  );
}

export default App;

