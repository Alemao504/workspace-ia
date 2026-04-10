import { Toaster } from "@/components/ui/sonner";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import DaialAvatar from "./components/DaialAvatar";
import IAChatPanel from "./components/IAChatPanel";
import Sidebar from "./components/Sidebar";
import TopBar from "./components/TopBar";
import { AppProvider, useAppContext } from "./contexts/AppContext";
import { AudioProvider } from "./contexts/AudioContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import { sampleClientes } from "./data/sampleData";
import { useListarClientes } from "./hooks/useQueries";
import AdministracaoPage from "./pages/AdministracaoPage";
import AgendaPage from "./pages/AgendaPage";
import AjudaPage from "./pages/AjudaPage";
import AuditoriaBasicaPage from "./pages/AuditoriaBasicaPage";
import AuditoriaEletronicaPage from "./pages/AuditoriaEletronicaPage";
import AutomacaoIAPage from "./pages/AutomacaoIAPage";
import BackupContadorPage from "./pages/BackupContadorPage";
import BalancoPatrimonialPage from "./pages/BalancoPatrimonialPage";
import CTeMDFePage from "./pages/CTeMDFePage";
import CentroConhecimentoPage from "./pages/CentroConhecimentoPage";
import CertificadoDigitalPage from "./pages/CertificadoDigitalPage";
import ClassificacaoDVAPage from "./pages/ClassificacaoDVAPage";
import ClientesPage from "./pages/ClientesPage";
import ConciliacaoBancariaPage from "./pages/ConciliacaoBancariaPage";
import ConfiguracoesPage from "./pages/ConfiguracoesPage";
import ConsultaLancamentosPage from "./pages/ConsultaLancamentosPage";
import DaialAprendizadoPage from "./pages/DaialAprendizadoPage";
import DaialGIBPage from "./pages/DaialGIBPage";
import DaialSemiAutoPage from "./pages/DaialSemiAutoPage";
import DaialVozPage from "./pages/DaialVozPage";
import DashboardContabilPage from "./pages/DashboardContabilPage";
import DashboardPage from "./pages/DashboardPage";
import ESocialDarfPage from "./pages/ESocialDarfPage";
import EditorPDFPage from "./pages/EditorPDFPage";
import EditorWordPage from "./pages/EditorWordPage";
import EmissaoNFSePage from "./pages/EmissaoNFSePage";
import EmpresasPage from "./pages/EmpresasPage";
import EscritaFiscalPage from "./pages/EscritaFiscalPage";
import FolhaPagamentoPage from "./pages/FolhaPagamentoPage";
import GerenciadorAvancadoPage from "./pages/GerenciadorAvancadoPage";
import GerenciadorDocumentosPage from "./pages/GerenciadorDocumentosPage";
import GruposHistoricosPage from "./pages/GruposHistoricosPage";
import IRPFPage from "./pages/IRPFPage";
import LancamentoEmMassaPage from "./pages/LancamentoEmMassaPage";
import LancamentoNormalPage from "./pages/LancamentoNormalPage";
import LivrosContabeisPage from "./pages/LivrosContabeisPage";
import LucroPresumidoPage from "./pages/LucroPresumidoPage";
import MonitoramentoCNDPage from "./pages/MonitoramentoCNDPage";
import NotasPage from "./pages/NotasPage";
import NotificacoesPage from "./pages/NotificacoesPage";
import ObrigacoesPage from "./pages/ObrigacoesPage";
import PagamentosPage from "./pages/PagamentosPage";
import PainelMasterBackupPage from "./pages/PainelMasterBackupPage";
import PainelMasterConfigPage from "./pages/PainelMasterConfigPage";
import PainelMasterCuponsPage from "./pages/PainelMasterCuponsPage";
import PainelMasterFlagsPage from "./pages/PainelMasterFlagsPage";
import PainelMasterHardwarePage from "./pages/PainelMasterHardwarePage";
import PainelMasterPage from "./pages/PainelMasterPage";
import PainelMasterRemotoPage from "./pages/PainelMasterRemotoPage";
import PainelMasterSuportePage from "./pages/PainelMasterSuportePage";
import PixPage from "./pages/PixPage";
import PlanosPage from "./pages/PlanosPage";
import PortalClientePage from "./pages/PortalClientePage";
import RelatoriosPage from "./pages/RelatoriosPage";
import SimplesNacionalPage from "./pages/SimplesNacionalPage";
import SpedPage from "./pages/SpedPage";
import TabelasSimplesnacionalPage from "./pages/TabelasSimplesnacionalPage";
import WhiteLabelPage from "./pages/WhiteLabelPage";
import WorkflowLotePage from "./pages/WorkflowLotePage";
import CadastroPage from "./pages/auth/CadastroPage";
import LoginPage from "./pages/auth/LoginPage";
import RecuperarSenhaPage from "./pages/auth/RecuperarSenhaPage";
import SuperAdminPage from "./pages/auth/SuperAdminPage";
import TwoFactorPage from "./pages/auth/TwoFactorPage";
import { useAuthStore } from "./store/authStore";

type AuthRoute =
  | "login"
  | "cadastro"
  | "2fa"
  | "recuperar-senha"
  | "recuperar-senha/nova-senha"
  | "super-admin"
  | "dashboard";

function AppContent() {
  const { currentPage, activeClientId, setCurrentPage } = useAppContext();
  const { data: clientesBackend } = useListarClientes();
  const [iaChatOpen, setIaChatOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const clientes =
    clientesBackend && clientesBackend.length > 0
      ? clientesBackend
      : sampleClientes;
  const activeClient = activeClientId
    ? clientes.find((c) => c.id === activeClientId)
    : undefined;

  const toggleSidebar = () => setSidebarOpen((prev) => !prev);
  const closeSidebar = () => setSidebarOpen(false);

  const pageMap: Record<string, React.ReactNode> = {
    dashboard: <DashboardPage />,
    irpf: <IRPFPage />,
    empresas: <EmpresasPage />,
    simplesnacional: <SimplesNacionalPage />,
    lucropresumido: <LucroPresumidoPage />,
    notas: <NotasPage />,
    ctemdfe: <CTeMDFePage />,
    certificado: <CertificadoDigitalPage />,
    clientes: <ClientesPage />,
    clienteDetalhe: <ClientesPage />,
    clienteModulo: <ClientesPage />,
    relatorios: <RelatoriosPage />,
    configuracoes: <ConfiguracoesPage />,
    escritaFiscal: <EscritaFiscalPage />,
    obrigacoes: <ObrigacoesPage />,
    livros: <LivrosContabeisPage />,
    balanco: <BalancoPatrimonialPage />,
    sped: <SpedPage />,
    classificacaoDVA: <ClassificacaoDVAPage />,
    folha: <FolhaPagamentoPage />,
    esocialDarf: <ESocialDarfPage />,
    conciliacao: <ConciliacaoBancariaPage />,
    auditoria: <AuditoriaBasicaPage />,
    backup: <BackupContadorPage />,
    gerenciadorDocs: <GerenciadorDocumentosPage />,
    gerenciadorAvancado: <GerenciadorAvancadoPage />,
    editorPDF: <EditorPDFPage />,
    editorWord: <EditorWordPage />,
    daialGIB: <DaialGIBPage />,
    daialSemiAuto: <DaialSemiAutoPage />,
    daialVoz: <DaialVozPage />,
    daialAprendizado: <DaialAprendizadoPage />,
    centroConhecimento: <CentroConhecimentoPage />,
    portalCliente: <PortalClientePage />,
    planos: <PlanosPage />,
    pagamentos: <PagamentosPage />,
    pix: <PixPage />,
    administracao: <AdministracaoPage />,
    agenda: <AgendaPage />,
    painelMaster: <PainelMasterPage />,
    painelFlags: <PainelMasterFlagsPage />,
    painelCupons: <PainelMasterCuponsPage />,
    painelHardware: <PainelMasterHardwarePage />,
    painelSuporte: <PainelMasterSuportePage />,
    painelBackup: <PainelMasterBackupPage />,
    painelRemoto: <PainelMasterRemotoPage />,
    workflowLote: <WorkflowLotePage />,
    painelConfig: <PainelMasterConfigPage />,
    monitoramentoCND: <MonitoramentoCNDPage />,
    auditoriaIA: <AuditoriaEletronicaPage />,
    automacaoIA: <AutomacaoIAPage />,
    notificacoes: <NotificacoesPage />,
    whiteLabel: <WhiteLabelPage />,
    ajuda: <AjudaPage />,
    gruposHistoricos: <GruposHistoricosPage />,
    lancamentoNormal: <LancamentoNormalPage />,
    lancamentoMassa: <LancamentoEmMassaPage />,
    consultaLancamentos: <ConsultaLancamentosPage />,
    dashboardContabil: <DashboardContabilPage />,
    tabelasSimples: <TabelasSimplesnacionalPage />,
    emissaoNFSe: <EmissaoNFSePage />,
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Fixed toggle button */}
      <button
        type="button"
        data-ocid="sidebar.toggle"
        onClick={toggleSidebar}
        className="fixed top-4 left-4 z-50 flex items-center justify-center rounded-lg shadow-lg transition-all duration-200 hover:scale-105 active:scale-95"
        style={{ width: 48, height: 48, backgroundColor: "#1a3a6b" }}
        aria-label={sidebarOpen ? "Fechar menu" : "Abrir menu"}
        aria-expanded={sidebarOpen}
        aria-controls="sidebar-panel"
      >
        {sidebarOpen ? (
          <X className="w-5 h-5 text-white" />
        ) : (
          <Menu className="w-5 h-5 text-white" />
        )}
      </button>

      {sidebarOpen && (
        // biome-ignore lint/a11y/useKeyWithClickEvents: overlay closes on Escape via sidebar focus trap
        <div
          className="fixed inset-0 z-30 bg-black/50"
          onClick={closeSidebar}
          aria-hidden="true"
          style={{ backdropFilter: "blur(2px)" }}
        />
      )}

      <Sidebar open={sidebarOpen} onToggle={toggleSidebar} />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopBar
          onOpenChat={() => setIaChatOpen(true)}
          onOpenNotificacoes={() => setCurrentPage("notificacoes")}
        />
        <main className="flex-1 overflow-y-auto bg-background">
          <div key={currentPage} className="page-enter min-h-full">
            {pageMap[currentPage] ?? <DashboardPage />}
          </div>
        </main>
      </div>

      <IAChatPanel
        open={iaChatOpen}
        onClose={() => setIaChatOpen(false)}
        activeClientName={activeClient?.razaoSocial}
      />
      <DaialAvatar />
    </div>
  );
}

function AuthGate() {
  const { isAuthenticated, twoFactorPending, user } = useAuthStore();
  const [authRoute, setAuthRoute] = useState<AuthRoute>("login");

  const navigate = (page: string) => {
    setAuthRoute(page as AuthRoute);
  };

  if (isAuthenticated && authRoute === "dashboard") {
    return (
      <AppProvider>
        <AppContent />
      </AppProvider>
    );
  }

  if (authRoute === "super-admin" && user?.role === "superAdmin") {
    return <SuperAdminPage onNavigate={navigate} />;
  }

  if (
    isAuthenticated &&
    authRoute !== "login" &&
    authRoute !== "cadastro" &&
    authRoute !== "recuperar-senha" &&
    authRoute !== "recuperar-senha/nova-senha"
  ) {
    return (
      <AppProvider>
        <AppContent />
      </AppProvider>
    );
  }

  if (twoFactorPending && authRoute !== "login" && authRoute !== "cadastro") {
    return <TwoFactorPage onNavigate={navigate} />;
  }

  if (authRoute === "2fa") return <TwoFactorPage onNavigate={navigate} />;
  if (authRoute === "cadastro") return <CadastroPage onNavigate={navigate} />;

  if (
    authRoute === "recuperar-senha" ||
    authRoute === "recuperar-senha/nova-senha"
  ) {
    const step =
      authRoute === "recuperar-senha/nova-senha" ? "nova-senha" : "email";
    return (
      <RecuperarSenhaPage
        onNavigate={navigate}
        initialStep={step as "email" | "nova-senha"}
      />
    );
  }

  return <LoginPage onNavigate={navigate} />;
}

export default function App() {
  return (
    <ThemeProvider>
      <AudioProvider>
        <AuthGate />
        <Toaster position="top-right" richColors />
      </AudioProvider>
    </ThemeProvider>
  );
}
