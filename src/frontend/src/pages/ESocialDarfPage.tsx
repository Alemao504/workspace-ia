import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Download, FileText, Printer, Send, Upload } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface DarfEntry {
  codigo: string;
  descricao: string;
  periodo: string;
  valor: string;
  status: "Pago" | "Pendente" | "Vencido";
}

const darfEntries: DarfEntry[] = [
  {
    codigo: "1708",
    descricao: "IRRF sobre Salários",
    periodo: "03/2026",
    valor: "R$ 2.340,00",
    status: "Pendente",
  },
  {
    codigo: "2372",
    descricao: "CSLL Lucro Presumido",
    periodo: "03/2026",
    valor: "R$ 1.890,00",
    status: "Pendente",
  },
  {
    codigo: "2484",
    descricao: "IRPJ Lucro Presumido",
    periodo: "03/2026",
    valor: "R$ 3.120,00",
    status: "Pendente",
  },
  {
    codigo: "1708",
    descricao: "IRRF sobre Salários",
    periodo: "02/2026",
    valor: "R$ 2.180,00",
    status: "Pago",
  },
  {
    codigo: "2372",
    descricao: "CSLL Lucro Presumido",
    periodo: "02/2026",
    valor: "R$ 1.750,00",
    status: "Pago",
  },
  {
    codigo: "0220",
    descricao: "SIMPLES Nacional",
    periodo: "01/2026",
    valor: "R$ 4.560,00",
    status: "Pago",
  },
];

const esocialEvents = [
  {
    code: "S-1200",
    name: "Remuneração do Trabalhador",
    desc: "Evento periódico de remuneração mensal",
    count: 7,
    status: "Enviado",
  },
  {
    code: "S-1210",
    name: "Pagamentos Diversos",
    desc: "13º, férias, PLR e outros pagamentos",
    count: 3,
    status: "Pendente",
  },
  {
    code: "S-2200",
    name: "Cadastramento Inicial",
    desc: "Admissão de trabalhador",
    count: 0,
    status: "N/A",
  },
  {
    code: "S-2206",
    name: "Alt. Contrato de Trabalho",
    desc: "Alterações de cargo, salário e jornada",
    count: 1,
    status: "Enviado",
  },
];

interface DarfForm {
  codigoReceita: string;
  periodo: string;
  cnpj: string;
  valorPrincipal: string;
  multa: string;
  juros: string;
}

export default function ESocialDarfPage() {
  const [darfForm, setDarfForm] = useState<DarfForm>({
    codigoReceita: "1708",
    periodo: "04/2026",
    cnpj: "12.345.678/0001-90",
    valorPrincipal: "",
    multa: "",
    juros: "",
  });

  const total =
    (Number.parseFloat(darfForm.valorPrincipal.replace(",", ".")) || 0) +
    (Number.parseFloat(darfForm.multa.replace(",", ".")) || 0) +
    (Number.parseFloat(darfForm.juros.replace(",", ".")) || 0);

  const fmtStatus = (s: DarfEntry["status"]) => {
    if (s === "Pago") return "bg-green-100 text-green-700 border-green-200";
    if (s === "Pendente")
      return "bg-yellow-100 text-yellow-700 border-yellow-200";
    return "bg-red-100 text-red-700 border-red-200";
  };

  return (
    <div className="bg-background min-h-screen p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <FileText className="w-6 h-6 text-violet-500" />
          eSocial e DARF
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          Geração e controle de eventos eSocial e guias DARF
        </p>
      </div>

      <Tabs defaultValue="esocial">
        <TabsList className="bg-gray-100">
          <TabsTrigger value="esocial" data-ocid="esocial.esocial.tab">
            eSocial
          </TabsTrigger>
          <TabsTrigger value="darf" data-ocid="esocial.darf.tab">
            DARF
          </TabsTrigger>
        </TabsList>

        {/* eSocial Tab */}
        <TabsContent value="esocial" className="space-y-4 mt-4">
          <div className="flex justify-end gap-2">
            <Button
              size="sm"
              variant="outline"
              className="gap-1 text-xs h-8"
              onClick={() => toast.info("Importando eventos...")}
              data-ocid="esocial.import.button"
            >
              <Upload className="w-3.5 h-3.5" /> Importar
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="gap-1 text-xs h-8"
              onClick={() => toast.info("Exportando...")}
              data-ocid="esocial.export_button"
            >
              <Download className="w-3.5 h-3.5" /> Exportar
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
              className="gap-1 text-xs h-8 bg-violet-600 hover:bg-violet-700 text-white"
              data-ocid="esocial.transmitir.primary_button"
              onClick={() => toast.success("Eventos transmitidos!")}
            >
              <Send className="w-3.5 h-3.5" /> Transmitir
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {esocialEvents.map((ev) => (
              <Card
                key={ev.code}
                className="border border-gray-200 hover:border-violet-200 transition-colors cursor-pointer"
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-bold text-violet-600 bg-violet-50 px-2 py-0.5 rounded">
                          {ev.code}
                        </span>
                        <Badge
                          variant="outline"
                          className={`text-xs ${
                            ev.status === "Enviado"
                              ? "bg-green-100 text-green-700 border-green-200"
                              : ev.status === "Pendente"
                                ? "bg-yellow-100 text-yellow-700 border-yellow-200"
                                : "bg-gray-100 text-gray-500 border-gray-200"
                          }`}
                        >
                          {ev.status}
                        </Badge>
                      </div>
                      <p className="font-semibold text-gray-900 text-sm">
                        {ev.name}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">{ev.desc}</p>
                    </div>
                    <span className="text-2xl font-bold text-gray-200">
                      {ev.count}
                    </span>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="mt-3 h-7 text-xs w-full"
                    onClick={() => toast.info(`Processando ${ev.code}...`)}
                  >
                    Processar Evento
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="border border-gray-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold text-gray-900">
                Histórico de Transmissões
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead className="text-xs font-semibold">
                      Evento
                    </TableHead>
                    <TableHead className="text-xs font-semibold">
                      Competência
                    </TableHead>
                    <TableHead className="text-xs font-semibold">
                      Protocolo
                    </TableHead>
                    <TableHead className="text-xs font-semibold">
                      Status
                    </TableHead>
                    <TableHead className="text-xs font-semibold">
                      Data/Hora
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[
                    {
                      ev: "S-1200",
                      comp: "03/2026",
                      prot: "1.2.202604.0001",
                      status: "Aceito",
                      dt: "01/04/2026 09:15",
                    },
                    {
                      ev: "S-2206",
                      comp: "03/2026",
                      prot: "1.2.202604.0002",
                      status: "Aceito",
                      dt: "01/04/2026 09:18",
                    },
                    {
                      ev: "S-1200",
                      comp: "02/2026",
                      prot: "1.2.202603.0001",
                      status: "Aceito",
                      dt: "03/03/2026 10:22",
                    },
                  ].map((row, rowIdx) => (
                    <TableRow
                      key={row.prot}
                      data-ocid={`esocial.item.${rowIdx + 1}`}
                    >
                      <TableCell className="text-xs font-mono font-bold text-violet-600">
                        {row.ev}
                      </TableCell>
                      <TableCell className="text-xs">{row.comp}</TableCell>
                      <TableCell className="text-xs font-mono text-gray-500">
                        {row.prot}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className="text-xs bg-green-100 text-green-700 border-green-200"
                        >
                          {row.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-gray-500">
                        {row.dt}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* DARF Tab */}
        <TabsContent value="darf" className="space-y-4 mt-4">
          <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
            {/* Form */}
            <Card className="xl:col-span-2 border border-gray-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-gray-900">
                  Gerar DARF
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <Label className="text-xs text-gray-600">
                    Código da Receita
                  </Label>
                  <Input
                    value={darfForm.codigoReceita}
                    onChange={(e) =>
                      setDarfForm({
                        ...darfForm,
                        codigoReceita: e.target.value,
                      })
                    }
                    className="mt-1 h-9 text-sm"
                    data-ocid="darf.codigo.input"
                  />
                </div>
                <div>
                  <Label className="text-xs text-gray-600">
                    Período de Apuração
                  </Label>
                  <Input
                    value={darfForm.periodo}
                    onChange={(e) =>
                      setDarfForm({ ...darfForm, periodo: e.target.value })
                    }
                    className="mt-1 h-9 text-sm"
                    data-ocid="darf.periodo.input"
                  />
                </div>
                <div>
                  <Label className="text-xs text-gray-600">CNPJ</Label>
                  <Input
                    value={darfForm.cnpj}
                    onChange={(e) =>
                      setDarfForm({ ...darfForm, cnpj: e.target.value })
                    }
                    className="mt-1 h-9 text-sm"
                    data-ocid="darf.cnpj.input"
                  />
                </div>
                <div>
                  <Label className="text-xs text-gray-600">
                    Valor Principal (R$)
                  </Label>
                  <Input
                    placeholder="0,00"
                    value={darfForm.valorPrincipal}
                    onChange={(e) =>
                      setDarfForm({
                        ...darfForm,
                        valorPrincipal: e.target.value,
                      })
                    }
                    className="mt-1 h-9 text-sm font-mono"
                    data-ocid="darf.valor.input"
                  />
                </div>
                <div>
                  <Label className="text-xs text-gray-600">Multa (R$)</Label>
                  <Input
                    placeholder="0,00"
                    value={darfForm.multa}
                    onChange={(e) =>
                      setDarfForm({ ...darfForm, multa: e.target.value })
                    }
                    className="mt-1 h-9 text-sm font-mono"
                    data-ocid="darf.multa.input"
                  />
                </div>
                <div>
                  <Label className="text-xs text-gray-600">Juros (R$)</Label>
                  <Input
                    placeholder="0,00"
                    value={darfForm.juros}
                    onChange={(e) =>
                      setDarfForm({ ...darfForm, juros: e.target.value })
                    }
                    className="mt-1 h-9 text-sm font-mono"
                    data-ocid="darf.juros.input"
                  />
                </div>
                <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-semibold text-gray-700">
                      Total a Pagar
                    </span>
                    <span className="text-lg font-bold text-gray-900 font-mono">
                      R${" "}
                      {total.toLocaleString("pt-BR", {
                        minimumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                </div>
                <Button
                  className="w-full bg-violet-600 hover:bg-violet-700 text-white"
                  data-ocid="darf.gerar.primary_button"
                  onClick={() => toast.success("DARF gerado com sucesso!")}
                >
                  <FileText className="w-4 h-4 mr-2" /> Gerar DARF
                </Button>
              </CardContent>
            </Card>

            {/* History */}
            <Card className="xl:col-span-3 border border-gray-200">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-sm font-semibold text-gray-900">
                  Histórico de DARFs
                </CardTitle>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs gap-1"
                    onClick={() => toast.info("Exportando...")}
                  >
                    <Download className="w-3.5 h-3.5" /> Exportar
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs gap-1"
                    onClick={() => toast.info("Imprimindo...")}
                  >
                    <Printer className="w-3.5 h-3.5" /> Imprimir
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
                      <TableHead className="text-xs font-semibold">
                        Código
                      </TableHead>
                      <TableHead className="text-xs font-semibold">
                        Descrição
                      </TableHead>
                      <TableHead className="text-xs font-semibold">
                        Período
                      </TableHead>
                      <TableHead className="text-xs font-semibold">
                        Valor
                      </TableHead>
                      <TableHead className="text-xs font-semibold">
                        Status
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {darfEntries.map((d, i) => (
                      <TableRow
                        key={`${d.codigo}-${d.periodo}-${i}`}
                        data-ocid={`darf.item.${i + 1}`}
                        className="hover:bg-gray-50"
                      >
                        <TableCell className="text-xs font-mono font-bold text-violet-600">
                          {d.codigo}
                        </TableCell>
                        <TableCell className="text-xs text-gray-700">
                          {d.descricao}
                        </TableCell>
                        <TableCell className="text-xs">{d.periodo}</TableCell>
                        <TableCell className="text-xs font-mono font-semibold">
                          {d.valor}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={`text-xs ${fmtStatus(d.status)}`}
                          >
                            {d.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
