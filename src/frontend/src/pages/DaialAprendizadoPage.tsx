import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import {
  AlertCircle,
  BookOpen,
  Brain,
  CheckCircle2,
  Clock,
  Eye,
  XCircle,
} from "lucide-react";
import { useEffect, useState } from "react";

type TagType = "Navegação" | "Edição" | "Cálculo" | "Upload" | "Export";

type LogAcao = {
  id: number;
  hora: string;
  texto: string;
  tag: TagType;
};

type Regra = {
  id: number;
  descricao: string;
  gatilho: string;
  status: "ativa" | "ignorada" | "pendente";
};

const TAG_COLORS: Record<TagType, string> = {
  Navegação: "bg-blue-100 text-blue-700",
  Edição: "bg-violet-100 text-violet-700",
  Cálculo: "bg-amber-100 text-amber-700",
  Upload: "bg-emerald-100 text-emerald-700",
  Export: "bg-orange-100 text-orange-700",
};

const INITIAL_LOGS: LogAcao[] = [
  {
    id: 1,
    hora: "13:45",
    texto: "Você abriu a aba Simples Nacional para Posto Gasolina Alfa",
    tag: "Navegação",
  },
  {
    id: 2,
    hora: "13:44",
    texto: "Você editou o campo 'Receita Bruta' para R$ 48.000",
    tag: "Edição",
  },
  {
    id: 3,
    hora: "13:43",
    texto: "Você clicou em 'Calcular DAS' — resultado: R$ 2.347,20",
    tag: "Cálculo",
  },
  {
    id: 4,
    hora: "13:40",
    texto: "Você fez upload de NF-e XML — Bruno Mendes",
    tag: "Upload",
  },
  {
    id: 5,
    hora: "13:37",
    texto: "Você exportou balancete da TechSolutions em PDF",
    tag: "Export",
  },
  {
    id: 6,
    hora: "13:30",
    texto: "Você abriu Folha de Pagamento — Clínica Sorriso",
    tag: "Navegação",
  },
  {
    id: 7,
    hora: "13:28",
    texto: "Você editou INSS para 12 funcionários em lote",
    tag: "Edição",
  },
  {
    id: 8,
    hora: "13:20",
    texto: "Você calculou IRRF — resultado: R$ 1.240,80",
    tag: "Cálculo",
  },
  {
    id: 9,
    hora: "13:15",
    texto: "Você abriu Obrigações Acessórias — DCTF Mensal",
    tag: "Navegação",
  },
  {
    id: 10,
    hora: "13:10",
    texto: "Você exportou SPED ECD da Padaria Pão Quente",
    tag: "Export",
  },
];

const INITIAL_REGRAS: Regra[] = [
  {
    id: 1,
    descricao:
      "Toda sexta-feira você calcula o DAS de todos os clientes Simples Nacional",
    gatilho: "→ Agendado para automação",
    status: "pendente",
  },
  {
    id: 2,
    descricao:
      "Ao receber XML de NF-e, você sempre confere o CFOP antes de aprovar",
    gatilho: "→ Verificação automática de CFOP adicionada",
    status: "ativa",
  },
  {
    id: 3,
    descricao: "Você exporta o balancete toda última sexta do mês",
    gatilho: "→ Exportação automática programada",
    status: "pendente",
  },
  {
    id: 4,
    descricao: "Você edita o campo 'Receita Bruta' antes de calcular o DAS",
    gatilho: "→ Campo destacado automaticamente no próximo cálculo",
    status: "ativa",
  },
  {
    id: 5,
    descricao:
      "Ao abrir Folha de Pagamento, você sempre confere horas extras primeiro",
    gatilho: "→ Aba 'Horas Extras' aberta por padrão",
    status: "ignorada",
  },
  {
    id: 6,
    descricao: "Você sempre imprime o DCTF antes de transmitir",
    gatilho: "→ Impressão automática habilitada antes de envio",
    status: "pendente",
  },
];

const NEW_LOG_TEXTS: Array<{ texto: string; tag: TagType }> = [
  { texto: "Você navegou para Livros Contábeis — Razão", tag: "Navegação" },
  { texto: "Você editou o campo 'CSLL' para R$ 1.200", tag: "Edição" },
  { texto: "Você calculou IBS/CBS 2026 para TechSolutions", tag: "Cálculo" },
  { texto: "Você enviou SPED Fiscal para a Receita Federal", tag: "Upload" },
];

export default function NinaAprendizadoPage() {
  const [aprendizadoAtivo, setAprendizadoAtivo] = useState(false);
  const [logs, setLogs] = useState<LogAcao[]>(INITIAL_LOGS);
  const [regras, setRegras] = useState<Regra[]>(INITIAL_REGRAS);
  const [progresso, setProgresso] = useState(63);
  const [logNewIdx, setLogNewIdx] = useState(0);

  // Add new log entries when learning mode is on
  useEffect(() => {
    if (!aprendizadoAtivo) return;
    const iv = setInterval(() => {
      const now = new Date();
      const hora = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`;
      const entry = NEW_LOG_TEXTS[logNewIdx % NEW_LOG_TEXTS.length];
      const newLog: LogAcao = {
        id: Date.now(),
        hora,
        texto: entry.texto,
        tag: entry.tag,
      };
      setLogs((prev) => [newLog, ...prev.slice(0, 9)]);
      setLogNewIdx((i) => i + 1);
      setProgresso((p) => Math.min(p + 1, 99));
    }, 5000);
    return () => clearInterval(iv);
  }, [aprendizadoAtivo, logNewIdx]);

  const handleRegra = (id: number, action: "ativa" | "ignorada") => {
    setRegras((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: action } : r)),
    );
  };

  return (
    <div className="p-6 space-y-6 bg-background min-h-full">
      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-violet-50 flex-shrink-0">
          <Brain className="w-7 h-7 text-violet-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Modo Aprendizado — IA
          </h1>
          <p className="text-muted-foreground mt-1">
            A IA observa suas rotinas e aprende a automatizá-las
          </p>
        </div>
      </div>

      {/* Toggle */}
      <Card className="rounded-xl border border-border">
        <CardContent className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-base font-semibold text-foreground">
                Modo Aprendizado
              </p>
              <p className="text-sm text-muted-foreground mt-0.5">
                {aprendizadoAtivo
                  ? "IA está observando e registrando suas ações"
                  : "Ative para que a IA aprenda suas rotinas"}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {aprendizadoAtivo && (
                <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 animate-pulse">
                  <Eye className="w-3 h-3 mr-1" /> Observando você agora...
                </Badge>
              )}
              <Switch
                checked={aprendizadoAtivo}
                onCheckedChange={setAprendizadoAtivo}
                data-ocid="aprendizado.mode.switch"
                className="data-[state=checked]:bg-emerald-500"
              />
              <span
                className={`text-sm font-bold ${aprendizadoAtivo ? "text-emerald-600" : "text-gray-400"}`}
              >
                {aprendizadoAtivo ? "ATIVO" : "INATIVO"}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Progress */}
      <Card className="rounded-xl border border-border">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-semibold text-foreground">
              Progresso de Aprendizado
            </p>
            <span className="text-sm font-bold text-violet-600">
              {progresso}%
            </span>
          </div>
          <Progress value={progresso} className="h-3" />
          <p className="text-xs text-muted-foreground mt-2">
            IA conhece {progresso}% das suas rotinas contábeis
          </p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Action log */}
        <Card className="rounded-xl border border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Clock className="w-4 h-4 text-violet-500" />
              Log de Ações Observadas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {logs.map((log, i) => (
                <div
                  key={log.id}
                  className="flex items-start gap-2.5 p-2.5 rounded-lg border border-border text-xs"
                  data-ocid={`aprendizado.log.item.${i + 1}`}
                >
                  <span className="text-muted-foreground font-mono flex-shrink-0">
                    {log.hora}
                  </span>
                  <span className="text-foreground flex-1">{log.texto}</span>
                  <Badge
                    className={`text-xs flex-shrink-0 ${TAG_COLORS[log.tag]} hover:${TAG_COLORS[log.tag]}`}
                  >
                    {log.tag}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Learned rules */}
        <Card className="rounded-xl border border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-violet-500" />
              Regras Aprendidas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {regras.map((regra, i) => (
                <div
                  key={regra.id}
                  className={`p-3 rounded-xl border text-xs ${
                    regra.status === "ativa"
                      ? "border-emerald-200 bg-emerald-50"
                      : regra.status === "ignorada"
                        ? "border-gray-200 bg-gray-50 opacity-60"
                        : "border-border"
                  }`}
                  data-ocid={`aprendizado.rule.item.${i + 1}`}
                >
                  <p className="text-foreground font-medium">
                    {regra.descricao}
                  </p>
                  <p className="text-muted-foreground mt-0.5">
                    {regra.gatilho}
                  </p>
                  {regra.status === "pendente" && (
                    <div className="flex gap-2 mt-2">
                      <Button
                        size="sm"
                        className="h-6 text-xs bg-emerald-500 hover:bg-emerald-600"
                        onClick={() => handleRegra(regra.id, "ativa")}
                      >
                        <CheckCircle2 className="w-3 h-3 mr-1" /> Ativar
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-6 text-xs"
                        onClick={() => handleRegra(regra.id, "ignorada")}
                      >
                        <XCircle className="w-3 h-3 mr-1" /> Ignorar
                      </Button>
                    </div>
                  )}
                  {regra.status === "ativa" && (
                    <Badge className="mt-2 bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
                      ✅ Ativa
                    </Badge>
                  )}
                  {regra.status === "ignorada" && (
                    <Badge className="mt-2 bg-gray-100 text-gray-500 hover:bg-gray-100">
                      Ignorada
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Privacy note */}
      <Card className="rounded-xl border border-blue-200 bg-blue-50">
        <CardContent className="p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-blue-800">
              Aviso de Privacidade
            </p>
            <p className="text-xs text-blue-700 mt-1">
              O modo aprendizado observa apenas suas ações dentro do sistema
              WORKSPACE IA. Nenhum dado é enviado para servidores externos. Toda
              a memória é armazenada localmente e visível apenas para o
              desenvolvedor no Painel Master.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
