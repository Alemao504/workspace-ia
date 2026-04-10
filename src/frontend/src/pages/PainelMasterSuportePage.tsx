import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Bot,
  CheckCircle2,
  Clock,
  MessageSquare,
  PhoneCall,
  Send,
  User,
  Zap,
} from "lucide-react";
import { useState } from "react";

type Ticket = {
  id: string;
  usuario: string;
  email: string;
  assunto: string;
  mensagem: string;
  prioridade: "urgente" | "normal" | "baixa";
  status: "aguardando" | "em_atendimento" | "resolvido";
  abertura: string;
  tempoEspera: string;
};

const tickets: Ticket[] = [
  {
    id: "T001",
    usuario: "Ana Costa",
    email: "ana@escritorioabc.com.br",
    assunto: "Erro ao gerar SPED",
    mensagem:
      "Quando tento gerar o SPED ECD, da timeout depois de 30 segundos.",
    prioridade: "urgente",
    status: "aguardando",
    abertura: "Hoje 14:15",
    tempoEspera: "17 min",
  },
  {
    id: "T002",
    usuario: "Ricardo Mendes",
    email: "r.mendes@rmcontab.com",
    assunto: "Duvida sobre IRPF 2026",
    mensagem: "Como lanco despesas medicas do conjuge na declaracao?",
    prioridade: "normal",
    status: "em_atendimento",
    abertura: "Hoje 13:30",
    tempoEspera: "5 min",
  },
  {
    id: "T003",
    usuario: "Julia Ferreira",
    email: "julia@contabil.me",
    assunto: "Nao consigo fazer login",
    mensagem: "Esqueci a senha e o codigo de recuperacao nao chega.",
    prioridade: "urgente",
    status: "aguardando",
    abertura: "Hoje 12:45",
    tempoEspera: "1h 27 min",
  },
  {
    id: "T004",
    usuario: "Carlos Lima",
    email: "carlos@contabilcel.com",
    assunto: "Solicitacao de NFS-e",
    mensagem: "Preciso emitir NFS-e para cliente de outro municipio.",
    prioridade: "baixa",
    status: "resolvido",
    abertura: "Ontem 16:20",
    tempoEspera: "Resolvido",
  },
];

const priorColor: Record<string, string> = {
  urgente: "bg-red-100 text-red-700",
  normal: "bg-blue-100 text-blue-700",
  baixa: "bg-gray-100 text-gray-600",
};

const statusColor: Record<string, string> = {
  aguardando: "bg-amber-100 text-amber-700",
  em_atendimento: "bg-blue-100 text-blue-700",
  resolvido: "bg-emerald-100 text-emerald-700",
};

const statusLabel: Record<string, string> = {
  aguardando: "Aguardando",
  em_atendimento: "Em Atendimento",
  resolvido: "Resolvido",
};

const buildIAResponse = (assunto: string) =>
  `Diagnostico Claude API para: "${assunto}"\n\nPossivel causa: O timeout na geracao do SPED ECD ocorre quando o volume de lancamentos supera 10.000 registros por empresa.\n\nSolucao sugerida: Oriente o usuario a gerar o SPED por trimestre em vez de anual, ou aumente o timeout da requisicao no script Python local para 120 segundos.\n\nResposta sugerida:\nOla! Identifiquei a causa do problema. Tente gerar o SPED por periodo trimestral. Se o problema persistir, entre em contato novamente.`;

export default function PainelMasterSuportePage() {
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(
    tickets[0],
  );
  const [resposta, setResposta] = useState("");
  const [iaResponse, setIaResponse] = useState("");
  const [loadingIA, setLoadingIA] = useState(false);

  const handleIA = () => {
    if (!selectedTicket) return;
    setLoadingIA(true);
    setTimeout(() => {
      setIaResponse(buildIAResponse(selectedTicket.assunto));
      setLoadingIA(false);
    }, 1800);
  };

  return (
    <div className="p-6 space-y-4 bg-background min-h-full">
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Suporte ao Cliente
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Fila de chamados com diagnostico automatico via Claude API
        </p>
      </div>

      <div className="flex gap-4 h-[calc(100vh-200px)]">
        {/* Fila de Tickets */}
        <div className="w-80 flex-shrink-0 border rounded-xl overflow-hidden flex flex-col">
          <div className="px-4 py-3 bg-muted/30 border-b flex items-center justify-between">
            <span className="font-semibold text-sm text-foreground">
              Fila de Suporte
            </span>
            <Badge className="bg-red-100 text-red-700 text-xs">
              {tickets.filter((t) => t.status === "aguardando").length}{" "}
              aguardando
            </Badge>
          </div>
          <div className="flex-1 overflow-y-auto">
            {tickets.map((t) => (
              <button
                type="button"
                key={t.id}
                onClick={() => setSelectedTicket(t)}
                className={`w-full p-3 border-b text-left hover:bg-muted/30 transition-colors ${
                  selectedTicket?.id === t.id
                    ? "bg-primary/10 border-l-4 border-l-primary"
                    : ""
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-mono text-gray-400">
                    {t.id}
                  </span>
                  <span
                    className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${priorColor[t.prioridade]}`}
                  >
                    {t.prioridade}
                  </span>
                </div>
                <p className="text-sm font-medium text-foreground truncate">
                  {t.assunto}
                </p>
                <p className="text-xs text-muted-foreground">{t.usuario}</p>
                <div className="flex items-center justify-between mt-1">
                  <span
                    className={`text-xs px-1.5 py-0.5 rounded-full ${statusColor[t.status]}`}
                  >
                    {statusLabel[t.status]}
                  </span>
                  <span className="text-xs text-gray-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {t.tempoEspera}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Painel de Atendimento */}
        {selectedTicket && (
          <div className="flex-1 border rounded-xl flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b bg-muted/30 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-foreground">
                  {selectedTicket.assunto}
                </h3>
                <p className="text-xs text-gray-500">
                  {selectedTicket.usuario} {selectedTicket.email}{" "}
                  {selectedTicket.abertura}
                </p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="gap-1">
                  <PhoneCall className="w-3 h-3" /> Ligar
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1 text-emerald-600"
                >
                  <CheckCircle2 className="w-3 h-3" /> Resolver
                </Button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <User className="w-4 h-4 text-blue-600" />
                </div>
                <div className="bg-blue-50 rounded-2xl rounded-tl-none px-4 py-3 max-w-md">
                  <p className="text-sm text-gray-700">
                    {selectedTicket.mensagem}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {selectedTicket.abertura}
                  </p>
                </div>
              </div>

              <div className="border border-purple-200 rounded-xl p-4 bg-purple-50">
                <div className="flex items-center gap-2 mb-3">
                  <Bot className="w-4 h-4 text-purple-600" />
                  <span className="text-sm font-semibold text-purple-700">
                    Diagnostico Claude API
                  </span>
                </div>
                {iaResponse ? (
                  <pre className="text-xs text-gray-700 whitespace-pre-wrap font-sans">
                    {iaResponse}
                  </pre>
                ) : (
                  <div className="flex flex-col items-start gap-2">
                    <p className="text-xs text-muted-foreground">
                      Analise este chamado com IA para obter diagnostico e
                      sugestao de resposta.
                    </p>
                    <Button
                      size="sm"
                      onClick={handleIA}
                      disabled={loadingIA}
                      className="gap-1"
                    >
                      <Zap className="w-3 h-3" />
                      {loadingIA ? "Analisando..." : "Analisar com Claude API"}
                    </Button>
                  </div>
                )}
              </div>
            </div>

            <div className="border-t p-4 flex gap-3">
              <Textarea
                placeholder="Digite sua resposta..."
                value={resposta}
                onChange={(e) => setResposta(e.target.value)}
                className="flex-1 min-h-[60px] max-h-[120px] resize-none"
              />
              <Button className="gap-1 self-end" disabled={!resposta.trim()}>
                <Send className="w-4 h-4" /> Enviar
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
