import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Building2,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Loader2,
  Printer,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { sampleClientes } from "../data/sampleData";
import { useListarClientes } from "../hooks/useQueries";
import type { Cliente } from "../types/domain";
import { calcularDAS, formatarMoeda } from "../utils/calculos";

type Modo = "manual" | "semiAuto" | "auto";
type Anexo = "I" | "II" | "III" | "IV" | "V" | "VI";

const ANEXOS_INFO: Record<
  Anexo,
  {
    nome: string;
    descricao: string;
    faixas: { limite: number; aliquota: number; parcela: number }[];
  }
> = {
  I: {
    nome: "Anexo I",
    descricao: "Comércio",
    faixas: [
      { limite: 180000, aliquota: 4.0, parcela: 0 },
      { limite: 360000, aliquota: 7.3, parcela: 5940 },
      { limite: 720000, aliquota: 9.5, parcela: 13860 },
      { limite: 1800000, aliquota: 10.7, parcela: 22500 },
      { limite: 3600000, aliquota: 14.3, parcela: 87300 },
      { limite: 4800000, aliquota: 19.0, parcela: 378000 },
    ],
  },
  II: {
    nome: "Anexo II",
    descricao: "Indústria",
    faixas: [
      { limite: 180000, aliquota: 4.5, parcela: 0 },
      { limite: 360000, aliquota: 7.8, parcela: 5940 },
      { limite: 720000, aliquota: 10.0, parcela: 13860 },
      { limite: 1800000, aliquota: 11.2, parcela: 22500 },
      { limite: 3600000, aliquota: 14.7, parcela: 85500 },
      { limite: 4800000, aliquota: 30.0, parcela: 720000 },
    ],
  },
  III: {
    nome: "Anexo III",
    descricao: "Serviços (ISS)",
    faixas: [
      { limite: 180000, aliquota: 6.0, parcela: 0 },
      { limite: 360000, aliquota: 11.2, parcela: 9360 },
      { limite: 720000, aliquota: 13.5, parcela: 17640 },
      { limite: 1800000, aliquota: 16.0, parcela: 35640 },
      { limite: 3600000, aliquota: 21.0, parcela: 125640 },
      { limite: 4800000, aliquota: 33.0, parcela: 648000 },
    ],
  },
  IV: {
    nome: "Anexo IV",
    descricao: "Serviços (construção)",
    faixas: [
      { limite: 180000, aliquota: 4.5, parcela: 0 },
      { limite: 360000, aliquota: 9.0, parcela: 8100 },
      { limite: 720000, aliquota: 10.2, parcela: 12420 },
      { limite: 1800000, aliquota: 14.0, parcela: 39780 },
      { limite: 3600000, aliquota: 22.0, parcela: 183780 },
      { limite: 4800000, aliquota: 33.0, parcela: 828000 },
    ],
  },
  V: {
    nome: "Anexo V",
    descricao: "Serviços intelectuais",
    faixas: [
      { limite: 180000, aliquota: 15.5, parcela: 0 },
      { limite: 360000, aliquota: 18.0, parcela: 4500 },
      { limite: 720000, aliquota: 19.5, parcela: 9900 },
      { limite: 1800000, aliquota: 20.5, parcela: 17100 },
      { limite: 3600000, aliquota: 23.0, parcela: 62100 },
      { limite: 4800000, aliquota: 30.5, parcela: 540000 },
    ],
  },
  VI: {
    nome: "Anexo VI",
    descricao: "Serviços medicina/advocacia",
    faixas: [
      { limite: 180000, aliquota: 16.93, parcela: 0 },
      { limite: 360000, aliquota: 17.72, parcela: 1422 },
      { limite: 720000, aliquota: 18.43, parcela: 4683.6 },
      { limite: 1800000, aliquota: 18.77, parcela: 6829.2 },
      { limite: 3600000, aliquota: 19.04, parcela: 10115.4 },
      { limite: 4800000, aliquota: 19.94, parcela: 13350.6 },
    ],
  },
};

function calcularDASDetalhado(rbt12: number, receitaMes: number, anexo: Anexo) {
  const info = ANEXOS_INFO[anexo];
  const faixa =
    info.faixas.find((f) => rbt12 <= f.limite) ??
    info.faixas[info.faixas.length - 1];
  const aliquotaNominal = faixa.aliquota / 100;
  const parcela = faixa.parcela;
  const aliquotaEfetiva =
    rbt12 > 0 ? (rbt12 * aliquotaNominal - parcela) / rbt12 : 0;
  const valorDAS = receitaMes * Math.max(0, aliquotaEfetiva);
  const faixaIdx = info.faixas.indexOf(faixa) + 1;
  return {
    valorDAS,
    aliquotaEfetiva: aliquotaEfetiva * 100,
    aliquotaNominal: faixa.aliquota,
    faixa: `${faixaIdx}ª faixa`,
    parcela,
  };
}

interface AprovacaoPendente {
  clienteId: string;
  nome: string;
  valorDAS: number;
}

function ModoSelector({
  modo,
  setModo,
}: { modo: Modo; setModo: (m: Modo) => void }) {
  const opts: { key: Modo; label: string; desc: string }[] = [
    { key: "manual", label: "Manual", desc: "Você preenche" },
    {
      key: "semiAuto",
      label: "Semi-Auto",
      desc: "IA prepara, você aprova",
    },
    { key: "auto", label: "Automático", desc: "IA executa" },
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

function DASMensalPanel({
  clientes,
  modo,
}: { clientes: Cliente[]; modo: Modo }) {
  const simplesClientes = clientes
    .filter(
      (c) =>
        c.regimeTributario === "simplesNacional" ||
        c.regimeTributario === "mei",
    )
    .sort((a, b) => a.razaoSocial.localeCompare(b.razaoSocial));

  const [selected, setSelected] = useState<bigint | null>(null);
  const [anexo, setAnexo] = useState<Anexo>("I");
  const [receitaMes, setReceitaMes] = useState("");
  const [rbt12, setRbt12] = useState("");
  const [resultado, setResultado] = useState<ReturnType<
    typeof calcularDASDetalhado
  > | null>(null);
  const [aprovacao, setAprovacao] = useState<AprovacaoPendente | null>(null);
  const [preparing, setPreparing] = useState(false);

  const parse = (s: string) =>
    Number.parseFloat(s.replace(/[^0-9,]/g, "").replace(",", ".")) || 0;

  const calcular = () => {
    const rm = parse(receitaMes);
    const r12 = parse(rbt12);
    if (!rm || !r12) {
      toast.error("Preencha os campos de receita");
      return;
    }
    setResultado(calcularDASDetalhado(r12, rm, anexo));
  };

  const daialPreparar = () => {
    if (!selected) {
      toast.error("Selecione um cliente");
      return;
    }
    const c = simplesClientes.find((x) => x.id === selected);
    if (!c) return;
    setPreparing(true);
    const rm = Number(c.faturamentoMesAtual) / 100;
    const r12 = Number(c.faturamentoAnoAtual) / 100;
    setTimeout(() => {
      const res = calcularDASDetalhado(r12, rm, anexo);
      setResultado(res);
      setPreparing(false);
      setAprovacao({
        clienteId: c.id.toString(),
        nome: c.razaoSocial,
        valorDAS: res.valorDAS,
      });
    }, 1600);
  };

  return (
    <div className="flex gap-5">
      {/* Lista de clientes */}
      <div className="w-64 flex-shrink-0 bg-card border border-border rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-border bg-muted/40">
          <h3 className="font-semibold text-sm">Clientes Simples/MEI</h3>
          <p className="text-xs text-muted-foreground">
            {simplesClientes.length} empresas
          </p>
        </div>
        <div className="overflow-y-auto max-h-96">
          {simplesClientes.map((c) => (
            <button
              type="button"
              key={c.id.toString()}
              onClick={() => {
                setSelected(c.id);
                setResultado(null);
              }}
              className={`w-full px-4 py-3 text-left border-b border-border/40 hover:bg-muted/30 transition-colors ${
                selected === c.id ? "bg-info/10 border-l-2 border-l-info" : ""
              }`}
            >
              <div className="text-sm font-medium truncate">
                {c.razaoSocial}
              </div>
              <div className="text-xs text-muted-foreground">
                {c.regimeTributario === "mei" ? "MEI" : "Simples Nacional"}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Formulário */}
      <div className="flex-1">
        {!selected ? (
          <div className="flex items-center justify-center h-64 text-muted-foreground text-sm">
            Selecione um cliente para calcular o DAS
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-card border border-border rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">
                  {simplesClientes.find((c) => c.id === selected)?.razaoSocial}
                </h3>
                {modo !== "manual" && (
                  <button
                    type="button"
                    onClick={daialPreparar}
                    disabled={preparing}
                    className="flex items-center gap-2 px-3 py-1.5 text-xs rounded-lg bg-violet-100 text-violet-700 border border-violet-200 hover:bg-violet-200 transition-colors disabled:opacity-60"
                  >
                    {preparing ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Zap className="w-3 h-3" />
                    )}
                    {preparing ? "IA preparando..." : "IA Preparar"}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="sn-receita-mes"
                    className="block text-sm font-medium mb-1.5"
                  >
                    Receita do Mês (R$)
                  </label>
                  <input
                    id="sn-receita-mes"
                    type="text"
                    value={receitaMes}
                    onChange={(e) => setReceitaMes(e.target.value)}
                    placeholder="Ex: 25.000,00"
                    className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring/30"
                  />
                </div>
                <div>
                  <label
                    htmlFor="sn-rbt12"
                    className="block text-sm font-medium mb-1.5"
                  >
                    Receita Bruta 12 Meses (R$)
                  </label>
                  <input
                    id="sn-rbt12"
                    type="text"
                    value={rbt12}
                    onChange={(e) => setRbt12(e.target.value)}
                    placeholder="Ex: 280.000,00"
                    className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring/30"
                  />
                </div>
              </div>

              <div>
                <span className="block text-sm font-medium mb-2">
                  Anexo do Simples Nacional
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(Object.keys(ANEXOS_INFO) as Anexo[]).map((a) => (
                    <button
                      type="button"
                      key={a}
                      onClick={() => setAnexo(a)}
                      className={`px-3 py-2 text-xs rounded-lg border transition-colors text-left ${
                        anexo === a
                          ? "bg-primary text-primary-foreground border-primary"
                          : "border-border hover:bg-muted"
                      }`}
                    >
                      <div className="font-semibold">{ANEXOS_INFO[a].nome}</div>
                      <div
                        className={
                          anexo === a ? "opacity-80" : "text-muted-foreground"
                        }
                      >
                        {ANEXOS_INFO[a].descricao}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {modo === "manual" && (
                <button
                  type="button"
                  onClick={calcular}
                  className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90"
                >
                  Calcular DAS
                </button>
              )}
            </div>

            {resultado && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-card border border-border rounded-xl p-5"
              >
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-semibold">
                    Resultado — DAS{" "}
                    {new Date().toLocaleString("default", {
                      month: "long",
                      year: "numeric",
                    })}
                  </h4>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-border hover:bg-muted"
                  >
                    <Printer className="w-3 h-3" /> Gerar PDF
                  </button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    {
                      label: "Alíquota Nominal",
                      val: `${resultado.aliquotaNominal.toFixed(2)}%`,
                      cls: "text-foreground",
                    },
                    {
                      label: "Alíquota Efetiva",
                      val: `${resultado.aliquotaEfetiva.toFixed(2)}%`,
                      cls: "text-warning",
                    },
                    { label: "Faixa", val: resultado.faixa, cls: "text-info" },
                    {
                      label: "Valor DAS",
                      val: formatarMoeda(resultado.valorDAS),
                      cls: "text-success font-bold text-lg",
                    },
                  ].map(({ label, val, cls }) => (
                    <div
                      key={label}
                      className="bg-muted/40 rounded-lg p-3 border border-border"
                    >
                      <div className="text-xs text-muted-foreground mb-1">
                        {label}
                      </div>
                      <div className={cls}>{val}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-3 p-3 bg-info/5 border border-info/20 rounded-lg text-xs text-muted-foreground">
                  Código DAS: 0101 | Vencimento: dia 20 do mês seguinte |{" "}
                  {ANEXOS_INFO[anexo].descricao}
                </div>
              </motion.div>
            )}
          </div>
        )}
      </div>

      {/* Aprovação Semi-Auto */}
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
                <p className="text-sm font-medium">IA concluiu</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  DAS de <strong>{aprovacao.nome}</strong> pronto —{" "}
                  {formatarMoeda(aprovacao.valorDAS)}
                </p>
                <div className="flex gap-2 mt-3">
                  <button
                    type="button"
                    onClick={() => {
                      toast.success(`DAS de ${aprovacao.nome} aprovado!`);
                      setAprovacao(null);
                    }}
                    className="flex-1 text-xs py-1.5 rounded-lg bg-success text-white font-medium hover:bg-success/90"
                  >
                    OK
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAprovacao(null);
                    }}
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

function AnexosPanel() {
  const [selectedAnexo, setSelectedAnexo] = useState<Anexo>("I");
  const info = ANEXOS_INFO[selectedAnexo];
  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {(Object.keys(ANEXOS_INFO) as Anexo[]).map((a) => (
          <button
            type="button"
            key={a}
            onClick={() => setSelectedAnexo(a)}
            className={`px-4 py-2 rounded-lg text-sm border transition-colors ${
              selectedAnexo === a
                ? "bg-primary text-primary-foreground border-primary"
                : "border-border hover:bg-muted"
            }`}
          >
            {a}
          </button>
        ))}
      </div>
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="px-5 py-3 border-b border-border bg-muted/40">
          <h3 className="font-semibold">
            {info.nome} — {info.descricao}
          </h3>
          <p className="text-xs text-muted-foreground">
            Limite anual do Simples Nacional: R$ 4.800.000
          </p>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-border text-xs">
              {[
                "Faixa",
                "Receita Bruta Anual",
                "Alíquota Nominal",
                "Parcela Dedutível",
                "Alíquota Efetiva*",
              ].map((h) => (
                <th
                  key={h}
                  className="px-4 py-3 text-left font-semibold text-muted-foreground"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {info.faixas.map((f, i) => {
              const limiteAnterior = i > 0 ? info.faixas[i - 1].limite : 0;
              const midPoint = (limiteAnterior + f.limite) / 2;
              const alqEfetiva =
                midPoint > 0
                  ? ((midPoint * (f.aliquota / 100) - f.parcela) / midPoint) *
                    100
                  : 0;
              return (
                <tr
                  key={f.limite}
                  className="border-b border-border/40 hover:bg-muted/20 transition-colors"
                >
                  <td className="px-4 py-3 text-sm font-medium">{i + 1}ª</td>
                  <td className="px-4 py-3 text-sm">
                    {i === 0 ? "Até " : "De "}
                    {i > 0 && <>{formatarMoeda(limiteAnterior)} até </>}
                    <span className="font-medium">
                      {formatarMoeda(f.limite)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm font-bold text-warning">
                      {f.aliquota.toFixed(2)}%
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-success">
                    {formatarMoeda(f.parcela)}
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm font-semibold text-primary">
                      {Math.max(0, alqEfetiva).toFixed(2)}%
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="px-5 py-3 border-t border-border bg-muted/20">
          <p className="text-xs text-muted-foreground">
            * Alíquota efetiva estimada pelo ponto médio da faixa. Fórmula:
            (RBT12 × alíquota nominal - parcela dedutível) / RBT12
          </p>
        </div>
      </div>
    </div>
  );
}

function LotePanel({
  clientes,
  modo: _modo,
}: { clientes: Cliente[]; modo: Modo }) {
  const simplesClientes = clientes
    .filter(
      (c) =>
        c.regimeTributario === "simplesNacional" ||
        c.regimeTributario === "mei",
    )
    .sort((a, b) => a.razaoSocial.localeCompare(b.razaoSocial));

  const [selecionados, setSelecionados] = useState<Set<string>>(new Set());
  const [processando, setProcessando] = useState(false);
  const [progresso, setProgresso] = useState(0);
  const [log, setLog] = useState<string[]>([]);
  const [concluidos, setConcluidos] = useState<Set<string>>(new Set());
  const logRef = useRef<HTMLDivElement>(null);

  const toggleSel = (id: string) => {
    setSelecionados((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selecionarTodos = () => {
    if (selecionados.size === simplesClientes.length)
      setSelecionados(new Set());
    else setSelecionados(new Set(simplesClientes.map((c) => c.id.toString())));
  };

  const processarLote = async () => {
    const lista = simplesClientes
      .filter((c) => selecionados.has(c.id.toString()))
      .sort((a, b) => a.razaoSocial.localeCompare(b.razaoSocial));
    if (lista.length === 0) {
      toast.error("Selecione ao menos um cliente");
      return;
    }
    setProcessando(true);
    setProgresso(0);
    setLog([]);
    setConcluidos(new Set());
    for (let i = 0; i < lista.length; i++) {
      const c = lista[i];
      const rm = Number(c.faturamentoMesAtual) / 100;
      const r12 = Number(c.faturamentoAnoAtual) / 100;
      const res = calcularDAS(r12, rm, "I");
      await new Promise((r) => setTimeout(r, 800));
      setConcluidos((prev) => new Set(prev).add(c.id.toString()));
      setProgresso(Math.round(((i + 1) / lista.length) * 100));
      setLog((prev) => [
        ...prev,
        `✅ ${c.razaoSocial} — DAS: ${formatarMoeda(res.valorDAS)}`,
      ]);
      if (logRef.current)
        logRef.current.scrollTop = logRef.current.scrollHeight;
    }
    setProcessando(false);
    toast.success(`Lote concluído: ${lista.length} clientes processados`);
  };

  return (
    <div className="grid grid-cols-2 gap-5">
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-border bg-muted/40 flex items-center justify-between">
          <h3 className="font-semibold text-sm">
            {simplesClientes.length} clientes
          </h3>
          <button
            type="button"
            onClick={selecionarTodos}
            className="text-xs text-primary hover:underline"
          >
            {selecionados.size === simplesClientes.length
              ? "Desmarcar todos"
              : "Selecionar todos"}
          </button>
        </div>
        <div className="divide-y divide-border">
          {simplesClientes.map((c) => (
            <label
              key={c.id.toString()}
              className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-muted/20"
            >
              <input
                type="checkbox"
                checked={selecionados.has(c.id.toString())}
                onChange={() => toggleSel(c.id.toString())}
                className="w-4 h-4 accent-primary"
              />
              <div className="flex-1">
                <div className="text-sm font-medium flex items-center gap-2">
                  {c.razaoSocial}
                  {concluidos.has(c.id.toString()) && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-success" />
                  )}
                </div>
                <div className="text-xs text-muted-foreground">
                  {c.regimeTributario === "mei" ? "MEI" : "Simples Nacional"}
                </div>
              </div>
            </label>
          ))}
        </div>
        <div className="px-4 py-3 border-t border-border">
          <button
            type="button"
            onClick={processarLote}
            disabled={processando || selecionados.size === 0}
            className="w-full flex items-center justify-center gap-2 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 disabled:opacity-50"
          >
            {processando ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Zap className="w-4 h-4" />
            )}
            {processando
              ? `Processando... ${progresso}%`
              : `Processar ${selecionados.size} cliente(s)`}
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {processando && (
          <div className="bg-card border border-border rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">Progresso</span>
              <span className="text-muted-foreground">{progresso}%</span>
            </div>
            <Progress value={progresso} className="h-2" />
          </div>
        )}
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-border bg-muted/40">
            <h3 className="font-semibold text-sm">Log de Atividades</h3>
          </div>
          <div
            ref={logRef}
            className="p-4 font-mono text-xs space-y-1 h-64 overflow-y-auto bg-background"
          >
            {log.length === 0 ? (
              <span className="text-muted-foreground">
                Aguardando processamento...
              </span>
            ) : (
              log.map((l, i) => (
                <div key={`log-${i}-${l.slice(0, 10)}`}>{l}</div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function HistoricoPanel() {
  const historico = [
    {
      cliente: "Padaria Central Ltda",
      mes: "Mar/2026",
      das: 4280.5,
      status: "pago",
    },
    {
      cliente: "Posto Gasolina Alfa",
      mes: "Mar/2026",
      das: 2960.0,
      status: "pago",
    },
    {
      cliente: "TechSolutions LTDA",
      mes: "Mar/2026",
      das: 1680.0,
      status: "pendente",
    },
    {
      cliente: "Padaria Central Ltda",
      mes: "Fev/2026",
      das: 4100.0,
      status: "pago",
    },
    {
      cliente: "Posto Gasolina Alfa",
      mes: "Fev/2026",
      das: 2800.0,
      status: "pago",
    },
  ];
  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden">
      <div className="px-5 py-3 border-b border-border bg-muted/40">
        <h3 className="font-semibold">Histórico de DAS Gerados</h3>
      </div>
      <table className="w-full">
        <thead>
          <tr className="border-b border-border">
            {["Cliente", "Competência", "Valor DAS", "Status", "Ações"].map(
              (h) => (
                <th
                  key={h}
                  className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide"
                >
                  {h}
                </th>
              ),
            )}
          </tr>
        </thead>
        <tbody>
          {historico.map((h) => (
            <tr
              key={`hist-${h.cliente}-${h.mes}`}
              className="border-b border-border/40 hover:bg-muted/20"
            >
              <td className="px-4 py-3 text-sm">{h.cliente}</td>
              <td className="px-4 py-3 text-sm text-muted-foreground">
                {h.mes}
              </td>
              <td className="px-4 py-3 text-sm font-semibold">
                {formatarMoeda(h.das)}
              </td>
              <td className="px-4 py-3">
                <span
                  className={`text-xs px-2 py-0.5 rounded-full border font-medium ${
                    h.status === "pago"
                      ? "bg-success/10 text-success border-success/20"
                      : "bg-warning/10 text-warning border-warning/20"
                  }`}
                >
                  {h.status === "pago" ? "✓ Pago" : "Pendente"}
                </span>
              </td>
              <td className="px-4 py-3">
                <button
                  type="button"
                  className="text-xs text-primary hover:underline flex items-center gap-1"
                >
                  <Printer className="w-3 h-3" /> PDF
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function SimplesNacionalPage() {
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
          <div className="w-9 h-9 rounded-lg bg-emerald-50 flex items-center justify-center">
            <Building2 className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">
              Simples Nacional
            </h1>
            <p className="text-sm text-muted-foreground">
              DAS, Anexos I-VI, processamento em lote — 2026
            </p>
          </div>
        </div>
        <ModoSelector modo={modo} setModo={setModo} />
      </div>

      <Tabs defaultValue="das">
        <TabsList className="mb-5">
          <TabsTrigger value="das">DAS Mensal</TabsTrigger>
          <TabsTrigger value="anexos">Tabela de Anexos</TabsTrigger>
          <TabsTrigger value="lote">Processamento em Lote</TabsTrigger>
          <TabsTrigger value="historico">Histórico</TabsTrigger>
        </TabsList>
        <TabsContent value="das">
          <DASMensalPanel clientes={clientes} modo={modo} />
        </TabsContent>
        <TabsContent value="anexos">
          <AnexosPanel />
        </TabsContent>
        <TabsContent value="lote">
          <LotePanel clientes={clientes} modo={modo} />
        </TabsContent>
        <TabsContent value="historico">
          <HistoricoPanel />
        </TabsContent>
      </Tabs>
    </div>
  );
}
