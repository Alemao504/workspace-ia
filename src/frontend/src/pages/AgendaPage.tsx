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
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Plus,
  User,
  Users,
} from "lucide-react";
import { useState } from "react";

type Tarefa = {
  id: number;
  titulo: string;
  cliente: string;
  responsavel: string;
  prazo: string;
  prioridade: "alta" | "media" | "baixa";
  status: "pendente" | "em_andamento" | "concluida" | "atrasada";
  categoria: string;
};

const tarefas: Tarefa[] = [
  {
    id: 1,
    titulo: "Entregar IRPF do Marcos",
    cliente: "Marcos Oliveira",
    responsavel: "Ana Costa",
    prazo: "2026-04-30",
    prioridade: "alta",
    status: "em_andamento",
    categoria: "IRPF",
  },
  {
    id: 2,
    titulo: "DAS Simples Nacional - Abril",
    cliente: "Oficina do Carlos",
    responsavel: "Carlos Lima",
    prazo: "2026-04-20",
    prioridade: "alta",
    status: "pendente",
    categoria: "Simples",
  },
  {
    id: 3,
    titulo: "Conciliar extrato OFX",
    cliente: "Restaurante Sol",
    responsavel: "Ana Costa",
    prazo: "2026-04-15",
    prioridade: "media",
    status: "concluida",
    categoria: "Bancário",
  },
  {
    id: 4,
    titulo: "Folha de pagamento Março",
    cliente: "Construtora ABC",
    responsavel: "Carlos Lima",
    prazo: "2026-04-05",
    prioridade: "alta",
    status: "atrasada",
    categoria: "Folha",
  },
  {
    id: 5,
    titulo: "SPED Contábil 2025",
    cliente: "Farmácia Central",
    responsavel: "Bruno Melo",
    prazo: "2026-05-31",
    prioridade: "media",
    status: "pendente",
    categoria: "SPED",
  },
  {
    id: 6,
    titulo: "Balanço Patrimonial Q1",
    cliente: "Marcos Oliveira",
    responsavel: "Bruno Melo",
    prazo: "2026-04-10",
    prioridade: "baixa",
    status: "concluida",
    categoria: "Contábil",
  },
];

const colaboradores = ["Todos", "Ana Costa", "Carlos Lima", "Bruno Melo"];

const priorColor: Record<string, string> = {
  alta: "bg-red-100 text-red-700",
  media: "bg-amber-100 text-amber-700",
  baixa: "bg-blue-100 text-blue-700",
};

const statusColor: Record<string, string> = {
  pendente: "bg-gray-100 text-gray-600",
  em_andamento: "bg-blue-100 text-blue-700",
  concluida: "bg-emerald-100 text-emerald-700",
  atrasada: "bg-red-100 text-red-700",
};

const statusLabel: Record<string, string> = {
  pendente: "Pendente",
  em_andamento: "Em Andamento",
  concluida: "Concluída",
  atrasada: "Atrasada",
};

export default function AgendaPage() {
  const [colaboradorFiltro, setColaboradorFiltro] = useState("Todos");
  const [showForm, setShowForm] = useState(false);
  const [_view, _setView] = useState("lista");

  const filtered = tarefas.filter(
    (t) => colaboradorFiltro === "Todos" || t.responsavel === colaboradorFiltro,
  );

  const pendentes = filtered.filter((t) => t.status === "pendente").length;
  const andamento = filtered.filter((t) => t.status === "em_andamento").length;
  const concluidas = filtered.filter((t) => t.status === "concluida").length;
  const atrasadas = filtered.filter((t) => t.status === "atrasada").length;

  return (
    <div className="p-6 space-y-6 bg-background min-h-full">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Agenda e Tarefas
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Controle de tarefas por colaborador com prazos e status
          </p>
        </div>
        <div className="flex gap-2">
          <Select
            value={colaboradorFiltro}
            onValueChange={setColaboradorFiltro}
          >
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {colaboradores.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={() => setShowForm(!showForm)} className="gap-2">
            <Plus className="w-4 h-4" /> Nova Tarefa
          </Button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-4 gap-4">
        {[
          {
            label: "Pendentes",
            value: pendentes,
            color: "text-gray-700",
            bg: "bg-gray-100",
            icon: Clock,
          },
          {
            label: "Em Andamento",
            value: andamento,
            color: "text-blue-700",
            bg: "bg-blue-100",
            icon: AlertCircle,
          },
          {
            label: "Concluídas",
            value: concluidas,
            color: "text-emerald-700",
            bg: "bg-emerald-100",
            icon: CheckCircle2,
          },
          {
            label: "Atrasadas",
            value: atrasadas,
            color: "text-red-700",
            bg: "bg-red-100",
            icon: AlertCircle,
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label} className="border-0 shadow-sm">
              <CardContent className="p-4 flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl ${item.bg} flex items-center justify-center`}
                >
                  <Icon className={`w-5 h-5 ${item.color}`} />
                </div>
                <div>
                  <p className="text-xs text-gray-500">{item.label}</p>
                  <p className={`text-2xl font-bold ${item.color}`}>
                    {item.value}
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {showForm && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader className="pb-2">
            <CardTitle className="text-base text-blue-800">
              Nova Tarefa
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-3">
              <Input placeholder="Título da tarefa" className="bg-white" />
              <Input placeholder="Cliente" className="bg-white" />
              <Select>
                <SelectTrigger className="bg-white">
                  <SelectValue placeholder="Responsável" />
                </SelectTrigger>
                <SelectContent>
                  {colaboradores.slice(1).map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input placeholder="Prazo" type="date" className="bg-white" />
              <Select>
                <SelectTrigger className="bg-white">
                  <SelectValue placeholder="Prioridade" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="alta">Alta</SelectItem>
                  <SelectItem value="media">Média</SelectItem>
                  <SelectItem value="baixa">Baixa</SelectItem>
                </SelectContent>
              </Select>
              <Select>
                <SelectTrigger className="bg-white">
                  <SelectValue placeholder="Categoria" />
                </SelectTrigger>
                <SelectContent>
                  {[
                    "IRPF",
                    "Simples",
                    "Folha",
                    "SPED",
                    "Contábil",
                    "Bancário",
                  ].map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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

      <Tabs defaultValue="lista">
        <TabsList>
          <TabsTrigger value="lista">Lista de Tarefas</TabsTrigger>
          <TabsTrigger value="kanban">Kanban</TabsTrigger>
          <TabsTrigger value="equipe">Por Colaborador</TabsTrigger>
        </TabsList>

        <TabsContent value="lista" className="mt-4">
          <div className="space-y-2">
            {filtered.map((t) => (
              <div
                key={t.id}
                className="flex items-center gap-4 p-4 rounded-xl border hover:bg-muted/30 transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-foreground">
                      {t.titulo}
                    </span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${priorColor[t.prioridade]}`}
                    >
                      {t.prioridade.charAt(0).toUpperCase() +
                        t.prioridade.slice(1)}
                    </span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor[t.status]}`}
                    >
                      {statusLabel[t.status]}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {t.cliente}
                    </span>
                    <span className="flex items-center gap-1">
                      <User className="w-3 h-3" />
                      {t.responsavel}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      Prazo:{" "}
                      {new Date(`${t.prazo}T00:00:00`).toLocaleDateString(
                        "pt-BR",
                      )}
                    </span>
                    <Badge variant="outline" className="text-xs">
                      {t.categoria}
                    </Badge>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" className="h-7 text-xs">
                    Editar
                  </Button>
                  <Button size="sm" variant="outline" className="h-7 text-xs">
                    Concluir
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="kanban" className="mt-4">
          <div className="grid grid-cols-4 gap-4">
            {["pendente", "em_andamento", "concluida", "atrasada"].map((s) => (
              <div key={s} className="space-y-2">
                <div
                  className={`px-3 py-2 rounded-lg font-semibold text-xs uppercase tracking-wide ${statusColor[s]}`}
                >
                  {statusLabel[s]} (
                  {filtered.filter((t) => t.status === s).length})
                </div>
                {filtered
                  .filter((t) => t.status === s)
                  .map((t) => (
                    <Card
                      key={t.id}
                      className="cursor-pointer hover:shadow-md transition-shadow"
                    >
                      <CardContent className="p-3">
                        <p className="text-sm font-medium text-gray-800">
                          {t.titulo}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {t.cliente}
                        </p>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-xs text-gray-400">
                            {t.responsavel}
                          </span>
                          <span
                            className={`text-xs px-1.5 py-0.5 rounded ${priorColor[t.prioridade]}`}
                          >
                            {t.prioridade}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="equipe" className="mt-4">
          <div className="grid grid-cols-3 gap-4">
            {colaboradores.slice(1).map((col) => {
              const tarefasCol = tarefas.filter((t) => t.responsavel === col);
              return (
                <Card key={col}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                        <User className="w-4 h-4 text-blue-600" />
                      </div>
                      {col}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {tarefasCol.map((t) => (
                      <div
                        key={t.id}
                        className="p-2 rounded-lg bg-muted/40 border"
                      >
                        <p className="text-xs font-medium text-foreground">
                          {t.titulo}
                        </p>
                        <div className="flex items-center justify-between mt-1">
                          <span
                            className={`text-xs px-1.5 py-0.5 rounded ${statusColor[t.status]}`}
                          >
                            {statusLabel[t.status]}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {new Date(`${t.prazo}T00:00:00`).toLocaleDateString(
                              "pt-BR",
                            )}
                          </span>
                        </div>
                      </div>
                    ))}
                    {tarefasCol.length === 0 && (
                      <p className="text-xs text-muted-foreground text-center py-4">
                        Nenhuma tarefa
                      </p>
                    )}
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
