import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertTriangle,
  BarChart3,
  Bell,
  Calculator,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock,
  DollarSign,
  FileText,
  FolderOpen,
  Info,
  Receipt,
  TrendingUp,
  UserPlus,
  Users,
  X,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAppContext } from "../contexts/AppContext";
import { sampleClientes } from "../data/sampleData";
import {
  useListarClientes,
  useListarNotasAtrasadas,
  useListarObrigacoesAtrasadas,
} from "../hooks/useQueries";
import { formatarMoeda } from "../utils/calculos";
import { formatarCNPJ, formatarCPF } from "../utils/validacoes";

// ─── Dados simulados ─────────────────────────────────────────────────────────

const FATURAMENTO_MENSAL = [
  { mes: "Out", valor: 185000 },
  { mes: "Nov", valor: 212000 },
  { mes: "Dez", valor: 198000 },
  { mes: "Jan", valor: 225000 },
  { mes: "Fev", valor: 241000 },
  { mes: "Mar", valor: 258000 },
];

const VENCIMENTOS_FISCAL = [
  { tipo: "FGTS", descricao: "Folha de Pagamento", dia: 7, cor: "danger" },
  { tipo: "DAS", descricao: "Simples Nacional", dia: 20, cor: "info" },
  { tipo: "GPS", descricao: "INSS/Previdência", dia: 20, cor: "info" },
  { tipo: "DARF", descricao: "IR Retido na Fonte", dia: 30, cor: "warning" },
];

const ALERTAS_URGENTES = [
  {
    titulo: "Padaria Central: 97.5% limite MEI",
    cliente: "Padaria Central Ltda",
    dias: 0,
    tipo: "danger",
  },
  {
    titulo: "Oficina Paulo: FGTS vence em 2 dias",
    cliente: "Oficina Mecânica do Paulo",
    dias: 2,
    tipo: "danger",
  },
  {
    titulo: "Clínica Sorriso: Docs pendentes há 5 dias",
    cliente: "Clínica Dental Sorriso",
    dias: 5,
    tipo: "warning",
  },
  {
    titulo: "IBS/CBS: novas regras 01/07/2026",
    cliente: "Todos os clientes PJ",
    dias: 89,
    tipo: "info",
  },
];

const TIMELINE_ATIVIDADES = [
  {
    cor: "success",
    icone: "check",
    texto: "NF-e autorizada — Posto Gasolina Alfa",
    tempo: "2 min atrás",
  },
  {
    cor: "info",
    icone: "user",
    texto: "Cliente cadastrado — TechSolutions LTDA",
    tempo: "15 min atrás",
  },
  {
    cor: "warning",
    icone: "file",
    texto: "DAS gerado — Padaria Central",
    tempo: "1h atrás",
  },
  {
    cor: "danger",
    icone: "alert",
    texto: "Alerta: limite MEI atingido — Oficina Paulo",
    tempo: "2h atrás",
  },
  {
    cor: "success",
    icone: "check",
    texto: "IR calculado — João Paulo Machado",
    tempo: "3h atrás",
  },
  {
    cor: "info",
    icone: "backup",
    texto: "Backup realizado com sucesso",
    tempo: "6h atrás",
  },
];

const RADAR_IBS = [
  { label: "NF-e: Novos campos obrigatórios", impacto: 85 },
  { label: "Simples Nacional: Transição gradual", impacto: 60 },
  { label: "Lucro Presumido: Mudança de alíquota", impacto: 75 },
  { label: "MEI: Limite ampliado R$144k", impacto: 40 },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatDoc(c: {
  cpfCnpj: { __kind__: string; cpf?: string; cnpj?: string };
}) {
  if (c.cpfCnpj.__kind__ === "cpf") return formatarCPF(c.cpfCnpj.cpf ?? "");
  return formatarCNPJ(c.cpfCnpj.cnpj ?? "");
}

function getTimelineColor(cor: string) {
  switch (cor) {
    case "success":
      return "bg-success";
    case "info":
      return "bg-info";
    case "warning":
      return "bg-warning";
    case "danger":
      return "bg-danger";
    default:
      return "bg-muted-foreground";
  }
}

function getAlertaBadgeClass(tipo: string, dias: number) {
  if (tipo === "danger" || dias <= 3) return "bg-danger-tint text-danger";
  if (tipo === "warning" || dias <= 7) return "bg-warning-tint text-warning";
  return "bg-info-tint text-info";
}

// ─── Tipos ───────────────────────────────────────────────────────────────────

type PendenciaTipo = "notas" | "impostos" | "documentos";

interface PendenciasModalProps {
  tipo: PendenciaTipo;
  clientes: typeof sampleClientes;
  onClose: () => void;
  onClientClick: (id: bigint) => void;
}

// ─── Modal de Pendências ─────────────────────────────────────────────────────

function PendenciasModal({
  tipo,
  clientes,
  onClose,
  onClientClick,
}: PendenciasModalProps) {
  const titles: Record<PendenciaTipo, string> = {
    notas: "Notas Fiscais Atrasadas",
    impostos: "Impostos Vencidos",
    documentos: "Documentos Faltantes",
  };

  const filtered = clientes.filter((c) => {
    if (tipo === "notas")
      return (
        c.saudeFinanceira === "critico" || c.status === "aguardandoDocumentos"
      );
    if (tipo === "impostos") return c.saudeFinanceira === "critico";
    return c.status === "aguardandoDocumentos";
  });

  return (
    <div
      className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center"
      role="presentation"
      onClick={onClose}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
      data-ocid="pendencias.modal"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-card rounded-xl shadow-modal border border-border w-[480px] max-h-[560px] flex flex-col"
        // biome-ignore lint/a11y/useSemanticElements: motion.div dialog
        role="dialog"
        aria-modal="true"
        aria-label={titles[tipo]}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h3 className="font-semibold text-foreground">{titles[tipo]}</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-muted transition-colors"
            data-ocid="pendencias.close_button"
          >
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
          {filtered.length === 0 ? (
            <div
              className="text-center py-8 text-muted-foreground text-sm"
              data-ocid="pendencias.empty_state"
            >
              Nenhuma pendência encontrada.
            </div>
          ) : (
            filtered.map((c, idx) => (
              <button
                type="button"
                key={c.id.toString()}
                data-ocid={`pendencias.item.${idx + 1}`}
                onClick={() => {
                  onClientClick(c.id);
                  onClose();
                }}
                className="w-full flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-muted border border-border/60 transition-colors text-left group"
              >
                <div className="w-8 h-8 rounded-full bg-danger-tint flex items-center justify-center flex-shrink-0">
                  <span className="text-danger text-xs font-bold">
                    {c.razaoSocial.charAt(0)}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm text-foreground truncate">
                    {c.razaoSocial}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {formatDoc(c)}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-danger-tint text-danger font-medium">
                    {tipo === "notas"
                      ? "NF Atrasada"
                      : tipo === "impostos"
                        ? "Imposto Vencido"
                        : "Doc. Faltante"}
                  </span>
                  <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground" />
                </div>
              </button>
            ))
          )}
        </div>
        <div className="px-5 py-3 border-t border-border text-xs text-muted-foreground">
          Clique no cliente para ir direto ao problema
        </div>
      </motion.div>
    </div>
  );
}

// ─── Tooltip personalizado para gráfico ─────────────────────────────────────

function CustomTooltip({
  active,
  payload,
  label,
}: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-lg px-3 py-2 shadow-modal">
      <p className="text-xs text-muted-foreground mb-1">{label}</p>
      <p className="text-sm font-semibold text-foreground">
        {formatarMoeda(payload[0].value)}
      </p>
    </div>
  );
}

// ─── Dashboard Principal ─────────────────────────────────────────────────────

export default function DashboardPage() {
  const { data: clientesBackend, isLoading } = useListarClientes();
  const { data: notasAtrasadas } = useListarNotasAtrasadas();
  const { data: obrigacoesAtrasadas } = useListarObrigacoesAtrasadas();
  const { navigateTo } = useAppContext();
  const [pendenciasModal, setPendenciasModal] = useState<PendenciaTipo | null>(
    null,
  );

  const clientes =
    clientesBackend && clientesBackend.length > 0
      ? clientesBackend
      : sampleClientes;

  const clientesCriticos = clientes.filter(
    (c) => c.saudeFinanceira === "critico",
  );
  const clientesAlerta = clientes.filter((c) => c.saudeFinanceira === "alerta");
  const clientesRegulares = clientes.filter(
    (c) => c.saudeFinanceira === "regular",
  );
  const clientesAguardando = clientes.filter(
    (c) => c.status === "aguardandoDocumentos",
  );
  const notasCount = notasAtrasadas?.length ?? clientesCriticos.length;
  const obrigCount = obrigacoesAtrasadas?.length ?? clientesCriticos.length;
  const pendenciasTotal = notasCount + obrigCount + clientesAguardando.length;

  const clientesPJ = clientes.filter((c) => c.tipoPessoa === "pj");
  const clientesPF = clientes.filter((c) => c.tipoPessoa === "pf");

  const faturamentoTotal = clientes.reduce(
    (sum, c) => sum + Number(c.faturamentoMesAtual) / 100,
    0,
  );
  const faturamentoAnterior = faturamentoTotal * 0.87; // simulated -13%

  const donutData = [
    {
      name: "Regular",
      value: clientesRegulares.length,
      color: "oklch(0.7 0.18 155)",
    },
    {
      name: "Alerta",
      value: clientesAlerta.length,
      color: "oklch(0.75 0.15 70)",
    },
    {
      name: "Crítico",
      value: clientesCriticos.length,
      color: "oklch(0.57 0.2 25)",
    },
  ];

  // Calendário do mês atual
  const hoje = new Date();
  const diasNoMes = new Date(
    hoje.getFullYear(),
    hoje.getMonth() + 1,
    0,
  ).getDate();
  const primeiroDia = new Date(hoje.getFullYear(), hoje.getMonth(), 1).getDay();
  const diasVencimento = new Set([7, 20, 30]);

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* ═══════════════════════════════════════════════════════════════════
          BLOCO 1 — KPIs + Saúde da Carteira
      ═══════════════════════════════════════════════════════════════════ */}

      <div className="grid grid-cols-4 gap-4">
        {/* Card 1: Total Clientes */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.04 }}
          className="bg-gradient-to-br from-card to-muted/50 rounded-xl border border-border/60 shadow-card p-4 card-cascade hover-lift"
          data-ocid="dashboard.clientes.card"
        >
          <div className="flex items-start justify-between mb-3">
            <div className="w-9 h-9 rounded-lg bg-info-tint flex items-center justify-center">
              <Users className="w-5 h-5 text-info" />
            </div>
            <button
              type="button"
              onClick={() => navigateTo("clientes")}
              className="text-xs text-info hover:text-info/80 font-medium flex items-center gap-0.5 transition-colors"
              data-ocid="dashboard.clientes.link"
            >
              Ver todos <ChevronRight className="w-3 h-3" />
            </button>
          </div>
          <div className="text-3xl font-bold text-foreground mb-1">
            {clientes.length}
          </div>
          <div className="text-sm font-semibold text-foreground mb-3">
            Total Clientes
          </div>
          <div className="flex gap-2">
            <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-info-tint text-info font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-info" />
              {clientesPJ.length} PJ
            </span>
            <span className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-purple-tint text-purple font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-purple" />
              {clientesPF.length} PF
            </span>
          </div>
        </motion.div>

        {/* Card 2: Faturamento Mensal */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="bg-gradient-to-br from-card to-muted/50 rounded-xl border border-border/60 shadow-card p-4 card-cascade hover-lift"
          data-ocid="dashboard.faturamento.card"
        >
          <div className="flex items-start justify-between mb-3">
            <div className="w-9 h-9 rounded-lg bg-success-tint flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-success" />
            </div>
            <span className="text-xs font-medium text-success bg-success-tint px-2 py-0.5 rounded-full flex items-center gap-0.5">
              ↑ +
              {(
                ((faturamentoTotal - faturamentoAnterior) /
                  faturamentoAnterior) *
                100
              ).toFixed(0)}
              %
            </span>
          </div>
          <div className="text-2xl font-bold text-foreground mb-1">
            {formatarMoeda(faturamentoTotal)}
          </div>
          <div className="text-sm font-semibold text-foreground mb-1">
            Faturamento Mensal
          </div>
          <div className="text-xs text-muted-foreground">
            Mês anterior: {formatarMoeda(faturamentoAnterior)}
          </div>
          {/* Sparkline simples */}
          <div className="mt-2 h-8 flex items-end gap-0.5">
            {[30, 45, 38, 62, 55, 78, 90].map((h, i) => (
              <div
                // biome-ignore lint/suspicious/noArrayIndexKey: static sparkline
                key={i}
                className="flex-1 rounded-sm bg-success/40 hover:bg-success/70 transition-colors"
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
        </motion.div>

        {/* Card 3: Pendências Críticas */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
          className="bg-gradient-to-br from-card to-muted/50 rounded-xl border-2 border-danger/20 shadow-card p-4 card-cascade hover-lift"
          data-ocid="dashboard.pendencias.card"
        >
          <div className="flex items-start justify-between mb-3">
            <div className="w-9 h-9 rounded-lg bg-danger-tint flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-danger" />
            </div>
            <span className="text-xs font-medium text-danger bg-danger-tint px-2 py-0.5 rounded-full">
              Urgente
            </span>
          </div>
          <div className="text-3xl font-bold text-foreground mb-1">
            {pendenciasTotal}
          </div>
          <div className="text-sm font-semibold text-foreground mb-3">
            Pendências Críticas
          </div>
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => setPendenciasModal("notas")}
              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-danger-tint/60 transition-colors"
              data-ocid="dashboard.notas_atrasadas.button"
            >
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <FileText className="w-3 h-3" /> Notas
              </div>
              <span className="text-xs font-bold text-white bg-danger px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
                {notasCount}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setPendenciasModal("impostos")}
              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-danger-tint/60 transition-colors"
              data-ocid="dashboard.impostos_vencidos.button"
            >
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <DollarSign className="w-3 h-3" /> Impostos
              </div>
              <span className="text-xs font-bold text-white bg-danger px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
                {obrigCount}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setPendenciasModal("documentos")}
              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-danger-tint/60 transition-colors"
              data-ocid="dashboard.documentos.button"
            >
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <FolderOpen className="w-3 h-3" /> Docs
              </div>
              <span className="text-xs font-bold text-white bg-danger px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
                {clientesAguardando.length}
              </span>
            </button>
          </div>
        </motion.div>

        {/* Card 4: Saúde da Carteira */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.16 }}
          className="bg-gradient-to-br from-card to-muted/50 rounded-xl border border-border/60 shadow-card p-4 card-cascade hover-lift"
          data-ocid="dashboard.saude.card"
        >
          <div className="flex items-start justify-between mb-2">
            <div className="w-9 h-9 rounded-lg bg-success-tint flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-success" />
            </div>
            <span className="text-xs font-medium text-success bg-success-tint px-2 py-0.5 rounded-full">
              {clientes.length} clientes
            </span>
          </div>
          <div className="text-sm font-semibold text-foreground mb-2">
            Saúde da Carteira
          </div>
          <div className="flex items-center">
            <div className="w-20 h-20 flex-shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={donutData.filter((d) => d.value > 0)}
                    cx="50%"
                    cy="50%"
                    innerRadius={22}
                    outerRadius={36}
                    dataKey="value"
                    strokeWidth={0}
                  >
                    {donutData
                      .filter((d) => d.value > 0)
                      .map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number, name: string) => [value, name]}
                    contentStyle={{ fontSize: 11, borderRadius: 6 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="ml-2 space-y-2 flex-1">
              {donutData.map((item) => (
                <div key={item.name} className="flex items-center gap-1.5">
                  <span
                    className={`w-2 h-2 rounded-full flex-shrink-0 ${
                      item.value > 0 ? "animate-pulse" : ""
                    }`}
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-[11px] text-muted-foreground flex-1">
                    {item.name}
                  </span>
                  <span className="text-[11px] font-semibold text-foreground">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Tabela de Clientes */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-card rounded-xl border border-border shadow-card"
        data-ocid="dashboard.clients.table"
      >
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <h2 className="font-semibold text-foreground">
            Carteira de Clientes
          </h2>
          <span className="text-xs text-muted-foreground">
            Ordem alfabética · {clientes.length} clientes
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                {[
                  "Razão Social / Regime",
                  "CNPJ / CPF",
                  "Tipo",
                  "Saúde",
                  "Status",
                  "Faturamento Mês",
                  "Documentos",
                ].map((h) => (
                  <th
                    key={h}
                    className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading
                ? Array.from({ length: 4 }).map((_, i) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: skeleton
                    <tr key={i} className="border-b border-border/40">
                      {Array.from({ length: 7 }).map((_, j) => (
                        // biome-ignore lint/suspicious/noArrayIndexKey: skeleton
                        <td key={j} className="px-4 py-3">
                          <Skeleton className="h-4 w-full" />
                        </td>
                      ))}
                    </tr>
                  ))
                : [...clientes]
                    .sort((a, b) => a.razaoSocial.localeCompare(b.razaoSocial))
                    .map((cliente, idx) => (
                      <tr
                        key={cliente.id.toString()}
                        data-ocid={`dashboard.clients.item.${idx + 1}`}
                        onClick={() => navigateTo("clientes", cliente.id)}
                        onKeyDown={(e) =>
                          e.key === "Enter" &&
                          navigateTo("clientes", cliente.id)
                        }
                        className="border-b border-border/40 hover:bg-muted/30 cursor-pointer transition-colors group"
                        tabIndex={0}
                        // biome-ignore lint/a11y/useSemanticElements: interactive row
                        role="button"
                      >
                        <td className="px-4 py-3">
                          <div className="font-medium text-sm text-foreground group-hover:text-primary transition-colors">
                            {cliente.razaoSocial}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {cliente.regimeTributario === "simplesNacional"
                              ? "Simples Nacional"
                              : cliente.regimeTributario === "lucroPresumido"
                                ? "Lucro Presumido"
                                : cliente.regimeTributario === "mei"
                                  ? "MEI"
                                  : cliente.regimeTributario === "irpf"
                                    ? "IRPF"
                                    : "Lucro Real"}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-muted-foreground font-mono text-xs">
                          {formatDoc(cliente)}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                              cliente.tipoPessoa === "pj"
                                ? "bg-info-tint text-info"
                                : "bg-purple-tint text-purple"
                            }`}
                          >
                            {cliente.tipoPessoa === "pj" ? "PJ" : "PF"}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`w-2.5 h-2.5 rounded-full ${
                                cliente.saudeFinanceira === "regular"
                                  ? "bg-success"
                                  : cliente.saudeFinanceira === "alerta"
                                    ? "bg-warning animate-pulse"
                                    : "bg-danger animate-ping"
                              }`}
                            />
                            <span className="text-xs text-muted-foreground">
                              {cliente.saudeFinanceira === "regular"
                                ? "Regular"
                                : cliente.saudeFinanceira === "alerta"
                                  ? "Alerta"
                                  : "Crítico"}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                              cliente.status === "finalizado"
                                ? "bg-success-tint text-success"
                                : cliente.status === "prontoParaProcessar"
                                  ? "bg-info-tint text-info"
                                  : cliente.status === "emProcessamento"
                                    ? "bg-warning-tint text-warning"
                                    : "bg-danger-tint text-danger"
                            }`}
                          >
                            {cliente.status === "finalizado"
                              ? "Finalizado"
                              : cliente.status === "prontoParaProcessar"
                                ? "Pronto"
                                : cliente.status === "emProcessamento"
                                  ? "Em processo"
                                  : "Aguardando docs"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm font-medium text-foreground">
                          {formatarMoeda(
                            Number(cliente.faturamentoMesAtual) / 100,
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1.5">
                            <span
                              className={`text-[11px] ${cliente.status !== "aguardandoDocumentos" ? "text-info" : "text-muted-foreground/40"}`}
                              title="Notas"
                            >
                              📑
                            </span>
                            <span
                              className={`text-[11px] ${Number(cliente.faturamentoMesAtual) > 0 ? "text-success" : "text-muted-foreground/40"}`}
                              title="Banco"
                            >
                              🏦
                            </span>
                            <span
                              className={`text-[11px] ${cliente.saudeFinanceira === "regular" ? "text-warning" : "text-muted-foreground/40"}`}
                              title="Lei"
                            >
                              ⚖️
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* ═══════════════════════════════════════════════════════════════════
          BLOCO 2 — Gráfico + Calendário Fiscal + Alertas
      ═══════════════════════════════════════════════════════════════════ */}

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.24 }}
        className="flex gap-4"
      >
        {/* Gráfico de Faturamento */}
        <div
          className="flex-1 bg-card rounded-xl border border-border shadow-card p-5"
          data-ocid="dashboard.faturamento.chart"
        >
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="font-semibold text-foreground">
                Evolução do Faturamento
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Últimos 6 meses
              </p>
            </div>
            <span className="text-xs font-semibold text-success bg-success-tint px-2.5 py-1 rounded-full">
              +39% no período
            </span>
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={FATURAMENTO_MENSAL}
                margin={{ top: 4, right: 4, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="faturamentoGrad"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor="oklch(0.6 0.15 245)"
                      stopOpacity={0.3}
                    />
                    <stop
                      offset="95%"
                      stopColor="oklch(0.6 0.15 245)"
                      stopOpacity={0.02}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="oklch(0.925 0.006 265)"
                />
                <XAxis
                  dataKey="mes"
                  tick={{ fontSize: 11, fill: "oklch(0.52 0.02 265)" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: "oklch(0.52 0.02 265)" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="valor"
                  stroke="oklch(0.6 0.15 245)"
                  strokeWidth={2}
                  fill="url(#faturamentoGrad)"
                  dot={{ fill: "oklch(0.6 0.15 245)", r: 3, strokeWidth: 0 }}
                  activeDot={{
                    r: 5,
                    fill: "oklch(0.6 0.15 245)",
                    strokeWidth: 0,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Calendário Fiscal */}
        <div
          className="w-72 bg-card rounded-xl border border-border shadow-card p-4"
          data-ocid="dashboard.calendario.card"
        >
          <div className="flex items-center gap-2 mb-3">
            <CalendarDays className="w-4 h-4 text-info" />
            <h3 className="font-semibold text-foreground text-sm">
              Calendário Fiscal
            </h3>
          </div>
          <p className="text-xs text-muted-foreground mb-3">Abril 2026</p>
          {/* Grid de dias */}
          <div className="grid grid-cols-7 gap-0.5 mb-3">
            {[
              { key: "dom", label: "D" },
              { key: "seg", label: "S" },
              { key: "ter", label: "T" },
              { key: "qua", label: "Q" },
              { key: "qui", label: "Q" },
              { key: "sex", label: "S" },
              { key: "sab", label: "S" },
            ].map((dia) => (
              <div
                key={dia.key}
                className="text-center text-[9px] font-semibold text-muted-foreground py-0.5"
              >
                {dia.label}
              </div>
            ))}
            {Array.from({ length: primeiroDia }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: empty cells
              <div key={`empty-${i}`} />
            ))}
            {Array.from({ length: diasNoMes }).map((_, i) => {
              const dia = i + 1;
              const isHoje = dia === hoje.getDate();
              const isVencimento = diasVencimento.has(dia);
              const isPassado = dia < hoje.getDate();
              return (
                <div
                  key={dia}
                  className={`text-center text-[10px] py-1 rounded font-medium transition-colors ${
                    isHoje
                      ? "bg-info text-white"
                      : isVencimento && isPassado
                        ? "bg-danger-tint text-danger"
                        : isVencimento
                          ? "bg-warning-tint text-warning"
                          : isPassado
                            ? "text-muted-foreground/40"
                            : "text-foreground hover:bg-muted cursor-default"
                  }`}
                >
                  {dia}
                </div>
              );
            })}
          </div>
          {/* Próximos vencimentos */}
          <div className="space-y-1.5 border-t border-border pt-3">
            {VENCIMENTOS_FISCAL.map((v) => (
              <div key={v.tipo} className="flex items-center gap-2">
                <span
                  className={`text-[9px] font-bold px-1.5 py-0.5 rounded flex-shrink-0 ${
                    v.cor === "danger"
                      ? "bg-danger-tint text-danger"
                      : v.cor === "warning"
                        ? "bg-warning-tint text-warning"
                        : "bg-info-tint text-info"
                  }`}
                >
                  {v.tipo}
                </span>
                <span className="text-[11px] text-foreground truncate flex-1">
                  {v.descricao}
                </span>
                <span className="text-[10px] font-semibold text-muted-foreground flex-shrink-0">
                  dia {v.dia}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Alertas com Countdown */}
        <div
          className="w-64 bg-card rounded-xl border border-border shadow-card p-4"
          data-ocid="dashboard.alertas.card"
        >
          <div className="flex items-center gap-2 mb-3">
            <Bell className="w-4 h-4 text-warning" />
            <h3 className="font-semibold text-foreground text-sm">
              Alertas Urgentes
            </h3>
          </div>
          <div className="space-y-2">
            {ALERTAS_URGENTES.map((alerta, idx) => (
              <motion.div
                key={alerta.titulo}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.28 + idx * 0.05 }}
                className="p-2.5 rounded-lg border border-border/60 hover:bg-muted/50 transition-colors cursor-default"
                data-ocid={`dashboard.alertas.item.${idx + 1}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[11px] text-foreground leading-relaxed flex-1">
                    {alerta.titulo}
                  </p>
                  <span
                    className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold flex-shrink-0 ${getAlertaBadgeClass(
                      alerta.tipo,
                      alerta.dias,
                    )}`}
                  >
                    {alerta.dias === 0 ? "Hoje" : `${alerta.dias}d`}
                  </span>
                </div>
                <p className="text-[10px] text-muted-foreground mt-0.5 truncate">
                  {alerta.cliente}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* ═══════════════════════════════════════════════════════════════════
          BLOCO 3 — Ações Rápidas + Radar IBS/CBS + Timeline
      ═══════════════════════════════════════════════════════════════════ */}

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.32 }}
        className="flex gap-4"
      >
        {/* Ações Rápidas */}
        <div
          className="bg-card rounded-xl border border-border shadow-card p-5"
          style={{ width: 280 }}
          data-ocid="dashboard.acoes.card"
        >
          <div className="flex items-center gap-2 mb-4">
            <Zap className="w-4 h-4 text-warning" />
            <h3 className="font-semibold text-foreground text-sm">
              Ações Rápidas
            </h3>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              {
                label: "Nova Nota Fiscal",
                desc: "Emitir NF-e",
                icon: Receipt,
                color: "info",
                page: "notas" as const,
              },
              {
                label: "Novo Cliente",
                desc: "Cadastrar",
                icon: UserPlus,
                color: "success",
                page: "clientes" as const,
              },
              {
                label: "Calcular Imposto",
                desc: "IRPF / DAS",
                icon: Calculator,
                color: "warning",
                page: "irpf" as const,
              },
              {
                label: "Gerar Relatório",
                desc: "BI & Dados",
                icon: BarChart3,
                color: "purple",
                page: "relatorios" as const,
              },
            ].map((acao, idx) => (
              <motion.button
                key={acao.label}
                type="button"
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => navigateTo(acao.page)}
                data-ocid={`dashboard.acao.${idx + 1}.button`}
                className={`flex flex-col items-center text-center gap-2 p-3 rounded-xl border transition-all cursor-pointer ${
                  acao.color === "info"
                    ? "border-info/20 bg-info-tint hover:bg-info/15"
                    : acao.color === "success"
                      ? "border-success/20 bg-success-tint hover:bg-success/15"
                      : acao.color === "warning"
                        ? "border-warning/20 bg-warning-tint hover:bg-warning/15"
                        : "border-purple/20 bg-purple-tint hover:bg-purple/15"
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    acao.color === "info"
                      ? "bg-info/20"
                      : acao.color === "success"
                        ? "bg-success/20"
                        : acao.color === "warning"
                          ? "bg-warning/20"
                          : "bg-purple/20"
                  }`}
                >
                  <acao.icon
                    className={`w-4 h-4 ${
                      acao.color === "info"
                        ? "text-info"
                        : acao.color === "success"
                          ? "text-success"
                          : acao.color === "warning"
                            ? "text-warning"
                            : "text-purple"
                    }`}
                  />
                </div>
                <div>
                  <div className="text-[11px] font-semibold text-foreground leading-tight">
                    {acao.label}
                  </div>
                  <div className="text-[10px] text-muted-foreground">
                    {acao.desc}
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Radar IBS/CBS 2026 */}
        <div
          className="flex-1 bg-card rounded-xl border border-border shadow-card p-5"
          data-ocid="dashboard.ibs.card"
        >
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4 text-warning" />
                <h3 className="font-semibold text-foreground text-sm">
                  Radar da Reforma Tributária
                </h3>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                Impacto IBS/CBS nos seus clientes
              </p>
            </div>
            <Badge className="bg-warning-tint text-warning border-warning/20 text-[10px] px-2 py-0.5">
              Vigor: 01/07/2026
            </Badge>
          </div>
          <div className="space-y-3">
            {RADAR_IBS.map((item) => (
              <div key={item.label}>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs text-foreground">{item.label}</span>
                  <span
                    className={`text-xs font-semibold ${
                      item.impacto >= 80
                        ? "text-danger"
                        : item.impacto >= 60
                          ? "text-warning"
                          : "text-info"
                    }`}
                  >
                    {item.impacto}%
                  </span>
                </div>
                <Progress value={item.impacto} className="h-2" />
              </div>
            ))}
          </div>
          <div className="mt-4 pt-3 border-t border-border flex items-center justify-between">
            <p className="text-[11px] text-muted-foreground">
              Última atualização: 01/04/2026
            </p>
            <button
              type="button"
              className="text-[11px] text-info hover:text-info/80 font-medium transition-colors"
            >
              Saiba mais →
            </button>
          </div>
        </div>

        {/* Timeline de Atividades */}
        <div
          className="w-72 bg-card rounded-xl border border-border shadow-card p-4"
          data-ocid="dashboard.timeline.card"
        >
          <div className="flex items-center gap-2 mb-3">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <h3 className="font-semibold text-foreground text-sm">
              Atividades Recentes
            </h3>
          </div>
          <div className="space-y-0">
            {TIMELINE_ATIVIDADES.map((atividade, idx) => (
              <motion.div
                key={atividade.texto}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.36 + idx * 0.04 }}
                className="flex gap-3 py-2.5 relative"
                data-ocid={`dashboard.timeline.item.${idx + 1}`}
              >
                {idx < TIMELINE_ATIVIDADES.length - 1 && (
                  <div className="absolute left-[7px] top-5 bottom-0 w-px bg-border" />
                )}
                <span
                  className={`w-3.5 h-3.5 rounded-full flex-shrink-0 mt-0.5 z-10 ${getTimelineColor(
                    atividade.cor,
                  )} ${atividade.cor === "danger" ? "animate-pulse" : ""}`}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] text-foreground leading-relaxed">
                    {atividade.texto}
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    {atividade.tempo}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
          <div className="mt-2 pt-2 border-t border-border">
            <button
              type="button"
              className="w-full text-[11px] text-info hover:text-info/80 font-medium text-center transition-colors py-1"
              data-ocid="dashboard.timeline.link"
            >
              Ver histórico completo →
            </button>
          </div>
        </div>
      </motion.div>

      {/* Modal de Pendências */}
      <AnimatePresence>
        {pendenciasModal && (
          <PendenciasModal
            tipo={pendenciasModal}
            clientes={clientes}
            onClose={() => setPendenciasModal(null)}
            onClientClick={(id) => navigateTo("clientes", id)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
