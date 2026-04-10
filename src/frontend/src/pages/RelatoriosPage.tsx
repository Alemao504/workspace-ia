import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart3, Download, TrendingUp } from "lucide-react";
import { useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";

const FATURAMENTO_12M = [
  { mes: "Abr/25", valor: 185000 },
  { mes: "Mai/25", valor: 198000 },
  { mes: "Jun/25", valor: 172000 },
  { mes: "Jul/25", valor: 210000 },
  { mes: "Ago/25", valor: 225000 },
  { mes: "Set/25", valor: 215000 },
  { mes: "Out/25", valor: 248000 },
  { mes: "Nov/25", valor: 262000 },
  { mes: "Dez/25", valor: 290000 },
  { mes: "Jan/26", valor: 245000 },
  { mes: "Fev/26", valor: 268000 },
  { mes: "Mar/26", valor: 285000 },
];

const TOP5_CLIENTES = [
  {
    nome: "Tech Solutions Ltda",
    faturamento: "R$ 48.500",
    participacao: "17%",
  },
  {
    nome: "Comércio Brasil S.A.",
    faturamento: "R$ 42.200",
    participacao: "15%",
  },
  {
    nome: "Construtora Horizonte",
    faturamento: "R$ 38.900",
    participacao: "14%",
  },
  {
    nome: "Farmácia Saúde Total",
    faturamento: "R$ 31.400",
    participacao: "11%",
  },
  { nome: "Auto Peças Premium", faturamento: "R$ 27.800", participacao: "10%" },
];

const REGIME_DIST = [
  { regime: "Simples", clientes: 8 },
  { regime: "Lucro Pres.", clientes: 4 },
  { regime: "MEI", clientes: 5 },
  { regime: "IRPF", clientes: 3 },
];

const OBRIGACOES_STATUS = [
  { nome: "DCTF Março/2026", status: "Entregue", data: "15/04/2026" },
  { nome: "EFD Março/2026", status: "Pendente", data: "20/04/2026" },
  { nome: "DIRF 2026", status: "Entregue", data: "28/02/2026" },
  { nome: "RAIS 2025", status: "Entregue", data: "31/03/2026" },
  { nome: "DAS Abril/2026", status: "Atrasado", data: "20/04/2026" },
  { nome: "CAGED Março/2026", status: "Pendente", data: "07/04/2026" },
];

const TAREFAS_30D = Array.from({ length: 30 }, (_, i) => ({
  dia: `${i + 1}/3`,
  tarefas: Math.floor(Math.random() * 12) + 2,
}));

const ATIVIDADES_RECENTES = [
  {
    acao: "IRPF calculado",
    cliente: "Ana Maria Oliveira",
    data: "03/04/2026 14:32",
  },
  {
    acao: "DAS emitido",
    cliente: "Tech Solutions Ltda",
    data: "03/04/2026 13:10",
  },
  {
    acao: "NF-e processada",
    cliente: "Comércio Brasil S.A.",
    data: "03/04/2026 11:45",
  },
  {
    acao: "Folha aprovada",
    cliente: "Construtora Horizonte",
    data: "02/04/2026 17:20",
  },
  {
    acao: "SPED gerado",
    cliente: "Serviços Nacionais ME",
    data: "02/04/2026 15:00",
  },
  {
    acao: "CND verificada",
    cliente: "Farmácia Saúde Total",
    data: "02/04/2026 10:30",
  },
  {
    acao: "Backup realizado",
    cliente: "Todos os clientes",
    data: "01/04/2026 23:00",
  },
  {
    acao: "DCTF enviada",
    cliente: "Auto Peças Premium",
    data: "01/04/2026 16:45",
  },
  {
    acao: "Balancete gerado",
    cliente: "Restaurante Sabores",
    data: "01/04/2026 14:15",
  },
  {
    acao: "ECF aprovada",
    cliente: "Consultoria Apex",
    data: "31/03/2026 18:00",
  },
];

const COMPARATIVO_ANUAL: Record<
  string,
  { mes: string; v2024: number; v2025: number; v2026: number }[]
> = {
  "2024-2025-2026": [
    { mes: "Jan", v2024: 145000, v2025: 182000, v2026: 245000 },
    { mes: "Fev", v2024: 152000, v2025: 195000, v2026: 268000 },
    { mes: "Mar", v2024: 138000, v2025: 210000, v2026: 285000 },
    { mes: "Abr", v2024: 165000, v2025: 198000, v2026: 0 },
    { mes: "Mai", v2024: 178000, v2025: 215000, v2026: 0 },
    { mes: "Jun", v2024: 190000, v2025: 225000, v2026: 0 },
    { mes: "Jul", v2024: 185000, v2025: 240000, v2026: 0 },
    { mes: "Ago", v2024: 200000, v2025: 255000, v2026: 0 },
    { mes: "Set", v2024: 195000, v2025: 248000, v2026: 0 },
    { mes: "Out", v2024: 210000, v2025: 272000, v2026: 0 },
    { mes: "Nov", v2024: 225000, v2025: 285000, v2026: 0 },
    { mes: "Dez", v2024: 248000, v2025: 310000, v2026: 0 },
  ],
};

function formatMoeda(v: number) {
  if (v === 0) return "-";
  return `R$ ${(v / 1000).toFixed(0)}k`;
}

export default function RelatoriosPage() {
  const [anoComparativo, setAnoComparativo] = useState("2024-2025-2026");

  const handleExportar = (aba: string) => {
    toast.success(`Relatório ${aba} exportado em Excel!`);
  };

  const compData =
    COMPARATIVO_ANUAL[anoComparativo] || COMPARATIVO_ANUAL["2024-2025-2026"];

  return (
    <div className="p-6 space-y-6 animate-fade-in bg-background min-h-full">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
          <BarChart3 className="w-5 h-5 text-amber-600" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-foreground">Relatórios BI</h1>
          <p className="text-sm text-muted-foreground">
            Business Intelligence da carteira de clientes
          </p>
        </div>
      </div>

      <Tabs defaultValue="financeiro">
        <TabsList className="flex flex-wrap gap-1 h-auto p-1">
          <TabsTrigger value="financeiro" data-ocid="relatorios.financeiro.tab">
            💰 Financeiro
          </TabsTrigger>
          <TabsTrigger value="fiscal" data-ocid="relatorios.fiscal.tab">
            🧾 Fiscal
          </TabsTrigger>
          <TabsTrigger
            value="produtividade"
            data-ocid="relatorios.produtividade.tab"
          >
            ⚡ Produtividade
          </TabsTrigger>
          <TabsTrigger
            value="comparativo"
            data-ocid="relatorios.comparativo.tab"
          >
            📊 Comparativo
          </TabsTrigger>
        </TabsList>

        {/* Financeiro */}
        <TabsContent value="financeiro" className="space-y-5 pt-4">
          <div className="flex justify-end">
            <Button
              variant="outline"
              size="sm"
              data-ocid="relatorios.financeiro.export.button"
              onClick={() => handleExportar("Financeiro")}
              className="gap-2"
            >
              <Download className="w-4 h-4" /> Exportar
            </Button>
          </div>
          <div className="grid grid-cols-4 gap-4">
            {[
              {
                label: "Faturamento Anual",
                valor: "R$ 2,89M",
                cor: "text-green-600",
                bg: "bg-green-50",
              },
              {
                label: "Inadimplência",
                valor: "3,2%",
                cor: "text-red-600",
                bg: "bg-red-50",
              },
              {
                label: "Ticket Médio",
                valor: "R$ 1.850",
                cor: "text-blue-600",
                bg: "bg-blue-50",
              },
              {
                label: "Crescimento MoM",
                valor: "+6,4%",
                cor: "text-violet-600",
                bg: "bg-violet-50",
              },
            ].map(({ label, valor, cor, bg }, idx) => (
              <div
                key={label}
                className={`border border-border rounded-xl p-4 shadow-sm ${bg}`}
                data-ocid={`relatorios.fin.item.${idx + 1}`}
              >
                <div className={`text-2xl font-bold ${cor}`}>{valor}</div>
                <div className="text-sm text-muted-foreground mt-1">
                  {label}
                </div>
              </div>
            ))}
          </div>
          <div className="border border-border rounded-xl p-5 shadow-sm bg-card">
            <h3 className="font-semibold mb-4">
              Faturamento — últimos 12 meses
            </h3>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={FATURAMENTO_12M}>
                <defs>
                  <linearGradient id="gradFat" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor="oklch(0.6 0.15 245)"
                      stopOpacity={0.3}
                    />
                    <stop
                      offset="95%"
                      stopColor="oklch(0.6 0.15 245)"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="mes" tick={{ fontSize: 11 }} />
                <YAxis
                  tick={{ fontSize: 11 }}
                  tickFormatter={(v: number) => `${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  formatter={(v: number) => [
                    `R$ ${v.toLocaleString("pt-BR")}`,
                    "Faturamento",
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="valor"
                  stroke="oklch(0.6 0.15 245)"
                  fill="url(#gradFat)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="border border-border rounded-xl p-5 shadow-sm bg-card">
            <h3 className="font-semibold mb-3">
              Top 5 Clientes por Faturamento
            </h3>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-muted-foreground border-b border-border">
                  <th className="pb-2">#</th>
                  <th className="pb-2">Cliente</th>
                  <th className="pb-2 text-right">Faturamento</th>
                  <th className="pb-2 text-right">Participação</th>
                </tr>
              </thead>
              <tbody>
                {TOP5_CLIENTES.map((c, i) => (
                  <tr
                    key={c.nome}
                    className="border-b border-border/40 hover:bg-muted/20"
                  >
                    <td className="py-2 text-muted-foreground">{i + 1}</td>
                    <td className="py-2 font-medium">{c.nome}</td>
                    <td className="py-2 text-right text-green-600 font-semibold">
                      {c.faturamento}
                    </td>
                    <td className="py-2 text-right text-muted-foreground">
                      {c.participacao}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        {/* Fiscal */}
        <TabsContent value="fiscal" className="space-y-5 pt-4">
          <div className="flex justify-end">
            <Button
              variant="outline"
              size="sm"
              data-ocid="relatorios.fiscal.export.button"
              onClick={() => handleExportar("Fiscal")}
              className="gap-2"
            >
              <Download className="w-4 h-4" /> Exportar
            </Button>
          </div>
          <div className="grid grid-cols-4 gap-4">
            {[
              {
                label: "DAS Emitidos",
                valor: "48",
                bg: "bg-blue-50",
                cor: "text-blue-600",
              },
              {
                label: "NFs Processadas",
                valor: "312",
                bg: "bg-green-50",
                cor: "text-green-600",
              },
              {
                label: "DARFs Pendentes",
                valor: "7",
                bg: "bg-orange-50",
                cor: "text-orange-600",
              },
              {
                label: "Obrigações Vencendo",
                valor: "4",
                bg: "bg-red-50",
                cor: "text-red-600",
              },
            ].map(({ label, valor, bg, cor }, idx) => (
              <div
                key={label}
                className={`border border-border rounded-xl p-4 shadow-sm ${bg}`}
                data-ocid={`relatorios.fiscal.item.${idx + 1}`}
              >
                <div className={`text-2xl font-bold ${cor}`}>{valor}</div>
                <div className="text-sm text-muted-foreground mt-1">
                  {label}
                </div>
              </div>
            ))}
          </div>
          <div className="border border-border rounded-xl p-5 shadow-sm bg-card">
            <h3 className="font-semibold mb-4">
              Distribuição por Regime Tributário
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={REGIME_DIST}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="regime" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar
                  dataKey="clientes"
                  fill="oklch(0.6 0.15 245)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="border border-border rounded-xl p-5 shadow-sm bg-card">
            <h3 className="font-semibold mb-3">Obrigações por Status</h3>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-muted-foreground border-b border-border">
                  <th className="pb-2">Obrigação</th>
                  <th className="pb-2">Vencimento</th>
                  <th className="pb-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {OBRIGACOES_STATUS.map((o) => (
                  <tr
                    key={o.nome}
                    className="border-b border-border/40 hover:bg-muted/20"
                  >
                    <td className="py-2 font-medium">{o.nome}</td>
                    <td className="py-2 text-muted-foreground">{o.data}</td>
                    <td className="py-2 text-right">
                      {o.status === "Entregue" && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700">
                          Entregue
                        </span>
                      )}
                      {o.status === "Pendente" && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700">
                          Pendente
                        </span>
                      )}
                      {o.status === "Atrasado" && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700">
                          Atrasado
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        {/* Produtividade */}
        <TabsContent value="produtividade" className="space-y-5 pt-4">
          <div className="flex justify-end">
            <Button
              variant="outline"
              size="sm"
              data-ocid="relatorios.produtividade.export.button"
              onClick={() => handleExportar("Produtividade")}
              className="gap-2"
            >
              <Download className="w-4 h-4" /> Exportar
            </Button>
          </div>
          <div className="grid grid-cols-4 gap-4">
            {[
              {
                label: "Tarefas Concluídas",
                valor: "147",
                bg: "bg-green-50",
                cor: "text-green-600",
              },
              {
                label: "Tempo Médio/Cliente",
                valor: "2,4h",
                bg: "bg-blue-50",
                cor: "text-blue-600",
              },
              {
                label: "Clientes Atendidos",
                valor: "20/20",
                bg: "bg-violet-50",
                cor: "text-violet-600",
              },
              {
                label: "Eficiência",
                valor: "94%",
                bg: "bg-amber-50",
                cor: "text-amber-600",
              },
            ].map(({ label, valor, bg, cor }, idx) => (
              <div
                key={label}
                className={`border border-border rounded-xl p-4 shadow-sm ${bg}`}
                data-ocid={`relatorios.prod.item.${idx + 1}`}
              >
                <div className={`text-2xl font-bold ${cor}`}>{valor}</div>
                <div className="text-sm text-muted-foreground mt-1">
                  {label}
                </div>
              </div>
            ))}
          </div>
          <div className="border border-border rounded-xl p-5 shadow-sm bg-card">
            <h3 className="font-semibold mb-4">
              Tarefas/dia — últimos 30 dias
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={TAREFAS_30D}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="dia" tick={{ fontSize: 10 }} interval={4} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="tarefas"
                  stroke="oklch(0.55 0.18 290)"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="border border-border rounded-xl p-5 shadow-sm bg-card">
            <h3 className="font-semibold mb-3">Atividades Recentes</h3>
            <div className="space-y-2">
              {ATIVIDADES_RECENTES.map((a) => (
                <div
                  key={a.acao}
                  className="flex items-center justify-between py-2 border-b border-border/40"
                >
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-3.5 h-3.5 text-muted-foreground" />
                    <span className="text-sm font-medium">{a.acao}</span>
                    <span className="text-xs text-muted-foreground">
                      — {a.cliente}
                    </span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {a.data}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* Comparativo */}
        <TabsContent value="comparativo" className="space-y-5 pt-4">
          <div className="flex items-center justify-between">
            <Select value={anoComparativo} onValueChange={setAnoComparativo}>
              <SelectTrigger className="w-48" data-ocid="relatorios.ano.select">
                <SelectValue placeholder="Selecionar anos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="2024-2025-2026">
                  2024 vs 2025 vs 2026
                </SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              size="sm"
              data-ocid="relatorios.comparativo.export.button"
              onClick={() => handleExportar("Comparativo")}
              className="gap-2"
            >
              <Download className="w-4 h-4" /> Exportar
            </Button>
          </div>
          <div className="border border-border rounded-xl p-5 shadow-sm bg-card">
            <h3 className="font-semibold mb-4">
              Faturamento Mensal Comparativo
            </h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={compData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="mes" tick={{ fontSize: 12 }} />
                <YAxis
                  tick={{ fontSize: 11 }}
                  tickFormatter={(v: number) => `${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  formatter={(v: number) =>
                    v > 0 ? [`R$ ${v.toLocaleString("pt-BR")}`, ""] : ["-", ""]
                  }
                />
                <Legend />
                <Bar
                  dataKey="v2024"
                  name="2024"
                  fill="oklch(0.65 0.12 245)"
                  radius={[2, 2, 0, 0]}
                />
                <Bar
                  dataKey="v2025"
                  name="2025"
                  fill="oklch(0.55 0.18 245)"
                  radius={[2, 2, 0, 0]}
                />
                <Bar
                  dataKey="v2026"
                  name="2026"
                  fill="oklch(0.45 0.22 245)"
                  radius={[2, 2, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="border border-border rounded-xl p-5 shadow-sm bg-card">
            <h3 className="font-semibold mb-3">Tabela Comparativa</h3>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-muted-foreground border-b border-border">
                  <th className="pb-2">Mês</th>
                  <th className="pb-2 text-right">2024</th>
                  <th className="pb-2 text-right">2025</th>
                  <th className="pb-2 text-right">2026</th>
                  <th className="pb-2 text-right">Δ 24→25</th>
                  <th className="pb-2 text-right">Δ 25→26</th>
                </tr>
              </thead>
              <tbody>
                {compData.slice(0, 3).map((row) => {
                  const delta2425 =
                    row.v2024 > 0
                      ? (((row.v2025 - row.v2024) / row.v2024) * 100).toFixed(1)
                      : "-";
                  const delta2526 =
                    row.v2025 > 0 && row.v2026 > 0
                      ? (((row.v2026 - row.v2025) / row.v2025) * 100).toFixed(1)
                      : "-";
                  return (
                    <tr
                      key={row.mes}
                      className="border-b border-border/40 hover:bg-muted/20"
                    >
                      <td className="py-2 font-medium">{row.mes}</td>
                      <td className="py-2 text-right">
                        {formatMoeda(row.v2024)}
                      </td>
                      <td className="py-2 text-right">
                        {formatMoeda(row.v2025)}
                      </td>
                      <td className="py-2 text-right">
                        {formatMoeda(row.v2026)}
                      </td>
                      <td className="py-2 text-right">
                        <span className="text-green-600">+{delta2425}%</span>
                      </td>
                      <td className="py-2 text-right">
                        {delta2526 !== "-" ? (
                          <span className="text-green-600">+{delta2526}%</span>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
