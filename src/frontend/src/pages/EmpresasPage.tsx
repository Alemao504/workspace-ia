import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Building2, Play, Printer, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { sampleClientes } from "../data/sampleData";
import { useListarClientes } from "../hooks/useQueries";
import type { Cliente } from "../types/domain";
import { calcularDAS, formatarMoeda } from "../utils/calculos";
import { formatarCNPJ } from "../utils/validacoes";

type ClienteStatus = "aguardando" | "pronto" | "finalizado";

function getClienteStatus(c: Cliente): ClienteStatus {
  if (c.status === "finalizado") return "finalizado";
  if (c.status === "prontoParaProcessar" || c.status === "emProcessamento")
    return "pronto";
  return "aguardando";
}

const statusConfig: Record<
  ClienteStatus,
  { label: string; icon: string; cls: string }
> = {
  aguardando: {
    label: "Aguardando docs",
    icon: "\u26aa",
    cls: "text-muted-foreground",
  },
  pronto: {
    label: "Pronto para processar",
    icon: "\ud83d\udfe1",
    cls: "text-warning",
  },
  finalizado: {
    label: "Finalizado",
    icon: "\ud83d\udfe2",
    cls: "text-success",
  },
};

interface ProcessResultado {
  clienteId: string;
  faturamento12m: number;
  receitaMes: number;
  resultado: ReturnType<typeof calcularDAS>;
}

function SimplesNacionalPanel({ clientes }: { clientes: Cliente[] }) {
  const simplesClientes = clientes.filter(
    (c) =>
      c.regimeTributario === "simplesNacional" || c.regimeTributario === "mei",
  );
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [resultados, setResultados] = useState<Map<string, ProcessResultado>>(
    new Map(),
  );
  const [processing, setProcessing] = useState<Set<string>>(new Set());

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const processCliente = (c: Cliente) => {
    const idStr = c.id.toString();
    setProcessing((prev) => new Set(prev).add(idStr));
    setTimeout(() => {
      const fat12m = Number(c.faturamentoAnoAtual) / 100;
      const receitaMes = Number(c.faturamentoMesAtual) / 100;
      const resultado = calcularDAS(fat12m, receitaMes, "I");
      setResultados((prev) =>
        new Map(prev).set(idStr, {
          clienteId: idStr,
          faturamento12m: fat12m,
          receitaMes,
          resultado,
        }),
      );
      setProcessing((prev) => {
        const next = new Set(prev);
        next.delete(idStr);
        return next;
      });
    }, 1200);
  };

  const processarLote = () => {
    for (const id of selected) {
      const c = simplesClientes.find((x) => x.id.toString() === id);
      if (c) processCliente(c);
    }
  };

  return (
    <div className="space-y-4">
      {selected.size > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-6 right-96 z-40 bg-primary text-primary-foreground rounded-xl px-5 py-3 shadow-modal flex items-center gap-3"
        >
          <span className="text-sm font-medium">
            {selected.size} cliente(s) selecionados
          </span>
          <button
            type="button"
            onClick={processarLote}
            data-ocid="empresas.executar_lote.button"
            className="flex items-center gap-1.5 text-sm font-semibold bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-lg transition-colors"
          >
            <Zap className="w-4 h-4" />
            Executar em Lote
          </button>
        </motion.div>
      )}

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-border bg-muted/40 flex items-center justify-between">
          <div>
            <h3 className="font-semibold">Simples Nacional - Clientes</h3>
            <p className="text-xs text-muted-foreground">
              {simplesClientes.length} empresas | Limite anual: R$ 4.800.000
            </p>
          </div>
          <span className="text-xs text-muted-foreground">
            Selecione multiplos para processar em lote
          </span>
        </div>
        <div className="divide-y divide-border">
          {simplesClientes.map((c, idx) => {
            const idStr = c.id.toString();
            const status = getClienteStatus(c);
            const resultado = resultados.get(idStr);
            const isProcessing = processing.has(idStr);
            const fat12m = Number(c.faturamentoAnoAtual) / 100;
            const limite = Number(c.limiteAnualRegime) / 100;
            const pct = limite > 0 ? Math.min((fat12m / limite) * 100, 100) : 0;

            return (
              <div
                key={idStr}
                data-ocid={`empresas.simples.item.${idx + 1}`}
                className="px-5 py-4 hover:bg-muted/20 transition-colors"
              >
                <div className="flex items-start gap-4">
                  <Checkbox
                    checked={selected.has(idStr)}
                    onCheckedChange={() => toggleSelect(idStr)}
                    data-ocid={`empresas.simples.checkbox.${idx + 1}`}
                    className="mt-1"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-sm">
                          {c.razaoSocial}
                        </div>
                        <div className="text-xs text-muted-foreground font-mono">
                          {c.cpfCnpj.__kind__ === "cnpj"
                            ? formatarCNPJ(c.cpfCnpj.cnpj ?? "")
                            : ""}
                          <span className="ml-2 text-purple">
                            {c.regimeTributario === "mei"
                              ? "MEI"
                              : "Simples Nacional"}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className={`text-[11px] font-medium ${statusConfig[status].cls}`}
                        >
                          {statusConfig[status].icon}{" "}
                          {statusConfig[status].label}
                        </span>
                        {status !== "finalizado" && (
                          <button
                            type="button"
                            onClick={() => processCliente(c)}
                            disabled={isProcessing}
                            data-ocid={`empresas.simples.ativar.${idx + 1}`}
                            className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-info-tint text-info border border-info/20 hover:bg-info hover:text-white transition-colors disabled:opacity-50"
                          >
                            {isProcessing ? (
                              <span className="animate-spin inline-block w-3 h-3 border-2 border-info/50 border-t-info rounded-full" />
                            ) : (
                              <Play className="w-3 h-3" />
                            )}
                            {isProcessing
                              ? "Calculando..."
                              : "Ativar processamento"}
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="mt-2">
                      <div className="flex justify-between text-xs text-muted-foreground mb-1">
                        <span>Faturamento anual: {formatarMoeda(fat12m)}</span>
                        <span
                          className={pct > 80 ? "text-danger font-medium" : ""}
                        >
                          {pct.toFixed(0)}% do limite
                        </span>
                      </div>
                      <Progress
                        value={pct}
                        className={`h-1.5 ${pct > 80 ? "[&>div]:bg-danger" : pct > 60 ? "[&>div]:bg-warning" : "[&>div]:bg-success"}`}
                      />
                    </div>
                    {resultado && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="mt-3 bg-success-tint border border-success/20 rounded-lg p-3"
                      >
                        <div className="grid grid-cols-4 gap-3 text-xs">
                          <div>
                            <span className="text-muted-foreground block">
                              Aliquota Efetiva
                            </span>
                            <span className="font-bold text-foreground">
                              {(
                                resultado.resultado.aliquotaEfetiva * 100
                              ).toFixed(2)}
                              %
                            </span>
                          </div>
                          <div>
                            <span className="text-muted-foreground block">
                              Faixa
                            </span>
                            <span className="font-bold text-foreground">
                              {resultado.resultado.faixa.split(" ")[0]}
                            </span>
                          </div>
                          <div>
                            <span className="text-muted-foreground block">
                              Receita do Mes
                            </span>
                            <span className="font-bold text-foreground">
                              {formatarMoeda(resultado.receitaMes)}
                            </span>
                          </div>
                          <div>
                            <span className="text-muted-foreground block">
                              DAS do Mes
                            </span>
                            <span className="font-bold text-success">
                              {formatarMoeda(resultado.resultado.valorDAS)}
                            </span>
                          </div>
                        </div>
                        <div className="flex justify-end mt-2">
                          <button
                            type="button"
                            onClick={() => window.print()}
                            data-ocid={`empresas.simples.pdf.${idx + 1}`}
                            className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-success text-white hover:bg-success/90 transition-colors"
                          >
                            <Printer className="w-3 h-3" />
                            Gerar PDF
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function LucroPresumidoPanel({ clientes }: { clientes: Cliente[] }) {
  const lpClientes = clientes.filter(
    (c) => c.regimeTributario === "lucroPresumido",
  );
  const [selected, setSelected] = useState<bigint | null>(null);
  const [atividade, setAtividade] = useState<"comercio" | "servico">(
    "comercio",
  );
  const [receita, setReceita] = useState("");
  const [resultado, setResultado] = useState<{
    irpj: number;
    csll: number;
    pis: number;
    cofins: number;
    total: number;
  } | null>(null);

  const calcular = () => {
    const val = Number.parseFloat(
      receita.replace(/[^0-9,]/g, "").replace(",", "."),
    );
    if (Number.isNaN(val)) return;
    const percentualPresuncao = atividade === "comercio" ? 0.08 : 0.32;
    const lucroPresumido = val * percentualPresuncao;
    const irpj =
      lucroPresumido * 0.15 + Math.max(0, lucroPresumido - 20000) * 0.1;
    const csll = lucroPresumido * 0.09;
    const pis = val * 0.0065;
    const cofins = val * 0.03;
    setResultado({
      irpj,
      csll,
      pis,
      cofins,
      total: irpj + csll + pis + cofins,
    });
  };

  return (
    <div className="flex gap-5">
      <div className="w-64 bg-card border border-border rounded-xl overflow-hidden flex-shrink-0">
        <div className="px-4 py-3 border-b border-border bg-muted/40">
          <h3 className="font-semibold text-sm">Clientes Lucro Presumido</h3>
          <p className="text-xs text-muted-foreground">
            {lpClientes.length} empresas
          </p>
        </div>
        {lpClientes.length === 0 ? (
          <div className="p-4 text-sm text-muted-foreground">
            Nenhum cliente em Lucro Presumido
          </div>
        ) : (
          lpClientes.map((c) => (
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
              <div className="text-xs text-muted-foreground">
                {c.cpfCnpj.__kind__ === "cnpj"
                  ? formatarCNPJ(c.cpfCnpj.cnpj ?? "")
                  : ""}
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
          <div className="bg-card border border-border rounded-xl p-6 space-y-4 max-w-lg">
            <h3 className="font-semibold">
              Lucro Presumido -{" "}
              {lpClientes.find((c) => c.id === selected)?.razaoSocial}
            </h3>
            <div className="space-y-3">
              <div>
                <span className="block text-sm font-medium mb-1.5">
                  Tipo de Atividade
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setAtividade("comercio")}
                    data-ocid="empresas.lp.comercio.button"
                    className={`flex-1 py-2 text-sm rounded-lg border transition-colors ${atividade === "comercio" ? "bg-info-tint border-info text-info font-medium" : "border-border hover:bg-muted"}`}
                  >
                    Comercio/Industria (8%)
                  </button>
                  <button
                    type="button"
                    onClick={() => setAtividade("servico")}
                    data-ocid="empresas.lp.servico.button"
                    className={`flex-1 py-2 text-sm rounded-lg border transition-colors ${atividade === "servico" ? "bg-info-tint border-info text-info font-medium" : "border-border hover:bg-muted"}`}
                  >
                    Servicos (32%)
                  </button>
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
                  placeholder="0,00"
                  className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring/30"
                  data-ocid="empresas.lp.receita.input"
                />
              </div>
              <button
                type="button"
                onClick={calcular}
                data-ocid="empresas.lp.calcular.button"
                className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90"
              >
                Calcular Impostos do Trimestre
              </button>
            </div>
            {resultado && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-muted/40 rounded-xl p-4 space-y-3"
              >
                <h4 className="font-semibold text-sm">
                  Resultado do Trimestre
                </h4>
                <div className="space-y-2">
                  {[
                    {
                      label: "IRPJ (15% + adicional 10%)",
                      val: resultado.irpj,
                    },
                    { label: "CSLL (9%)", val: resultado.csll },
                    { label: "PIS (0,65%)", val: resultado.pis },
                    { label: "COFINS (3%)", val: resultado.cofins },
                  ].map(({ label, val }) => (
                    <div key={label} className="flex justify-between text-sm">
                      <span className="text-muted-foreground">{label}</span>
                      <span className="font-medium">{formatarMoeda(val)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between font-bold text-sm pt-2 border-t border-border">
                    <span>Total do Trimestre</span>
                    <span className="text-danger">
                      {formatarMoeda(resultado.total)}
                    </span>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function EmpresasPage() {
  const { data: clientesBackend } = useListarClientes();
  const clientes =
    clientesBackend && clientesBackend.length > 0
      ? clientesBackend
      : sampleClientes;

  return (
    <div className="p-6 space-y-4 animate-fade-in">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-success-tint flex items-center justify-center">
          <Building2 className="w-5 h-5 text-success" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-foreground">
            Empresas - Pessoa Juridica
          </h1>
          <p className="text-sm text-muted-foreground">
            Simples Nacional, Lucro Presumido e MEI - 2026
          </p>
        </div>
      </div>
      <Tabs defaultValue="simples" data-ocid="empresas.tab">
        <TabsList className="mb-5">
          <TabsTrigger value="simples" data-ocid="empresas.simples.tab">
            Simples Nacional / MEI
          </TabsTrigger>
          <TabsTrigger value="lucropresumido" data-ocid="empresas.lp.tab">
            Lucro Presumido
          </TabsTrigger>
        </TabsList>
        <TabsContent value="simples">
          <SimplesNacionalPanel clientes={clientes} />
        </TabsContent>
        <TabsContent value="lucropresumido">
          <LucroPresumidoPanel clientes={clientes} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
