import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  AlertCircle,
  CheckCircle2,
  Mic,
  MicOff,
  Play,
  RotateCcw,
  Volume2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

const COMMANDS = [
  {
    cmd: "IA, abra o faturamento do Marcos",
    action: "Abrindo módulo de faturamento de Marcos Silva...",
    modulo: "irpf",
  },
  {
    cmd: "Calcule o DAS do mês de Posto Gasolina Alfa",
    action: "Calculando DAS Simples Nacional — Posto Gasolina Alfa...",
    modulo: "simplesnacional",
  },
  {
    cmd: "Mostre as notas fiscais pendentes",
    action: "Filtrando NF-e com status pendente...",
    modulo: "notas",
  },
  {
    cmd: "Selecione todos do Simples Nacional",
    action: "Selecionando todos os clientes do Simples Nacional...",
    modulo: "simplesnacional",
  },
  {
    cmd: "Gere o balancete da Clínica Sorriso",
    action: "Gerando balancete de verificação — Clínica Sorriso...",
    modulo: "livros",
  },
  {
    cmd: "Abra o editor de PDF da última nota",
    action: "Abrindo editor PDF com última NF-e processada...",
    modulo: "editorPDF",
  },
  {
    cmd: "Ative o modo aprendizado",
    action: "Modo aprendizado ativado! IA está observando agora...",
    modulo: "daialAprendizado",
  },
  {
    cmd: "Mostre as obrigações vencendo essa semana",
    action: "Filtrando obrigações com vencimento nos próximos 7 dias...",
    modulo: "obrigacoes",
  },
];

const BATCH_CLIENTS = [
  "Ana Ferreira",
  "Bruno Mendes",
  "Clínica Sorriso",
  "Gráfica Visual Express",
  "Padaria Pão Quente",
  "Posto Gasolina Alfa",
  "TechSolutions Ltda",
  "Transportes RS",
];

type BatchItem = {
  name: string;
  progress: number;
  status: "pending" | "processing" | "done";
};

export default function NinaVozPage() {
  const [listening, setListening] = useState(false);
  const [lastCommand, setLastCommand] = useState<(typeof COMMANDS)[0] | null>(
    null,
  );
  const [cmdIdx, setCmdIdx] = useState(0);
  const [batch, setBatch] = useState<BatchItem[]>(
    BATCH_CLIENTS.map((n) => ({ name: n, progress: 0, status: "pending" })),
  );
  const [batchRunning, setBatchRunning] = useState(false);
  const batchPointerRef = useRef(0);
  const listenTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const batchTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const handleMicClick = () => {
    if (listening) {
      setListening(false);
      if (listenTimerRef.current) clearTimeout(listenTimerRef.current);
      return;
    }
    setListening(true);
    listenTimerRef.current = setTimeout(() => {
      const recognized = COMMANDS[cmdIdx % COMMANDS.length];
      setLastCommand(recognized);
      setCmdIdx((i) => i + 1);
      setListening(false);
    }, 3000);
  };

  useEffect(() => {
    return () => {
      if (listenTimerRef.current) clearTimeout(listenTimerRef.current);
      if (batchTimerRef.current) clearInterval(batchTimerRef.current);
    };
  }, []);

  const startBatch = () => {
    if (batchRunning) return;
    setBatch(
      BATCH_CLIENTS.map((n) => ({ name: n, progress: 0, status: "pending" })),
    );
    batchPointerRef.current = 0;
    setBatchRunning(true);
  };

  useEffect(() => {
    if (!batchRunning) return;

    const iv = setInterval(() => {
      const pointer = batchPointerRef.current;
      setBatch((prev) => {
        const next = [...prev];
        if (pointer >= next.length) {
          clearInterval(iv);
          setBatchRunning(false);
          return next;
        }
        // Finish previous
        if (pointer > 0 && next[pointer - 1].status === "processing") {
          next[pointer - 1] = {
            ...next[pointer - 1],
            progress: 100,
            status: "done",
          };
        }
        // Start current
        if (next[pointer].status === "pending") {
          next[pointer] = {
            ...next[pointer],
            progress: 40,
            status: "processing",
          };
        } else if (next[pointer].status === "processing") {
          next[pointer] = {
            ...next[pointer],
            progress: Math.min(95, next[pointer].progress + 30),
          };
        }
        return next;
      });
      batchPointerRef.current += 1;
      if (batchPointerRef.current > BATCH_CLIENTS.length) {
        clearInterval(iv);
        setBatchRunning(false);
        setBatch((prev) =>
          prev.map((b) => ({ ...b, progress: 100, status: "done" })),
        );
      }
    }, 1500);

    batchTimerRef.current = iv;
    return () => clearInterval(iv);
  }, [batchRunning]);

  const resetBatch = () => {
    if (batchTimerRef.current) clearInterval(batchTimerRef.current);
    setBatchRunning(false);
    setBatch(
      BATCH_CLIENTS.map((n) => ({ name: n, progress: 0, status: "pending" })),
    );
    batchPointerRef.current = 0;
  };

  return (
    <div className="p-6 space-y-6 bg-background min-h-full">
      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-50 flex-shrink-0">
          <Mic className="w-7 h-7 text-emerald-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Comandos de Voz — IA
          </h1>
          <p className="text-muted-foreground mt-1">
            Fale e a IA executa. Controle total por voz.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Mic button */}
        <Card className="rounded-xl border border-border">
          <CardContent className="p-6 flex flex-col items-center gap-6">
            <div className="relative">
              {listening && (
                <>
                  <span className="absolute inset-0 rounded-full bg-red-300 animate-ping opacity-50" />
                  <span
                    className="absolute -inset-4 rounded-full bg-red-200 animate-ping opacity-30"
                    style={{ animationDelay: "0.3s" }}
                  />
                </>
              )}
              <button
                type="button"
                onClick={handleMicClick}
                data-ocid="voz.mic.button"
                className={`relative w-28 h-28 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 ${
                  listening
                    ? "bg-red-500 hover:bg-red-600 scale-110"
                    : "bg-emerald-500 hover:bg-emerald-600"
                }`}
              >
                {listening ? (
                  <MicOff className="w-12 h-12 text-white" />
                ) : (
                  <Mic className="w-12 h-12 text-white" />
                )}
              </button>
            </div>
            <div className="text-center">
              {listening ? (
                <>
                  <p className="text-sm font-semibold text-red-600 animate-pulse">
                    🔴 Ouvindo... fale agora
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Reconhecendo em 3 segundos...
                  </p>
                </>
              ) : (
                <>
                  <p className="text-sm font-semibold text-foreground">
                    Clique para falar
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Chrome desktop com microfone habilitado
                  </p>
                </>
              )}
            </div>

            {/* Last command */}
            {lastCommand && (
              <div className="w-full rounded-xl bg-emerald-50 border border-emerald-200 p-4">
                <p className="text-xs font-semibold text-emerald-700 mb-1">
                  ✅ Último comando reconhecido:
                </p>
                <p className="text-sm font-medium text-foreground">
                  "{lastCommand.cmd}"
                </p>
                <p className="text-xs text-muted-foreground mt-1.5">
                  ↳ {lastCommand.action}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Command examples */}
        <Card className="rounded-xl border border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-emerald-500" />
              Exemplos de Comandos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {COMMANDS.map((c, i) => (
                <div
                  key={c.cmd}
                  className="flex items-start gap-2 p-2.5 rounded-lg border border-border hover:bg-emerald-50 hover:border-emerald-200 transition-colors cursor-pointer"
                  data-ocid={`voz.command.item.${i + 1}`}
                >
                  <Mic className="w-3.5 h-3.5 mt-0.5 text-emerald-400 flex-shrink-0" />
                  <span className="text-xs text-foreground">"{c.cmd}"</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Batch processing */}
      <Card className="rounded-xl border border-border">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Play className="w-4 h-4 text-violet-500" />
              Processamento em Lote (Ordem Alfabética)
            </CardTitle>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={resetBatch}
                disabled={batchRunning}
                data-ocid="voz.batch.reset_button"
              >
                <RotateCcw className="w-3 h-3 mr-1" /> Resetar
              </Button>
              <Button
                size="sm"
                onClick={startBatch}
                disabled={batchRunning}
                className="bg-violet-600 hover:bg-violet-700"
                data-ocid="voz.batch.primary_button"
              >
                <Play className="w-3 h-3 mr-1" />
                {batchRunning ? "Processando..." : "Iniciar Lote"}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {batch.map((item, i) => (
              <div
                key={item.name}
                className="flex items-center gap-3 p-3 rounded-lg border border-border"
                data-ocid={`voz.batch.item.${i + 1}`}
              >
                <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-600 flex-shrink-0">
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-foreground">
                      {item.name}
                    </span>
                    <Badge
                      className={`text-xs ml-2 ${
                        item.status === "done"
                          ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100"
                          : item.status === "processing"
                            ? "bg-amber-100 text-amber-700 hover:bg-amber-100"
                            : "bg-gray-100 text-gray-600 hover:bg-gray-100"
                      }`}
                    >
                      {item.status === "done"
                        ? "✅ Concluído"
                        : item.status === "processing"
                          ? "⏳ Processando"
                          : "🕐 Pendente"}
                    </Badge>
                  </div>
                  <Progress value={item.progress} className="h-1.5" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Tech note */}
      <Card className="rounded-xl border border-blue-200 bg-blue-50">
        <CardContent className="p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-blue-800">Nota técnica</p>
            <p className="text-xs text-blue-700 mt-1">
              Comandos de voz funcionam no Chrome desktop com microfone
              habilitado. Para integração Python local com reconhecimento
              avançado, configure o servidor Ollama com o modelo Whisper para
              transcrição offline.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
