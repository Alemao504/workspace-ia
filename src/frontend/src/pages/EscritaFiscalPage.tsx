import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Bot,
  Download,
  FileBarChart,
  FileText,
  Plus,
  Printer,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type Modo = "manual" | "semi" | "auto";

interface Lancamento {
  data: string;
  historico: string;
  contaDebito: string;
  contaCredito: string;
  valor: string;
  nf: string;
}

const lancamentos: Lancamento[] = [
  {
    data: "01/04/2026",
    historico: "Venda de mercadorias",
    contaDebito: "1.1.1 - Caixa",
    contaCredito: "3.1.1 - Receita",
    valor: "R$ 12.500,00",
    nf: "NF-001",
  },
  {
    data: "01/04/2026",
    historico: "Compra de insumos para produção",
    contaDebito: "1.2.2 - Estoques",
    contaCredito: "2.1.1 - Fornecedores",
    valor: "R$ 4.800,00",
    nf: "NF-202",
  },
  {
    data: "02/04/2026",
    historico: "Prestação de serviços contábeis",
    contaDebito: "1.1.2 - Bancos",
    contaCredito: "3.1.2 - Serviços",
    valor: "R$ 8.200,00",
    nf: "NF-003",
  },
  {
    data: "02/04/2026",
    historico: "Pagamento de salários",
    contaDebito: "4.1.1 - Salários",
    contaCredito: "1.1.2 - Bancos",
    valor: "R$ 22.400,00",
    nf: "—",
  },
  {
    data: "03/04/2026",
    historico: "Recebimento de duplicata",
    contaDebito: "1.1.2 - Bancos",
    contaCredito: "1.1.3 - Clientes",
    valor: "R$ 6.300,00",
    nf: "—",
  },
  {
    data: "03/04/2026",
    historico: "Pagamento de aluguel",
    contaDebito: "4.2.1 - Aluguel",
    contaCredito: "1.1.2 - Bancos",
    valor: "R$ 3.200,00",
    nf: "REC-45",
  },
  {
    data: "04/04/2026",
    historico: "Devolução de mercadoria — cliente",
    contaDebito: "3.1.1 - Receita",
    contaCredito: "1.1.2 - Bancos",
    valor: "R$ 1.200,00",
    nf: "NF-201",
  },
  {
    data: "04/04/2026",
    historico: "Pagamento de energia elétrica",
    contaDebito: "4.2.2 - Energia",
    contaCredito: "1.1.2 - Bancos",
    valor: "R$ 620,00",
    nf: "—",
  },
  {
    data: "05/04/2026",
    historico: "Venda de imobilizado",
    contaDebito: "1.1.2 - Bancos",
    contaCredito: "1.3.1 - Imobilizado",
    valor: "R$ 15.000,00",
    nf: "NF-004",
  },
  {
    data: "06/04/2026",
    historico: "Recolhimento de ICMS",
    contaDebito: "2.1.5 - ICMS a Recolher",
    contaCredito: "1.1.2 - Bancos",
    valor: "R$ 2.100,00",
    nf: "DARF",
  },
  {
    data: "07/04/2026",
    historico: "Receita de comissões",
    contaDebito: "1.1.2 - Bancos",
    contaCredito: "3.1.3 - Comissões",
    valor: "R$ 3.400,00",
    nf: "NF-005",
  },
  {
    data: "08/04/2026",
    historico: "Compra de ativo fixo — computador",
    contaDebito: "1.3.1 - Imobilizado",
    contaCredito: "2.1.1 - Fornecedores",
    valor: "R$ 5.800,00",
    nf: "NF-890",
  },
];

interface ImpostoApuracao {
  nome: string;
  sigla: string;
  base: number;
  aliquota: number;
  creditos: number;
  color: string;
}

const impostosApuracao: ImpostoApuracao[] = [
  {
    nome: "ICMS",
    sigla: "ICMS",
    base: 85400,
    aliquota: 0.12,
    creditos: 3840,
    color: "blue",
  },
  {
    nome: "IPI",
    sigla: "IPI",
    base: 42000,
    aliquota: 0.05,
    creditos: 1200,
    color: "purple",
  },
  {
    nome: "PIS",
    sigla: "PIS",
    base: 68200,
    aliquota: 0.0065,
    creditos: 180,
    color: "emerald",
  },
  {
    nome: "COFINS",
    sigla: "COFINS",
    base: 68200,
    aliquota: 0.03,
    creditos: 820,
    color: "orange",
  },
];

const fmt = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const colorMap: Record<string, string> = {
  blue: "text-blue-700 bg-blue-50 border-blue-200",
  purple: "text-purple-700 bg-purple-50 border-purple-200",
  emerald: "text-emerald-700 bg-emerald-50 border-emerald-200",
  orange: "text-orange-700 bg-orange-50 border-orange-200",
};

const headerColorMap: Record<string, string> = {
  blue: "bg-blue-500",
  purple: "bg-purple-500",
  emerald: "bg-emerald-500",
  orange: "bg-orange-500",
};

export default function EscritaFiscalPage() {
  const [modo, setModo] = useState<Modo>("manual");
  const [daialBanner, setDaialBanner] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [novoLanc, setNovoLanc] = useState<Partial<Lancamento>>({
    data: "",
    historico: "",
    contaDebito: "",
    contaCredito: "",
    valor: "",
    nf: "",
  });

  const handleModo = (m: Modo) => {
    setModo(m);
    if (m === "semi") {
      setDaialBanner(true);
      toast.info("IA está preparando os lançamentos...");
    } else {
      setDaialBanner(false);
      if (m === "auto") toast.success("Modo automático ativado.");
    }
  };

  const totalARecolher = impostosApuracao.reduce((s, imp) => {
    const imposto = Math.round(imp.base * imp.aliquota * 100) / 100;
    return s + imposto - imp.creditos;
  }, 0);

  const relatorios = [
    { label: "Livro Razão", icon: FileText },
    { label: "Livro Diário", icon: FileText },
    { label: "Balancete", icon: FileBarChart },
    { label: "DRE", icon: FileBarChart },
    { label: "Balanço Patrimonial", icon: FileBarChart },
    { label: "Exportar SPED", icon: Download },
  ];

  return (
    <div className="bg-white min-h-screen p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <FileBarChart className="w-6 h-6 text-emerald-500" />
            Escrita Fiscal
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Lançamentos contábeis, apuração de impostos e geração de relatórios
          </p>
        </div>
        <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
          {(["manual", "semi", "auto"] as Modo[]).map((m) => (
            <button
              key={m}
              type="button"
              data-ocid={`escrita.${m}.toggle`}
              onClick={() => handleModo(m)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                modo === m
                  ? "bg-white text-emerald-600 shadow-sm font-semibold"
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

      {/* Daial banner */}
      {daialBanner && (
        <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl px-5 py-4">
          <div className="flex items-center gap-3">
            <Bot className="w-5 h-5 text-emerald-600 animate-pulse" />
            <div>
              <p className="font-semibold text-emerald-800 text-sm">
                IA preparando lançamentos de Abril/2026...
              </p>
              <p className="text-emerald-600 text-xs">
                Lendo notas fiscais e organizando a escrituração
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
              data-ocid="escrita.daial.confirm_button"
              onClick={() => {
                setDaialBanner(false);
                toast.success("Lançamentos aprovados!");
              }}
            >
              OK
            </Button>
            <Button
              size="sm"
              variant="outline"
              data-ocid="escrita.daial.cancel_button"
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

      <Tabs defaultValue="lancamentos">
        <TabsList className="bg-gray-100">
          <TabsTrigger value="lancamentos" data-ocid="escrita.lancamentos.tab">
            Lançamentos
          </TabsTrigger>
          <TabsTrigger value="apuracao" data-ocid="escrita.apuracao.tab">
            Apuração
          </TabsTrigger>
          <TabsTrigger value="relatorios" data-ocid="escrita.relatorios.tab">
            Relatórios
          </TabsTrigger>
        </TabsList>

        {/* Lançamentos Tab */}
        <TabsContent value="lancamentos" className="space-y-4 mt-4">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-500">
              {lancamentos.length} lançamentos em Abril/2026
            </span>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                className="gap-1 text-xs h-8"
                onClick={() => toast.info("Exportando...")}
              >
                <Download className="w-3.5 h-3.5" /> Exportar PDF
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="gap-1 text-xs h-8"
                onClick={() => toast.info("Imprimindo...")}
              >
                <Printer className="w-3.5 h-3.5" /> Imprimir
              </Button>
              <Button
                size="sm"
                className="gap-1 text-xs h-8 bg-emerald-600 hover:bg-emerald-700 text-white"
                data-ocid="escrita.add.primary_button"
                onClick={() => setShowForm(!showForm)}
              >
                <Plus className="w-3.5 h-3.5" /> Novo Lançamento
              </Button>
            </div>
          </div>

          {/* New entry form */}
          {showForm && (
            <Card className="border border-emerald-200 bg-emerald-50">
              <CardContent className="p-4">
                <p className="text-sm font-semibold text-emerald-800 mb-3">
                  Novo Lançamento Contábil
                </p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <div>
                    <Label className="text-xs">Data</Label>
                    <Input
                      type="date"
                      className="mt-1 h-8 text-xs"
                      data-ocid="escrita.data.input"
                      value={novoLanc.data}
                      onChange={(e) =>
                        setNovoLanc({ ...novoLanc, data: e.target.value })
                      }
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Label className="text-xs">Histórico</Label>
                    <Input
                      className="mt-1 h-8 text-xs"
                      data-ocid="escrita.historico.input"
                      placeholder="Descrição do lançamento"
                      value={novoLanc.historico}
                      onChange={(e) =>
                        setNovoLanc({ ...novoLanc, historico: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Conta Débito</Label>
                    <Select
                      onValueChange={(v) =>
                        setNovoLanc({ ...novoLanc, contaDebito: v })
                      }
                    >
                      <SelectTrigger
                        className="mt-1 h-8 text-xs"
                        data-ocid="escrita.debito.select"
                      >
                        <SelectValue placeholder="Selecionar" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1.1.1 - Caixa">
                          1.1.1 - Caixa
                        </SelectItem>
                        <SelectItem value="1.1.2 - Bancos">
                          1.1.2 - Bancos
                        </SelectItem>
                        <SelectItem value="4.1.1 - Salários">
                          4.1.1 - Salários
                        </SelectItem>
                        <SelectItem value="4.2.1 - Aluguel">
                          4.2.1 - Aluguel
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs">Conta Crédito</Label>
                    <Select
                      onValueChange={(v) =>
                        setNovoLanc({ ...novoLanc, contaCredito: v })
                      }
                    >
                      <SelectTrigger
                        className="mt-1 h-8 text-xs"
                        data-ocid="escrita.credito.select"
                      >
                        <SelectValue placeholder="Selecionar" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="3.1.1 - Receita">
                          3.1.1 - Receita
                        </SelectItem>
                        <SelectItem value="2.1.1 - Fornecedores">
                          2.1.1 - Fornecedores
                        </SelectItem>
                        <SelectItem value="1.1.2 - Bancos">
                          1.1.2 - Bancos
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs">Valor (R$)</Label>
                    <Input
                      className="mt-1 h-8 text-xs font-mono"
                      placeholder="0,00"
                      data-ocid="escrita.valor.input"
                      value={novoLanc.valor}
                      onChange={(e) =>
                        setNovoLanc({ ...novoLanc, valor: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="flex gap-2 mt-3">
                  <Button
                    size="sm"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white"
                    data-ocid="escrita.save.primary_button"
                    onClick={() => {
                      toast.success("Lançamento salvo!");
                      setShowForm(false);
                    }}
                  >
                    Salvar
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    data-ocid="escrita.cancel.cancel_button"
                    onClick={() => setShowForm(false)}
                  >
                    Cancelar
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          <Card className="border border-gray-200 shadow-sm">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
                      <TableHead className="text-xs font-semibold">
                        Data
                      </TableHead>
                      <TableHead className="text-xs font-semibold">
                        Histórico
                      </TableHead>
                      <TableHead className="text-xs font-semibold">
                        Conta Débito
                      </TableHead>
                      <TableHead className="text-xs font-semibold">
                        Conta Crédito
                      </TableHead>
                      <TableHead className="text-xs font-semibold text-right">
                        Valor
                      </TableHead>
                      <TableHead className="text-xs font-semibold">
                        NF
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {lancamentos.map((l, i) => (
                      <TableRow
                        key={`${l.data}-${i}`}
                        data-ocid={`escrita.item.${i + 1}`}
                        className="hover:bg-gray-50"
                      >
                        <TableCell className="text-xs whitespace-nowrap text-gray-600">
                          {l.data}
                        </TableCell>
                        <TableCell className="text-xs text-gray-800 max-w-xs">
                          {l.historico}
                        </TableCell>
                        <TableCell className="text-xs font-mono text-blue-700 whitespace-nowrap">
                          {l.contaDebito}
                        </TableCell>
                        <TableCell className="text-xs font-mono text-orange-700 whitespace-nowrap">
                          {l.contaCredito}
                        </TableCell>
                        <TableCell className="text-xs font-mono font-semibold text-right whitespace-nowrap">
                          {l.valor}
                        </TableCell>
                        <TableCell>
                          {l.nf !== "—" ? (
                            <Badge
                              variant="outline"
                              className="text-xs bg-gray-100 text-gray-600 border-gray-200"
                            >
                              {l.nf}
                            </Badge>
                          ) : (
                            <span className="text-gray-300 text-xs">—</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Apuração Tab */}
        <TabsContent value="apuracao" className="space-y-4 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {impostosApuracao.map((imp) => {
              const imposto = Math.round(imp.base * imp.aliquota * 100) / 100;
              const aRecolher = imposto - imp.creditos;
              return (
                <Card
                  key={imp.sigla}
                  className={`border ${colorMap[imp.color]}`}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-2 h-2 rounded-full ${headerColorMap[imp.color]}`}
                      />
                      <CardTitle className="text-base font-bold">
                        {imp.nome}
                      </CardTitle>
                      <span className="text-xs opacity-60">
                        {(imp.aliquota * 100).toFixed(2)}% alíquota
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Base de Cálculo</span>
                      <span className="font-mono font-medium">
                        {fmt(imp.base)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Imposto Bruto</span>
                      <span className="font-mono font-medium">
                        {fmt(imposto)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Créditos</span>
                      <span className="font-mono text-green-700">
                        - {fmt(imp.creditos)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm font-bold border-t border-current border-opacity-20 pt-2">
                      <span>A Recolher</span>
                      <span className="font-mono text-lg">
                        {fmt(aRecolher)}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <Card className="border border-gray-200 bg-gray-50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    Total de Impostos a Recolher — Abril/2026
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    ICMS + IPI + PIS + COFINS
                  </p>
                </div>
                <p className="text-2xl font-bold text-gray-900 font-mono">
                  {fmt(totalARecolher)}
                </p>
              </div>
              <div className="mt-4 flex gap-2">
                <Button
                  className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2"
                  data-ocid="escrita.sped.primary_button"
                  onClick={() =>
                    toast.success("Arquivo SPED exportado com sucesso!")
                  }
                >
                  <Download className="w-4 h-4" /> Exportar SPED
                </Button>
                <Button
                  variant="outline"
                  onClick={() => toast.info("Gerando DARF...")}
                  data-ocid="escrita.darf.secondary_button"
                >
                  Gerar DARF
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Relatórios Tab */}
        <TabsContent value="relatorios" className="mt-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {relatorios.map((rel) => {
              const Icon = rel.icon;
              return (
                <Card
                  key={rel.label}
                  className="border border-gray-200 hover:border-emerald-300 hover:bg-emerald-50 transition-all cursor-pointer"
                  onClick={() =>
                    toast.success(`${rel.label} gerado com sucesso!`)
                  }
                >
                  <CardContent className="flex flex-col items-center justify-center p-6 gap-3">
                    <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center">
                      <Icon className="w-6 h-6 text-emerald-600" />
                    </div>
                    <span className="text-sm font-semibold text-gray-800 text-center">
                      {rel.label}
                    </span>
                    <span className="text-xs text-gray-500">Exportar PDF</span>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
