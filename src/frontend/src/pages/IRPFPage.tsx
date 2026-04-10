import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calculator, FileText, Loader2, Printer, Zap } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { sampleClientes } from "../data/sampleData";
import { useListarClientes } from "../hooks/useQueries";
import type { Cliente } from "../types/domain";
import {
  calcularDeducaoSimplificada,
  calcularIRPF,
  formatarMoeda,
} from "../utils/calculos";
import { formatarCPF } from "../utils/validacoes";

const DEDUCAO_DEPENDENTE = 2275.08;
type Modo = "manual" | "semiAuto" | "auto";

function ModoSelector({
  modo,
  setModo,
}: { modo: Modo; setModo: (m: Modo) => void }) {
  const opts: { key: Modo; label: string; desc: string }[] = [
    { key: "manual", label: "Manual", desc: "Você calcula" },
    { key: "semiAuto", label: "Semi-Auto", desc: "N.I.N.A prepara" },
    { key: "auto", label: "Automático", desc: "N.I.N.A executa" },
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
          <span
            className={`ml-1.5 text-xs hidden md:inline ${modo === o.key ? "opacity-80" : "opacity-50"}`}
          >
            — {o.desc}
          </span>
        </button>
      ))}
    </div>
  );
}

function SimplificadaPanel({
  clientes,
  modo,
}: { clientes: Cliente[]; modo: Modo }) {
  const [selected, setSelected] = useState<bigint | null>(null);
  const [rendimento, setRendimento] = useState("");
  const [resultado, setResultado] = useState<ReturnType<
    typeof calcularIRPF
  > | null>(null);
  const [aprovacao, setAprovacao] = useState<{
    nome: string;
    imposto: number;
  } | null>(null);
  const [preparing, setPreparing] = useState(false);

  const irpfClientes = clientes
    .filter((c) => c.regimeTributario === "irpf" || c.tipoPessoa === "pf")
    .sort((a, b) => a.razaoSocial.localeCompare(b.razaoSocial));

  const calcular = () => {
    const val = Number.parseFloat(
      rendimento.replace(/[^0-9,]/g, "").replace(",", "."),
    );
    if (Number.isNaN(val)) return;
    const deducao = calcularDeducaoSimplificada(val);
    setResultado(calcularIRPF(val, deducao));
  };

  const daialPreparar = () => {
    if (!selected) {
      toast.error("Selecione um cliente");
      return;
    }
    const c = irpfClientes.find((x) => x.id === selected);
    if (!c) return;
    setPreparing(true);
    const rm = Number(c.faturamentoMesAtual) / 100;
    setTimeout(() => {
      const deducao = calcularDeducaoSimplificada(rm);
      const res = calcularIRPF(rm, deducao);
      setResultado(res);
      setPreparing(false);
      setAprovacao({ nome: c.razaoSocial, imposto: res.impostoDevido });
    }, 1500);
  };

  return (
    <div className="flex gap-5 h-full">
      <div className="w-64 bg-card border border-border rounded-xl overflow-hidden flex-shrink-0">
        <div className="px-4 py-3 border-b border-border bg-muted/40">
          <h3 className="font-semibold text-sm text-foreground">
            Clientes IRPF
          </h3>
          <p className="text-xs text-muted-foreground">
            {irpfClientes.length} clientes PF
          </p>
        </div>
        <div className="overflow-y-auto">
          {irpfClientes.map((c) => (
            <button
              type="button"
              key={c.id.toString()}
              onClick={() => setSelected(c.id)}
              className={`w-full px-4 py-3 text-left border-b border-border/40 hover:bg-muted/40 transition-colors ${
                selected === c.id ? "bg-info-tint border-l-2 border-l-info" : ""
              }`}
            >
              <div className="text-sm font-medium text-foreground truncate">
                {c.razaoSocial}
              </div>
              <div className="text-xs text-muted-foreground">
                {c.cpfCnpj.__kind__ === "cpf"
                  ? formatarCPF(c.cpfCnpj.cpf ?? "")
                  : ""}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1">
        {!selected ? (
          <div className="flex items-center justify-center h-64 text-muted-foreground text-sm">
            Selecione um cliente para calcular o IR simplificado
          </div>
        ) : (
          <div className="bg-card border border-border rounded-xl p-6 space-y-5 print-report">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-foreground">
                Declaracao Simplificada —{" "}
                {clientes.find((c) => c.id === selected)?.razaoSocial}
              </h3>
              <div className="flex gap-2">
                {modo !== "manual" && (
                  <button
                    type="button"
                    onClick={daialPreparar}
                    disabled={preparing}
                    className="flex items-center gap-2 text-xs px-3 py-1.5 rounded-lg bg-violet-100 text-violet-700 border border-violet-200 hover:bg-violet-200 transition-colors disabled:opacity-60"
                  >
                    {preparing ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Zap className="w-3 h-3" />
                    )}
                    {preparing ? "Preparando..." : "N.I.N.A Preparar"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="no-print flex items-center gap-2 text-xs px-3 py-2 rounded-lg border border-border hover:bg-muted transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" /> Gerar PDF
                </button>
              </div>
            </div>
            <div>
              <label
                htmlFor="irpf-rendimento-simpl"
                className="block text-sm font-medium text-foreground mb-1.5"
              >
                Rendimento Mensal (R$)
              </label>
              <div className="flex gap-2">
                <input
                  id="irpf-rendimento-simpl"
                  type="text"
                  value={rendimento}
                  onChange={(e) => setRendimento(e.target.value)}
                  placeholder="Ex: 5.000,00"
                  className="flex-1 px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring/30"
                  data-ocid="irpf.simplificada.rendimento.input"
                />
                <button
                  type="button"
                  onClick={calcular}
                  className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
                  data-ocid="irpf.simplificada.calcular.button"
                >
                  <Calculator className="w-4 h-4" /> Calcular
                </button>
              </div>
            </div>
            {resultado && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-muted/40 rounded-xl p-5 space-y-3"
              >
                <h4 className="font-semibold text-foreground">
                  Resultado - Declaracao Simplificada 2026
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    {
                      label: "Rendimento Anual",
                      val: formatarMoeda(resultado.rendimentoAnual),
                      cls: "text-foreground",
                    },
                    {
                      label: "Deducao Simplificada (20%)",
                      val: formatarMoeda(resultado.deducaoTotal),
                      cls: "text-success",
                    },
                    {
                      label: "Base de Calculo",
                      val: formatarMoeda(resultado.baseCalculo),
                      cls: "text-foreground",
                    },
                    {
                      label: "Faixa / Aliquota",
                      val: resultado.faixa,
                      cls: "text-warning",
                    },
                  ].map(({ label, val, cls }) => (
                    <div
                      key={label}
                      className="bg-card rounded-lg p-3 border border-border"
                    >
                      <div className="text-xs text-muted-foreground mb-1">
                        {label}
                      </div>
                      <div className={`text-lg font-bold ${cls}`}>{val}</div>
                    </div>
                  ))}
                  <div className="bg-card rounded-lg p-3 border border-border col-span-2">
                    <div className="text-xs text-muted-foreground mb-1">
                      Imposto Anual Devido
                    </div>
                    <div className="text-2xl font-bold text-danger">
                      {formatarMoeda(resultado.impostoDevido)}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      Aliquota efetiva: {resultado.aliquotaEfetiva.toFixed(2)}%
                      | Mensal: {formatarMoeda(resultado.impostoMensal)}
                    </div>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground p-3 bg-info-tint rounded-lg">
                  Tabela IRPF 2026 - Deducao simplificada limitada a R$
                  16.754,34/ano. DARF vence no ultimo dia util do mes seguinte.
                </div>
              </motion.div>
            )}
          </div>
        )}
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
                <p className="text-sm font-medium">N.I.N.A concluiu</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Declaracao de <strong>{aprovacao.nome}</strong> pronta — IR:{" "}
                  {formatarMoeda(aprovacao.imposto)}
                </p>
                <div className="flex gap-2 mt-3">
                  <button
                    type="button"
                    onClick={() => {
                      toast.success(
                        `Declaracao de ${aprovacao.nome} aprovada!`,
                      );
                      setAprovacao(null);
                    }}
                    className="flex-1 text-xs py-1.5 rounded-lg bg-success text-white font-medium hover:bg-success/90"
                  >
                    OK
                  </button>
                  <button
                    type="button"
                    onClick={() => setAprovacao(null)}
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

function CompletaPanel({ clientes }: { clientes: Cliente[] }) {
  const [selected, setSelected] = useState<bigint | null>(null);
  const [form, setForm] = useState({
    rendimento: "",
    dependentes: "0",
    saude: "",
    educacao: "",
    previdencia: "",
  });
  const [resultado, setResultado] = useState<ReturnType<
    typeof calcularIRPF
  > | null>(null);

  const irpfClientes = clientes
    .filter((c) => c.regimeTributario === "irpf" || c.tipoPessoa === "pf")
    .sort((a, b) => a.razaoSocial.localeCompare(b.razaoSocial));
  const parse = (s: string) =>
    Number.parseFloat(s.replace(/[^0-9,]/g, "").replace(",", ".")) || 0;

  const calcular = () => {
    const rend = parse(form.rendimento);
    const deps = Number.parseInt(form.dependentes) || 0;
    const saude = parse(form.saude);
    const educacao = parse(form.educacao);
    const prev = parse(form.previdencia);
    const deducaoTotal = deps * DEDUCAO_DEPENDENTE + saude + educacao + prev;
    setResultado(calcularIRPF(rend, deducaoTotal));
  };

  const completaFields = [
    {
      key: "rendimento",
      id: "irpf-completa-rendimento",
      label: "Rendimento Mensal (R$)",
      placeholder: "5.000,00",
    },
    {
      key: "dependentes",
      id: "irpf-completa-dependentes",
      label: "Nr. Dependentes",
      placeholder: "0",
    },
    {
      key: "saude",
      id: "irpf-completa-saude",
      label: "Gastos Saude/ano (R$)",
      placeholder: "0,00",
    },
    {
      key: "educacao",
      id: "irpf-completa-educacao",
      label: "Educacao/ano (max R$3.561,50)",
      placeholder: "0,00",
    },
    {
      key: "previdencia",
      id: "irpf-completa-prev",
      label: "Previdencia Privada PGBL/ano (R$)",
      placeholder: "0,00",
    },
  ];

  return (
    <div className="flex gap-5">
      <div className="w-64 bg-card border border-border rounded-xl overflow-hidden flex-shrink-0">
        <div className="px-4 py-3 border-b border-border bg-muted/40">
          <h3 className="font-semibold text-sm">Clientes IRPF</h3>
        </div>
        <div className="overflow-y-auto">
          {irpfClientes.map((c) => (
            <button
              type="button"
              key={c.id.toString()}
              onClick={() => setSelected(c.id)}
              className={`w-full px-4 py-3 text-left border-b border-border/40 hover:bg-muted/40 transition-colors ${
                selected === c.id ? "bg-info-tint border-l-2 border-l-info" : ""
              }`}
            >
              <div className="text-sm font-medium truncate">
                {c.razaoSocial}
              </div>
            </button>
          ))}
        </div>
      </div>
      <div className="flex-1">
        {!selected ? (
          <div className="flex items-center justify-center h-64 text-muted-foreground text-sm">
            Selecione um cliente
          </div>
        ) : (
          <div className="bg-card border border-border rounded-xl p-6 space-y-4">
            <h3 className="font-semibold">
              Declaracao Completa —{" "}
              {clientes.find((c) => c.id === selected)?.razaoSocial}
            </h3>
            <div className="grid grid-cols-2 gap-4">
              {completaFields.map(({ key, id, label, placeholder }) => (
                <div key={key}>
                  <label
                    htmlFor={id}
                    className="block text-sm font-medium mb-1.5"
                  >
                    {label}
                  </label>
                  <input
                    id={id}
                    type="text"
                    value={form[key as keyof typeof form]}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, [key]: e.target.value }))
                    }
                    placeholder={placeholder}
                    className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring/30"
                    data-ocid={`irpf.completa.${key}.input`}
                  />
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={calcular}
              data-ocid="irpf.completa.calcular.button"
              className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90"
            >
              <Calculator className="w-4 h-4" /> Calcular IR Completo
            </button>
            {resultado && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-muted/40 rounded-xl p-4 grid grid-cols-3 gap-3"
              >
                {[
                  {
                    label: "Rendimento Anual",
                    val: formatarMoeda(resultado.rendimentoAnual),
                    cls: "",
                  },
                  {
                    label: "Total Deducoes",
                    val: formatarMoeda(resultado.deducaoTotal),
                    cls: "text-success",
                  },
                  {
                    label: "Base de Calculo",
                    val: formatarMoeda(resultado.baseCalculo),
                    cls: "",
                  },
                  { label: "Faixa", val: resultado.faixa, cls: "text-warning" },
                  {
                    label: "Aliquota Efetiva",
                    val: `${resultado.aliquotaEfetiva.toFixed(2)}%`,
                    cls: "",
                  },
                  {
                    label: "Imposto Anual",
                    val: formatarMoeda(resultado.impostoDevido),
                    cls: "text-danger",
                  },
                ].map(({ label, val, cls }) => (
                  <div
                    key={label}
                    className="bg-card rounded-lg p-3 border border-border"
                  >
                    <div className="text-xs text-muted-foreground mb-1">
                      {label}
                    </div>
                    <div
                      className={`text-base font-bold ${cls || "text-foreground"}`}
                    >
                      {val}
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function CarneLeaoPanel({ clientes: _clientes }: { clientes: Cliente[] }) {
  const [mes, setMes] = useState("2026-03");
  const [rendimento, setRendimento] = useState("");
  const [resultado, setResultado] = useState<ReturnType<
    typeof calcularIRPF
  > | null>(null);

  const calcular = () => {
    const val = Number.parseFloat(
      rendimento.replace(/[^0-9,]/g, "").replace(",", "."),
    );
    if (Number.isNaN(val)) return;
    setResultado(calcularIRPF(val, 0));
  };

  return (
    <div className="bg-card border border-border rounded-xl p-6 max-w-lg space-y-5">
      <div>
        <h3 className="font-semibold mb-1">Carne-Leao 2026</h3>
        <p className="text-sm text-muted-foreground">
          Para autonomos (medicos, advogados, profissionais liberais)
        </p>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="irpf-cl-mes"
            className="block text-sm font-medium mb-1.5"
          >
            Mes de Competencia
          </label>
          <input
            id="irpf-cl-mes"
            type="month"
            value={mes}
            onChange={(e) => setMes(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring/30"
            data-ocid="irpf.carneleao.mes.input"
          />
        </div>
        <div>
          <label
            htmlFor="irpf-cl-rend"
            className="block text-sm font-medium mb-1.5"
          >
            Rendimento do Mes (R$)
          </label>
          <input
            id="irpf-cl-rend"
            type="text"
            value={rendimento}
            onChange={(e) => setRendimento(e.target.value)}
            placeholder="0,00"
            className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring/30"
            data-ocid="irpf.carneleao.rendimento.input"
          />
        </div>
      </div>
      <button
        type="button"
        onClick={calcular}
        data-ocid="irpf.carneleao.calcular.button"
        className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90"
      >
        <Calculator className="w-4 h-4" /> Calcular DARF
      </button>
      {resultado && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-info-tint border border-info/20 rounded-xl p-4 space-y-2"
        >
          <div className="font-semibold text-sm">DARF Carne-Leao - {mes}</div>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <span className="text-muted-foreground">Rendimento:</span>
            <span className="font-medium">
              {formatarMoeda(resultado.rendimentoAnual / 12)}
            </span>
            <span className="text-muted-foreground">Faixa:</span>
            <span className="font-medium text-warning">{resultado.faixa}</span>
            <span className="text-muted-foreground">DARF Mensal:</span>
            <span className="font-bold text-danger">
              {formatarMoeda(resultado.impostoMensal)}
            </span>
          </div>
          <div className="text-xs text-muted-foreground mt-2">
            Codigo DARF: 0190 | Vencimento: ultimo dia util do mes seguinte
          </div>
        </motion.div>
      )}
    </div>
  );
}

function RelatorioAnualPanel({ clientes }: { clientes: Cliente[] }) {
  const irpfClientes = clientes
    .filter((c) => c.regimeTributario === "irpf" || c.tipoPessoa === "pf")
    .sort((a, b) => a.razaoSocial.localeCompare(b.razaoSocial));

  const dados = irpfClientes.map((c) => {
    const rm = Number(c.faturamentoMesAtual) / 100;
    const deducao = calcularDeducaoSimplificada(rm);
    const res = calcularIRPF(rm, deducao);
    return { cliente: c, res };
  });

  const totalIR = dados.reduce((acc, d) => acc + d.res.impostoDevido, 0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        {[
          {
            label: "Total Clientes PF",
            val: irpfClientes.length.toString(),
            cls: "text-foreground",
          },
          {
            label: "Total IR Anual (estimado)",
            val: formatarMoeda(totalIR),
            cls: "text-danger",
          },
          {
            label: "Media por Cliente",
            val: formatarMoeda(
              irpfClientes.length > 0 ? totalIR / irpfClientes.length : 0,
            ),
            cls: "text-warning",
          },
        ].map(({ label, val, cls }) => (
          <div
            key={label}
            className="bg-card border border-border rounded-xl p-4"
          >
            <div className="text-xs text-muted-foreground mb-1">{label}</div>
            <div className={`text-xl font-bold ${cls}`}>{val}</div>
          </div>
        ))}
      </div>
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="px-5 py-3 border-b border-border bg-muted/40 flex items-center justify-between">
          <h3 className="font-semibold">Relatorio Anual IRPF 2026</h3>
          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded border border-border hover:bg-muted"
          >
            <Printer className="w-3 h-3" /> Imprimir
          </button>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              {[
                "Cliente",
                "Rendimento/mes",
                "Aliquota Efetiva",
                "IR Anual",
                "Faixa",
              ].map((h) => (
                <th
                  key={h}
                  className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {dados.map(({ cliente, res }) => (
              <tr
                key={cliente.id.toString()}
                className="border-b border-border/40 hover:bg-muted/20 transition-colors"
              >
                <td className="px-4 py-3 text-sm font-medium">
                  {cliente.razaoSocial}
                </td>
                <td className="px-4 py-3 text-sm">
                  {formatarMoeda(Number(cliente.faturamentoMesAtual) / 100)}
                </td>
                <td className="px-4 py-3 text-sm text-warning">
                  {res.aliquotaEfetiva.toFixed(2)}%
                </td>
                <td className="px-4 py-3 text-sm font-bold text-danger">
                  {formatarMoeda(res.impostoDevido)}
                </td>
                <td className="px-4 py-3">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-muted border border-border">
                    {res.faixa}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AutoPanel({ clientes }: { clientes: Cliente[] }) {
  const irpfClientes = clientes
    .filter((c) => c.regimeTributario === "irpf" || c.tipoPessoa === "pf")
    .sort((a, b) => a.razaoSocial.localeCompare(b.razaoSocial));

  const [processando, setProcessando] = useState(false);
  const [progresso, setProgresso] = useState(0);
  const [log, setLog] = useState<string[]>([]);
  const [concluido, setConcluido] = useState(false);

  const processarTodos = async () => {
    setProcessando(true);
    setProgresso(0);
    setLog([]);
    setConcluido(false);
    for (let i = 0; i < irpfClientes.length; i++) {
      const c = irpfClientes[i];
      const rm = Number(c.faturamentoMesAtual) / 100;
      const deducao = calcularDeducaoSimplificada(rm);
      const res = calcularIRPF(rm, deducao);
      await new Promise((r) => setTimeout(r, 800));
      setProgresso(Math.round(((i + 1) / irpfClientes.length) * 100));
      setLog((prev) => [
        ...prev,
        `✅ ${c.razaoSocial} — IR anual: ${formatarMoeda(res.impostoDevido)} (${res.faixa})`,
      ]);
    }
    setProcessando(false);
    setConcluido(true);
    toast.success(`${irpfClientes.length} declaracoes processadas pela Daial`);
  };

  return (
    <div className="space-y-4">
      <div className="bg-card border border-border rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold">Modo Automático — N.I.N.A</h3>
            <p className="text-sm text-muted-foreground">
              {irpfClientes.length} clientes PF serão processados em ordem
              alfabética
            </p>
          </div>
          <button
            type="button"
            onClick={processarTodos}
            disabled={processando}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 disabled:opacity-60"
          >
            {processando ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Zap className="w-4 h-4" />
            )}
            {processando ? `Processando ${progresso}%` : "Processar Todos"}
          </button>
        </div>
        {(processando || concluido) && (
          <div className="space-y-2">
            <Progress value={progresso} className="h-2" />
            <div className="font-mono text-xs space-y-1 max-h-48 overflow-y-auto bg-background rounded-lg p-3 border border-border">
              {log.map((l, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: log entries
                <div key={`irpf-log-${i}`}>{l}</div>
              ))}
              {!processando && concluido && (
                <div className="text-success font-semibold mt-1">
                  ✅ Todos os clientes processados!
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function IRPFPage() {
  const { data: clientesBackend, isLoading } = useListarClientes();
  const clientes =
    clientesBackend && clientesBackend.length > 0
      ? clientesBackend
      : sampleClientes;
  const [modo, setModo] = useState<Modo>("manual");

  return (
    <div className="p-6 space-y-4 animate-fade-in bg-background min-h-full">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-info-tint flex items-center justify-center">
            <FileText className="w-5 h-5 text-info" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">
              Imposto de Renda - Pessoa Fisica
            </h1>
            <p className="text-sm text-muted-foreground">
              Calculos e declaracoes IRPF 2026
            </p>
          </div>
        </div>
        <ModoSelector modo={modo} setModo={setModo} />
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: skeleton
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : (
        <Tabs defaultValue="simplificada" data-ocid="irpf.tab">
          <TabsList className="mb-5">
            <TabsTrigger value="simplificada" data-ocid="irpf.simplificada.tab">
              Declaracao Simplificada
            </TabsTrigger>
            <TabsTrigger value="completa" data-ocid="irpf.completa.tab">
              Declaracao Completa
            </TabsTrigger>
            <TabsTrigger value="carneleao" data-ocid="irpf.carneleao.tab">
              Carne-Leao
            </TabsTrigger>
            <TabsTrigger value="relatorio">Relatorio Anual</TabsTrigger>
            {modo === "auto" && (
              <TabsTrigger value="auto">Modo Auto</TabsTrigger>
            )}
          </TabsList>
          <TabsContent value="simplificada">
            <SimplificadaPanel clientes={clientes} modo={modo} />
          </TabsContent>
          <TabsContent value="completa">
            <CompletaPanel clientes={clientes} />
          </TabsContent>
          <TabsContent value="carneleao">
            <CarneLeaoPanel clientes={clientes} />
          </TabsContent>
          <TabsContent value="relatorio">
            <RelatorioAnualPanel clientes={clientes} />
          </TabsContent>
          <TabsContent value="auto">
            <AutoPanel clientes={clientes} />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
