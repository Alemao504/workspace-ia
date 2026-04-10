import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  BookOpen,
  CheckCircle,
  Download,
  Loader2,
  Printer,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

type Modo = "manual" | "semiAuto" | "auto";

interface LancamentoContabil {
  id: string;
  data: string;
  historico: string;
  contaDebito: string;
  contaCredito: string;
  valor: number;
  cliente: string;
}

const LANCAMENTOS: LancamentoContabil[] = [
  {
    id: "1",
    data: "2026-04-01",
    historico: "Receita de serviços contábeis",
    contaDebito: "1.1.1.01 - Caixa",
    contaCredito: "3.1.1.01 - Receita Serviços",
    valor: 8500,
    cliente: "TechSolutions LTDA",
  },
  {
    id: "2",
    data: "2026-04-02",
    historico: "Pagamento de aluguel do escritório",
    contaDebito: "3.2.1.01 - Despesa Aluguel",
    contaCredito: "1.1.1.01 - Caixa",
    valor: 3200,
    cliente: "N.I.N.A Escritório",
  },
  {
    id: "3",
    data: "2026-04-03",
    historico: "Venda de mercadorias",
    contaDebito: "1.1.2.01 - Clientes",
    contaCredito: "3.1.1.02 - Receita Vendas",
    valor: 15400,
    cliente: "Posto Gasolina Alfa",
  },
  {
    id: "4",
    data: "2026-04-05",
    historico: "Pagamento de salários",
    contaDebito: "3.2.2.01 - Despesa Salários",
    contaCredito: "1.1.1.02 - Banco",
    valor: 22000,
    cliente: "Clínica Dental Sorriso",
  },
  {
    id: "5",
    data: "2026-04-07",
    historico: "Recebimento de duplicata",
    contaDebito: "1.1.1.02 - Banco",
    contaCredito: "1.1.2.01 - Clientes",
    valor: 12800,
    cliente: "Padaria Central",
  },
  {
    id: "6",
    data: "2026-04-10",
    historico: "Compra de material de escritório",
    contaDebito: "3.2.3.01 - Material Escritório",
    contaCredito: "1.1.1.01 - Caixa",
    valor: 450,
    cliente: "N.I.N.A Escritório",
  },
  {
    id: "7",
    data: "2026-04-12",
    historico: "Receita de consultoria fiscal",
    contaDebito: "1.1.2.01 - Clientes",
    contaCredito: "3.1.1.01 - Receita Serviços",
    valor: 5600,
    cliente: "Oficina do Paulo",
  },
  {
    id: "8",
    data: "2026-04-15",
    historico: "Pagamento de INSS patronal",
    contaDebito: "3.2.2.02 - Encargos Sociais",
    contaCredito: "2.1.1.03 - INSS a Recolher",
    valor: 4800,
    cliente: "TechSolutions LTDA",
  },
];

const CONTAS_RAZAO = [
  {
    conta: "1.1.1.01 - Caixa",
    saldoInicial: 50000,
    debitos: 8500 + 12800,
    creditos: 3200 + 450,
  },
  {
    conta: "1.1.1.02 - Banco",
    saldoInicial: 180000,
    debitos: 12800,
    creditos: 22000 + 4800,
  },
  {
    conta: "1.1.2.01 - Clientes",
    saldoInicial: 35000,
    debitos: 15400 + 5600,
    creditos: 12800,
  },
  {
    conta: "2.1.1.03 - INSS a Recolher",
    saldoInicial: 0,
    debitos: 0,
    creditos: 4800,
  },
  {
    conta: "3.1.1.01 - Receita Serviços",
    saldoInicial: 0,
    debitos: 0,
    creditos: 8500 + 5600,
  },
  {
    conta: "3.1.1.02 - Receita Vendas",
    saldoInicial: 0,
    debitos: 0,
    creditos: 15400,
  },
  {
    conta: "3.2.1.01 - Despesa Aluguel",
    saldoInicial: 0,
    debitos: 3200,
    creditos: 0,
  },
  {
    conta: "3.2.2.01 - Despesa Salários",
    saldoInicial: 0,
    debitos: 22000,
    creditos: 0,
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

function LivroRazao() {
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3">
        <p className="text-sm text-blue-700">
          Livro Razão: registro analítico de todas as movimentações por conta
          contábil, em ordem cronológica.
        </p>
      </div>
      {CONTAS_RAZAO.map((conta) => {
        const saldoFinal = conta.saldoInicial + conta.debitos - conta.creditos;
        return (
          <div
            key={conta.conta}
            className="bg-card border border-border rounded-xl overflow-hidden"
          >
            <div className="px-5 py-3 bg-muted/40 border-b border-border flex items-center justify-between">
              <h4 className="font-semibold text-sm">{conta.conta}</h4>
              <div className="flex items-center gap-4 text-xs">
                <span className="text-muted-foreground">
                  Saldo Anterior:{" "}
                  <strong>
                    {conta.saldoInicial.toLocaleString("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    })}
                  </strong>
                </span>
                <span
                  className={
                    saldoFinal >= 0
                      ? "text-green-600 font-bold"
                      : "text-red-600 font-bold"
                  }
                >
                  Saldo:{" "}
                  {saldoFinal.toLocaleString("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  })}
                </span>
              </div>
            </div>
            <div className="px-5 py-3 grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">
                  Débitos
                </p>
                <p className="font-semibold text-orange-600">
                  {conta.debitos.toLocaleString("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  })}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">
                  Créditos
                </p>
                <p className="font-semibold text-green-600">
                  {conta.creditos.toLocaleString("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  })}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function LivroDiario({ modo }: { modo: Modo }) {
  const [gerado, setGerado] = useState(false);
  const [gerando, setGerando] = useState(false);
  const [aprovacao, setAprovacao] = useState(false);

  const gerar = async () => {
    setGerando(true);
    await new Promise((r) => setTimeout(r, 1200));
    setGerando(false);
    if (modo === "semiAuto") {
      setAprovacao(true);
      return;
    }
    setGerado(true);
    toast.success("Livro Diário gerado!");
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {LANCAMENTOS.length} lançamentos no período
        </p>
        <div className="flex gap-2">
          {(modo === "semiAuto" || modo === "auto") && (
            <button
              type="button"
              onClick={gerar}
              disabled={gerando}
              className="flex items-center gap-2 px-3 py-1.5 text-xs rounded-lg bg-violet-100 text-violet-700 border border-violet-200 hover:bg-violet-200 disabled:opacity-60"
            >
              {gerando ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <Zap className="w-3 h-3" />
              )}
              N.I.N.A Gerar
            </button>
          )}
          {gerado && (
            <>
              <button
                type="button"
                onClick={() => toast.success("PDF gerado (simulado)")}
                className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-border hover:bg-muted"
              >
                <Download className="w-3 h-3" /> PDF
              </button>
              <button
                type="button"
                onClick={() => toast.success("Imprimindo (simulado)")}
                className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-border hover:bg-muted"
              >
                <Printer className="w-3 h-3" /> Imprimir
              </button>
            </>
          )}
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/40">
              {[
                "Data",
                "Histórico",
                "Cliente",
                "Conta Débito",
                "Conta Crédito",
                "Valor",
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
            {LANCAMENTOS.map((l, i) => (
              <tr
                key={l.id}
                className={`border-b border-border/40 transition-colors ${
                  gerado && i % 2 === 0 ? "bg-green-50/30" : "hover:bg-muted/20"
                }`}
              >
                <td className="px-4 py-3 text-xs text-muted-foreground">
                  {new Date(l.data).toLocaleDateString("pt-BR")}
                </td>
                <td className="px-4 py-3 text-sm max-w-[180px] truncate">
                  {l.historico}
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground truncate max-w-[120px]">
                  {l.cliente}
                </td>
                <td className="px-4 py-3 text-xs text-orange-600 font-medium truncate max-w-[160px]">
                  {l.contaDebito}
                </td>
                <td className="px-4 py-3 text-xs text-green-600 font-medium truncate max-w-[160px]">
                  {l.contaCredito}
                </td>
                <td className="px-4 py-3 text-sm font-semibold">
                  {l.valor.toLocaleString("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  })}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-border bg-muted/60">
              <td colSpan={5} className="px-4 py-3 text-sm font-bold">
                Total do Período
              </td>
              <td className="px-4 py-3 text-sm font-bold">
                {LANCAMENTOS.reduce(
                  (acc, l) => acc + l.valor,
                  0,
                ).toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                })}
              </td>
            </tr>
          </tfoot>
        </table>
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
                <p className="text-sm font-medium">
                  N.I.N.A — Livro Diário pronto
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {LANCAMENTOS.length} lançamentos processados. Autorizar
                  impressão?
                </p>
                <div className="flex gap-2 mt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setAprovacao(false);
                      setGerado(true);
                      toast.success("Livro Diário aprovado!");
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

function Balancete() {
  const totalDebitos = CONTAS_RAZAO.reduce(
    (acc, c) => acc + c.saldoInicial + c.debitos,
    0,
  );
  const totalCreditos = CONTAS_RAZAO.reduce((acc, c) => acc + c.creditos, 0);

  return (
    <div className="space-y-4">
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="px-5 py-3 bg-muted/40 border-b border-border flex items-center justify-between">
          <h3 className="font-semibold text-sm">
            Balancete de Verificação — Abril/2026
          </h3>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => toast.success("PDF exportado (simulado)")}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-border hover:bg-muted"
            >
              <Download className="w-3 h-3" /> PDF
            </button>
            <button
              type="button"
              onClick={() => toast.success("Imprimindo (simulado)")}
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-border hover:bg-muted"
            >
              <Printer className="w-3 h-3" /> Imprimir
            </button>
          </div>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              {[
                "Código / Conta",
                "Saldo Anterior",
                "Débitos",
                "Créditos",
                "Saldo Final",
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
            {CONTAS_RAZAO.map((c) => {
              const saldoFinal = c.saldoInicial + c.debitos - c.creditos;
              return (
                <tr
                  key={c.conta}
                  className="border-b border-border/40 hover:bg-muted/20"
                >
                  <td className="px-4 py-3 text-sm font-medium">{c.conta}</td>
                  <td className="px-4 py-3 text-sm">
                    {c.saldoInicial.toLocaleString("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    })}
                  </td>
                  <td className="px-4 py-3 text-sm text-orange-600">
                    {c.debitos.toLocaleString("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    })}
                  </td>
                  <td className="px-4 py-3 text-sm text-green-600">
                    {c.creditos.toLocaleString("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    })}
                  </td>
                  <td
                    className={`px-4 py-3 text-sm font-bold ${saldoFinal >= 0 ? "text-green-700" : "text-red-600"}`}
                  >
                    {saldoFinal.toLocaleString("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    })}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-border bg-muted/60">
              <td className="px-4 py-3 text-sm font-bold">TOTAIS</td>
              <td className="px-4 py-3 text-sm font-bold">—</td>
              <td className="px-4 py-3 text-sm font-bold text-orange-600">
                {totalDebitos.toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                })}
              </td>
              <td className="px-4 py-3 text-sm font-bold text-green-600">
                {totalCreditos.toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                })}
              </td>
              <td className="px-4 py-3 text-sm font-bold text-primary">
                {(totalDebitos - totalCreditos).toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                })}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {totalDebitos !== totalCreditos && (
        <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-green-600" />
          <p className="text-sm text-green-700">
            Balancete equilibrado — débitos e créditos conferem.
          </p>
        </div>
      )}
    </div>
  );
}

export default function LivrosContabeisPage() {
  const [modo, setModo] = useState<Modo>("manual");

  return (
    <div className="p-6 space-y-5 bg-background min-h-full">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Livros Contábeis</h1>
            <p className="text-sm text-muted-foreground">
              Razão, Diário e Balancete — geração automática
            </p>
          </div>
        </div>
        <ModoSelector modo={modo} setModo={setModo} />
      </div>

      <Tabs defaultValue="diario">
        <TabsList>
          <TabsTrigger value="diario">Livro Diário</TabsTrigger>
          <TabsTrigger value="razao">Livro Razão</TabsTrigger>
          <TabsTrigger value="balancete">Balancete</TabsTrigger>
        </TabsList>
        <TabsContent value="diario" className="mt-5">
          <LivroDiario modo={modo} />
        </TabsContent>
        <TabsContent value="razao" className="mt-5">
          <LivroRazao />
        </TabsContent>
        <TabsContent value="balancete" className="mt-5">
          <Balancete />
        </TabsContent>
      </Tabs>
    </div>
  );
}
