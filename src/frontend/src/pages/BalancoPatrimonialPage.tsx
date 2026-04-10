import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  BarChart3,
  Download,
  Loader2,
  Printer,
  TrendingDown,
  TrendingUp,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

type Modo = "manual" | "semiAuto" | "auto";

const ATIVO = {
  circulante: [
    { conta: "Caixa e Equivalentes", valor: 68650 },
    { conta: "Clientes (Contas a Receber)", valor: 38200 },
    { conta: "Estoques", valor: 22000 },
    { conta: "Adiantamentos", valor: 5000 },
  ],
  naoCirculante: [
    { conta: "Imóveis e Instalações", valor: 180000 },
    { conta: "Veículos", valor: 85000 },
    { conta: "Equipamentos", valor: 42000 },
    { conta: "(-) Depreciação Acumulada", valor: -38000 },
  ],
};

const PASSIVO = {
  circulante: [
    { conta: "Fornecedores", valor: 18500 },
    { conta: "INSS a Recolher", valor: 4800 },
    { conta: "FGTS a Recolher", valor: 2100 },
    { conta: "Impostos a Pagar", valor: 8700 },
    { conta: "Salários a Pagar", valor: 12000 },
  ],
  naoCirculante: [
    { conta: "Financiamentos Bancários", valor: 95000 },
    { conta: "Debêntures", valor: 30000 },
  ],
  pl: [
    { conta: "Capital Social", valor: 200000 },
    { conta: "Reservas de Lucros", valor: 28450 },
    { conta: "Lucro do Exercício", valor: 3300 },
  ],
};

const DRE_DADOS = [
  { descricao: "Receita Bruta", valor: 95800, tipo: "receita" as const },
  {
    descricao: "(-) Deduções e Impostos sobre Vendas",
    valor: -9580,
    tipo: "deducao" as const,
  },
  { descricao: "= Receita Líquida", valor: 86220, tipo: "subtotal" as const },
  {
    descricao: "(-) Custo dos Serviços/Produtos (CPV)",
    valor: -38500,
    tipo: "deducao" as const,
  },
  { descricao: "= Lucro Bruto", valor: 47720, tipo: "subtotal" as const },
  {
    descricao: "(-) Despesas com Vendas",
    valor: -8200,
    tipo: "deducao" as const,
  },
  {
    descricao: "(-) Despesas Administrativas",
    valor: -28900,
    tipo: "deducao" as const,
  },
  {
    descricao: "(-) Despesas Financeiras",
    valor: -5200,
    tipo: "deducao" as const,
  },
  {
    descricao: "(+) Receitas Financeiras",
    valor: 1880,
    tipo: "receita" as const,
  },
  { descricao: "= EBITDA", valor: 7300, tipo: "subtotal" as const },
  {
    descricao: "(-) Depreciação e Amortização",
    valor: -2200,
    tipo: "deducao" as const,
  },
  {
    descricao: "= EBIT (Resultado Operacional)",
    valor: 5100,
    tipo: "subtotal" as const,
  },
  {
    descricao: "(-) IR e CSLL (15% + 9%)",
    valor: -1800,
    tipo: "deducao" as const,
  },
  {
    descricao: "= Lucro Líquido do Exercício",
    valor: 3300,
    tipo: "resultado" as const,
  },
];

function ModoSelector({
  modo,
  setModo,
}: { modo: Modo; setModo: (m: Modo) => void }) {
  return (
    <div className="flex gap-2">
      {(["manual", "semiAuto", "auto"] as Modo[]).map((m) => (
        <button
          type="button"
          key={m}
          onClick={() => setModo(m)}
          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
            modo === m
              ? "bg-primary text-primary-foreground border-primary"
              : "border-border text-muted-foreground hover:border-primary/40"
          }`}
        >
          {m === "manual"
            ? "Manual"
            : m === "semiAuto"
              ? "Semi-Auto"
              : "Automático"}
        </button>
      ))}
    </div>
  );
}

function ExportBar({ label }: { label: string }) {
  return (
    <div className="flex gap-2">
      <button
        type="button"
        onClick={() => toast.success(`PDF do ${label} exportado (simulado)`)}
        className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-border hover:bg-muted"
      >
        <Download className="w-3 h-3" /> PDF
      </button>
      <button
        type="button"
        onClick={() => toast.success(`Imprimindo ${label} (simulado)`)}
        className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-border hover:bg-muted"
      >
        <Printer className="w-3 h-3" /> Imprimir
      </button>
    </div>
  );
}

function SectionAtivo() {
  const totCirc = ATIVO.circulante.reduce((a, i) => a + i.valor, 0);
  const totNCirc = ATIVO.naoCirculante.reduce((a, i) => a + i.valor, 0);
  const total = totCirc + totNCirc;

  const fmt = (v: number) =>
    v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  return (
    <div className="space-y-3">
      {/* Circulante */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="px-5 py-3 bg-blue-50 border-b border-blue-100">
          <h3 className="font-semibold text-sm text-blue-800">
            Ativo Circulante
          </h3>
        </div>
        {ATIVO.circulante.map((item) => (
          <div
            key={item.conta}
            className="px-5 py-2.5 flex justify-between border-b border-border/40 last:border-0 hover:bg-muted/20"
          >
            <span className="text-sm">{item.conta}</span>
            <span className="text-sm font-medium">{fmt(item.valor)}</span>
          </div>
        ))}
        <div className="px-5 py-3 bg-muted/40 flex justify-between font-bold text-sm">
          <span>Total Ativo Circulante</span>
          <span className="text-blue-700">{fmt(totCirc)}</span>
        </div>
      </div>
      {/* Não Circulante */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="px-5 py-3 bg-indigo-50 border-b border-indigo-100">
          <h3 className="font-semibold text-sm text-indigo-800">
            Ativo Não Circulante
          </h3>
        </div>
        {ATIVO.naoCirculante.map((item) => (
          <div
            key={item.conta}
            className="px-5 py-2.5 flex justify-between border-b border-border/40 last:border-0 hover:bg-muted/20"
          >
            <span className="text-sm">{item.conta}</span>
            <span
              className={`text-sm font-medium ${item.valor < 0 ? "text-red-600" : ""}`}
            >
              {fmt(item.valor)}
            </span>
          </div>
        ))}
        <div className="px-5 py-3 bg-muted/40 flex justify-between font-bold text-sm">
          <span>Total Ativo Não Circulante</span>
          <span className="text-indigo-700">{fmt(totNCirc)}</span>
        </div>
      </div>
      <div className="bg-blue-600 text-white rounded-xl px-5 py-3 flex justify-between font-bold">
        <span>TOTAL DO ATIVO</span>
        <span>{fmt(total)}</span>
      </div>
    </div>
  );
}

function SectionPassivo() {
  const totCirc = PASSIVO.circulante.reduce((a, i) => a + i.valor, 0);
  const totNCirc = PASSIVO.naoCirculante.reduce((a, i) => a + i.valor, 0);
  const totPL = PASSIVO.pl.reduce((a, i) => a + i.valor, 0);
  const total = totCirc + totNCirc + totPL;
  const fmt = (v: number) =>
    v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  return (
    <div className="space-y-3">
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="px-5 py-3 bg-red-50 border-b border-red-100">
          <h3 className="font-semibold text-sm text-red-800">
            Passivo Circulante
          </h3>
        </div>
        {PASSIVO.circulante.map((item) => (
          <div
            key={item.conta}
            className="px-5 py-2.5 flex justify-between border-b border-border/40 last:border-0 hover:bg-muted/20"
          >
            <span className="text-sm">{item.conta}</span>
            <span className="text-sm font-medium">{fmt(item.valor)}</span>
          </div>
        ))}
        <div className="px-5 py-3 bg-muted/40 flex justify-between font-bold text-sm">
          <span>Total Passivo Circulante</span>
          <span className="text-red-700">{fmt(totCirc)}</span>
        </div>
      </div>
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="px-5 py-3 bg-rose-50 border-b border-rose-100">
          <h3 className="font-semibold text-sm text-rose-800">
            Passivo Não Circulante
          </h3>
        </div>
        {PASSIVO.naoCirculante.map((item) => (
          <div
            key={item.conta}
            className="px-5 py-2.5 flex justify-between border-b border-border/40 last:border-0 hover:bg-muted/20"
          >
            <span className="text-sm">{item.conta}</span>
            <span className="text-sm font-medium">{fmt(item.valor)}</span>
          </div>
        ))}
        <div className="px-5 py-3 bg-muted/40 flex justify-between font-bold text-sm">
          <span>Total Passivo Não Circulante</span>
          <span className="text-rose-700">{fmt(totNCirc)}</span>
        </div>
      </div>
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="px-5 py-3 bg-green-50 border-b border-green-100">
          <h3 className="font-semibold text-sm text-green-800">
            Patrimônio Líquido
          </h3>
        </div>
        {PASSIVO.pl.map((item) => (
          <div
            key={item.conta}
            className="px-5 py-2.5 flex justify-between border-b border-border/40 last:border-0 hover:bg-muted/20"
          >
            <span className="text-sm">{item.conta}</span>
            <span className="text-sm font-medium">{fmt(item.valor)}</span>
          </div>
        ))}
        <div className="px-5 py-3 bg-muted/40 flex justify-between font-bold text-sm">
          <span>Total Patrimônio Líquido</span>
          <span className="text-green-700">{fmt(totPL)}</span>
        </div>
      </div>
      <div className="bg-green-700 text-white rounded-xl px-5 py-3 flex justify-between font-bold">
        <span>TOTAL DO PASSIVO + PL</span>
        <span>{fmt(total)}</span>
      </div>
    </div>
  );
}

function DRE({ modo }: { modo: Modo }) {
  const [gerado, setGerado] = useState(false);
  const [gerando, setGerando] = useState(false);
  const [aprovacao, setAprovacao] = useState(false);

  const gerar = async () => {
    setGerando(true);
    await new Promise((r) => setTimeout(r, 1000));
    setGerando(false);
    if (modo === "semiAuto") {
      setAprovacao(true);
      return;
    }
    setGerado(true);
    toast.success("DRE gerada!");
  };

  const resultado = DRE_DADOS.find((d) => d.tipo === "resultado")?.valor ?? 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Demonstração do Resultado do Exercício — Abril/2026
        </p>
        <div className="flex items-center gap-2">
          {(modo === "semiAuto" || modo === "auto") && (
            <button
              type="button"
              onClick={gerar}
              disabled={gerando}
              className="flex items-center gap-2 px-3 py-1.5 text-xs rounded-lg bg-violet-100 text-violet-700 border border-violet-200 disabled:opacity-60"
            >
              {gerando ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <Zap className="w-3 h-3" />
              )}
              N.I.N.A Gerar
            </button>
          )}
          {gerado && <ExportBar label="DRE" />}
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        {DRE_DADOS.map((item) => {
          const isSubtotal = item.tipo === "subtotal";
          const isResultado = item.tipo === "resultado";
          const fmt = (v: number) =>
            v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
          return (
            <div
              key={item.descricao}
              className={`px-5 py-3 flex justify-between border-b border-border/40 last:border-0 ${
                isResultado
                  ? "bg-green-600 text-white font-bold"
                  : isSubtotal
                    ? "bg-muted/60 font-semibold"
                    : "hover:bg-muted/20"
              }`}
            >
              <span
                className={`text-sm ${isResultado ? "" : isSubtotal ? "" : "text-muted-foreground"}`}
              >
                {item.descricao}
              </span>
              <span
                className={`text-sm font-semibold ${
                  isResultado
                    ? ""
                    : item.valor > 0
                      ? "text-green-600"
                      : "text-red-600"
                }`}
              >
                {fmt(item.valor)}
              </span>
            </div>
          );
        })}
      </div>

      <div
        className={`rounded-xl border px-5 py-4 flex items-center gap-3 ${
          resultado > 0
            ? "border-green-200 bg-green-50"
            : "border-red-200 bg-red-50"
        }`}
      >
        {resultado > 0 ? (
          <TrendingUp className="w-5 h-5 text-green-600" />
        ) : (
          <TrendingDown className="w-5 h-5 text-red-600" />
        )}
        <div>
          <p
            className={`font-semibold text-sm ${resultado > 0 ? "text-green-800" : "text-red-800"}`}
          >
            {resultado > 0 ? "Empresa com Lucro" : "Empresa com Prejuízo"}
          </p>
          <p
            className={`text-xs ${resultado > 0 ? "text-green-700" : "text-red-700"}`}
          >
            Resultado líquido:{" "}
            {resultado.toLocaleString("pt-BR", {
              style: "currency",
              currency: "BRL",
            })}
          </p>
        </div>
      </div>

      <AnimatePresence>
        {aprovacao && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-8 right-8 z-50 bg-card border border-border rounded-xl p-4 shadow-lg max-w-sm"
          >
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-violet-100 flex items-center justify-center flex-shrink-0">
                <Zap className="w-4 h-4 text-violet-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">N.I.N.A — DRE pronta</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Lucro líquido: R$ 3.300,00. Aprovar e gerar PDF?
                </p>
                <div className="flex gap-2 mt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setAprovacao(false);
                      setGerado(true);
                      toast.success("DRE aprovada!");
                    }}
                    className="flex-1 text-xs py-1.5 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700"
                  >
                    OK
                  </button>
                  <button
                    type="button"
                    onClick={() => setAprovacao(false)}
                    className="flex-1 text-xs py-1.5 rounded-lg border border-border hover:bg-muted"
                  >
                    Editar
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function BalancoPatrimonialPage() {
  const [modo, setModo] = useState<Modo>("manual");

  return (
    <div className="p-6 space-y-5 bg-background min-h-full">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Balanço Patrimonial e DRE</h1>
            <p className="text-sm text-muted-foreground">
              Demonstrativos financeiros completos
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <ModoSelector modo={modo} setModo={setModo} />
          <ExportBar label="Balanço" />
        </div>
      </div>

      <Tabs defaultValue="balanco">
        <TabsList>
          <TabsTrigger value="balanco">Balanço Patrimonial</TabsTrigger>
          <TabsTrigger value="dre">DRE</TabsTrigger>
        </TabsList>

        <TabsContent value="balanco" className="mt-5">
          <div className="grid grid-cols-2 gap-5">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wide text-muted-foreground mb-3">
                ATIVO
              </h2>
              <SectionAtivo />
            </div>
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wide text-muted-foreground mb-3">
                PASSIVO + PL
              </h2>
              <SectionPassivo />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="dre" className="mt-5">
          <DRE modo={modo} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
