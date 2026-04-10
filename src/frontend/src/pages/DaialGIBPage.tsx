import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Activity,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  Target,
  Zap,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

type TaskStatus = "pendente" | "processando" | "concluido";

type Task = {
  id: number;
  tipo: string;
  cliente: string;
  resumo: string;
  status: TaskStatus;
  icone: string;
};

type LogEntry = {
  id: number;
  ts: string;
  msg: string;
};

const STATUS_MESSAGES = [
  { text: "Aguardando instruções...", color: "blue", state: "idle" },
  { text: "Lendo nota fiscal do Bruno...", color: "yellow", state: "working" },
  {
    text: "Calculando imposto de 2026 (IBS/CBS)...",
    color: "yellow",
    state: "working",
  },
  {
    text: "Finalizando PDF da Oficina do Marcos.",
    color: "green",
    state: "done",
  },
  {
    text: "Organizando documentos da Ana Ferreira...",
    color: "yellow",
    state: "working",
  },
  {
    text: "Verificando obrigações de março...",
    color: "yellow",
    state: "working",
  },
  {
    text: "Processando DAS do Posto Gasolina Alfa...",
    color: "yellow",
    state: "working",
  },
  { text: "SPED gerado com sucesso.", color: "green", state: "done" },
];

const LOG_MESSAGES = [
  "[INFO] Conexão com IA estabelecida",
  "[TASK] Iniciando leitura de NF-e: 001234",
  "[CALC] Aplicando alíquota IRPF tabela 2026",
  "[OK] NF-e do Bruno processada com sucesso",
  "[TASK] Gerando SPED ECD bloco B",
  "[INFO] Consultando BrasilAPI CNPJ 12.345.678/0001-90",
  "[CALC] DAS Simples Nacional — Anexo II apurado",
  "[OK] Folha de pagamento da Clínica Sorriso finalizada",
  "[TASK] Indexando PDF de obrigações DCTF",
  "[INFO] Verificando vencimentos próximos: 3 alertas",
  "[CALC] IBS/CBS 2026 calculado para Posto Alfa",
  "[OK] Balancete TechSolutions exportado em PDF",
  "[TASK] Iniciando conciliação bancária OFX",
  "[INFO] 47 transações encontradas no extrato",
  "[OK] Conciliação automática 94% concluída",
];

const INITIAL_TASKS: Task[] = [
  {
    id: 1,
    tipo: "NF-e",
    cliente: "Bruno Mendes",
    resumo: "Nota Fiscal nº 001234 — R$ 4.800,00",
    status: "concluido",
    icone: "🧾",
  },
  {
    id: 2,
    tipo: "DAS",
    cliente: "Posto Gasolina Alfa",
    resumo: "DAS Março/2026 — Apuração Simples Nacional",
    status: "processando",
    icone: "📊",
  },
  {
    id: 3,
    tipo: "SPED",
    cliente: "TechSolutions Ltda",
    resumo: "SPED ECD — Exercício 2025",
    status: "processando",
    icone: "📂",
  },
  {
    id: 4,
    tipo: "Folha",
    cliente: "Clínica Sorriso",
    resumo: "Folha de pagamento — 12 funcionários",
    status: "pendente",
    icone: "👥",
  },
  {
    id: 5,
    tipo: "IRPF",
    cliente: "Ana Ferreira",
    resumo: "IRPF 2026 — Cálculo e deduções",
    status: "pendente",
    icone: "💰",
  },
  {
    id: 6,
    tipo: "CT-e",
    cliente: "Transportes RS",
    resumo: "CT-e lote — 8 conhecimentos",
    status: "pendente",
    icone: "🚛",
  },
  {
    id: 7,
    tipo: "Balancete",
    cliente: "Padaria Pão Quente",
    resumo: "Balancete Março/2026 — Exportação PDF",
    status: "concluido",
    icone: "📈",
  },
  {
    id: 8,
    tipo: "DCTF",
    cliente: "Gráfica Visual Express",
    resumo: "DCTF Mensal — Entrega até 15/04",
    status: "pendente",
    icone: "📋",
  },
];

function statusPill(state: string) {
  if (state === "idle")
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-semibold">
        <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
        Aguardando
      </span>
    );
  if (state === "working")
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-700 text-xs font-semibold">
        <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
        Trabalhando
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-semibold">
      <span className="w-2 h-2 rounded-full bg-emerald-400" />
      Concluído
    </span>
  );
}

export default function DaialGIBPage() {
  const [statusIdx, setStatusIdx] = useState(0);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [logCounter, setLogCounter] = useState(0);
  const logRef = useRef<HTMLDivElement>(null);

  // Rotate status messages
  useEffect(() => {
    const iv = setInterval(() => {
      setStatusIdx((i) => (i + 1) % STATUS_MESSAGES.length);
    }, 3000);
    return () => clearInterval(iv);
  }, []);

  // Append logs
  useEffect(() => {
    const iv = setInterval(() => {
      const now = new Date();
      const ts = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}:${now.getSeconds().toString().padStart(2, "0")}`;
      const msg = LOG_MESSAGES[logCounter % LOG_MESSAGES.length];
      setLogs((prev) => {
        const next = [{ id: Date.now(), ts, msg }, ...prev];
        return next.slice(0, 12);
      });
      setLogCounter((c) => c + 1);
    }, 2000);
    return () => clearInterval(iv);
  }, [logCounter]);

  const current = STATUS_MESSAGES[statusIdx];

  return (
    <div className="p-6 space-y-6 bg-background min-h-full">
      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-violet-50 flex-shrink-0">
          <Activity className="w-7 h-7 text-violet-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Painel de Status — IA
          </h1>
          <p className="text-muted-foreground mt-1">
            Acompanhe em tempo real o que a IA está fazendo agora
          </p>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            label: "Tarefas hoje",
            value: "47",
            icon: CheckCircle2,
            color: "text-emerald-600",
            bg: "bg-emerald-50",
          },
          {
            label: "Processando",
            value: "3",
            icon: Loader2,
            color: "text-amber-600",
            bg: "bg-amber-50",
          },
          {
            label: "Tempo médio",
            value: "2.3min",
            icon: Clock,
            color: "text-blue-600",
            bg: "bg-blue-50",
          },
          {
            label: "Taxa de acerto",
            value: "98.7%",
            icon: Target,
            color: "text-violet-600",
            bg: "bg-violet-50",
          },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label} className="rounded-xl border border-border">
            <CardContent className="p-4 flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center flex-shrink-0`}
              >
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
              <div>
                <div className="text-2xl font-bold text-foreground">
                  {value}
                </div>
                <div className="text-xs text-muted-foreground">{label}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Live Status */}
        <Card className="rounded-xl border border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Zap className="w-4 h-4 text-violet-500" />
              Status ao Vivo
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              {statusPill(current.state)}
              <span className="text-sm font-medium text-foreground transition-all">
                {current.text}
              </span>
            </div>
            <div className="rounded-lg bg-gray-50 p-4 border border-border">
              <p className="text-xs text-muted-foreground font-medium mb-1">
                Tarefa atual
              </p>
              <p className="text-sm text-foreground">{current.text}</p>
              <div className="mt-3 h-1.5 rounded-full bg-gray-200 overflow-hidden">
                <div
                  className="h-full rounded-full bg-violet-400 transition-all duration-700"
                  style={{
                    width:
                      current.state === "working"
                        ? "65%"
                        : current.state === "done"
                          ? "100%"
                          : "10%",
                  }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Live Log */}
        <Card className="rounded-xl border border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-500" />
              Log de Atividades
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div
              ref={logRef}
              className="rounded-lg bg-gray-900 p-3 h-48 overflow-y-auto font-mono text-xs space-y-1"
            >
              {logs.length === 0 && (
                <span className="text-gray-500">Aguardando atividade...</span>
              )}
              {logs.map((l) => (
                <div
                  key={l.id}
                  className="text-emerald-400 leading-relaxed animate-in fade-in duration-500"
                >
                  <span className="text-gray-500">[{l.ts}]</span> {l.msg}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Task Queue */}
      <Card className="rounded-xl border border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-500" />
            Fila de Tarefas
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {INITIAL_TASKS.map((task) => (
              <div
                key={task.id}
                className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-gray-50 transition-colors"
                data-ocid={`gib.task.item.${task.id}`}
              >
                <span className="text-xl">{task.icone}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-foreground">
                      {task.cliente}
                    </span>
                    <Badge variant="outline" className="text-xs px-1.5 py-0">
                      {task.tipo}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground truncate">
                    {task.resumo}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {task.status === "concluido" ? (
                    <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
                      ✅ Concluído
                    </Badge>
                  ) : task.status === "processando" ? (
                    <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100">
                      ⏳ Processando
                    </Badge>
                  ) : (
                    <Badge className="bg-gray-100 text-gray-600 hover:bg-gray-100">
                      🕐 Pendente
                    </Badge>
                  )}
                  <Button variant="outline" size="sm" className="text-xs h-7">
                    Ver detalhes
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
