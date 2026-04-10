import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Eye,
  EyeOff,
  MessageSquare,
  Monitor,
  MonitorOff,
  Mouse,
  Send,
  Users,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

type ContadorOnline = {
  id: string;
  nome: string;
  email: string;
  paginaAtual: string;
  tempoSessao: string;
  ativo: boolean;
};

const contadores: ContadorOnline[] = [
  {
    id: "1",
    nome: "Ana Costa",
    email: "ana@escritorioabc.com.br",
    paginaAtual: "Conciliação Bancária",
    tempoSessao: "1h 24m",
    ativo: true,
  },
  {
    id: "2",
    nome: "Ricardo Mendes",
    email: "r.mendes@rmcontab.com",
    paginaAtual: "IRPF 2026",
    tempoSessao: "42m",
    ativo: true,
  },
  {
    id: "3",
    nome: "Julia Ferreira",
    email: "julia@contabil.me",
    paginaAtual: "Login",
    tempoSessao: "3m",
    ativo: true,
  },
  {
    id: "4",
    nome: "Carlos Lima",
    email: "carlos@contabilcel.com",
    paginaAtual: "---",
    tempoSessao: "Offline",
    ativo: false,
  },
];

const telas = [
  {
    aba: "Conciliação Bancária",
    conteudo:
      "[Tela: Importar extrato OFX]\n[Tabela com 23 lançamentos pendentes de conciliação]\n[Boto: Conciliar Automaticamente]\n[Status: 14/23 conciliados]",
  },
  {
    aba: "IRPF 2026",
    conteudo:
      "[Tela: Declaração de Ajuste Anual]\n[Rendimentos tributáveis: R$ 84.200,00]\n[Deduções: Dependentes, Despesas Medicas]\n[Imposto apurado: R$ 4.320,00]",
  },
];

const mensagensChat = [
  { de: "sistema", texto: "Sessão iniciada com Ana Costa", ts: "14:32" },
  {
    de: "dev",
    texto:
      "Olá Ana, estou vendo sua tela. Você precisa primeiro importar o arquivo OFX antes de conciliar.",
    ts: "14:33",
  },
  { de: "sistema", texto: "Ana clicou em 'Importar OFX'", ts: "14:33" },
];

export default function PainelMasterRemotoPage() {
  const [selected, setSelected] = useState<ContadorOnline | null>(
    contadores[0],
  );
  const [sessaoAtiva, setSessaoAtiva] = useState(false);
  const [msg, setMsg] = useState("");
  const [chat, setChat] = useState(mensagensChat);
  const [telaIdx, setTelaIdx] = useState(0);
  const ticker = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (sessaoAtiva) {
      ticker.current = setInterval(() => {
        setTelaIdx((prev) => (prev + 1) % telas.length);
      }, 4000);
    } else {
      if (ticker.current) clearInterval(ticker.current);
    }
    return () => {
      if (ticker.current) clearInterval(ticker.current);
    };
  }, [sessaoAtiva]);

  const enviarMsg = () => {
    if (!msg.trim()) return;
    setChat((prev) => [
      ...prev,
      {
        de: "dev",
        texto: msg,
        ts: new Date().toLocaleTimeString("pt-BR", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);
    setMsg("");
  };

  return (
    <div className="p-6 space-y-6 bg-background min-h-full">
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Suporte Remoto em Tempo Real
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Visualize e auxilie contadores em tempo real sem instalar nada
        </p>
      </div>

      <div className="flex gap-4 h-[calc(100vh-220px)]">
        {/* Lista de contadores online */}
        <div className="w-64 flex-shrink-0 border rounded-xl overflow-hidden flex flex-col">
          <div className="px-4 py-3 bg-muted/30 border-b">
            <span className="font-semibold text-sm text-foreground flex items-center gap-2">
              <Users className="w-4 h-4" /> Contadores
              <Badge className="ml-auto bg-emerald-100 text-emerald-700 text-xs">
                {contadores.filter((c) => c.ativo).length} online
              </Badge>
            </span>
          </div>
          <div className="flex-1 overflow-y-auto">
            {contadores.map((c) => (
              <button
                type="button"
                key={c.id}
                onClick={() => {
                  setSelected(c);
                  setSessaoAtiva(false);
                }}
                className={`w-full p-3 border-b text-left hover:bg-muted/30 transition-colors ${
                  selected?.id === c.id
                    ? "bg-primary/10 border-l-4 border-l-primary"
                    : ""
                }`}
              >
                <div className="flex items-center gap-2">
                  <div
                    className={`w-2 h-2 rounded-full ${c.ativo ? "bg-emerald-500" : "bg-gray-300"}`}
                  />
                  <span className="text-sm font-medium text-foreground truncate">
                    {c.nome}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5 truncate">
                  {c.paginaAtual}
                </p>
                <p className="text-xs text-muted-foreground">{c.tempoSessao}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Painel principal */}
        {selected && (
          <div className="flex-1 flex flex-col gap-4">
            {/* Barra de controle */}
            <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-xl border">
              <div
                className={`w-3 h-3 rounded-full ${selected.ativo ? "bg-emerald-500 animate-pulse" : "bg-gray-300"}`}
              />
              <span className="font-semibold text-foreground">
                {selected.nome}
              </span>
              <span className="text-sm text-muted-foreground">
                — {selected.paginaAtual}
              </span>
              <span className="text-xs text-muted-foreground">
                {selected.tempoSessao}
              </span>
              <div className="ml-auto flex gap-2">
                <Button
                  size="sm"
                  variant={sessaoAtiva ? "destructive" : "default"}
                  onClick={() => setSessaoAtiva(!sessaoAtiva)}
                  disabled={!selected.ativo}
                  className="gap-1"
                >
                  {sessaoAtiva ? (
                    <>
                      <EyeOff className="w-3 h-3" /> Encerrar
                    </>
                  ) : (
                    <>
                      <Eye className="w-3 h-3" /> Iniciar Sessão
                    </>
                  )}
                </Button>
              </div>
            </div>

            <div className="flex gap-4 flex-1 min-h-0">
              {/* Visor da tela */}
              <div className="flex-1 border rounded-xl overflow-hidden flex flex-col">
                <div className="px-4 py-2 bg-gray-800 flex items-center gap-2">
                  <Monitor className="w-4 h-4 text-gray-400" />
                  <span className="text-xs text-gray-400">
                    {selected.nome} — {selected.paginaAtual}
                  </span>
                  {sessaoAtiva && (
                    <span className="ml-auto flex items-center gap-1 text-xs text-emerald-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      AO VIVO
                    </span>
                  )}
                </div>
                <div className="flex-1 bg-gray-900 p-6 font-mono text-sm">
                  {!selected.ativo ? (
                    <div className="h-full flex flex-col items-center justify-center text-gray-500">
                      <MonitorOff className="w-12 h-12 mb-3" />
                      <p>Contador offline</p>
                    </div>
                  ) : !sessaoAtiva ? (
                    <div className="h-full flex flex-col items-center justify-center text-gray-500">
                      <Eye className="w-12 h-12 mb-3" />
                      <p>Clique em "Iniciar Sessão" para ver a tela</p>
                    </div>
                  ) : (
                    <div className="text-green-400 space-y-2">
                      <p className="text-gray-400 text-xs mb-4">
                        [Visualização em tempo real — atualiza a cada 4s]
                      </p>
                      <pre className="text-green-300 text-sm">
                        {telas[telaIdx].conteudo}
                      </pre>
                      <div className="mt-4 flex items-center gap-2 text-yellow-400 text-xs">
                        <Mouse className="w-3 h-3" />
                        <span>
                          Cursor: coordenadas visíveis ao contador durante a
                          sessão
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Chat da sessão */}
              <div className="w-72 border rounded-xl flex flex-col overflow-hidden">
                <div className="px-4 py-3 bg-muted/30 border-b">
                  <span className="font-semibold text-sm flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-blue-500" /> Chat da
                    Sessão
                  </span>
                </div>
                <div className="flex-1 overflow-y-auto p-3 space-y-2">
                  {chat.map((m) => (
                    <div
                      key={`${m.ts}-${m.de}`}
                      className={`text-xs ${
                        m.de === "sistema"
                          ? "text-center text-gray-400"
                          : m.de === "dev"
                            ? "text-right"
                            : "text-left"
                      }`}
                    >
                      {m.de === "sistema" ? (
                        <span className="bg-muted px-2 py-0.5 rounded-full">
                          {m.texto}
                        </span>
                      ) : (
                        <div
                          className={`inline-block px-3 py-2 rounded-xl max-w-[90%] text-left ${
                            m.de === "dev"
                              ? "bg-blue-600 text-white"
                              : "bg-muted text-foreground"
                          }`}
                        >
                          <p>{m.texto}</p>
                          <p className="text-xs opacity-60 mt-0.5">{m.ts}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                <div className="p-3 border-t flex gap-2">
                  <input
                    className="flex-1 text-xs border rounded-lg px-3 py-2 bg-input text-foreground border-border focus:outline-none focus:ring-2 focus:ring-ring"
                    placeholder="Instruir contador..."
                    value={msg}
                    onChange={(e) => setMsg(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && enviarMsg()}
                  />
                  <Button size="sm" className="w-8 h-8 p-0" onClick={enviarMsg}>
                    <Send className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
