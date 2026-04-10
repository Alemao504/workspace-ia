import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Loader2,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type CNDStatus = "Válida" | "Vencendo" | "Irregular" | "Pendente";

type ClienteCND = {
  id: string;
  nome: string;
  cnpj: string;
  federal: CNDStatus;
  estadual: CNDStatus;
  municipal: CNDStatus;
  ultimaVerificacao: string;
  loading: boolean;
};

const initialClientes: ClienteCND[] = [
  {
    id: "1",
    nome: "Tech Solutions Ltda",
    cnpj: "12.345.678/0001-90",
    federal: "Válida",
    estadual: "Válida",
    municipal: "Válida",
    ultimaVerificacao: "03/04/2026",
    loading: false,
  },
  {
    id: "2",
    nome: "Comércio Brasil S.A.",
    cnpj: "23.456.789/0001-01",
    federal: "Vencendo",
    estadual: "Válida",
    municipal: "Irregular",
    ultimaVerificacao: "02/04/2026",
    loading: false,
  },
  {
    id: "3",
    nome: "Serviços Nacionais ME",
    cnpj: "34.567.890/0001-12",
    federal: "Válida",
    estadual: "Irregular",
    municipal: "Válida",
    ultimaVerificacao: "01/04/2026",
    loading: false,
  },
  {
    id: "4",
    nome: "Construtora Horizonte",
    cnpj: "45.678.901/0001-23",
    federal: "Válida",
    estadual: "Válida",
    municipal: "Pendente",
    ultimaVerificacao: "31/03/2026",
    loading: false,
  },
  {
    id: "5",
    nome: "Farmácia Saúde Total",
    cnpj: "56.789.012/0001-34",
    federal: "Irregular",
    estadual: "Irregular",
    municipal: "Irregular",
    ultimaVerificacao: "30/03/2026",
    loading: false,
  },
  {
    id: "6",
    nome: "Restaurante Sabores",
    cnpj: "67.890.123/0001-45",
    federal: "Válida",
    estadual: "Válida",
    municipal: "Válida",
    ultimaVerificacao: "29/03/2026",
    loading: false,
  },
  {
    id: "7",
    nome: "Auto Peças Premium",
    cnpj: "78.901.234/0001-56",
    federal: "Vencendo",
    estadual: "Vencendo",
    municipal: "Válida",
    ultimaVerificacao: "28/03/2026",
    loading: false,
  },
  {
    id: "8",
    nome: "Consultoria Apex",
    cnpj: "89.012.345/0001-67",
    federal: "Válida",
    estadual: "Pendente",
    municipal: "Pendente",
    ultimaVerificacao: "27/03/2026",
    loading: false,
  },
];

const HISTORICO_DEMO = [
  {
    data: "03/04/2026 09:45",
    federal: "Válida",
    estadual: "Válida",
    municipal: "Válida",
  },
  {
    data: "20/03/2026 14:30",
    federal: "Válida",
    estadual: "Vencendo",
    municipal: "Válida",
  },
  {
    data: "05/03/2026 10:15",
    federal: "Válida",
    estadual: "Válida",
    municipal: "Válida",
  },
];

function StatusBadge({ status }: { status: CNDStatus }) {
  if (status === "Válida") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
        <CheckCircle2 className="w-3 h-3" /> Válida
      </span>
    );
  }
  if (status === "Vencendo") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">
        <AlertTriangle className="w-3 h-3" /> Vencendo
      </span>
    );
  }
  if (status === "Irregular") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">
        <XCircle className="w-3 h-3" /> Irregular
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-500">
      Pendente
    </span>
  );
}

export default function MonitoramentoCNDPage() {
  const [clientes, setClientes] = useState<ClienteCND[]>(initialClientes);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [varrendo, setVarrendo] = useState(false);
  const [progresso, setProgresso] = useState(0);

  const validas = clientes.filter(
    (c) =>
      c.federal === "Válida" &&
      c.estadual === "Válida" &&
      c.municipal === "Válida",
  ).length;
  const vencendo = clientes.filter(
    (c) =>
      c.federal === "Vencendo" ||
      c.estadual === "Vencendo" ||
      c.municipal === "Vencendo",
  ).length;
  const irregulares = clientes.filter(
    (c) =>
      c.federal === "Irregular" ||
      c.estadual === "Irregular" ||
      c.municipal === "Irregular",
  ).length;

  const handleVerificar = (id: string) => {
    setClientes((prev) =>
      prev.map((c) => (c.id === id ? { ...c, loading: true } : c)),
    );
    setTimeout(() => {
      const statuses: CNDStatus[] = [
        "Válida",
        "Válida",
        "Válida",
        "Vencendo",
        "Irregular",
      ];
      const randomStatus = () =>
        statuses[Math.floor(Math.random() * statuses.length)];
      const hoje = new Date();
      const dataStr = `${hoje.getDate().toString().padStart(2, "0")}/${(hoje.getMonth() + 1).toString().padStart(2, "0")}/${hoje.getFullYear()}`;
      setClientes((prev) =>
        prev.map((c) =>
          c.id === id
            ? {
                ...c,
                federal: randomStatus(),
                estadual: randomStatus(),
                municipal: randomStatus(),
                ultimaVerificacao: dataStr,
                loading: false,
              }
            : c,
        ),
      );
      toast.success("Verificação concluída!");
    }, 1500);
  };

  const handleVarreurCompleta = () => {
    setVarrendo(true);
    setProgresso(0);
    const interval = setInterval(() => {
      setProgresso((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setVarrendo(false);
          toast.success(
            `Varredura concluída! ${clientes.length} clientes verificados.`,
          );
          return 100;
        }
        return prev + 5;
      });
    }, 150);
  };

  const summaryCards = [
    { label: "Total Verificadas", value: clientes.length * 3, color: "blue" },
    { label: "CNDs Válidas", value: validas * 3, color: "green" },
    { label: "Vencendo em 30 dias", value: vencendo, color: "yellow" },
    { label: "Irregulares", value: irregulares, color: "red" },
  ];

  return (
    <div className="p-6 space-y-6 animate-fade-in bg-background min-h-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-100 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-teal-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">
              Monitoramento CND
            </h1>
            <p className="text-sm text-muted-foreground">
              Certidão Negativa de Débitos por cliente
            </p>
          </div>
        </div>
        <Button
          data-ocid="cnd.varredura.button"
          onClick={handleVarreurCompleta}
          disabled={varrendo}
          className="gap-2"
        >
          {varrendo ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <RefreshCw className="w-4 h-4" />
          )}
          Varredura Completa
        </Button>
      </div>

      {/* Progress */}
      {varrendo && (
        <div className="space-y-2" data-ocid="cnd.varredura.loading_state">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Verificando CNDs...</span>
            <span className="font-medium">{progresso}%</span>
          </div>
          <Progress value={progresso} className="h-2" />
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4">
        {summaryCards.map(({ label, value, color }, idx) => {
          const bgClass =
            color === "blue"
              ? "bg-blue-50 border-blue-200"
              : color === "green"
                ? "bg-green-50 border-green-200"
                : color === "yellow"
                  ? "bg-yellow-50 border-yellow-200"
                  : "bg-red-50 border-red-200";
          const textClass =
            color === "blue"
              ? "text-blue-700"
              : color === "green"
                ? "text-green-700"
                : color === "yellow"
                  ? "text-yellow-700"
                  : "text-red-700";
          return (
            <div
              key={label}
              className={`border rounded-xl p-4 shadow-sm ${bgClass}`}
              data-ocid={`cnd.summary.item.${idx + 1}`}
            >
              <div className={`text-3xl font-bold ${textClass}`}>{value}</div>
              <div className="text-sm text-muted-foreground mt-1">{label}</div>
            </div>
          );
        })}
      </div>

      {/* Table */}
      <div className="border border-border rounded-xl overflow-hidden shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/30">
              <TableHead className="w-8" />
              <TableHead>Cliente</TableHead>
              <TableHead>CND Federal</TableHead>
              <TableHead>CND Estadual</TableHead>
              <TableHead>CND Municipal</TableHead>
              <TableHead>Última Verificação</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {clientes.map((cliente, idx) => (
              <>
                <TableRow
                  key={cliente.id}
                  className="cursor-pointer hover:bg-muted/20"
                  data-ocid={`cnd.cliente.item.${idx + 1}`}
                  onClick={() =>
                    setExpandedId(expandedId === cliente.id ? null : cliente.id)
                  }
                >
                  <TableCell>
                    {expandedId === cliente.id ? (
                      <ChevronDown className="w-4 h-4 text-muted-foreground" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    )}
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium text-sm">{cliente.nome}</div>
                      <div className="text-xs text-muted-foreground">
                        {cliente.cnpj}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={cliente.federal} />
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={cliente.estadual} />
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={cliente.municipal} />
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {cliente.ultimaVerificacao}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      data-ocid={`cnd.verificar.button.${idx + 1}`}
                      disabled={cliente.loading}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleVerificar(cliente.id);
                      }}
                    >
                      {cliente.loading ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        "Verificar"
                      )}
                    </Button>
                  </TableCell>
                </TableRow>
                {expandedId === cliente.id && (
                  <TableRow key={`${cliente.id}-hist`}>
                    <TableCell colSpan={7} className="bg-muted/10 px-8 py-4">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                        Histórico de Verificações
                      </p>
                      <div className="space-y-2">
                        {HISTORICO_DEMO.map((h) => (
                          <div
                            key={h.data}
                            className="flex items-center gap-4 text-sm p-2 rounded-lg bg-white border border-border"
                          >
                            <span className="text-muted-foreground w-40">
                              {h.data}
                            </span>
                            <span className="flex items-center gap-1">
                              Federal:{" "}
                              <StatusBadge status={h.federal as CNDStatus} />
                            </span>
                            <span className="flex items-center gap-1">
                              Estadual:{" "}
                              <StatusBadge status={h.estadual as CNDStatus} />
                            </span>
                            <span className="flex items-center gap-1">
                              Municipal:{" "}
                              <StatusBadge status={h.municipal as CNDStatus} />
                            </span>
                          </div>
                        ))}
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
