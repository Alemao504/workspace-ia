import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Building2,
  CheckCircle2,
  Clock,
  DollarSign,
  FileText,
  Plus,
  Printer,
  Send,
  TrendingUp,
  XCircle,
} from "lucide-react";
import { useState } from "react";

const honorarios = [
  {
    id: 1,
    cliente: "Marcos Oliveira - ME",
    servico: "Contabilidade Mensal",
    valor: 850,
    vencimento: "2026-04-10",
    status: "pendente",
  },
  {
    id: 2,
    cliente: "Bruno Alves - MEI",
    servico: "IRPF 2026",
    valor: 320,
    vencimento: "2026-04-05",
    status: "pago",
  },
  {
    id: 3,
    cliente: "Oficina do Carlos",
    servico: "Simples Nacional",
    valor: 1200,
    vencimento: "2026-04-15",
    status: "pendente",
  },
  {
    id: 4,
    cliente: "Restaurante Sol",
    servico: "Folha de Pagamento",
    valor: 650,
    vencimento: "2026-03-30",
    status: "atrasado",
  },
  {
    id: 5,
    cliente: "Farmácia Central",
    servico: "SPED Contábil",
    valor: 980,
    vencimento: "2026-04-20",
    status: "pago",
  },
  {
    id: 6,
    cliente: "Construtora ABC",
    servico: "Lucro Presumido",
    valor: 2400,
    vencimento: "2026-04-08",
    status: "pendente",
  },
];

const nfse = [
  {
    id: 1,
    numero: "NFS-e 001/2026",
    cliente: "Marcos Oliveira - ME",
    valor: 850,
    emissao: "2026-04-01",
    status: "emitida",
  },
  {
    id: 2,
    numero: "NFS-e 002/2026",
    cliente: "Bruno Alves - MEI",
    valor: 320,
    emissao: "2026-04-01",
    status: "emitida",
  },
  {
    id: 3,
    numero: "NFS-e 003/2026",
    cliente: "Restaurante Sol",
    valor: 650,
    emissao: "2026-03-01",
    status: "cancelada",
  },
];

const statusColor: Record<string, string> = {
  pago: "bg-emerald-100 text-emerald-700",
  pendente: "bg-amber-100 text-amber-700",
  atrasado: "bg-red-100 text-red-700",
  emitida: "bg-blue-100 text-blue-700",
  cancelada: "bg-gray-100 text-gray-500",
};

const statusIcon: Record<string, React.ReactNode> = {
  pago: <CheckCircle2 className="w-3 h-3" />,
  pendente: <Clock className="w-3 h-3" />,
  atrasado: <XCircle className="w-3 h-3" />,
  emitida: <CheckCircle2 className="w-3 h-3" />,
  cancelada: <XCircle className="w-3 h-3" />,
};

export default function AdministracaoPage() {
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);

  const totalPendente = honorarios
    .filter((h) => h.status === "pendente")
    .reduce((s, h) => s + h.valor, 0);
  const totalAtrasado = honorarios
    .filter((h) => h.status === "atrasado")
    .reduce((s, h) => s + h.valor, 0);
  const totalPago = honorarios
    .filter((h) => h.status === "pago")
    .reduce((s, h) => s + h.valor, 0);

  const filtered = honorarios.filter(
    (h) =>
      h.cliente.toLowerCase().includes(search.toLowerCase()) ||
      h.servico.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="p-6 space-y-6 bg-background min-h-full">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Administração do Escritório
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Honorários, NFS-e e controle financeiro do escritório
          </p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} className="gap-2">
          <Plus className="w-4 h-4" /> Novo Honorário
        </Button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="border-0 bg-gradient-to-br from-emerald-50 to-green-100">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-xs text-emerald-600 font-medium">Recebido</p>
                <p className="text-xl font-bold text-emerald-700">
                  R$ {totalPago.toLocaleString("pt-BR")}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 bg-gradient-to-br from-amber-50 to-yellow-100">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center">
                <Clock className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-xs text-amber-600 font-medium">A Receber</p>
                <p className="text-xl font-bold text-amber-700">
                  R$ {totalPendente.toLocaleString("pt-BR")}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 bg-gradient-to-br from-red-50 to-rose-100">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-500 flex items-center justify-center">
                <XCircle className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-xs text-red-600 font-medium">Atrasado</p>
                <p className="text-xl font-bold text-red-700">
                  R$ {totalAtrasado.toLocaleString("pt-BR")}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {showForm && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader className="pb-2">
            <CardTitle className="text-base text-blue-800">
              Novo Honorário
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-4 gap-3">
              <Input placeholder="Cliente" className="bg-white" />
              <Input placeholder="Serviço" className="bg-white" />
              <Input
                placeholder="Valor (R$)"
                type="number"
                className="bg-white"
              />
              <Input
                placeholder="Vencimento"
                type="date"
                className="bg-white"
              />
            </div>
            <div className="flex gap-2 mt-3">
              <Button size="sm">Salvar</Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowForm(false)}
              >
                Cancelar
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="honorarios">
        <TabsList>
          <TabsTrigger value="honorarios">
            <DollarSign className="w-4 h-4 mr-1" />
            Honorários
          </TabsTrigger>
          <TabsTrigger value="nfse">
            <FileText className="w-4 h-4 mr-1" />
            NFS-e do Escritório
          </TabsTrigger>
          <TabsTrigger value="relatorio">
            <TrendingUp className="w-4 h-4 mr-1" />
            Relatório Financeiro
          </TabsTrigger>
        </TabsList>

        <TabsContent value="honorarios" className="space-y-3 mt-4">
          <Input
            placeholder="Buscar cliente ou serviço..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
          <div className="rounded-xl border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/30">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">
                    Cliente
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">
                    Serviço
                  </th>
                  <th className="text-right px-4 py-3 font-semibold text-muted-foreground">
                    Valor
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">
                    Vencimento
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">
                    Status
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filtered.map((h) => (
                  <tr key={h.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium text-foreground">
                      {h.cliente}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {h.servico}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">
                      R$ {h.valor.toLocaleString("pt-BR")}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {new Date(`${h.vencimento}T00:00:00`).toLocaleDateString(
                        "pt-BR",
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${statusColor[h.status]}`}
                      >
                        {statusIcon[h.status]}{" "}
                        {h.status.charAt(0).toUpperCase() + h.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 px-2 text-xs gap-1"
                        >
                          <Send className="w-3 h-3" /> Cobrar
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 px-2 text-xs gap-1"
                        >
                          <Printer className="w-3 h-3" /> NFS-e
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="nfse" className="space-y-4 mt-4">
          <div className="flex justify-between items-center">
            <p className="text-sm text-muted-foreground">
              Notas de serviço emitidas pelo escritório
            </p>
            <Button size="sm" className="gap-1">
              <Plus className="w-3 h-3" /> Emitir NFS-e
            </Button>
          </div>
          <div className="rounded-xl border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/30">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">
                    Número
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">
                    Cliente
                  </th>
                  <th className="text-right px-4 py-3 font-semibold text-muted-foreground">
                    Valor
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">
                    Emissão
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">
                    Status
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-muted-foreground">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {nfse.map((n) => (
                  <tr key={n.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium text-blue-600">
                      {n.numero}
                    </td>
                    <td className="px-4 py-3 text-foreground">{n.cliente}</td>
                    <td className="px-4 py-3 text-right font-semibold">
                      R$ {n.valor.toLocaleString("pt-BR")}
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {new Date(`${n.emissao}T00:00:00`).toLocaleDateString(
                        "pt-BR",
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${statusColor[n.status]}`}
                      >
                        {statusIcon[n.status]}{" "}
                        {n.status.charAt(0).toUpperCase() + n.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 px-2 text-xs"
                        >
                          <Printer className="w-3 h-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 px-2 text-xs"
                        >
                          <Send className="w-3 h-3" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="relatorio" className="mt-4">
          <div className="grid grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Faturamento por Mês</CardTitle>
              </CardHeader>
              <CardContent>
                {["Janeiro", "Fevereiro", "Março", "Abril"].map((mes, i) => {
                  const vals = [8200, 9100, 7800, 6400];
                  const max = 10000;
                  return (
                    <div key={mes} className="mb-3">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600">{mes}</span>
                        <span className="font-semibold">
                          R$ {vals[i].toLocaleString("pt-BR")}
                        </span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full">
                        <div
                          className="h-2 bg-blue-500 rounded-full transition-all"
                          style={{ width: `${(vals[i] / max) * 100}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Resumo do Período</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  {
                    label: "Total faturado (ano)",
                    valor: "R$ 41.200",
                    cor: "text-blue-600",
                  },
                  {
                    label: "Média mensal",
                    valor: "R$ 10.300",
                    cor: "text-purple-600",
                  },
                  {
                    label: "Clientes ativos",
                    valor: "24",
                    cor: "text-emerald-600",
                  },
                  {
                    label: "Inadimplência",
                    valor: "8.5%",
                    cor: "text-red-600",
                  },
                  {
                    label: "Ticket médio",
                    valor: "R$ 870",
                    cor: "text-amber-600",
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex justify-between items-center py-2 border-b last:border-0"
                  >
                    <span className="text-sm text-gray-600">{item.label}</span>
                    <span className={`font-bold text-sm ${item.cor}`}>
                      {item.valor}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <div className="rounded-xl border border-blue-100 bg-blue-50 px-5 py-3 flex items-center gap-3">
        <Building2 className="w-5 h-5 text-blue-500" />
        <p className="text-sm text-blue-700">
          Emissão de NFS-e real requer certificado digital A1 e conexão com a
          prefeitura municipal.
        </p>
      </div>
    </div>
  );
}
