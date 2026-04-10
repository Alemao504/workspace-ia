import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Info, Printer, TrendingUp } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { sampleClientes } from "../data/sampleData";
import { useListarClientes } from "../hooks/useQueries";
import type { Cliente } from "../types/domain";
import { calcularDAS, formatarMoeda } from "../utils/calculos";

type Modo = "manual" | "semiAuto" | "auto";
type Atividade = "comercio" | "servico" | "construcao";

const ATIVIDADES: Record<
  Atividade,
  { label: string; presuncao: number; descricao: string }
> = {
  comercio: {
    label: "Comércio / Indústria",
    presuncao: 0.08,
    descricao: "Presunção: 8%",
  },
  servico: {
    label: "Serviços em geral",
    presuncao: 0.32,
    descricao: "Presunção: 32%",
  },
  construcao: {
    label: "Construção civil",
    presuncao: 0.08,
    descricao: "Presunção: 8%",
  },
};

function ModoSelector({
  modo,
  setModo,
}: { modo: Modo; setModo: (m: Modo) => void }) {
  const opts: { key: Modo; label: string }[] = [
    { key: "manual", label: "Manual" },
    { key: "semiAuto", label: "Semi-Auto" },
    { key: "auto", label: "Automático" },
  ];
  return (
    <div className="flex gap-2">
      {opts.map((o) => (
        <button
          type="button"
          key={o.key}
          onClick={() => setModo(o.key)}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-all border ${
            modo === o.key
              ? "bg-primary text-primary-foreground border-primary shadow-sm"
              : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

interface ResultadoLP {
  receitaBruta: number;
  lucroPresumido: number;
  irpj: number;
  adicionalIRPJ: number;
  csll: number;
  pis: number;
  cofins: number;
  total: number;
}

function calcularLP(receita: number, atividade: Atividade): ResultadoLP {
  const presuncao = ATIVIDADES[atividade].presuncao;
  const lucroPresumido = receita * presuncao;
  const irpjBase = lucroPresumido * 0.15;
  const adicionalIRPJ = Math.max(0, (lucroPresumido - 60000) * 0.1);
  const csll = lucroPresumido * 0.09;
  const pis = receita * 0.0065;
  const cofins = receita * 0.03;
  return {
    receitaBruta: receita,
    lucroPresumido,
    irpj: irpjBase,
    adicionalIRPJ,
    csll,
    pis,
    cofins,
    total: irpjBase + adicionalIRPJ + csll + pis + cofins,
  };
}

function LPPanel({ clientes }: { clientes: Cliente[] }) {
  const lpClientes = clientes.filter(
    (c) => c.regimeTributario === "lucroPresumido",
  );
  const [selected, setSelected] = useState<bigint | null>(null);
  const [atividade, setAtividade] = useState<Atividade>("comercio");
  const [receita, setReceita] = useState("");
  const [resultado, setResultado] = useState<ResultadoLP | null>(null);

  const parse = (s: string) =>
    Number.parseFloat(s.replace(/[^0-9,]/g, "").replace(",", ".")) || 0;

  const calcular = () => {
    const val = parse(receita);
    if (!val) return;
    setResultado(calcularLP(val, atividade));
  };

  return (
    <div className="flex gap-5">
      <div className="w-64 flex-shrink-0 bg-card border border-border rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-border bg-muted/40">
          <h3 className="font-semibold text-sm">Clientes Lucro Presumido</h3>
          <p className="text-xs text-muted-foreground">
            {lpClientes.length} empresas
          </p>
        </div>
        {lpClientes.length === 0 ? (
          <div className="p-4 text-sm text-muted-foreground">
            Nenhum cliente em LP
          </div>
        ) : (
          lpClientes.map((c) => (
            <button
              type="button"
              key={c.id.toString()}
              onClick={() => setSelected(c.id)}
              className={`w-full px-4 py-3 text-left border-b border-border/40 hover:bg-muted/30 transition-colors ${
                selected === c.id ? "bg-info/10 border-l-2 border-l-info" : ""
              }`}
            >
              <div className="text-sm font-medium truncate">
                {c.razaoSocial}
              </div>
              <div className="text-xs text-muted-foreground">
                {formatarMoeda(Number(c.faturamentoMesAtual) / 100)}/mês
              </div>
            </button>
          ))
        )}
      </div>

      <div className="flex-1">
        {!selected ? (
          <div className="flex items-center justify-center h-64 text-muted-foreground text-sm">
            Selecione um cliente
          </div>
        ) : (
          <div className="bg-card border border-border rounded-xl p-5 space-y-4 max-w-xl">
            <h3 className="font-semibold">
              {lpClientes.find((c) => c.id === selected)?.razaoSocial}
            </h3>

            <div>
              <span className="block text-sm font-medium mb-2">
                Tipo de Atividade
              </span>
              <div className="space-y-2">
                {(
                  Object.entries(ATIVIDADES) as [
                    Atividade,
                    (typeof ATIVIDADES)[Atividade],
                  ][]
                ).map(([key, val]) => (
                  <button
                    type="button"
                    key={key}
                    onClick={() => setAtividade(key)}
                    className={`w-full px-3 py-2.5 text-sm rounded-lg border text-left transition-colors ${
                      atividade === key
                        ? "bg-primary/10 border-primary text-primary"
                        : "border-border hover:bg-muted"
                    }`}
                  >
                    <span className="font-medium">{val.label}</span>
                    <span className="ml-2 text-xs opacity-70">
                      {val.descricao}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="lp-receita"
                className="block text-sm font-medium mb-1.5"
              >
                Receita Bruta do Trimestre (R$)
              </label>
              <input
                id="lp-receita"
                type="text"
                value={receita}
                onChange={(e) => setReceita(e.target.value)}
                placeholder="Ex: 300.000,00"
                className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring/30"
              />
            </div>

            <button
              type="button"
              onClick={calcular}
              className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90"
            >
              Calcular Impostos do Trimestre
            </button>

            {resultado && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-3"
              >
                <div className="bg-muted/40 rounded-xl p-4 border border-border">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-sm">
                      Resultado —{" "}
                      {new Date().toLocaleDateString("pt-BR", {
                        year: "numeric",
                        month: "short",
                      })}
                    </h4>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="flex items-center gap-1.5 text-xs px-2.5 py-1 rounded border border-border hover:bg-muted"
                    >
                      <Printer className="w-3 h-3" /> PDF
                    </button>
                  </div>
                  <div className="space-y-2">
                    {[
                      {
                        label: "Receita Bruta",
                        val: formatarMoeda(resultado.receitaBruta),
                        cls: "",
                      },
                      {
                        label: `Lucro Presumido (${(ATIVIDADES[atividade].presuncao * 100).toFixed(0)}%)`,
                        val: formatarMoeda(resultado.lucroPresumido),
                        cls: "text-muted-foreground",
                      },
                      {
                        label: "IRPJ (15%)",
                        val: formatarMoeda(resultado.irpj),
                        cls: "",
                      },
                      {
                        label: "Adicional IRPJ (10% s/ excedente)",
                        val: formatarMoeda(resultado.adicionalIRPJ),
                        cls: "",
                      },
                      {
                        label: "CSLL (9%)",
                        val: formatarMoeda(resultado.csll),
                        cls: "",
                      },
                      {
                        label: "PIS (0,65%)",
                        val: formatarMoeda(resultado.pis),
                        cls: "",
                      },
                      {
                        label: "COFINS (3%)",
                        val: formatarMoeda(resultado.cofins),
                        cls: "",
                      },
                    ].map(({ label, val, cls }) => (
                      <div key={label} className="flex justify-between text-sm">
                        <span className="text-muted-foreground">{label}</span>
                        <span className={`font-medium ${cls}`}>{val}</span>
                      </div>
                    ))}
                    <div className="flex justify-between font-bold text-sm pt-2 border-t border-border">
                      <span>Total do Trimestre</span>
                      <span className="text-danger">
                        {formatarMoeda(resultado.total)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  {[
                    {
                      label: "DARF IRPJ",
                      codigo: "2089",
                      venc: "últ. dia útil do mês seguinte",
                    },
                    {
                      label: "DARF CSLL",
                      codigo: "6012",
                      venc: "últ. dia útil do mês seguinte",
                    },
                    {
                      label: "DARF PIS/COFINS",
                      codigo: "3089",
                      venc: "dia 25 do mês seguinte",
                    },
                  ].map((d) => (
                    <div
                      key={d.label}
                      className="bg-info/5 border border-info/20 rounded-lg p-2.5"
                    >
                      <div className="font-semibold">{d.label}</div>
                      <div className="text-muted-foreground">
                        Código: {d.codigo}
                      </div>
                      <div className="text-muted-foreground mt-0.5">
                        {d.venc}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function IBSCBSPanel() {
  const [receita, setReceita] = useState("");
  const [resultado, setResultado] = useState<{
    cbs: number;
    ibs: number;
    is: number;
    total: number;
    pisCofinsAnterior: number;
  } | null>(null);

  const calcular = () => {
    const val =
      Number.parseFloat(receita.replace(/[^0-9,]/g, "").replace(",", ".")) || 0;
    if (!val) return;
    const cbs = val * 0.088;
    const ibs = val * 0.177;
    const is = val * 0.01;
    const pisCofinsAnterior = val * (0.0065 + 0.03);
    setResultado({ cbs, ibs, is, total: cbs + ibs + is, pisCofinsAnterior });
  };

  return (
    <div className="space-y-5">
      <div className="bg-card border border-border rounded-xl p-5">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center flex-shrink-0">
            <Info className="w-4 h-4 text-amber-600" />
          </div>
          <div>
            <h3 className="font-semibold">Reforma Tributária — IBS/CBS 2026</h3>
            <p className="text-sm text-muted-foreground mt-0.5">
              Simulador do novo IVA Dual brasileiro. Valores estimados sujeitos
              a alterações regulamentares.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-5">
          {[
            {
              sigla: "CBS",
              nome: "Contribuição sobre Bens e Serviços",
              aliquota: "8,8%",
              cor: "text-blue-600",
              bg: "bg-blue-50",
              desc: "Federal — substitui PIS/COFINS",
            },
            {
              sigla: "IBS",
              nome: "Imposto sobre Bens e Serviços",
              aliquota: "17,7%",
              cor: "text-violet-600",
              bg: "bg-violet-50",
              desc: "Estadual/Municipal — substitui ICMS/ISS",
            },
            {
              sigla: "IS",
              nome: "Imposto Seletivo",
              aliquota: "~1%",
              cor: "text-orange-600",
              bg: "bg-orange-50",
              desc: "Federal — setores específicos",
            },
          ].map((item) => (
            <div
              key={item.sigla}
              className={`rounded-xl p-4 ${item.bg} border border-border/60`}
            >
              <div className={`text-2xl font-bold ${item.cor}`}>
                {item.sigla}
              </div>
              <div className={`text-lg font-semibold ${item.cor} mt-1`}>
                {item.aliquota}
              </div>
              <div className="text-xs font-medium mt-1">{item.nome}</div>
              <div className="text-xs text-muted-foreground mt-0.5">
                {item.desc}
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-3">
          <div>
            <label
              htmlFor="ibs-receita"
              className="block text-sm font-medium mb-1.5"
            >
              Receita Mensal para Simulação (R$)
            </label>
            <div className="flex gap-2">
              <input
                id="ibs-receita"
                type="text"
                value={receita}
                onChange={(e) => setReceita(e.target.value)}
                placeholder="Ex: 100.000,00"
                className="flex-1 px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring/30"
              />
              <button
                type="button"
                onClick={calcular}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90"
              >
                Simular
              </button>
            </div>
          </div>

          {resultado && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-2 gap-4"
            >
              <div className="bg-muted/40 rounded-xl p-4 border border-border space-y-2">
                <h4 className="font-semibold text-sm">
                  Nova Tributação (IBS/CBS)
                </h4>
                {[
                  { label: "CBS (8,8%)", val: resultado.cbs },
                  { label: "IBS (17,7%)", val: resultado.ibs },
                  { label: "IS (~1%)", val: resultado.is },
                ].map(({ label, val }) => (
                  <div key={label} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{label}</span>
                    <span className="font-medium">{formatarMoeda(val)}</span>
                  </div>
                ))}
                <div className="flex justify-between font-bold text-sm pt-2 border-t border-border">
                  <span>Total estimado</span>
                  <span className="text-danger">
                    {formatarMoeda(resultado.total)}
                  </span>
                </div>
              </div>
              <div className="bg-muted/40 rounded-xl p-4 border border-border space-y-2">
                <h4 className="font-semibold text-sm">
                  Regime Atual (comparativo)
                </h4>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    PIS (0,65%) + COFINS (3%)
                  </span>
                  <span className="font-medium">
                    {formatarMoeda(resultado.pisCofinsAnterior)}
                  </span>
                </div>
                <div className="pt-2 border-t border-border">
                  <div
                    className={`text-sm font-semibold ${resultado.total > resultado.pisCofinsAnterior ? "text-danger" : "text-success"}`}
                  >
                    {resultado.total > resultado.pisCofinsAnterior
                      ? "▲ Aumento"
                      : "▼ Redução"}{" "}
                    de{" "}
                    {formatarMoeda(
                      Math.abs(resultado.total - resultado.pisCofinsAnterior),
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    A CBS permite crédito na cadeia produtiva, reduzindo o
                    impacto real.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl px-5 py-4">
        <p className="text-xs text-amber-800">
          <strong>⚠️ Atenção:</strong> As alíquotas do IBS/CBS estão em processo
          de regulamentação para 2026. Os valores acima são estimativas baseadas
          na LC 214/2025. Consulte sempre a legislação vigente.
        </p>
      </div>
    </div>
  );
}

function ComparativoPanel({ clientes: _clientes }: { clientes: Cliente[] }) {
  const [receita, setReceita] = useState("");
  const [atividade, setAtividade] = useState<Atividade>("comercio");
  const [dados, setDados] = useState<
    { name: string; valor: number; fill: string }[] | null
  >(null);

  const calcularComparativo = () => {
    const val =
      Number.parseFloat(receita.replace(/[^0-9,]/g, "").replace(",", ".")) || 0;
    if (!val) return;
    const das = calcularDAS(val, val / 12, "I");
    const lp = calcularLP(val / 4, atividade);
    const ibs = val * (0.088 + 0.177);
    setDados([
      {
        name: "Simples Nacional",
        valor: Math.round(das.valorDAS * 12),
        fill: "#22c55e",
      },
      {
        name: "Lucro Presumido",
        valor: Math.round(lp.total * 4),
        fill: "#6366f1",
      },
      { name: "IBS/CBS 2026", valor: Math.round(ibs), fill: "#f59e0b" },
    ]);
  };

  return (
    <div className="space-y-5">
      <div className="bg-card border border-border rounded-xl p-5 space-y-4">
        <h3 className="font-semibold">Comparativo de Regimes Tributários</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="comp-receita"
              className="block text-sm font-medium mb-1.5"
            >
              Receita Bruta Anual (R$)
            </label>
            <input
              id="comp-receita"
              type="text"
              value={receita}
              onChange={(e) => setReceita(e.target.value)}
              placeholder="Ex: 1.200.000,00"
              className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring/30"
            />
          </div>
          <div>
            <span className="block text-sm font-medium mb-1.5">
              Tipo de Atividade
            </span>
            <div className="flex gap-2">
              {(
                Object.entries(ATIVIDADES) as [
                  Atividade,
                  (typeof ATIVIDADES)[Atividade],
                ][]
              )
                .slice(0, 2)
                .map(([key, val]) => (
                  <button
                    type="button"
                    key={key}
                    onClick={() => setAtividade(key)}
                    className={`flex-1 px-2 py-2 text-xs rounded-lg border transition-colors ${
                      atividade === key
                        ? "bg-primary/10 border-primary text-primary"
                        : "border-border hover:bg-muted"
                    }`}
                  >
                    {val.label.split(" ")[0]}
                  </button>
                ))}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={calcularComparativo}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90"
        >
          <TrendingUp className="w-4 h-4" /> Comparar Regimes
        </button>

        {dados && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <ResponsiveContainer width="100%" height={280}>
              <BarChart
                data={dados}
                margin={{ top: 10, right: 10, left: 10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis
                  tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`}
                  tick={{ fontSize: 11 }}
                />
                <Tooltip formatter={(value: number) => formatarMoeda(value)} />
                <Bar
                  dataKey="valor"
                  name="Imposto Anual Estimado"
                  radius={[4, 4, 0, 0]}
                  fill="#6366f1"
                />
              </BarChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-3 gap-3">
              {dados.map((d) => (
                <div
                  key={d.name}
                  className="rounded-xl p-3 border border-border text-center"
                >
                  <div className="text-xs text-muted-foreground">{d.name}</div>
                  <div
                    className="text-lg font-bold mt-1"
                    style={{ color: d.fill }}
                  >
                    {formatarMoeda(d.valor)}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    /ano estimado
                  </div>
                </div>
              ))}
            </div>
            <div className="bg-muted/40 rounded-lg p-3 text-xs text-muted-foreground">
              ⚠️ Valores estimados para fins comparativos. A decisão final sobre
              regime tributário deve considerar créditos, deduções e
              especificidades de cada empresa.
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default function LucroPresumidoPage() {
  const { data: clientesBackend } = useListarClientes();
  const clientes =
    clientesBackend && clientesBackend.length > 0
      ? clientesBackend
      : sampleClientes;
  const [modo, setModo] = useState<Modo>("manual");

  return (
    <div className="p-6 space-y-5 animate-fade-in bg-background min-h-full">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-indigo-50 flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">
              Lucro Presumido + IBS/CBS
            </h1>
            <p className="text-sm text-muted-foreground">
              IRPJ, CSLL, PIS, COFINS e Reforma Tributária 2026
            </p>
          </div>
        </div>
        <ModoSelector modo={modo} setModo={setModo} />
      </div>

      <Tabs defaultValue="lp">
        <TabsList className="mb-5">
          <TabsTrigger value="lp">Lucro Presumido</TabsTrigger>
          <TabsTrigger value="ibs">IBS/CBS 2026</TabsTrigger>
          <TabsTrigger value="comparativo">Comparativo de Regimes</TabsTrigger>
        </TabsList>
        <TabsContent value="lp">
          <LPPanel clientes={clientes} />
        </TabsContent>
        <TabsContent value="ibs">
          <IBSCBSPanel />
        </TabsContent>
        <TabsContent value="comparativo">
          <ComparativoPanel clientes={clientes} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
