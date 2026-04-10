import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BarChart2, Calendar, TrendingDown, TrendingUp } from "lucide-react";
import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAppContext } from "../contexts/AppContext";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Lancamento {
  id: string;
  data: string;
  contaDebito: string;
  contaCredito: string;
  valor: number;
  historico: string;
}

// ─── Sample Data ──────────────────────────────────────────────────────────────

const CONTAS_SAMPLE = [
  "1.1.1 - Caixa",
  "1.1.2 - Banco do Brasil",
  "1.1.3 - Bradesco",
  "1.2.1 - Clientes",
  "1.2.2 - Adiantamentos",
  "2.1.1 - Fornecedores",
  "2.1.2 - Impostos a Pagar",
  "3.1.1 - Receita de Serviços",
  "4.1.1 - Despesas Administrativas",
  "4.1.2 - Despesas Tributárias",
];

const MESES = [
  "Jan",
  "Fev",
  "Mar",
  "Abr",
  "Mai",
  "Jun",
  "Jul",
  "Ago",
  "Set",
  "Out",
  "Nov",
  "Dez",
];

const EVOLUCAO_SAMPLE = [
  { mes: "Jan", debito: 45200, credito: 38900 },
  { mes: "Fev", debito: 52800, credito: 44300 },
  { mes: "Mar", debito: 38600, credito: 41200 },
  { mes: "Abr", debito: 61400, credito: 57800 },
  { mes: "Mai", debito: 48900, credito: 52100 },
  { mes: "Jun", debito: 55300, credito: 49600 },
  { mes: "Jul", debito: 43700, credito: 46800 },
  { mes: "Ago", debito: 67200, credito: 63400 },
  { mes: "Set", debito: 71500, credito: 68900 },
  { mes: "Out", debito: 58400, credito: 61200 },
  { mes: "Nov", debito: 84200, credito: 79500 },
  { mes: "Dez", debito: 92100, credito: 88700 },
];

const DIARIOS_SAMPLE = Array.from({ length: 31 }, (_, i) => ({
  dia: i + 1,
  lancamentos: Math.floor(Math.random() * 18) + 2,
}));

const LANCAMENTOS_SAMPLE: Lancamento[] = [
  {
    id: "1",
    data: "07/04/2026",
    contaDebito: "1.1.2 - Banco do Brasil",
    contaCredito: "3.1.1 - Receita de Serviços",
    valor: 12500.0,
    historico: "Recebimento honorários TechSolutions LTDA",
  },
  {
    id: "2",
    data: "07/04/2026",
    contaDebito: "4.1.2 - Despesas Tributárias",
    contaCredito: "2.1.2 - Impostos a Pagar",
    valor: 3840.5,
    historico: "Provisão IRPJ Q1/2026",
  },
  {
    id: "3",
    data: "06/04/2026",
    contaDebito: "2.1.1 - Fornecedores",
    contaCredito: "1.1.3 - Bradesco",
    valor: 8200.0,
    historico: "Pgto fornecedor Padaria Central Ltda",
  },
  {
    id: "4",
    data: "05/04/2026",
    contaDebito: "1.2.1 - Clientes",
    contaCredito: "3.1.1 - Receita de Serviços",
    valor: 5600.0,
    historico: "NFS-e emitida Posto Gasolina Alfa",
  },
  {
    id: "5",
    data: "04/04/2026",
    contaDebito: "4.1.1 - Despesas Administrativas",
    contaCredito: "1.1.2 - Banco do Brasil",
    valor: 1980.75,
    historico: "Aluguel escritório Abril/2026",
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatarMoeda(valor: number): string {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function formatarMoedaCurta(valor: number): string {
  if (valor >= 1_000_000) return `R$ ${(valor / 1_000_000).toFixed(1)}M`;
  if (valor >= 1_000) return `R$ ${(valor / 1_000).toFixed(0)}k`;
  return formatarMoeda(valor);
}

const TooltipMoeda = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { color: string; name: string; value: number }[];
  label?: string;
}) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-lg p-3 shadow-lg text-sm">
      <p className="font-semibold text-foreground mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }} className="text-xs">
          {p.name}: {formatarMoeda(p.value)}
        </p>
      ))}
    </div>
  );
};

const TooltipLancamentos = ({
  active,
  payload,
  label,
}: { active?: boolean; payload?: { value: number }[]; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-lg p-3 shadow-lg text-sm">
      <p className="font-semibold text-foreground">Dia {label}</p>
      <p className="text-xs text-primary">{payload[0].value} lançamentos</p>
    </div>
  );
};

// ─── Summary Card ──────────────────────────────────────────────────────────────

interface SummaryCardProps {
  label: string;
  valor: number;
  icon: React.ReactNode;
  variant: "blue" | "green" | "red" | "purple";
  delta?: number;
}

const VARIANT_STYLES: Record<SummaryCardProps["variant"], string> = {
  blue: "from-blue-50 to-blue-100/60 border-blue-200",
  green: "from-emerald-50 to-emerald-100/60 border-emerald-200",
  red: "from-rose-50 to-rose-100/60 border-rose-200",
  purple: "from-violet-50 to-violet-100/60 border-violet-200",
};

const VARIANT_TEXT: Record<SummaryCardProps["variant"], string> = {
  blue: "text-blue-700",
  green: "text-emerald-700",
  red: "text-rose-700",
  purple: "text-violet-700",
};

const VARIANT_ICON: Record<SummaryCardProps["variant"], string> = {
  blue: "bg-blue-100 text-blue-600",
  green: "bg-emerald-100 text-emerald-600",
  red: "bg-rose-100 text-rose-600",
  purple: "bg-violet-100 text-violet-600",
};

function SummaryCard({ label, valor, icon, variant, delta }: SummaryCardProps) {
  return (
    <div
      className={`bg-gradient-to-br ${VARIANT_STYLES[variant]} border rounded-xl p-4 space-y-2`}
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-muted-foreground">
          {label}
        </span>
        <div
          className={`w-8 h-8 rounded-lg flex items-center justify-center ${VARIANT_ICON[variant]}`}
        >
          {icon}
        </div>
      </div>
      <div className={`text-xl font-bold ${VARIANT_TEXT[variant]}`}>
        {formatarMoeda(valor)}
      </div>
      {delta !== undefined && (
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          {delta >= 0 ? (
            <TrendingUp className="w-3 h-3 text-emerald-500" />
          ) : (
            <TrendingDown className="w-3 h-3 text-rose-500" />
          )}
          <span className={delta >= 0 ? "text-emerald-600" : "text-rose-600"}>
            {delta >= 0 ? "+" : ""}
            {delta.toFixed(1)}% vs mês anterior
          </span>
        </div>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function DashboardContabilPage() {
  const { setCurrentPage } = useAppContext();

  const hoje = new Date();
  const primeiroDia = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}-01`;
  const ultimoDia = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}-${String(hoje.getDate()).padStart(2, "0")}`;

  const [dataInicial, setDataInicial] = useState(primeiroDia);
  const [dataFinal, setDataFinal] = useState(ultimoDia);
  const [contaFiltro, setContaFiltro] = useState("todas");
  const [paginaTabela, setPaginaTabela] = useState(1);

  // Load from localStorage or use sample
  const lancamentos: Lancamento[] = useMemo(() => {
    try {
      const stored = localStorage.getItem("nina_lancamentos_contabeis");
      if (stored) {
        const parsed = JSON.parse(stored) as Lancamento[];
        if (parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return LANCAMENTOS_SAMPLE;
  }, []);

  const totais = useMemo(() => {
    const saldoAnterior = 48320.5;
    const totalDebito = lancamentos.reduce((sum, l) => sum + l.valor, 0);
    const totalCredito = lancamentos.reduce(
      (sum, l, i) => sum + (i % 2 === 0 ? l.valor : l.valor * 0.85),
      0,
    );
    return {
      saldoAnterior,
      totalDebito,
      totalCredito,
      saldoAtual: saldoAnterior + totalCredito - totalDebito,
    };
  }, [lancamentos]);

  const ultimosLancamentos = lancamentos.slice(0, 5);
  const totalPaginas = Math.ceil(lancamentos.length / 5);

  return (
    <div className="p-6 space-y-6 animate-fade-in bg-background min-h-full">
      {/* ── Header ── */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center">
            <BarChart2 className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">
              Dashboard Contábil
            </h1>
            <p className="text-sm text-muted-foreground">
              Visão geral de débitos, créditos e saldos contábeis
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-card border border-border rounded-lg px-3 py-2">
            <Calendar className="w-4 h-4 text-muted-foreground" />
            <label
              htmlFor="dc-data-ini"
              className="text-xs text-muted-foreground sr-only"
            >
              Data Inicial
            </label>
            <span className="text-xs text-muted-foreground">De</span>
            <input
              id="dc-data-ini"
              type="date"
              value={dataInicial}
              onChange={(e) => setDataInicial(e.target.value)}
              className="text-xs bg-transparent border-none outline-none text-foreground cursor-pointer"
              data-ocid="filter.data-inicial"
            />
          </div>
          <div className="flex items-center gap-2 bg-card border border-border rounded-lg px-3 py-2">
            <Calendar className="w-4 h-4 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">Até</span>
            <input
              id="dc-data-fim"
              type="date"
              value={dataFinal}
              onChange={(e) => setDataFinal(e.target.value)}
              className="text-xs bg-transparent border-none outline-none text-foreground cursor-pointer"
              data-ocid="filter.data-final"
            />
          </div>
          <div className="flex items-center gap-2 bg-card border border-border rounded-lg px-3 py-2 min-w-[200px]">
            <select
              value={contaFiltro}
              onChange={(e) => setContaFiltro(e.target.value)}
              className="text-xs bg-transparent border-none outline-none text-foreground w-full cursor-pointer"
              data-ocid="filter.conta"
              aria-label="Filtrar por conta"
            >
              <option value="todas">Todas as contas</option>
              {CONTAS_SAMPLE.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* ── Summary Cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard
          label="Saldo Anterior"
          valor={totais.saldoAnterior}
          icon={<TrendingUp className="w-4 h-4" />}
          variant="blue"
        />
        <SummaryCard
          label="Total de Débito"
          valor={totais.totalDebito}
          icon={<TrendingDown className="w-4 h-4" />}
          variant="green"
          delta={3.2}
        />
        <SummaryCard
          label="Total de Crédito"
          valor={totais.totalCredito}
          icon={<TrendingUp className="w-4 h-4" />}
          variant="red"
          delta={-1.4}
        />
        <SummaryCard
          label="Saldo Atual"
          valor={totais.saldoAtual}
          icon={<BarChart2 className="w-4 h-4" />}
          variant="purple"
          delta={totais.saldoAtual > totais.saldoAnterior ? 5.1 : -2.3}
        />
      </div>

      {/* ── Charts Row ── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Evolução Contábil — 2 cols */}
        <div className="xl:col-span-2 bg-card border border-border rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-foreground">
                Evolução Contábil
              </h2>
              <p className="text-xs text-muted-foreground">
                Débitos e créditos mensais — {hoje.getFullYear()}
              </p>
            </div>
            <Badge variant="outline" className="text-xs">
              {MESES[hoje.getMonth()]}
            </Badge>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart
              data={EVOLUCAO_SAMPLE}
              margin={{ top: 5, right: 10, left: 0, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--border)"
                vertical={false}
              />
              <XAxis
                dataKey="mes"
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={formatarMoedaCurta}
                width={60}
              />
              <Tooltip content={<TooltipMoeda />} />
              <Legend
                wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
                formatter={(v) => (v === "debito" ? "Débito" : "Crédito")}
              />
              <Bar
                dataKey="debito"
                name="Débito"
                fill="#10b981"
                radius={[3, 3, 0, 0]}
              />
              <Bar
                dataKey="credito"
                name="Crédito"
                fill="#f43f5e"
                radius={[3, 3, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Lançamentos Diários — 1 col */}
        <div className="bg-card border border-border rounded-xl p-5 space-y-3">
          <div>
            <h2 className="font-semibold text-foreground">
              Lançamentos Diários
            </h2>
            <p className="text-xs text-muted-foreground">
              Qtde por dia no mês atual
            </p>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart
              data={DIARIOS_SAMPLE}
              margin={{ top: 5, right: 5, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient
                  id="gradLancamentos"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--border)"
                vertical={false}
              />
              <XAxis
                dataKey="dia"
                tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                axisLine={false}
                tickLine={false}
                interval={4}
              />
              <YAxis
                tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />
              <Tooltip content={<TooltipLancamentos />} />
              <Area
                type="monotone"
                dataKey="lancamentos"
                stroke="#6366f1"
                strokeWidth={2}
                fill="url(#gradLancamentos)"
                dot={false}
                activeDot={{ r: 4, fill: "#6366f1" }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Recent Entries Table ── */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-border bg-muted/40 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-foreground">
              Últimos Lançamentos
            </h2>
            <p className="text-xs text-muted-foreground">
              {lancamentos.length} lançamentos encontrados
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage("consultaLancamentos")}
            className="text-xs"
            data-ocid="btn.ver-todos-lancamentos"
          >
            Ver Todos
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/20">
                {[
                  "Data",
                  "Conta Débito",
                  "Conta Crédito",
                  "Valor",
                  "Histórico",
                ].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ultimosLancamentos.map((l) => (
                <tr
                  key={l.id}
                  className="border-b border-border/40 hover:bg-muted/20 transition-colors"
                  data-ocid="row.lancamento"
                >
                  <td className="px-4 py-3 text-sm font-medium text-muted-foreground whitespace-nowrap">
                    {l.data}
                  </td>
                  <td
                    className="px-4 py-3 text-sm max-w-[160px] truncate"
                    title={l.contaDebito}
                  >
                    {l.contaDebito}
                  </td>
                  <td
                    className="px-4 py-3 text-sm max-w-[160px] truncate"
                    title={l.contaCredito}
                  >
                    {l.contaCredito}
                  </td>
                  <td className="px-4 py-3 text-sm font-semibold text-foreground whitespace-nowrap tabular-nums text-right">
                    {formatarMoeda(l.valor)}
                  </td>
                  <td
                    className="px-4 py-3 text-sm text-muted-foreground max-w-[280px] truncate"
                    title={l.historico}
                  >
                    {l.historico}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-5 py-3 border-t border-border flex items-center justify-between">
          <span className="text-xs text-muted-foreground">
            Mostrando {Math.min(5, lancamentos.length)} de {lancamentos.length}{" "}
            lançamentos
          </span>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPaginaTabela((p) => Math.max(1, p - 1))}
              disabled={paginaTabela === 1}
              className="h-7 px-2 text-xs"
              data-ocid="btn.pag-anterior"
            >
              Anterior
            </Button>
            <span className="px-2 py-1 text-xs bg-primary text-primary-foreground rounded font-medium min-w-[28px] text-center">
              {paginaTabela}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                setPaginaTabela((p) => Math.min(totalPaginas, p + 1))
              }
              disabled={paginaTabela >= totalPaginas}
              className="h-7 px-2 text-xs"
              data-ocid="btn.pag-proxima"
            >
              Próxima
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
