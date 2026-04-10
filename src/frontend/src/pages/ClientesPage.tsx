import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  ArrowLeftRight,
  BarChart3,
  BookOpen,
  Building2,
  ClipboardList,
  Database,
  ExternalLink,
  FileSearch,
  FileSpreadsheet,
  FileText,
  Loader2,
  Plus,
  Receipt,
  Search,
  Shield,
  Truck,
  Users,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Area, AreaChart, ResponsiveContainer } from "recharts";
import { toast } from "sonner";
import DocumentInput from "../components/DocumentInput";
import { useAppContext } from "../contexts/AppContext";
import {
  MODO_LABELS,
  MODULOS_CONTABEIS,
  type ModoOperacao,
} from "../data/modulosContabeis";
import { sampleClientes } from "../data/sampleData";
import {
  useCriarCliente,
  useListarAlertasPorCliente,
  useListarClientes,
} from "../hooks/useQueries";
import {
  RegimeTributario,
  SaudeFinanceira,
  StatusCliente,
  type TipoPessoa,
} from "../types/domain";
import { formatarMoeda } from "../utils/calculos";
import {
  type ReceitaWSResponse,
  consultarCNPJ,
  formatarCNPJ,
  formatarCPF,
  validarCNPJ,
  validarCPF,
} from "../utils/validacoes";
import EmpresasPage from "./EmpresasPage";
import IRPFPage from "./IRPFPage";
import NotasPage from "./NotasPage";

// Icon map
const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  FileText,
  Building2,
  BarChart3,
  Receipt,
  Truck,
  Users,
  Database,
  ClipboardList,
  ArrowLeftRight,
  BookOpen,
  FileSpreadsheet,
  Shield,
  FileSearch,
};

type ClienteType = (typeof sampleClientes)[0];

// Generate sparkline data (simulated 6-month faturamento trend)
function gerarSparklineData(cliente: ClienteType) {
  const base = Number(cliente.faturamentoMesAtual) / 100;
  const months = ["Out", "Nov", "Dez", "Jan", "Fev", "Mar"];
  return months.map((month, i) => ({
    month,
    valor: Math.max(
      base * (0.75 + Math.sin(i * 1.2) * 0.15 + (i / months.length) * 0.2),
      0,
    ),
  }));
}

function getBadgeRegime(regime: string) {
  const map: Record<string, { label: string; cls: string }> = {
    simplesNacional: {
      label: "Simples Nacional",
      cls: "bg-emerald-100 text-emerald-700 border border-emerald-200",
    },
    lucroPresumido: {
      label: "Lucro Presumido",
      cls: "bg-violet-100 text-violet-700 border border-violet-200",
    },
    mei: {
      label: "MEI",
      cls: "bg-blue-100 text-blue-700 border border-blue-200",
    },
    irpf: {
      label: "IRPF",
      cls: "bg-amber-100 text-amber-700 border border-amber-200",
    },
    lucroReal: {
      label: "Lucro Real",
      cls: "bg-purple-100 text-purple-700 border border-purple-200",
    },
  };
  return (
    map[regime] || {
      label: regime,
      cls: "bg-muted text-muted-foreground",
    }
  );
}

function getSaudeBadge(saude: string) {
  if (saude === "regular")
    return { label: "Regular", cls: "bg-success-tint text-success" };
  if (saude === "alerta")
    return { label: "Alerta", cls: "bg-warning-tint text-warning" };
  return { label: "Crítico", cls: "bg-danger-tint text-danger" };
}

// ──────────────────────────────────────────────────────────────────
// Level 3: Module inside client context
// ──────────────────────────────────────────────────────────────────
function ClienteModuloView({
  cliente,
  moduloId,
  modoInicial,
  onBack,
}: {
  cliente: ClienteType;
  moduloId: string;
  modoInicial: ModoOperacao;
  onBack: () => void;
}) {
  const modulo = MODULOS_CONTABEIS.find((m) => m.id === moduloId);
  const [modo, setModo] = useState<ModoOperacao>(modoInicial);

  if (!modulo) return null;

  const IconComp = ICON_MAP[modulo.icon] ?? FileText;

  // Pages that have real implementations
  const renderPage = () => {
    if (modulo.page === "irpf") return <IRPFPage />;
    if (modulo.page === "empresas") return <EmpresasPage />;
    if (modulo.page === "notas") return <NotasPage />;
    return null;
  };

  const existingPage = renderPage();

  return (
    <motion.div
      key="clienteModulo"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.22 }}
      className="flex flex-col h-full"
    >
      {/* Header */}
      <div className="flex items-center gap-3 px-6 py-4 border-b border-border bg-card flex-shrink-0">
        <button
          type="button"
          onClick={onBack}
          data-ocid="clientes.modulo.back.button"
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar para {cliente.razaoSocial}
        </button>
        <span className="text-muted-foreground">/</span>
        <div className="flex items-center gap-2">
          <IconComp className={`w-4 h-4 ${modulo.corIcon}`} />
          <span className="font-semibold text-sm text-foreground">
            {modulo.label}
          </span>
        </div>
        <div className="ml-auto flex items-center gap-3">
          {/* Modo selector */}
          <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
            {(["manual", "semi-auto", "auto"] as ModoOperacao[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setModo(m)}
                data-ocid={`clientes.modulo.modo_${m}.button`}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                  modo === m
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {MODO_LABELS[m]}
              </button>
            ))}
          </div>
          {/* Client badge */}
          <span className="text-xs px-2.5 py-1 rounded-full bg-info-tint text-info border border-info/20 font-medium">
            {cliente.razaoSocial}
          </span>
        </div>
      </div>

      {/* Context banner */}
      <div className="px-6 py-2 bg-muted/40 border-b border-border flex-shrink-0">
        <p className="text-xs text-muted-foreground">
          Trabalhando em:{" "}
          <span className="font-semibold text-foreground">{modulo.label}</span>{" "}
          para{" "}
          <span className="font-semibold text-foreground">
            {cliente.razaoSocial}
          </span>{" "}
          · Modo:{" "}
          <span
            className={`font-semibold ${
              modo === "auto"
                ? "text-success"
                : modo === "semi-auto"
                  ? "text-warning"
                  : "text-info"
            }`}
          >
            {MODO_LABELS[modo]}
          </span>
        </p>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {existingPage ? (
          existingPage
        ) : (
          <ModuloPlaceholder modulo={modulo} modo={modo} setModo={setModo} />
        )}
      </div>
    </motion.div>
  );
}

function ModuloPlaceholder({
  modulo,
  modo,
  setModo,
}: {
  modulo: (typeof MODULOS_CONTABEIS)[0];
  modo: ModoOperacao;
  setModo: (m: ModoOperacao) => void;
}) {
  const IconComp = ICON_MAP[modulo.icon] ?? FileText;

  return (
    <div className="p-6">
      <div className="max-w-2xl mx-auto">
        {/* Module hero */}
        <div className="bg-card border border-border rounded-2xl p-8 mb-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
            <IconComp className={`w-8 h-8 ${modulo.corIcon}`} />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2">
            {modulo.label}
          </h2>
          <p className="text-muted-foreground text-sm mb-6">
            {modulo.descricao}
          </p>

          {/* Mode selector */}
          <div className="flex items-center justify-center gap-2 mb-6">
            <span className="text-xs text-muted-foreground font-medium">
              Modo de operação:
            </span>
            <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
              {(["manual", "semi-auto", "auto"] as ModoOperacao[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setModo(m)}
                  data-ocid={`clientes.placeholder.modo_${m}.button`}
                  className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-all ${
                    modo === m
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {MODO_LABELS[m]}
                </button>
              ))}
            </div>
          </div>

          {/* Modo description */}
          <div
            className={`text-xs px-4 py-2 rounded-lg inline-block ${
              modo === "auto"
                ? "bg-success-tint text-success"
                : modo === "semi-auto"
                  ? "bg-warning-tint text-warning"
                  : "bg-info-tint text-info"
            }`}
          >
            {modo === "auto" &&
              "IA executa automaticamente e notifica quando concluído"}
            {modo === "semi-auto" &&
              "IA prepara, você revisa e confirma antes de executar"}
            {modo === "manual" &&
              "Você controla cada passo do processo manualmente"}
          </div>
        </div>

        {/* Funcionalidades */}
        <div className="bg-card border border-border rounded-2xl p-6 mb-6">
          <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-primary inline-block" />
            Funcionalidades previstas
          </h3>
          <div className="space-y-3">
            {modulo.funcionalidades.map((f, i) => (
              <div
                key={f}
                className="flex items-start gap-3 p-3 rounded-lg bg-muted/40 hover:bg-muted/70 transition-colors"
                data-ocid={`clientes.modulo.funcionalidade.${i + 1}`}
              >
                <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <span className="text-sm text-foreground">{f}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Construction notice */}
        <div className="bg-warning-tint border border-warning/20 rounded-xl p-4 flex items-start gap-3">
          <span className="text-xl">🚧</span>
          <div>
            <p className="text-sm font-semibold text-warning">
              Módulo em construção
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Este módulo será entregue nas próximas partes do build. A
              estrutura, modo de operação e funcionalidades já estão definidos e
              prontos para receber a implementação.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────
// Level 2: Cliente 360° Detail View
// ──────────────────────────────────────────────────────────────────
function ClienteDetalheView({
  cliente,
  onBack,
  onOpenModulo,
}: {
  cliente: ClienteType;
  onBack: () => void;
  onOpenModulo: (moduloId: string, modo: ModoOperacao) => void;
}) {
  const { data: alertas } = useListarAlertasPorCliente(cliente.id);
  const [modos, setModos] = useState<Record<string, ModoOperacao>>({});

  const sparkData = gerarSparklineData(cliente);
  const fat = Number(cliente.faturamentoAnoAtual) / 100;
  const fatMes = Number(cliente.faturamentoMesAtual) / 100;
  const limite = Number(cliente.limiteAnualRegime) / 100;
  const pct = limite > 0 ? Math.min((fat / limite) * 100, 100) : 0;
  const docFormatted =
    cliente.cpfCnpj.__kind__ === "cpf"
      ? formatarCPF(cliente.cpfCnpj.cpf ?? "")
      : formatarCNPJ(cliente.cpfCnpj.cnpj ?? "");

  const regimeBadge = getBadgeRegime(cliente.regimeTributario);
  const saudeBadge = getSaudeBadge(cliente.saudeFinanceira);

  // Determine which modules are available based on regime/tipo
  const modulosDisponiveis = MODULOS_CONTABEIS.filter((m) => {
    if (!m.regimes) return true; // available for all
    if (m.tipoPessoa && !m.tipoPessoa.includes(cliente.tipoPessoa))
      return false;
    return m.regimes.includes(cliente.regimeTributario);
  });

  const getModoForModulo = (id: string): ModoOperacao => modos[id] ?? "manual";

  const setModoForModulo = (id: string, modo: ModoOperacao) => {
    setModos((prev) => ({ ...prev, [id]: modo }));
  };

  return (
    <motion.div
      key="clienteDetalhe"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.22 }}
      className="flex flex-col h-full"
    >
      {/* Header */}
      <div className="px-6 py-4 border-b border-border bg-card flex-shrink-0">
        <div className="flex items-center gap-4 mb-4">
          <button
            type="button"
            onClick={onBack}
            data-ocid="clientes.detalhe.back.button"
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Clientes
          </button>
          <span className="text-muted-foreground">/</span>
          <span className="text-sm font-semibold text-foreground">
            {cliente.razaoSocial}
          </span>
        </div>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div
              className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-bold flex-shrink-0 ${
                cliente.saudeFinanceira === "regular"
                  ? "bg-success-tint text-success"
                  : cliente.saudeFinanceira === "alerta"
                    ? "bg-warning-tint text-warning"
                    : "bg-danger-tint text-danger"
              }`}
            >
              {cliente.razaoSocial.charAt(0)}
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">
                {cliente.razaoSocial}
              </h1>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-sm font-mono text-muted-foreground">
                  {docFormatted}
                </span>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-medium ${regimeBadge.cls}`}
                >
                  {regimeBadge.label}
                </span>
              </div>
            </div>
          </div>
          {/* Health badge pulsing */}
          <div className="flex items-center gap-2">
            <div className="relative flex items-center justify-center">
              <span
                className={`absolute w-6 h-6 rounded-full opacity-40 animate-ping ${
                  cliente.saudeFinanceira === "regular"
                    ? "bg-success"
                    : cliente.saudeFinanceira === "alerta"
                      ? "bg-warning"
                      : "bg-danger"
                }`}
              />
              <span
                className={`w-3 h-3 rounded-full ${
                  cliente.saudeFinanceira === "regular"
                    ? "bg-success"
                    : cliente.saudeFinanceira === "alerta"
                      ? "bg-warning"
                      : "bg-danger"
                }`}
              />
            </div>
            <span
              className={`text-sm font-semibold ${saudeBadge.cls.includes("success") ? "text-success" : saudeBadge.cls.includes("warning") ? "text-warning" : "text-danger"}`}
            >
              Saúde {saudeBadge.label}
            </span>
          </div>
        </div>
      </div>

      {/* KPIs + Sparkline */}
      <div className="px-6 py-4 bg-muted/30 border-b border-border flex-shrink-0">
        <div className="flex items-stretch gap-4">
          {/* KPI cards */}
          <div className="flex gap-3 flex-1">
            <div className="bg-card rounded-xl border border-border p-4 flex-1 min-w-0">
              <div className="text-xs text-muted-foreground mb-1">
                Faturamento Mês
              </div>
              <div className="text-lg font-bold text-foreground">
                {formatarMoeda(fatMes)}
              </div>
            </div>
            <div className="bg-card rounded-xl border border-border p-4 flex-1 min-w-0">
              <div className="text-xs text-muted-foreground mb-1">
                Faturamento Ano
              </div>
              <div className="text-lg font-bold text-foreground">
                {formatarMoeda(fat)}
              </div>
            </div>
            {limite > 0 && (
              <div className="bg-card rounded-xl border border-border p-4 flex-1 min-w-0">
                <div className="flex justify-between text-xs text-muted-foreground mb-2">
                  <span>Limite Anual</span>
                  <span
                    className={`font-semibold ${
                      pct > 80
                        ? "text-danger"
                        : pct > 60
                          ? "text-warning"
                          : "text-success"
                    }`}
                  >
                    {pct.toFixed(1)}%
                  </span>
                </div>
                <Progress
                  value={pct}
                  className={`h-2 ${
                    pct > 80
                      ? "[&>div]:bg-danger"
                      : pct > 60
                        ? "[&>div]:bg-warning"
                        : "[&>div]:bg-success"
                  }`}
                />
                <div className="text-[10px] text-muted-foreground mt-1">
                  Limite: {formatarMoeda(limite)}
                </div>
              </div>
            )}
            {/* Alertas summary */}
            {alertas && alertas.filter((a) => !a.resolvido).length > 0 && (
              <div className="bg-danger-tint rounded-xl border border-danger/20 p-4 flex-1 min-w-0">
                <div className="text-xs text-danger font-semibold mb-1">
                  Alertas Ativos
                </div>
                <div className="text-2xl font-bold text-danger">
                  {alertas.filter((a) => !a.resolvido).length}
                </div>
              </div>
            )}
          </div>

          {/* Sparkline */}
          <div className="w-48 flex-shrink-0 bg-card rounded-xl border border-border p-3">
            <div className="text-xs text-muted-foreground mb-2">
              Faturamento 6m
            </div>
            <ResponsiveContainer width="100%" height={52}>
              <AreaChart
                data={sparkData}
                margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
              >
                <defs>
                  <linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor="oklch(0.28 0.08 240)"
                      stopOpacity={0.3}
                    />
                    <stop
                      offset="95%"
                      stopColor="oklch(0.28 0.08 240)"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="valor"
                  stroke="oklch(0.28 0.08 240)"
                  strokeWidth={2}
                  fill="url(#sparkGrad)"
                  dot={false}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Modules grid */}
      <div className="flex-1 overflow-y-auto p-6">
        <h2 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-primary inline-block" />
          Módulos Contábeis
          <span className="text-xs text-muted-foreground font-normal">
            — clique para abrir
          </span>
        </h2>

        <div className="grid grid-cols-3 gap-4 xl:grid-cols-4">
          {MODULOS_CONTABEIS.map((modulo, idx) => {
            const isDisponivel = modulosDisponiveis.includes(modulo);
            const IconComp = ICON_MAP[modulo.icon] ?? FileText;
            const modoAtual = getModoForModulo(modulo.id);

            return (
              <motion.div
                key={modulo.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.03 }}
                data-ocid={`clientes.modulo.${modulo.id}.card`}
                className={`bg-card border rounded-xl p-4 flex flex-col gap-3 transition-all group ${
                  isDisponivel
                    ? "border-border hover:border-primary/40 hover:shadow-card cursor-pointer"
                    : "border-border/50 opacity-60"
                }`}
                onClick={() => onOpenModulo(modulo.id, modoAtual)}
              >
                {/* Icon + label */}
                <div className="flex items-start justify-between">
                  <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center group-hover:bg-muted/80 transition-colors">
                    <IconComp className={`w-5 h-5 ${modulo.corIcon}`} />
                  </div>
                  {!isDisponivel && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                      Indisponível
                    </span>
                  )}
                  {modulo.page !== null && isDisponivel && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-success-tint text-success">
                      Ativo
                    </span>
                  )}
                  {modulo.page === null && isDisponivel && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-warning-tint text-warning">
                      Em breve
                    </span>
                  )}
                </div>

                <div className="flex-1">
                  <div className="text-xs font-semibold text-foreground leading-tight">
                    {modulo.label}
                  </div>
                </div>

                {/* Mode selector pills */}
                <fieldset
                  className="flex gap-1 border-0 p-0 m-0"
                  onClick={(e) => e.stopPropagation()}
                  onKeyDown={(e) => e.stopPropagation()}
                >
                  {(["manual", "semi-auto", "auto"] as ModoOperacao[]).map(
                    (m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setModoForModulo(modulo.id, m);
                        }}
                        data-ocid={`clientes.${modulo.id}.modo_${m}.button`}
                        className={`flex-1 py-0.5 text-[9px] font-semibold rounded transition-all ${
                          modoAtual === m
                            ? m === "auto"
                              ? "bg-success text-white"
                              : m === "semi-auto"
                                ? "bg-warning text-white"
                                : "bg-primary text-white"
                            : "bg-muted text-muted-foreground hover:bg-muted/70"
                        }`}
                      >
                        {m === "manual" ? "M" : m === "semi-auto" ? "SA" : "A"}
                      </button>
                    ),
                  )}
                </fieldset>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}

// ──────────────────────────────────────────────────────────────────
// Level 1 Item Form
// ──────────────────────────────────────────────────────────────────
function NovoClienteForm({ onClose }: { onClose: () => void }) {
  const criarCliente = useCriarCliente();
  const [tipoPessoa, setTipoPessoa] = useState<"pf" | "pj">("pj");
  const [docValue, setDocValue] = useState("");
  const [razaoSocial, setRazaoSocial] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [endereco, setEndereco] = useState("");
  const [regime, setRegime] = useState<RegimeTributario>(
    RegimeTributario.simplesNacional,
  );
  const [loadingReceita, setLoadingReceita] = useState(false);
  const [receitaError, setReceitaError] = useState<string | null>(null);

  const docDigits = docValue.replace(/\D/g, "");
  const isDocValid =
    tipoPessoa === "pf" ? validarCPF(docDigits) : validarCNPJ(docDigits);

  const consultarReceita = async () => {
    if (!isDocValid || tipoPessoa !== "pj") return;
    setLoadingReceita(true);
    setReceitaError(null);
    try {
      const dados: ReceitaWSResponse = await consultarCNPJ(docDigits);
      setRazaoSocial(dados.nome || dados.fantasia || "");
      setEmail(dados.email || "");
      setTelefone(dados.telefone || "");
      setEndereco(
        `${dados.logradouro}, ${dados.numero}, ${dados.municipio} - ${dados.uf}`,
      );
      toast.success("Dados da Receita Federal carregados com sucesso!");
    } catch (err: any) {
      setReceitaError(err.message || "Erro ao consultar Receita Federal");
      toast.error(err.message || "Erro ao consultar CNPJ");
    } finally {
      setLoadingReceita(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isDocValid) {
      toast.error("Documento inválido");
      return;
    }
    try {
      const cpfCnpj =
        tipoPessoa === "pf"
          ? { __kind__: "cpf" as const, cpf: docDigits }
          : { __kind__: "cnpj" as const, cnpj: docDigits };
      await criarCliente.mutateAsync({
        razaoSocial,
        email,
        telefone,
        endereco,
        cpfCnpj,
        tipoPessoa: tipoPessoa as TipoPessoa,
        regimeTributario: regime,
      });
      toast.success("Cliente criado com sucesso!");
      onClose();
    } catch {
      toast.error("Erro ao criar cliente");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex gap-2">
        {(["pj", "pf"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => {
              setTipoPessoa(t);
              setDocValue("");
            }}
            data-ocid={`clientes.form.tipo_${t}.button`}
            className={`flex-1 py-2 text-sm rounded-lg border transition-colors ${
              tipoPessoa === t
                ? "bg-primary text-primary-foreground border-primary"
                : "border-border hover:bg-muted"
            }`}
          >
            {t === "pj" ? "Pessoa Jurídica (CNPJ)" : "Pessoa Física (CPF)"}
          </button>
        ))}
      </div>
      <div className="space-y-1.5">
        <DocumentInput
          label={tipoPessoa === "pf" ? "CPF" : "CNPJ"}
          tipo={tipoPessoa === "pf" ? "cpf" : "cnpj"}
          value={docValue}
          onChange={setDocValue}
          required
          data-ocid="clientes.form.documento.input"
        />
        {tipoPessoa === "pj" && isDocValid && (
          <button
            type="button"
            onClick={consultarReceita}
            disabled={loadingReceita}
            data-ocid="clientes.form.consultar_receita.button"
            className="flex items-center gap-2 text-xs px-3 py-1.5 rounded-lg bg-info-tint text-info border border-info/20 hover:bg-info hover:text-white transition-colors disabled:opacity-50"
          >
            {loadingReceita ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <ExternalLink className="w-3.5 h-3.5" />
            )}
            {loadingReceita
              ? "Consultando Receita Federal..."
              : "Consultar Receita Federal"}
          </button>
        )}
        {receitaError && <p className="text-xs text-danger">{receitaError}</p>}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label
            htmlFor="cli-razao"
            className="block text-sm font-medium mb-1.5"
          >
            {tipoPessoa === "pj" ? "Razão Social" : "Nome Completo"}
          </label>
          <input
            id="cli-razao"
            type="text"
            value={razaoSocial}
            onChange={(e) => setRazaoSocial(e.target.value)}
            required
            className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring/30"
            data-ocid="clientes.form.razao_social.input"
          />
        </div>
        <div>
          <label
            htmlFor="cli-email"
            className="block text-sm font-medium mb-1.5"
          >
            Email
          </label>
          <input
            id="cli-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring/30"
            data-ocid="clientes.form.email.input"
          />
        </div>
        <div>
          <label htmlFor="cli-tel" className="block text-sm font-medium mb-1.5">
            Telefone
          </label>
          <input
            id="cli-tel"
            type="text"
            value={telefone}
            onChange={(e) => setTelefone(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring/30"
            data-ocid="clientes.form.telefone.input"
          />
        </div>
        <div className="col-span-2">
          <label htmlFor="cli-end" className="block text-sm font-medium mb-1.5">
            Endereço
          </label>
          <input
            id="cli-end"
            type="text"
            value={endereco}
            onChange={(e) => setEndereco(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring/30"
            data-ocid="clientes.form.endereco.input"
          />
        </div>
        <div className="col-span-2">
          <span className="block text-sm font-medium mb-1.5">
            Regime Tributário
          </span>
          <Select
            value={regime}
            onValueChange={(v) => setRegime(v as RegimeTributario)}
          >
            <SelectTrigger
              data-ocid="clientes.form.regime.select"
              aria-label="Regime tributário"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={RegimeTributario.simplesNacional}>
                Simples Nacional
              </SelectItem>
              <SelectItem value={RegimeTributario.lucroPresumido}>
                Lucro Presumido
              </SelectItem>
              <SelectItem value={RegimeTributario.lucroReal}>
                Lucro Real
              </SelectItem>
              <SelectItem value={RegimeTributario.mei}>MEI</SelectItem>
              <SelectItem value={RegimeTributario.irpf}>
                IRPF (Pessoa Física)
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onClose}
          data-ocid="clientes.form.cancel.button"
          className="px-4 py-2 text-sm border border-border rounded-lg hover:bg-muted transition-colors"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={criarCliente.isPending || !isDocValid}
          data-ocid="clientes.form.submit.button"
          className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
        >
          {criarCliente.isPending ? "Salvando..." : "Criar Cliente"}
        </button>
      </div>
    </form>
  );
}

// ──────────────────────────────────────────────────────────────────
// Level 1: Client List View
// ──────────────────────────────────────────────────────────────────
function ClientesListView({
  clientes,
  isLoading,
  onSelectCliente,
}: {
  clientes: ClienteType[];
  isLoading: boolean;
  onSelectCliente: (id: bigint) => void;
}) {
  const [search, setSearch] = useState("");
  const [filterTipo, setFilterTipo] = useState<string>("all");
  const [filterRegime, setFilterRegime] = useState<string>("all");
  const [filterSaude, setFilterSaude] = useState<string>("all");
  const [open, setOpen] = useState(false);

  const filtered = [...clientes]
    .filter((c) => {
      if (search && !c.razaoSocial.toLowerCase().includes(search.toLowerCase()))
        return false;
      if (filterTipo !== "all" && c.tipoPessoa !== filterTipo) return false;
      if (filterRegime !== "all" && c.regimeTributario !== filterRegime)
        return false;
      if (filterSaude !== "all" && c.saudeFinanceira !== filterSaude)
        return false;
      return true;
    })
    .sort((a, b) => a.razaoSocial.localeCompare(b.razaoSocial));

  return (
    <div className="p-6 space-y-4 animate-fade-in h-full overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-purple-tint flex items-center justify-center">
            <Users className="w-5 h-5 text-purple" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">Clientes</h1>
            <p className="text-sm text-muted-foreground">
              {clientes.length} clientes cadastrados
            </p>
          </div>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <button
              type="button"
              className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
              data-ocid="clientes.novo.open_modal_button"
            >
              <Plus className="w-4 h-4" />
              Novo Cliente
            </button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl" data-ocid="clientes.novo.dialog">
            <DialogHeader>
              <DialogTitle>Novo Cliente</DialogTitle>
            </DialogHeader>
            <NovoClienteForm onClose={() => setOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <div className="flex gap-3 items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar clientes..."
            data-ocid="clientes.search_input"
            className="pl-9 pr-4 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring/30 w-full"
          />
        </div>
        <Select value={filterTipo} onValueChange={setFilterTipo}>
          <SelectTrigger
            className="w-32"
            data-ocid="clientes.filter_tipo.select"
            aria-label="Filtrar tipo"
          >
            <SelectValue placeholder="Tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="pj">PJ</SelectItem>
            <SelectItem value="pf">PF</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterRegime} onValueChange={setFilterRegime}>
          <SelectTrigger
            className="w-44"
            data-ocid="clientes.filter_regime.select"
            aria-label="Filtrar regime"
          >
            <SelectValue placeholder="Regime" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos regimes</SelectItem>
            <SelectItem value="simplesNacional">Simples Nacional</SelectItem>
            <SelectItem value="lucroPresumido">Lucro Presumido</SelectItem>
            <SelectItem value="mei">MEI</SelectItem>
            <SelectItem value="irpf">IRPF</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterSaude} onValueChange={setFilterSaude}>
          <SelectTrigger
            className="w-32"
            data-ocid="clientes.filter_saude.select"
            aria-label="Filtrar saúde"
          >
            <SelectValue placeholder="Saúde" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas</SelectItem>
            <SelectItem value="regular">Regular</SelectItem>
            <SelectItem value="alerta">Alerta</SelectItem>
            <SelectItem value="critico">Crítico</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Client list */}
      <div className="bg-card border border-border rounded-xl overflow-hidden shadow-card">
        {isLoading ? (
          <div className="p-4 space-y-3">
            {["s1", "s2", "s3", "s4", "s5"].map((sk) => (
              <div
                key={sk}
                className="h-14 bg-muted animate-pulse rounded-lg"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div
            className="text-center py-16 text-muted-foreground"
            data-ocid="clientes.empty_state"
          >
            <Users className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">Nenhum cliente encontrado</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filtered.map((c, idx) => {
              const docF =
                c.cpfCnpj.__kind__ === "cpf"
                  ? formatarCPF(c.cpfCnpj.cpf ?? "")
                  : formatarCNPJ(c.cpfCnpj.cnpj ?? "");
              const regimeBadge = getBadgeRegime(c.regimeTributario);
              return (
                <button
                  key={c.id.toString()}
                  type="button"
                  onClick={() => onSelectCliente(c.id)}
                  data-ocid={`clientes.item.${idx + 1}`}
                  className="w-full px-5 py-4 text-left flex items-center gap-4 hover:bg-muted/30 transition-colors group"
                >
                  {/* Avatar */}
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                      c.saudeFinanceira === "regular"
                        ? "bg-success-tint text-success"
                        : c.saudeFinanceira === "alerta"
                          ? "bg-warning-tint text-warning"
                          : "bg-danger-tint text-danger"
                    }`}
                  >
                    {c.razaoSocial.charAt(0)}
                  </div>

                  {/* Main info */}
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm text-foreground group-hover:text-primary transition-colors">
                      {c.razaoSocial}
                    </div>
                    <div className="text-xs text-muted-foreground font-mono">
                      {docF}
                    </div>
                  </div>

                  {/* Faturamento */}
                  <div className="text-right flex-shrink-0">
                    <div className="text-sm font-semibold text-foreground">
                      {formatarMoeda(Number(c.faturamentoMesAtual) / 100)}
                    </div>
                    <div className="text-[10px] text-muted-foreground">
                      este mês
                    </div>
                  </div>

                  {/* Badges */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        c.tipoPessoa === "pj"
                          ? "bg-info-tint text-info"
                          : "bg-purple-tint text-purple"
                      }`}
                    >
                      {c.tipoPessoa === "pj" ? "PJ" : "PF"}
                    </span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${regimeBadge.cls}`}
                    >
                      {regimeBadge.label}
                    </span>
                    {/* Pulsing health dot */}
                    <div className="relative flex items-center justify-center w-5 h-5">
                      <span
                        className={`absolute w-4 h-4 rounded-full opacity-30 animate-ping ${
                          c.saudeFinanceira === "regular"
                            ? "bg-success"
                            : c.saudeFinanceira === "alerta"
                              ? "bg-warning"
                              : "bg-danger"
                        }`}
                      />
                      <span
                        className={`w-2 h-2 rounded-full ${
                          c.saudeFinanceira === "regular"
                            ? "bg-success"
                            : c.saudeFinanceira === "alerta"
                              ? "bg-warning"
                              : "bg-danger"
                        }`}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────
// Main ClientesPage — 3-level navigation
// ──────────────────────────────────────────────────────────────────
export default function ClientesPage() {
  const { data: clientesBackend, isLoading } = useListarClientes();
  const clientes =
    clientesBackend && clientesBackend.length > 0
      ? clientesBackend
      : sampleClientes;

  const { setActiveModulo } = useAppContext();

  // Internal navigation state (3 levels)
  type NavLevel = "list" | "detalhe" | "modulo";
  const [navLevel, setNavLevel] = useState<NavLevel>("list");
  const [selectedClienteId, setSelectedClienteId] = useState<bigint | null>(
    null,
  );
  const [selectedModuloId, setSelectedModuloId] = useState<string | null>(null);
  const [selectedModo, setSelectedModo] = useState<ModoOperacao>("manual");

  const selectedCliente = selectedClienteId
    ? (clientes.find((c) => c.id === selectedClienteId) ?? null)
    : null;

  const handleSelectCliente = (id: bigint) => {
    setSelectedClienteId(id);
    setNavLevel("detalhe");
  };

  const handleOpenModulo = (moduloId: string, modo: ModoOperacao) => {
    setSelectedModuloId(moduloId);
    setSelectedModo(modo);
    setActiveModulo(moduloId);
    setNavLevel("modulo");
  };

  const handleBackToList = () => {
    setNavLevel("list");
    setSelectedClienteId(null);
    setSelectedModuloId(null);
    setActiveModulo(null);
  };

  const handleBackToDetalhe = () => {
    setNavLevel("detalhe");
    setSelectedModuloId(null);
    setActiveModulo(null);
  };

  return (
    <div className="h-full flex flex-col overflow-hidden">
      <AnimatePresence mode="wait">
        {navLevel === "list" && (
          <motion.div
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="h-full"
          >
            <ClientesListView
              clientes={clientes}
              isLoading={isLoading}
              onSelectCliente={handleSelectCliente}
            />
          </motion.div>
        )}

        {navLevel === "detalhe" && selectedCliente && (
          <ClienteDetalheView
            key={`detalhe-${selectedCliente.id}`}
            cliente={selectedCliente}
            onBack={handleBackToList}
            onOpenModulo={handleOpenModulo}
          />
        )}

        {navLevel === "modulo" && selectedCliente && selectedModuloId && (
          <ClienteModuloView
            key={`modulo-${selectedCliente.id}-${selectedModuloId}`}
            cliente={selectedCliente}
            moduloId={selectedModuloId}
            modoInicial={selectedModo}
            onBack={handleBackToDetalhe}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
