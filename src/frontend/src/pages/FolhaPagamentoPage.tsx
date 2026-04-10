import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Bot,
  Calculator,
  Download,
  FileText,
  Loader2,
  Printer,
  Users,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type Modo = "manual" | "semi" | "auto";

interface Funcionario {
  nome: string;
  cargo: string;
  salarioBruto: number;
  admissao: string;
}

interface FolhaCalculada extends Funcionario {
  inss: number;
  irrf: number;
  fgts: number;
  liquido: number;
}

const funcionarios: Funcionario[] = [
  {
    nome: "Marcos Oliveira",
    cargo: "Analista Contábil Sr.",
    salarioBruto: 8500,
    admissao: "15/03/2019",
  },
  {
    nome: "Ana Paula Costa",
    cargo: "Auxiliar Administrativo",
    salarioBruto: 2100,
    admissao: "01/06/2022",
  },
  {
    nome: "Bruno Ferreira",
    cargo: "Contador",
    salarioBruto: 6800,
    admissao: "10/11/2020",
  },
  {
    nome: "Carla Mendes",
    cargo: "Recepcionista",
    salarioBruto: 1800,
    admissao: "02/01/2023",
  },
  {
    nome: "Diego Souza",
    cargo: "Gerente Financeiro",
    salarioBruto: 12000,
    admissao: "05/08/2018",
  },
  {
    nome: "Fernanda Lima",
    cargo: "Assistente Fiscal",
    salarioBruto: 2800,
    admissao: "20/09/2021",
  },
  {
    nome: "Gabriel Santos",
    cargo: "Estagiário",
    salarioBruto: 1500,
    admissao: "01/02/2024",
  },
];

function calcularINSS(salario: number): number {
  // Tabela progressiva 2026
  let inss = 0;
  const faixas = [
    { ate: 1412.0, aliquota: 0.075 },
    { ate: 2666.68, aliquota: 0.09 },
    { ate: 4000.03, aliquota: 0.12 },
    { ate: 7786.02, aliquota: 0.14 },
  ];
  let base = salario;
  let limiteAnterior = 0;
  for (const faixa of faixas) {
    if (base <= 0) break;
    const limite = faixa.ate;
    const faixaValor = Math.min(base, limite - limiteAnterior);
    inss += faixaValor * faixa.aliquota;
    base -= faixaValor;
    limiteAnterior = limite;
    if (salario <= faixa.ate) break;
  }
  return Math.round(inss * 100) / 100;
}

function calcularIRRF(salario: number, inss: number): number {
  const base = salario - inss;
  // Tabela 2026
  if (base <= 2259.2) return 0;
  if (base <= 2826.65) return Math.round((base * 0.075 - 169.44) * 100) / 100;
  if (base <= 3751.05) return Math.round((base * 0.15 - 381.44) * 100) / 100;
  if (base <= 4664.68) return Math.round((base * 0.225 - 662.77) * 100) / 100;
  return Math.round((base * 0.275 - 896.0) * 100) / 100;
}

function calcularFolha(func: Funcionario): FolhaCalculada {
  const inss = calcularINSS(func.salarioBruto);
  const irrf = calcularIRRF(func.salarioBruto, inss);
  const fgts = Math.round(func.salarioBruto * 0.08 * 100) / 100;
  const liquido = Math.round((func.salarioBruto - inss - irrf) * 100) / 100;
  return { ...func, inss, irrf, fgts, liquido };
}

const fmt = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export default function FolhaPagamentoPage() {
  const [modo, setModo] = useState<Modo>("manual");
  const [calculando, setCalculando] = useState(false);
  const [calculado, setCalculado] = useState(true);
  const [selectedFunc, setSelectedFunc] = useState<FolhaCalculada | null>(null);
  const [daialBanner, setDaialBanner] = useState(false);

  const folha = funcionarios.map(calcularFolha);

  const totalBruto = folha.reduce((s, f) => s + f.salarioBruto, 0);
  const totalINSS = folha.reduce((s, f) => s + f.inss, 0);
  const totalIRRF = folha.reduce((s, f) => s + f.irrf, 0);
  const totalFGTS = folha.reduce((s, f) => s + f.fgts, 0);
  const totalLiquido = folha.reduce((s, f) => s + f.liquido, 0);

  const handleCalcular = () => {
    setCalculando(true);
    setTimeout(() => {
      setCalculando(false);
      setCalculado(true);
      toast.success("Folha calculada com sucesso!");
    }, 1500);
  };

  const handleModo = (m: Modo) => {
    setModo(m);
    if (m === "semi") {
      setDaialBanner(true);
      toast.info("IA está processando a folha de pagamento...");
    } else {
      setDaialBanner(false);
      if (m === "auto") toast.success("Modo automático ativado.");
    }
  };

  return (
    <div className="bg-background min-h-screen p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Users className="w-6 h-6 text-teal-500" />
            Folha de Pagamento
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Cálculo automático de INSS, IRRF, FGTS, férias e 13º salário
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
            {(["manual", "semi", "auto"] as Modo[]).map((m) => (
              <button
                key={m}
                type="button"
                data-ocid={`folha.${m}.toggle`}
                onClick={() => handleModo(m)}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                  modo === m
                    ? "bg-white text-teal-600 shadow-sm font-semibold"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {m === "manual"
                  ? "Manual"
                  : m === "semi"
                    ? "Semi-Auto"
                    : "Automático"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Daial banner */}
      {daialBanner && (
        <div className="flex items-center justify-between bg-teal-50 border border-teal-200 rounded-xl px-5 py-4">
          <div className="flex items-center gap-3">
            <Bot className="w-5 h-5 text-teal-600 animate-pulse" />
            <div>
              <p className="font-semibold text-teal-800 text-sm">
                IA processando folha de Abril/2026...
              </p>
              <p className="text-teal-600 text-xs">
                Calculando INSS, IRRF e FGTS de 7 funcionários
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              className="bg-teal-600 hover:bg-teal-700 text-white"
              data-ocid="folha.daial.confirm_button"
              onClick={() => {
                setDaialBanner(false);
                setCalculado(true);
                toast.success("Folha aprovada!");
              }}
            >
              OK
            </Button>
            <Button
              size="sm"
              variant="outline"
              data-ocid="folha.daial.cancel_button"
              onClick={() => {
                setDaialBanner(false);
                setModo("manual");
              }}
            >
              Cancelar
            </Button>
          </div>
        </div>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          {
            label: "Total Bruto",
            value: totalBruto,
            color: "text-gray-900",
            bg: "bg-gray-50",
          },
          {
            label: "Total INSS",
            value: totalINSS,
            color: "text-blue-700",
            bg: "bg-blue-50",
          },
          {
            label: "Total IRRF",
            value: totalIRRF,
            color: "text-orange-700",
            bg: "bg-orange-50",
          },
          {
            label: "Total Líquido",
            value: totalLiquido,
            color: "text-green-700",
            bg: "bg-green-50",
          },
        ].map((card) => (
          <Card
            key={card.label}
            className={`border border-gray-200 ${card.bg}`}
          >
            <CardContent className="p-4">
              <p className="text-xs text-gray-500 mb-1">{card.label}</p>
              <p className={`text-xl font-bold ${card.color}`}>
                {fmt(card.value)}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Table */}
      <Card className="border border-gray-200 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-base font-semibold text-gray-900">
            Competência: Abril/2026
            {calculado && (
              <Badge
                className="ml-2 bg-green-100 text-green-700 border-green-200"
                variant="outline"
              >
                Calculada
              </Badge>
            )}
          </CardTitle>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              className="h-8 gap-1 text-xs"
              data-ocid="folha.export_button"
              onClick={() => toast.info("Exportando PDF...")}
            >
              <Download className="w-3.5 h-3.5" /> Exportar PDF
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-8 gap-1 text-xs"
              onClick={() => toast.info("Imprimindo...")}
            >
              <Printer className="w-3.5 h-3.5" /> Imprimir
            </Button>
            <Button
              size="sm"
              className="h-8 gap-1 text-xs bg-teal-600 hover:bg-teal-700 text-white"
              data-ocid="folha.calcular.primary_button"
              onClick={handleCalcular}
              disabled={calculando}
            >
              {calculando ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Calculator className="w-3.5 h-3.5" />
              )}
              {calculando ? "Calculando..." : "Calcular Folha"}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead className="font-semibold text-gray-700">
                    Nome
                  </TableHead>
                  <TableHead className="font-semibold text-gray-700">
                    Cargo
                  </TableHead>
                  <TableHead className="font-semibold text-gray-700 text-right">
                    Sal. Bruto
                  </TableHead>
                  <TableHead className="font-semibold text-gray-700 text-right">
                    INSS
                  </TableHead>
                  <TableHead className="font-semibold text-gray-700 text-right">
                    IRRF
                  </TableHead>
                  <TableHead className="font-semibold text-gray-700 text-right">
                    FGTS
                  </TableHead>
                  <TableHead className="font-semibold text-gray-700 text-right">
                    Líquido
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {folha.map((f, i) => (
                  <TableRow
                    key={f.nome}
                    data-ocid={`folha.item.${i + 1}`}
                    className="hover:bg-teal-50 cursor-pointer transition-colors"
                    onClick={() => setSelectedFunc(f)}
                  >
                    <TableCell className="font-medium text-gray-900">
                      {f.nome}
                    </TableCell>
                    <TableCell className="text-gray-600 text-sm">
                      {f.cargo}
                    </TableCell>
                    <TableCell className="text-right font-mono text-gray-900">
                      {fmt(f.salarioBruto)}
                    </TableCell>
                    <TableCell className="text-right font-mono text-blue-700">
                      {fmt(f.inss)}
                    </TableCell>
                    <TableCell className="text-right font-mono text-orange-700">
                      {fmt(f.irrf)}
                    </TableCell>
                    <TableCell className="text-right font-mono text-gray-600">
                      {fmt(f.fgts)}
                    </TableCell>
                    <TableCell className="text-right font-mono font-semibold text-green-700">
                      {fmt(f.liquido)}
                    </TableCell>
                  </TableRow>
                ))}
                {/* Totals */}
                <TableRow className="bg-gray-50 font-bold border-t-2 border-gray-300">
                  <TableCell colSpan={2} className="font-bold text-gray-900">
                    TOTAL ({folha.length} funcionários)
                  </TableCell>
                  <TableCell className="text-right font-mono font-bold text-gray-900">
                    {fmt(totalBruto)}
                  </TableCell>
                  <TableCell className="text-right font-mono font-bold text-blue-700">
                    {fmt(totalINSS)}
                  </TableCell>
                  <TableCell className="text-right font-mono font-bold text-orange-700">
                    {fmt(totalIRRF)}
                  </TableCell>
                  <TableCell className="text-right font-mono font-bold text-gray-600">
                    {fmt(totalFGTS)}
                  </TableCell>
                  <TableCell className="text-right font-mono font-bold text-green-700">
                    {fmt(totalLiquido)}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Payslip Modal */}
      <Dialog open={!!selectedFunc} onOpenChange={() => setSelectedFunc(null)}>
        <DialogContent className="max-w-md" data-ocid="folha.dialog">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-teal-600" />
              Recibo de Pagamento
            </DialogTitle>
          </DialogHeader>
          {selectedFunc && (
            <div className="space-y-4">
              <div className="bg-teal-50 rounded-lg p-4 border border-teal-100">
                <p className="font-bold text-gray-900 text-lg">
                  {selectedFunc.nome}
                </p>
                <p className="text-gray-600 text-sm">{selectedFunc.cargo}</p>
                <p className="text-gray-500 text-xs mt-1">
                  Admissão: {selectedFunc.admissao} | Ref: Abril/2026
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm py-1 border-b border-gray-100">
                  <span className="text-gray-600">Salário Base</span>
                  <span className="font-mono font-medium text-gray-900">
                    {fmt(selectedFunc.salarioBruto)}
                  </span>
                </div>
                <div className="flex justify-between text-sm py-1 border-b border-gray-100">
                  <span className="text-gray-600">(-) INSS</span>
                  <span className="font-mono text-red-600">
                    - {fmt(selectedFunc.inss)}
                  </span>
                </div>
                <div className="flex justify-between text-sm py-1 border-b border-gray-100">
                  <span className="text-gray-600">(-) IRRF</span>
                  <span className="font-mono text-red-600">
                    - {fmt(selectedFunc.irrf)}
                  </span>
                </div>
                <div className="flex justify-between text-sm py-1 border-b border-gray-200">
                  <span className="text-gray-600">FGTS (encargo)</span>
                  <span className="font-mono text-gray-500">
                    {fmt(selectedFunc.fgts)}
                  </span>
                </div>
                <div className="flex justify-between text-base py-2 font-bold bg-green-50 rounded-lg px-2">
                  <span className="text-gray-900">Salário Líquido</span>
                  <span className="font-mono text-green-700 text-lg">
                    {fmt(selectedFunc.liquido)}
                  </span>
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <Button
                  className="flex-1 bg-teal-600 hover:bg-teal-700 text-white"
                  data-ocid="folha.recibo.confirm_button"
                  onClick={() => {
                    toast.success(`Recibo do ${selectedFunc.nome} gerado!`);
                    setSelectedFunc(null);
                  }}
                >
                  <Download className="w-4 h-4 mr-1" /> Baixar PDF
                </Button>
                <Button
                  variant="outline"
                  className="flex-1"
                  data-ocid="folha.recibo.close_button"
                  onClick={() => setSelectedFunc(null)}
                >
                  Fechar
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
