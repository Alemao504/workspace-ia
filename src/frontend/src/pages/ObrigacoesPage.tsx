import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  AlertTriangle,
  Bot,
  Calendar,
  CheckCircle2,
  Download,
  Plus,
  Printer,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type Modo = "manual" | "semi" | "auto";
type ObrigacaoStatus = "Entregue" | "Pendente" | "Atrasada" | "Processando";

interface Obrigacao {
  competencia: string;
  vencimento: string;
  status: ObrigacaoStatus;
  valor: string;
}

const obrigacoesData: Record<string, Obrigacao[]> = {
  dctf: [
    {
      competencia: "Mar/2026",
      vencimento: "15/04/2026",
      status: "Pendente",
      valor: "R$ 4.320,00",
    },
    {
      competencia: "Fev/2026",
      vencimento: "15/03/2026",
      status: "Entregue",
      valor: "R$ 3.870,00",
    },
    {
      competencia: "Jan/2026",
      vencimento: "15/02/2026",
      status: "Entregue",
      valor: "R$ 4.105,00",
    },
    {
      competencia: "Dez/2025",
      vencimento: "15/01/2026",
      status: "Entregue",
      valor: "R$ 3.940,00",
    },
    {
      competencia: "Nov/2025",
      vencimento: "15/12/2025",
      status: "Atrasada",
      valor: "R$ 2.650,00",
    },
  ],
  efd: [
    {
      competencia: "Mar/2026",
      vencimento: "10/04/2026",
      status: "Processando",
      valor: "R$ 7.840,00",
    },
    {
      competencia: "Fev/2026",
      vencimento: "10/03/2026",
      status: "Entregue",
      valor: "R$ 6.230,00",
    },
    {
      competencia: "Jan/2026",
      vencimento: "10/02/2026",
      status: "Entregue",
      valor: "R$ 6.780,00",
    },
    {
      competencia: "Dez/2025",
      vencimento: "10/01/2026",
      status: "Entregue",
      valor: "R$ 5.910,00",
    },
  ],
  dirf: [
    {
      competencia: "2025",
      vencimento: "28/02/2026",
      status: "Entregue",
      valor: "R$ 18.450,00",
    },
    {
      competencia: "2024",
      vencimento: "28/02/2025",
      status: "Entregue",
      valor: "R$ 15.320,00",
    },
    {
      competencia: "2023",
      vencimento: "28/02/2024",
      status: "Entregue",
      valor: "R$ 12.980,00",
    },
  ],
  rais: [
    {
      competencia: "2025",
      vencimento: "30/03/2026",
      status: "Pendente",
      valor: "R$ 0,00",
    },
    {
      competencia: "2024",
      vencimento: "30/03/2025",
      status: "Entregue",
      valor: "R$ 0,00",
    },
    {
      competencia: "2023",
      vencimento: "30/03/2024",
      status: "Entregue",
      valor: "R$ 0,00",
    },
  ],
  caged: [
    {
      competencia: "Mar/2026",
      vencimento: "07/04/2026",
      status: "Pendente",
      valor: "R$ 0,00",
    },
    {
      competencia: "Fev/2026",
      vencimento: "07/03/2026",
      status: "Entregue",
      valor: "R$ 0,00",
    },
    {
      competencia: "Jan/2026",
      vencimento: "07/02/2026",
      status: "Entregue",
      valor: "R$ 0,00",
    },
    {
      competencia: "Dez/2025",
      vencimento: "07/01/2026",
      status: "Atrasada",
      valor: "R$ 0,00",
    },
  ],
};

const statusConfig: Record<
  ObrigacaoStatus,
  { label: string; className: string }
> = {
  Entregue: {
    label: "Entregue",
    className: "bg-green-100 text-green-700 border-green-200",
  },
  Pendente: {
    label: "Pendente",
    className: "bg-yellow-100 text-yellow-700 border-yellow-200",
  },
  Atrasada: {
    label: "Atrasada",
    className: "bg-red-100 text-red-700 border-red-200",
  },
  Processando: {
    label: "Processando",
    className: "bg-blue-100 text-blue-700 border-blue-200",
  },
};

const calendarMonths = [
  {
    month: "Abril 2026",
    deadlines: [
      { day: "07", label: "CAGED Mar", color: "bg-blue-500" },
      { day: "10", label: "EFD Mar", color: "bg-purple-500" },
      { day: "15", label: "DCTF Mar", color: "bg-orange-500" },
      { day: "30", label: "RAIS 2025", color: "bg-red-500" },
    ],
  },
  {
    month: "Maio 2026",
    deadlines: [
      { day: "07", label: "CAGED Abr", color: "bg-blue-500" },
      { day: "10", label: "EFD Abr", color: "bg-purple-500" },
      { day: "15", label: "DCTF Abr", color: "bg-orange-500" },
    ],
  },
  {
    month: "Junho 2026",
    deadlines: [
      { day: "07", label: "CAGED Mai", color: "bg-blue-500" },
      { day: "10", label: "EFD Mai", color: "bg-purple-500" },
      { day: "15", label: "DCTF Mai", color: "bg-orange-500" },
    ],
  },
];

function StatusBadge({ status }: { status: ObrigacaoStatus }) {
  const cfg = statusConfig[status];
  return (
    <Badge variant="outline" className={`text-xs font-medium ${cfg.className}`}>
      {status === "Entregue" && <CheckCircle2 className="w-3 h-3 mr-1" />}
      {cfg.label}
    </Badge>
  );
}

function ObrigacaoTable({ dados }: { dados: Obrigacao[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow className="bg-gray-50">
          <TableHead className="font-semibold text-gray-700">
            Competência
          </TableHead>
          <TableHead className="font-semibold text-gray-700">
            Vencimento
          </TableHead>
          <TableHead className="font-semibold text-gray-700">Status</TableHead>
          <TableHead className="font-semibold text-gray-700">Valor</TableHead>
          <TableHead className="font-semibold text-gray-700">Ações</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {dados.map((row) => (
          <TableRow
            key={row.competencia}
            className="hover:bg-gray-50 transition-colors"
          >
            <TableCell className="font-medium text-gray-900">
              {row.competencia}
            </TableCell>
            <TableCell className="text-gray-600">{row.vencimento}</TableCell>
            <TableCell>
              <StatusBadge status={row.status} />
            </TableCell>
            <TableCell className="font-mono text-gray-900">
              {row.valor}
            </TableCell>
            <TableCell>
              <div className="flex gap-1">
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 text-xs px-2"
                  onClick={() =>
                    toast.success(`PDF gerado para ${row.competencia}`)
                  }
                >
                  PDF
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 text-xs px-2"
                  onClick={() => toast.info(`Enviando ${row.competencia}...`)}
                >
                  Enviar
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export default function ObrigacoesPage() {
  const [modo, setModo] = useState<Modo>("manual");
  const [daialBanner, setDaialBanner] = useState(false);

  const handleModo = (m: Modo) => {
    setModo(m);
    if (m === "semi") {
      setDaialBanner(true);
      toast.info("N.I.N.A está preparando as obrigações...");
    } else if (m === "auto") {
      toast.success(
        "Modo automático ativado — N.I.N.A executará e notificará.",
      );
      setDaialBanner(false);
    } else {
      setDaialBanner(false);
    }
  };

  const hasOverdue = Object.values(obrigacoesData).some((list) =>
    list.some((o) => o.status === "Atrasada"),
  );

  return (
    <div className="bg-background min-h-screen p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Calendar className="w-6 h-6 text-orange-500" />
            Obrigações Acessórias
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Gestão completa de DCTF, EFD, DIRF, RAIS e CAGED com calendário
            automático
          </p>
        </div>
        <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
          {(["manual", "semi", "auto"] as Modo[]).map((m) => (
            <button
              key={m}
              type="button"
              data-ocid={`obrigacoes.${m}.toggle`}
              onClick={() => handleModo(m)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                modo === m
                  ? "bg-white text-orange-600 shadow-sm font-semibold"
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

      {/* Daial semi-auto banner */}
      {daialBanner && (
        <div className="flex items-center justify-between bg-blue-50 border border-blue-200 rounded-xl px-5 py-4">
          <div className="flex items-center gap-3">
            <Bot className="w-5 h-5 text-blue-600 animate-pulse" />
            <div>
              <p className="font-semibold text-blue-800 text-sm">
                N.I.N.A preparando obrigações...
              </p>
              <p className="text-blue-600 text-xs">
                Verificando competências pendentes e gerando arquivos
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white"
              data-ocid="obrigacoes.daial.confirm_button"
              onClick={() => {
                setDaialBanner(false);
                toast.success("Obrigações aprovadas e enviadas!");
              }}
            >
              OK
            </Button>
            <Button
              size="sm"
              variant="outline"
              data-ocid="obrigacoes.daial.cancel_button"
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

      {/* Overdue alert */}
      {hasOverdue && (
        <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl px-5 py-3">
          <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0" />
          <div>
            <p className="font-semibold text-red-800 text-sm">
              Atenção: Obrigações atrasadas
            </p>
            <p className="text-red-600 text-xs">
              Existem obrigações vencidas. Regularize o quanto antes para evitar
              multas.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Main tabs */}
        <div className="xl:col-span-2">
          <Card className="border border-gray-200 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base font-semibold text-gray-900">
                Obrigações por Tipo
              </CardTitle>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 gap-1 text-xs"
                  onClick={() => toast.info("Gerando PDF...")}
                  data-ocid="obrigacoes.export_button"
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
                  className="h-8 gap-1 text-xs bg-orange-500 hover:bg-orange-600 text-white"
                  data-ocid="obrigacoes.add.primary_button"
                  onClick={() => toast.success("Nova obrigação adicionada!")}
                >
                  <Plus className="w-3.5 h-3.5" /> Novo
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Tabs defaultValue="dctf">
                <TabsList className="mx-4 mb-1 bg-gray-100">
                  <TabsTrigger value="dctf" data-ocid="obrigacoes.dctf.tab">
                    DCTF
                  </TabsTrigger>
                  <TabsTrigger value="efd" data-ocid="obrigacoes.efd.tab">
                    EFD Contrib.
                  </TabsTrigger>
                  <TabsTrigger value="dirf" data-ocid="obrigacoes.dirf.tab">
                    DIRF
                  </TabsTrigger>
                  <TabsTrigger value="rais" data-ocid="obrigacoes.rais.tab">
                    RAIS
                  </TabsTrigger>
                  <TabsTrigger value="caged" data-ocid="obrigacoes.caged.tab">
                    CAGED
                  </TabsTrigger>
                </TabsList>
                {Object.entries(obrigacoesData).map(([key, dados]) => (
                  <TabsContent key={key} value={key} className="mt-0">
                    <ObrigacaoTable dados={dados} />
                  </TabsContent>
                ))}
              </Tabs>
            </CardContent>
          </Card>
        </div>

        {/* Calendar */}
        <div className="space-y-4">
          <Card className="border border-gray-200 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-orange-500" />
                Calendário Fiscal — Abr a Jun 2026
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {calendarMonths.map((cm) => (
                <div key={cm.month}>
                  <p className="text-xs font-semibold text-gray-700 mb-2">
                    {cm.month}
                  </p>
                  <div className="space-y-1.5">
                    {cm.deadlines.map((d) => (
                      <div key={d.label} className="flex items-center gap-2.5">
                        <div
                          className={`w-2 h-2 rounded-full flex-shrink-0 ${d.color}`}
                        />
                        <span className="text-xs text-gray-500 w-6">
                          {d.day}
                        </span>
                        <span className="text-xs text-gray-700">{d.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border border-gray-200 shadow-sm bg-orange-50">
            <CardContent className="p-4">
              <p className="text-xs font-semibold text-orange-800 mb-1">
                📋 Resumo do mês
              </p>
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-600">Entregues</span>
                  <span className="font-semibold text-green-700">9</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-600">Pendentes</span>
                  <span className="font-semibold text-yellow-700">3</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-600">Atrasadas</span>
                  <span className="font-semibold text-red-700">2</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
