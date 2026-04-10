import {
  Activity,
  ArchiveRestore,
  BarChart3,
  Bell,
  BookOpen,
  Bot,
  Brain,
  Building2,
  Calculator,
  CalendarClock,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  CreditCard,
  Database,
  FileEdit,
  FileSearch,
  FileSpreadsheet,
  FileText,
  FileType2,
  FolderOpen,
  FolderSearch,
  GitBranch,
  GitMerge,
  Heart,
  HelpCircle,
  KeyRound,
  Layers,
  LayoutDashboard,
  Library,
  Lock,
  Mic,
  Monitor,
  Palette,
  QrCode,
  Receipt,
  Server,
  Settings,
  Settings2,
  Shield,
  ShieldCheck,
  Table2,
  TrendingUp,
  Truck,
  Users,
  Users2,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import { type PageType, useAppContext } from "../contexts/AppContext";
import { useAuthStore } from "../store/authStore";

type NavItem = {
  page: PageType;
  label: string;
  icon: React.FC<{ className?: string }>;
};

type NavGroup = {
  groupLabel: string;
  items: NavItem[];
};

const navGroups: NavGroup[] = [
  {
    groupLabel: "Visão Geral",
    items: [
      { page: "dashboard", label: "Dashboard", icon: LayoutDashboard },
      { page: "agenda", label: "Agenda e Tarefas", icon: CalendarClock },
      { page: "notificacoes", label: "Alertas e Notificações", icon: Bell },
      { page: "clientes", label: "Clientes", icon: Users },
    ],
  },
  {
    groupLabel: "Fiscal e Tributário",
    items: [
      { page: "notas", label: "Notas Fiscais e CT-e", icon: Receipt },
      { page: "escritaFiscal", label: "Escrita Fiscal", icon: FileSpreadsheet },
      { page: "simplesnacional", label: "Simples Nacional", icon: Building2 },
      { page: "lucropresumido", label: "Lucro Presumido", icon: TrendingUp },
      { page: "irpf", label: "IRPF", icon: FileText },
      {
        page: "obrigacoes",
        label: "Obrigações Acessórias",
        icon: ClipboardList,
      },
    ],
  },
  {
    groupLabel: "Departamento Pessoal",
    items: [
      { page: "folha", label: "Folha de Pagamento", icon: Calculator },
      { page: "esocialDarf", label: "eSocial", icon: FileSearch },
      { page: "ctemdfe", label: "CT-e e MDF-e", icon: Truck },
    ],
  },
  {
    groupLabel: "Contabilidade",
    items: [
      { page: "conciliacao", label: "Conciliação Bancária", icon: GitMerge },
      { page: "livros", label: "Livros Contábeis", icon: BookOpen },
      { page: "balanco", label: "Balanço e DRE", icon: BarChart3 },
      { page: "sped", label: "SPED Contábil", icon: Database },
      { page: "certificado", label: "Certificado Digital", icon: KeyRound },
    ],
  },
  {
    groupLabel: "Automação e Inteligência",
    items: [
      { page: "automacaoIA", label: "Automação IA", icon: Bot },
      { page: "daialGIB", label: "IA Integrada", icon: Activity },
      { page: "daialSemiAuto", label: "Semi-Automático", icon: GitBranch },
      { page: "daialVoz", label: "Comandos de Voz", icon: Mic },
      { page: "daialAprendizado", label: "Aprendizado", icon: Brain },
      {
        page: "centroConhecimento",
        label: "Centro de Conhecimento",
        icon: Library,
      },
      {
        page: "monitoramentoCND",
        label: "Monitoramento de CND",
        icon: ShieldCheck,
      },
      { page: "auditoriaIA", label: "Auditoria Eletrônica", icon: FileSearch },
      { page: "workflowLote", label: "Workflow em Lote", icon: Layers },
    ],
  },
  {
    groupLabel: "Gestão e Configurações",
    items: [
      {
        page: "gerenciadorDocs",
        label: "Gerenciador de Documentos",
        icon: FolderOpen,
      },
      {
        page: "gerenciadorAvancado",
        label: "Gerenc. Avançado",
        icon: FolderSearch,
      },
      { page: "editorPDF", label: "Editor de PDF", icon: FileEdit },
      { page: "editorWord", label: "Editor de Word", icon: FileType2 },
      { page: "administracao", label: "Honorários e Cobrança", icon: Wallet },
      { page: "portalCliente", label: "Portal do Cliente", icon: Users2 },
      { page: "whiteLabel", label: "White Label", icon: Palette },
      { page: "planos", label: "Planos e Pagamentos", icon: CreditCard },
      { page: "pagamentos", label: "Stripe", icon: CreditCard },
      { page: "pix", label: "QR Code Pix", icon: QrCode },
      { page: "backup", label: "Backup", icon: ArchiveRestore },
      { page: "relatorios", label: "Relatórios BI", icon: BarChart3 },
      { page: "auditoria", label: "Auditoria Básica", icon: FileText },
      { page: "configuracoes", label: "Configurações Gerais", icon: Settings },
      { page: "ajuda", label: "Suporte e Ajuda", icon: HelpCircle },
    ],
  },
  {
    groupLabel: "Painel Master",
    items: [
      {
        page: "painelMaster",
        label: "Dashboard Global",
        icon: LayoutDashboard,
      },
      { page: "painelFlags", label: "Flags & Logs", icon: Shield },
      { page: "painelCupons", label: "Cupons & Trial", icon: Layers },
      { page: "painelHardware", label: "Hardware ID", icon: Lock },
      { page: "painelSuporte", label: "Suporte", icon: Users },
      { page: "painelBackup", label: "Backup Central", icon: Server },
      { page: "painelRemoto", label: "Suporte Remoto", icon: Monitor },
      { page: "painelConfig", label: "Configurações Globais", icon: Settings2 },
    ],
  },
];

type SidebarProps = {
  open: boolean;
  onToggle: () => void;
};

export default function Sidebar({ open, onToggle }: SidebarProps) {
  const { currentPage, setCurrentPage } = useAppContext();
  const { user } = useAuthStore();
  const isMaster = user?.role === "superAdmin" || user?.role === "admin";
  const currentYear = new Date().getFullYear();
  const caffeineUrl = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`;
  const [moduloContabilExpanded, setModuloContabilExpanded] = useState(false);

  const moduloContabilItems: NavItem[] = [
    {
      page: "dashboardContabil",
      label: "Dashboard Contábil",
      icon: LayoutDashboard,
    },
    { page: "lancamentoNormal", label: "Lançamento Normal", icon: FileText },
    { page: "lancamentoMassa", label: "Lançamentos em Massa", icon: Layers },
    {
      page: "consultaLancamentos",
      label: "Consulta de Lançamentos",
      icon: FileSearch,
    },
    { page: "classificacaoDVA", label: "Classificação DVA", icon: BarChart3 },
    { page: "gruposHistoricos", label: "Grupos > Históricos", icon: GitBranch },
    { page: "tabelasSimples", label: "Tabelas Simples Nacional", icon: Table2 },
    { page: "emissaoNFSe", label: "Emissão NFS-e", icon: Receipt },
  ];

  const isModuloContabilActive = moduloContabilItems.some(
    (i) => i.page === currentPage,
  );

  const handleNavClick = (page: PageType) => {
    setCurrentPage(page);
    onToggle();
  };

  return (
    <aside
      className="no-print fixed top-0 left-0 h-screen flex flex-col sidebar-gradient z-40"
      style={{
        width: 780,
        transform: open ? "translateX(0)" : "translateX(-100%)",
        transition: "transform 300ms ease-in-out",
      }}
      aria-label="Navigation sidebar"
      aria-hidden={!open}
      data-ocid="sidebar.panel"
    >
      <div
        className="flex items-center gap-4 px-8 border-b border-sidebar-border"
        style={{ paddingTop: 72, paddingBottom: 24 }}
      >
        <div
          className="flex items-center justify-center w-12 h-12 rounded-xl overflow-hidden flex-shrink-0"
          style={{
            background: "rgba(255,107,53,0.15)",
            border: "1px solid rgba(255,107,53,0.3)",
          }}
        >
          <img
            src="/assets/generated/neon-lion-logo.dim_600x600.png"
            alt="WORKSPACE IA"
            style={{ width: 40, height: 40, objectFit: "contain" }}
            draggable={false}
          />
        </div>
        <div>
          <div className="text-white font-display font-bold text-xl leading-tight">
            WORKSPACE{" "}
            <span
              style={{
                background: "linear-gradient(135deg, #FF6B35, #00D9FF)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              IA
            </span>
          </div>
          <div className="text-white/50 text-sm mt-0.5">
            Sistema Contábil 2026
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-5 py-5 overflow-y-auto space-y-5">
        {navGroups.map((group) => {
          if (group.groupLabel === "Painel Master" && !isMaster) return null;
          return (
            <div key={group.groupLabel}>
              <div className="px-4 mb-2 text-xs font-semibold uppercase tracking-widest text-white/40">
                {group.groupLabel}
              </div>
              <div className="space-y-0.5">
                {group.items.map(({ page, label, icon: Icon }) => {
                  const isActive = currentPage === page;
                  return (
                    <button
                      type="button"
                      key={page}
                      data-ocid={`nav.${page}.link`}
                      onClick={() => handleNavClick(page)}
                      className={[
                        "w-full flex items-center gap-4 px-4 py-3 rounded-xl font-medium transition-all duration-150 cursor-pointer text-[15px]",
                        isActive
                          ? "bg-sidebar-accent text-white shadow-sm"
                          : "text-white/65 hover:text-white hover:bg-white/8",
                      ].join(" ")}
                      aria-current={isActive ? "page" : undefined}
                    >
                      <Icon
                        className={`w-5 h-5 flex-shrink-0 ${isActive ? "text-white" : "text-white/60"}`}
                      />
                      <span className="truncate flex-1 text-left">{label}</span>
                      {isActive && (
                        <span className="ml-auto w-2 h-2 rounded-full bg-white/70" />
                      )}
                    </button>
                  );
                })}

                {/* Módulo Contábil submenu — inserted after Contabilidade group */}
                {group.groupLabel === "Contabilidade" && (
                  <div>
                    <button
                      type="button"
                      data-ocid="nav.moduloContabil.toggle"
                      onClick={() => setModuloContabilExpanded((v) => !v)}
                      className={[
                        "w-full flex items-center gap-4 px-4 py-3 rounded-xl font-medium transition-all duration-150 cursor-pointer text-[15px]",
                        isModuloContabilActive
                          ? "bg-sidebar-accent/70 text-white"
                          : "text-white/65 hover:text-white hover:bg-white/8",
                      ].join(" ")}
                      aria-expanded={moduloContabilExpanded}
                    >
                      <Database
                        className={`w-5 h-5 flex-shrink-0 ${isModuloContabilActive ? "text-white" : "text-white/60"}`}
                      />
                      <span className="truncate flex-1 text-left">
                        Módulo Contábil
                      </span>
                      {moduloContabilExpanded ? (
                        <ChevronDown className="w-4 h-4 text-white/50 flex-shrink-0" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-white/50 flex-shrink-0" />
                      )}
                    </button>

                    {moduloContabilExpanded && (
                      <div className="ml-4 mt-0.5 space-y-0.5 border-l border-white/10 pl-3">
                        {moduloContabilItems.map(
                          ({ page, label, icon: Icon }) => {
                            const isActive = currentPage === page;
                            return (
                              <button
                                type="button"
                                key={page}
                                data-ocid={`nav.${page}.link`}
                                onClick={() => handleNavClick(page)}
                                className={[
                                  "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-all duration-150 cursor-pointer text-[14px]",
                                  isActive
                                    ? "bg-sidebar-accent text-white shadow-sm"
                                    : "text-white/60 hover:text-white hover:bg-white/8",
                                ].join(" ")}
                                aria-current={isActive ? "page" : undefined}
                              >
                                <Icon
                                  className={`w-4 h-4 flex-shrink-0 ${isActive ? "text-white" : "text-white/50"}`}
                                />
                                <span className="truncate flex-1 text-left">
                                  {label}
                                </span>
                                {isActive && (
                                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-white/70" />
                                )}
                              </button>
                            );
                          },
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-6 py-5 border-t border-sidebar-border space-y-2">
        <div className="text-white/35 text-xs leading-relaxed">
          WORKSPACE IA v2026.1 | IBS/CBS atualizado
        </div>
        <a
          href={caffeineUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-white/25 hover:text-white/50 transition-colors text-xs"
        >
          <span>{currentYear}</span>
          <span>. Built with</span>
          <Heart className="w-3 h-3 text-danger/60 fill-danger/40" />
          <span>using caffeine.ai</span>
        </a>
      </div>
    </aside>
  );
}
