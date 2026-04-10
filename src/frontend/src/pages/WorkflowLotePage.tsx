import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CheckCircle2,
  ChevronRight,
  Clock,
  FileSearch,
  FileText,
  Layers,
  Play,
  Search,
  Square,
  XCircle,
  Zap,
} from "lucide-react";
import { useState } from "react";

type Tarefa = {
  id: string;
  cliente: string;
  tipo: string;
  status: "aguardando" | "processando" | "concluida" | "erro";
  progresso: number;
  arquivo: string;
};

const clientes = [
  "Marcos Oliveira - ME",
  "Bruno Alves - MEI",
  "Oficina do Carlos",
  "Restaurante Sol",
  "Farmácia Central",
  "Construtora ABC",
  "Pet Shop Amigos",
  "Escola Aprender",
];

const tiposServico = [
  "IRPF",
  "Simples Nacional",
  "Folha de Pagamento",
  "SPED",
  "Balanço Patrimonial",
  "DRE",
  "Obrigações Acessórias",
];

const statusConfig: Record<
  string,
  { color: string; bg: string; icon: React.ReactNode }
> = {
  aguardando: {
    color: "text-gray-600",
    bg: "bg-gray-100",
    icon: <Clock className="w-3 h-3" />,
  },
  processando: {
    color: "text-blue-600",
    bg: "bg-blue-100",
    icon: <Zap className="w-3 h-3 animate-pulse" />,
  },
  concluida: {
    color: "text-emerald-600",
    bg: "bg-emerald-100",
    icon: <CheckCircle2 className="w-3 h-3" />,
  },
  erro: {
    color: "text-red-600",
    bg: "bg-red-100",
    icon: <XCircle className="w-3 h-3" />,
  },
};

export default function WorkflowLotePage() {
  const [selecionados, setSelecionados] = useState<string[]>([]);
  const [tipoServico, setTipoServico] = useState("IRPF");
  const [rodando, setRodando] = useState(false);
  const [tarefas, setTarefas] = useState<Tarefa[]>([]);

  const toggleCliente = (c: string) => {
    setSelecionados((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c],
    );
  };

  const selecionarTodos = () => {
    setSelecionados(
      selecionados.length === clientes.length ? [] : [...clientes],
    );
  };

  const iniciarLote = () => {
    if (!selecionados.length) return;
    const novasTarefas: Tarefa[] = [...selecionados].sort().map((c, i) => ({
      id: `t${i}`,
      cliente: c,
      tipo: tipoServico,
      status: "aguardando",
      progresso: 0,
      arquivo: `${tipoServico.toLowerCase().replace(/ /g, "_")}_${c.split(" ")[0].toLowerCase()}_2026.pdf`,
    }));
    setTarefas(novasTarefas);
    setRodando(true);

    novasTarefas.forEach((t, i) => {
      setTimeout(() => {
        setTarefas((prev) =>
          prev.map((x) =>
            x.id === t.id ? { ...x, status: "processando", progresso: 30 } : x,
          ),
        );
      }, i * 1500);
      setTimeout(
        () => {
          setTarefas((prev) =>
            prev.map((x) =>
              x.id === t.id
                ? { ...x, status: "processando", progresso: 70 }
                : x,
            ),
          );
        },
        i * 1500 + 800,
      );
      setTimeout(
        () => {
          setTarefas((prev) =>
            prev.map((x) =>
              x.id === t.id ? { ...x, status: "concluida", progresso: 100 } : x,
            ),
          );
          if (i === novasTarefas.length - 1) setRodando(false);
        },
        i * 1500 + 1400,
      );
    });
  };

  const concluidas = tarefas.filter((t) => t.status === "concluida").length;
  const _emErro = tarefas.filter((t) => t.status === "erro").length;

  return (
    <div className="p-6 space-y-6 bg-white min-h-full">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Workflow em Lote</h1>
        <p className="text-gray-500 text-sm mt-1">
          Processe múltiplos clientes de uma vez. A IA executa em ordem
          alfabética, um por vez.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Configuração do Lote */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-500" /> Configurar Lote
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">
                Tipo de Serviço
              </p>
              <div className="flex flex-wrap gap-2">
                {tiposServico.map((t) => (
                  <button
                    type="button"
                    key={t}
                    onClick={() => setTipoServico(t)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      tipoServico === t
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-white text-gray-600 border-gray-200 hover:border-blue-300"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-gray-700">
                  Selecionar Clientes
                </p>
                <button
                  type="button"
                  onClick={selecionarTodos}
                  className="text-xs text-blue-600 hover:underline"
                >
                  {selecionados.length === clientes.length
                    ? "Desmarcar todos"
                    : "Selecionar todos"}
                </button>
              </div>
              <div className="space-y-1 max-h-52 overflow-y-auto border rounded-lg p-2">
                {clientes.map((c) => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => toggleCliente(c)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                      selecionados.includes(c)
                        ? "bg-blue-50 text-blue-700"
                        : "hover:bg-gray-50 text-gray-700"
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 ${
                        selecionados.includes(c)
                          ? "bg-blue-600 border-blue-600"
                          : "border-gray-300"
                      }`}
                    >
                      {selecionados.includes(c) && (
                        <CheckCircle2 className="w-3 h-3 text-white" />
                      )}
                    </div>
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <Button
              className="w-full gap-2"
              onClick={iniciarLote}
              disabled={!selecionados.length || rodando}
            >
              <Play className="w-4 h-4" />
              {rodando
                ? `Processando ${concluidas}/${selecionados.length}...`
                : `Iniciar Lote (${selecionados.length} clientes)`}
            </Button>
          </CardContent>
        </Card>

        {/* Fila de Execução */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <FileSearch className="w-4 h-4 text-purple-500" /> Fila de
              Execução
              {tarefas.length > 0 && (
                <span className="ml-auto text-xs text-gray-400">
                  {concluidas}/{tarefas.length} concluídos
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {tarefas.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center text-gray-300">
                <Layers className="w-12 h-12 mb-3" />
                <p className="text-sm">
                  Configure e inicie um lote para ver a fila
                </p>
              </div>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {tarefas.map((t) => {
                  const sc = statusConfig[t.status];
                  return (
                    <div key={t.id} className="p-3 rounded-xl border">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-7 h-7 rounded-lg ${sc.bg} flex items-center justify-center flex-shrink-0`}
                        >
                          <span className={sc.color}>{sc.icon}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-800 truncate">
                            {t.cliente}
                          </p>
                          <p className="text-xs text-gray-500 truncate">
                            {t.arquivo}
                          </p>
                        </div>
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full font-medium ${sc.bg} ${sc.color}`}
                        >
                          {t.status === "processando"
                            ? `${t.progresso}%`
                            : t.status}
                        </span>
                      </div>
                      {t.status === "processando" && (
                        <div className="mt-2 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-1.5 bg-blue-500 rounded-full transition-all duration-500"
                            style={{ width: `${t.progresso}%` }}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Auditoria Eletrônica */}
      <Card className="border-l-4 border-l-rose-500">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Search className="w-4 h-4 text-rose-500" /> Auditoria Eletrônica da
            IA
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600 mb-4">
            Varredura automática de inconsistências nos dados contábeis de todos
            os clientes.
          </p>
          <div className="grid grid-cols-3 gap-3">
            {[
              {
                label: "Divergências Fiscais",
                qtd: 3,
                cor: "text-red-600",
                bg: "bg-red-50",
              },
              {
                label: "Lançamentos Duplicados",
                qtd: 7,
                cor: "text-amber-600",
                bg: "bg-amber-50",
              },
              {
                label: "DAS não Gerados",
                qtd: 2,
                cor: "text-orange-600",
                bg: "bg-orange-50",
              },
              {
                label: "CNPJ sem Atividade",
                qtd: 1,
                cor: "text-purple-600",
                bg: "bg-purple-50",
              },
              {
                label: "Obrigações Vencidas",
                qtd: 5,
                cor: "text-rose-600",
                bg: "bg-rose-50",
              },
              {
                label: "Saldo Não Conciliado",
                qtd: 4,
                cor: "text-blue-600",
                bg: "bg-blue-50",
              },
            ].map((item) => (
              <div
                key={item.label}
                className={`${item.bg} rounded-xl p-3 flex items-center gap-3`}
              >
                <span className={`text-2xl font-bold ${item.cor}`}>
                  {item.qtd}
                </span>
                <span className={`text-xs font-medium ${item.cor}`}>
                  {item.label}
                </span>
              </div>
            ))}
          </div>
          <Button size="sm" className="mt-4 gap-1">
            <Search className="w-3 h-3" /> Iniciar Varredura Completa
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
