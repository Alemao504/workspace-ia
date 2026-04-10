import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  GitMerge,
  Upload,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type TxStatus = "Conciliada" | "Pendente" | "Divergência";
type TxTipo = "Crédito" | "Débito";

interface Transacao {
  data: string;
  descricao: string;
  valor: number;
  tipo: TxTipo;
  status: TxStatus;
}

const demoTransacoes: Transacao[] = [
  {
    data: "01/04/2026",
    descricao: "Receita de Honorários — Marcos Construtora",
    valor: 4500.0,
    tipo: "Crédito",
    status: "Conciliada",
  },
  {
    data: "01/04/2026",
    descricao: "Aluguel sede escritório",
    valor: 3200.0,
    tipo: "Débito",
    status: "Conciliada",
  },
  {
    data: "02/04/2026",
    descricao: "Honorários — Bruno Auto Peças",
    valor: 1800.0,
    tipo: "Crédito",
    status: "Conciliada",
  },
  {
    data: "02/04/2026",
    descricao: "Folha de Pagamento — Abr/2026",
    valor: 22400.0,
    tipo: "Débito",
    status: "Conciliada",
  },
  {
    data: "03/04/2026",
    descricao: "Receita — Oficina do Marcos",
    valor: 2200.0,
    tipo: "Crédito",
    status: "Pendente",
  },
  {
    data: "03/04/2026",
    descricao: "DARF IRRF 1708",
    valor: 2340.0,
    tipo: "Débito",
    status: "Conciliada",
  },
  {
    data: "04/04/2026",
    descricao: "Honorários — Padaria São João",
    valor: 1500.0,
    tipo: "Crédito",
    status: "Pendente",
  },
  {
    data: "04/04/2026",
    descricao: "Conta de internet e telefone",
    valor: 450.0,
    tipo: "Débito",
    status: "Conciliada",
  },
  {
    data: "05/04/2026",
    descricao: "Honorários — Clínica Saúde Total",
    valor: 3800.0,
    tipo: "Crédito",
    status: "Pendente",
  },
  {
    data: "05/04/2026",
    descricao: "DAS Simples Nacional",
    valor: 4560.0,
    tipo: "Débito",
    status: "Divergência",
  },
  {
    data: "06/04/2026",
    descricao: "Receita — Academia Fitness",
    valor: 2100.0,
    tipo: "Crédito",
    status: "Conciliada",
  },
  {
    data: "07/04/2026",
    descricao: "Material de escritório",
    valor: 380.0,
    tipo: "Débito",
    status: "Conciliada",
  },
  {
    data: "07/04/2026",
    descricao: "Honorários — Farmácia Central",
    valor: 1600.0,
    tipo: "Crédito",
    status: "Pendente",
  },
  {
    data: "08/04/2026",
    descricao: "Plano de saúde — funcionários",
    valor: 1890.0,
    tipo: "Débito",
    status: "Conciliada",
  },
  {
    data: "08/04/2026",
    descricao: "Honorários — Supermercado Bom Preço",
    valor: 2700.0,
    tipo: "Crédito",
    status: "Divergência",
  },
  {
    data: "09/04/2026",
    descricao: "Energia elétrica",
    valor: 620.0,
    tipo: "Débito",
    status: "Conciliada",
  },
];

const statusCfg: Record<TxStatus, { cls: string }> = {
  Conciliada: { cls: "bg-green-100 text-green-700 border-green-200" },
  Pendente: { cls: "bg-yellow-100 text-yellow-700 border-yellow-200" },
  Divergência: { cls: "bg-red-100 text-red-700 border-red-200" },
};

const tipoCfg: Record<TxTipo, { cls: string }> = {
  Crédito: { cls: "bg-emerald-100 text-emerald-700 border-emerald-200" },
  Débito: { cls: "bg-rose-100 text-rose-700 border-rose-200" },
};

const fmt = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export default function ConciliacaoBancariaPage() {
  const [loaded, setLoaded] = useState(false);
  const [transacoes, setTransacoes] = useState<Transacao[]>(demoTransacoes);
  const [filtro, setFiltro] = useState<TxStatus | "Todas">("Todas");
  const [conciliando, setConciliando] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const conciliadas = transacoes.filter(
    (t) => t.status === "Conciliada",
  ).length;
  const pendentes = transacoes.filter((t) => t.status === "Pendente").length;
  const divergencias = transacoes.filter(
    (t) => t.status === "Divergência",
  ).length;
  const pct = Math.round((conciliadas / transacoes.length) * 100);

  const totalCredito = transacoes
    .filter((t) => t.tipo === "Crédito")
    .reduce((s, t) => s + t.valor, 0);
  const totalDebito = transacoes
    .filter((t) => t.tipo === "Débito")
    .reduce((s, t) => s + t.valor, 0);

  const handleConciliar = () => {
    setConciliando(true);
    setTimeout(() => {
      setTransacoes((prev) =>
        prev.map((t) =>
          t.status === "Pendente" ? { ...t, status: "Conciliada" } : t,
        ),
      );
      setConciliando(false);
      toast.success(
        "Conciliação automática concluída! 4 transações conciliadas.",
      );
    }, 2000);
  };

  const filtradas =
    filtro === "Todas"
      ? transacoes
      : transacoes.filter((t) => t.status === filtro);

  return (
    <div className="bg-background min-h-screen p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <GitMerge className="w-6 h-6 text-cyan-500" />
            Conciliação Bancária
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Importe extrato OFX e concilie automaticamente com seus lançamentos
          </p>
        </div>
        {loaded && (
          <Button
            size="sm"
            variant="outline"
            className="gap-1 text-xs h-8"
            data-ocid="conciliacao.export_button"
            onClick={() => toast.info("Exportando relatório...")}
          >
            <Download className="w-3.5 h-3.5" /> Exportar Relatório
          </Button>
        )}
      </div>

      {!loaded ? (
        /* Upload area */
        <div className="space-y-4">
          <div
            data-ocid="conciliacao.dropzone"
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              setLoaded(true);
              toast.success("Extrato OFX carregado com sucesso!");
            }}
            className={`border-2 border-dashed rounded-xl p-12 flex flex-col items-center gap-4 transition-colors ${
              dragOver
                ? "border-cyan-400 bg-cyan-50"
                : "border-gray-200 bg-gray-50 hover:border-cyan-300 hover:bg-cyan-50/50"
            }`}
          >
            <div className="w-14 h-14 rounded-full bg-cyan-100 flex items-center justify-center">
              <Upload className="w-7 h-7 text-cyan-500" />
            </div>
            <div className="text-center">
              <p className="font-semibold text-gray-900">
                Arraste o extrato OFX aqui
              </p>
              <p className="text-sm text-gray-500 mt-1">
                ou selecione o arquivo do seu computador
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="gap-2"
                data-ocid="conciliacao.upload_button"
                onClick={() => {
                  setLoaded(true);
                  toast.success("Extrato OFX carregado!");
                }}
              >
                <Upload className="w-4 h-4" /> Selecionar Arquivo
              </Button>
              <Button
                className="gap-2 bg-cyan-500 hover:bg-cyan-600 text-white"
                data-ocid="conciliacao.demo.primary_button"
                onClick={() => {
                  setLoaded(true);
                  toast.success("16 transações demo carregadas!");
                }}
              >
                Carregar Demo
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Summary cards */}
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
            {[
              {
                label: "Total de Registros",
                value: transacoes.length.toString(),
                color: "text-gray-900",
                bg: "bg-gray-50",
              },
              {
                label: "Conciliadas",
                value: conciliadas.toString(),
                color: "text-green-700",
                bg: "bg-green-50",
              },
              {
                label: "Pendentes",
                value: pendentes.toString(),
                color: "text-yellow-700",
                bg: "bg-yellow-50",
              },
              {
                label: "Divergências",
                value: divergencias.toString(),
                color: "text-red-700",
                bg: "bg-red-50",
              },
            ].map((card) => (
              <Card
                key={card.label}
                className={`border border-gray-200 ${card.bg}`}
              >
                <CardContent className="p-4">
                  <p className="text-xs text-gray-500 mb-1">{card.label}</p>
                  <p className={`text-3xl font-bold ${card.color}`}>
                    {card.value}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Progress */}
          <Card className="border border-gray-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-gray-700">
                  Progresso da Conciliação
                </span>
                <span className="text-sm font-bold text-cyan-600">{pct}%</span>
              </div>
              <Progress value={pct} className="h-3" />
              <div className="flex justify-between mt-3 text-xs text-gray-500">
                <span>
                  Créditos:{" "}
                  <span className="font-semibold text-green-600">
                    {fmt(totalCredito)}
                  </span>
                </span>
                <span>
                  Débitos:{" "}
                  <span className="font-semibold text-red-600">
                    {fmt(totalDebito)}
                  </span>
                </span>
                <span>
                  Saldo:{" "}
                  <span className="font-semibold text-gray-900">
                    {fmt(totalCredito - totalDebito)}
                  </span>
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Controls */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex gap-2 flex-wrap">
              {(
                ["Todas", "Conciliada", "Pendente", "Divergência"] as const
              ).map((f) => (
                <button
                  key={f}
                  type="button"
                  data-ocid={`conciliacao.filter.${f.toLowerCase()}.toggle`}
                  onClick={() => setFiltro(f)}
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${
                    filtro === f
                      ? "bg-cyan-500 text-white border-cyan-500"
                      : "bg-white text-gray-600 border-gray-200 hover:border-cyan-300"
                  }`}
                >
                  {f}
                  {f !== "Todas" && (
                    <span className="ml-1 opacity-70">
                      (
                      {f === "Conciliada"
                        ? conciliadas
                        : f === "Pendente"
                          ? pendentes
                          : divergencias}
                      )
                    </span>
                  )}
                </button>
              ))}
            </div>
            <Button
              className="bg-cyan-500 hover:bg-cyan-600 text-white gap-2"
              data-ocid="conciliacao.conciliar.primary_button"
              onClick={handleConciliar}
              disabled={conciliando || pendentes === 0}
            >
              {conciliando ? (
                <span className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Conciliando...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  Conciliar Automaticamente
                </span>
              )}
            </Button>
          </div>

          {/* Alert for divergências */}
          {divergencias > 0 && (
            <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl px-5 py-3">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
              <p className="text-sm text-red-700">
                <span className="font-semibold">
                  {divergencias} divergências encontradas.
                </span>{" "}
                Verifique os valores com os lançamentos contábeis.
              </p>
            </div>
          )}

          {/* Transactions table */}
          <Card className="border border-gray-200 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-gray-900">
                Transações — Abril 2026
                <span className="ml-2 text-xs font-normal text-gray-500">
                  ({filtradas.length} registros)
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
                      <TableHead className="text-xs font-semibold">
                        Data
                      </TableHead>
                      <TableHead className="text-xs font-semibold">
                        Descrição
                      </TableHead>
                      <TableHead className="text-xs font-semibold text-right">
                        Valor
                      </TableHead>
                      <TableHead className="text-xs font-semibold">
                        Tipo
                      </TableHead>
                      <TableHead className="text-xs font-semibold">
                        Status
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtradas.map((tx, txIdx) => (
                      <TableRow
                        key={`${tx.data}-${txIdx}`}
                        data-ocid={`conciliacao.item.${txIdx + 1}`}
                        className="hover:bg-gray-50"
                      >
                        <TableCell className="text-xs text-gray-600 whitespace-nowrap">
                          {tx.data}
                        </TableCell>
                        <TableCell className="text-xs text-gray-800 max-w-xs truncate">
                          {tx.descricao}
                        </TableCell>
                        <TableCell
                          className={`text-xs font-mono font-semibold text-right ${
                            tx.tipo === "Crédito"
                              ? "text-green-700"
                              : "text-red-700"
                          }`}
                        >
                          {tx.tipo === "Crédito" ? "+" : "-"} {fmt(tx.valor)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={`text-xs ${tipoCfg[tx.tipo].cls}`}
                          >
                            {tx.tipo}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={`text-xs ${statusCfg[tx.status].cls}`}
                          >
                            {tx.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
