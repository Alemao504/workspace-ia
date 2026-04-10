import {
  Bell,
  BellOff,
  Music,
  Music3,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useAudio } from "../contexts/AudioContext";

interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

const INITIAL_MESSAGES: Message[] = [
  {
    id: 1,
    role: "assistant",
    content:
      "Ola! Sou a IA Contabil, especializada em legislacao brasileira 2026. Posso ajuda-lo com calculos de IR, Simples Nacional, reforma tributaria IBS/CBS e muito mais. Como posso ajudar?",
    timestamp: new Date(),
  },
];

function getAIResponse(input: string, activeClientName?: string): string {
  const q = input.toLowerCase();

  if (q.includes("simples nacional") || q.includes("das")) {
    const extra = activeClientName
      ? `\n\nPara ${activeClientName}: verifique o faturamento acumulado 12 meses para calcular a aliquota correta.`
      : "";
    return `**Simples Nacional 2026:**\n\nO DAS vence todo dia **20 do mes seguinte**. Para 2026, o limite e **R$ 4,8 milhoes/ano**.\n\nAnexo I (Comercio): 4% a 19% (6 faixas)\nAnexo III (Servicos): 6% a 33%\n\nCom a Reforma Tributaria, a CBS e o IBS entram em fase de transicao ate 2033.${extra}`;
  }
  if (
    q.includes("ir") ||
    q.includes("imposto de renda") ||
    q.includes("irpf")
  ) {
    return "**Tabela IRPF 2026 (Anual):**\n\n- Ate R$ 28.240: **Isento**\n- R$ 28.241 a R$ 37.510: **7,5%** (deducao R$ 2.118,00)\n- R$ 37.511 a R$ 46.646: **15%** (deducao R$ 4.932,75)\n- R$ 46.647 a R$ 61.010: **22,5%** (deducao R$ 8.429,77)\n- Acima de R$ 61.011: **27,5%** (deducao R$ 11.481,70)";
  }
  if (q.includes("mei")) {
    return "**MEI 2026:**\n\nLimite de faturamento anual: **R$ 81.000,00** (R$ 6.750/mes)\n\nDAS MEI mensal:\n- Comercio/Industria: R$ 72,90\n- Servicos: R$ 79,90";
  }
  if (q.includes("ibs") || q.includes("cbs") || q.includes("reforma")) {
    return "**Reforma Tributaria 2026 - IBS e CBS:**\n\nLei Complementar 214/2025 institui:\n- **CBS** - substitui PIS/Cofins\n- **IBS** - substitui ICMS e ISS\n\n**Cronograma 2026:** Fase de teste com aliquotas reduzidas (0,9% CBS + 0,1% IBS).";
  }
  if (q.includes("lucro presumido")) {
    return "**Lucro Presumido 2026:**\n\n**Presuncao de Lucro:**\n- Comercio/Industria: 8% da receita bruta\n- Servicos em geral: 32%\n\n**Aliquotas IRPJ:** 15% + adicional 10% sobre lucro acima de R$ 20.000/mes";
  }
  if (q.includes("nota fiscal") || q.includes("nfe") || q.includes("nfse")) {
    return "**Notas Fiscais 2026:**\n\n- **NF-e** (Nota Fiscal Eletronica): comercio/industria\n- **NFS-e** (Nota de Servico): padrao nacional desde 2023\n- **CT-e** (Conhecimento de Transporte)\n\nSempre valide o CNPJ do tomador antes de emitir!";
  }
  if (q.includes("fgts")) {
    return "**FGTS 2026:**\n- Aliquota: **8%** sobre remuneracao\n- Vencimento: ate o dia **7 do mes seguinte**";
  }
  if (q.includes("inss") || q.includes("gps")) {
    return "**INSS e GPS 2026:**\n\n**Empregados:** 7,5% a 14% (tabela progressiva ate R$ 8.157,41)\n**Empregador:** 20% sobre folha\n\n**GPS vence** no dia **20 do mes seguinte**";
  }
  if (q.includes("prazo") || q.includes("vencimento") || q.includes("data")) {
    return "**Principais Prazos 2026:**\n\n- DAS (Simples Nacional): dia **20** do mes seguinte\n- DARF IRPF: ultimo dia util do mes seguinte\n- FGTS: dia **7** do mes seguinte\n- GPS/INSS: dia **20** do mes seguinte";
  }
  if (
    activeClientName &&
    (q.includes("cliente") || q.includes(activeClientName.toLowerCase()))
  ) {
    return `**Informacoes sobre ${activeClientName}:**\n\nCliente selecionado na listagem. Verifique:\n1. Status dos documentos pendentes\n2. Ultimas notas fiscais emitidas\n3. Obrigacoes fiscais em aberto\n4. Alertas ativos`;
  }
  return `Entendi sua duvida sobre "${input}". Posso ajudar com:\n\n- Simples Nacional e calculo do DAS\n- Tabela IRPF e deducoes 2026\n- MEI (limites e DAS mensal)\n- IBS/CBS (Reforma Tributaria)\n- Lucro Presumido\n- FGTS, INSS e prazos\n- Notas Fiscais (NF-e, NFS-e)\n\nDigite sua duvida especifica!`;
}

type PanelTab = "chat" | "settings";

interface IAChatPanelProps {
  open: boolean;
  onClose: () => void;
  activeClientName?: string;
}

export default function IAChatPanel({
  open,
  onClose,
  activeClientName,
}: IAChatPanelProps) {
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [nextId, setNextId] = useState(2);
  const [activeTab, setActiveTab] = useState<PanelTab>("chat");

  const {
    settings,
    updateSettings,
    isPlaying,
    toggleMusic,
    setMusicVolume,
    playSound,
  } = useAudio();

  const sendMessage = () => {
    if (!input.trim()) return;
    const userInput = input.trim();
    const userMessage: Message = {
      id: nextId,
      role: "user",
      content: userInput,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);
    const currentNextId = nextId;
    setNextId((n) => n + 1);
    setTimeout(
      () => {
        const response = getAIResponse(userInput, activeClientName);
        const aiMessage: Message = {
          id: currentNextId + 1,
          role: "assistant",
          content: response,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, aiMessage]);
        setIsTyping(false);
        setNextId((n) => n + 1);
        if (settings.notificationsEnabled) playSound("notification");
      },
      800 + Math.random() * 600,
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll on new messages
  useEffect(() => {
    const container = document.getElementById("ia-chat-messages");
    if (container) container.scrollTop = container.scrollHeight;
  }, [messages, isTyping]);

  const formatContent = (content: string) =>
    content
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\n\n/g, "<br/><br/>")
      .replace(/\n/g, "<br/>");

  // Unused ref kept for future scroll logic
  const _messagesRef = useRef<HTMLDivElement>(null);
  void _messagesRef;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/30 z-40"
            onClick={onClose}
          />
          <motion.div
            key="panel"
            initial={{ opacity: 0, x: 40, scale: 0.97 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.97 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="no-print fixed top-4 right-4 bottom-4 z-50 flex flex-col bg-card border border-border rounded-2xl shadow-2xl overflow-hidden"
            style={{ width: 380 }}
          >
            {/* Header */}
            <div className="px-4 py-3.5 border-b border-border bg-purple-tint/40 flex-shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-purple flex items-center justify-center">
                  <span className="text-white text-xs font-bold">IA</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-[13px] text-foreground">
                    IA Contábil — WORKSPACE IA
                  </div>
                  <div className="text-[10px] text-muted-foreground truncate">
                    {activeClientName
                      ? `Contexto: ${activeClientName}`
                      : "Assistente Especializado"}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
                  <span className="text-[10px] text-success font-medium">
                    Online
                  </span>
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                    aria-label="Fechar chat"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              {/* Tabs */}
              <div className="flex gap-1 mt-3">
                {(["chat", "settings"] as PanelTab[]).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={[
                      "px-3 py-1 rounded-lg text-[11px] font-medium transition-colors",
                      activeTab === tab
                        ? "bg-purple text-white"
                        : "text-muted-foreground hover:bg-muted",
                    ].join(" ")}
                  >
                    {tab === "chat" ? "💬 Chat" : "⚙️ Configurações"}
                  </button>
                ))}
              </div>
            </div>

            {/* Chat Tab */}
            {activeTab === "chat" && (
              <>
                <div
                  id="ia-chat-messages"
                  className="flex-1 overflow-y-auto px-3 py-3 space-y-3"
                >
                  {messages.map((msg) => (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={[
                          "max-w-[88%] rounded-xl px-3 py-2 text-[12px] leading-relaxed",
                          msg.role === "user"
                            ? "bg-primary text-primary-foreground rounded-br-sm"
                            : "bg-muted text-foreground rounded-bl-sm border border-border",
                        ].join(" ")}
                        // biome-ignore lint/security/noDangerouslySetInnerHtml: formatted AI content
                        dangerouslySetInnerHTML={{
                          __html: formatContent(msg.content),
                        }}
                      />
                    </motion.div>
                  ))}
                  {isTyping && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex justify-start"
                    >
                      <div className="bg-muted border border-border rounded-xl rounded-bl-sm px-4 py-3 flex items-center gap-1">
                        {[0, 1, 2].map((i) => (
                          <span
                            key={i}
                            className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-typing"
                            style={{ animationDelay: `${i * 0.2}s` }}
                          />
                        ))}
                      </div>
                    </motion.div>
                  )}
                </div>
                <div className="px-3 py-2 border-t border-border/60">
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      "DAS vence quando?",
                      "Tabela IRPF 2026",
                      "IBS/CBS",
                      "MEI limite",
                    ].map((s) => (
                      <button
                        type="button"
                        key={s}
                        onClick={() => setInput(s)}
                        className="text-[10px] px-2 py-1 rounded-full bg-muted border border-border text-muted-foreground hover:bg-purple-tint hover:text-purple hover:border-purple/30 transition-colors"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="px-3 pb-3 pt-2">
                  <div className="flex gap-2 items-end">
                    <textarea
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Pergunte sobre legislacao, prazos ou clientes..."
                      className="flex-1 resize-none rounded-lg border border-border bg-background px-3 py-2 text-[12px] placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-purple/30 min-h-[36px] max-h-[80px]"
                      rows={1}
                      data-ocid="ia.textarea"
                    />
                    <button
                      type="button"
                      onClick={sendMessage}
                      disabled={!input.trim() || isTyping}
                      className="flex-shrink-0 w-8 h-8 rounded-lg bg-purple text-white flex items-center justify-center disabled:opacity-40 hover:bg-purple/90 transition-colors"
                      data-ocid="ia.submit_button"
                      aria-label="Enviar"
                    >
                      <svg
                        className="w-3.5 h-3.5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        aria-hidden="true"
                      >
                        <title>Enviar</title>
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M22 2L11 13"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M22 2L15 22 11 13 2 9l20-7z"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              </>
            )}

            {/* Settings Tab */}
            {activeTab === "settings" && (
              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
                <div>
                  <h3 className="text-xs font-bold text-foreground uppercase tracking-wider mb-3">
                    🎵 Música Ambiente
                  </h3>
                  <div className="space-y-3">
                    {/* Enable music toggle */}
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-xl border border-border">
                      <div className="flex items-center gap-2.5">
                        {settings.musicEnabled ? (
                          <Music className="w-4 h-4 text-purple" />
                        ) : (
                          <Music3 className="w-4 h-4 text-muted-foreground" />
                        )}
                        <div>
                          <div className="text-[12px] font-semibold text-foreground">
                            Música relaxante
                          </div>
                          <div className="text-[10px] text-muted-foreground">
                            Loop ambient lo-fi via Web Audio
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          updateSettings({
                            musicEnabled: !settings.musicEnabled,
                          })
                        }
                        className={[
                          "w-10 h-6 rounded-full transition-colors relative",
                          settings.musicEnabled
                            ? "bg-purple"
                            : "bg-muted-foreground/30",
                        ].join(" ")}
                        aria-label="Alternar música"
                      >
                        <span
                          className={[
                            "absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all",
                            settings.musicEnabled ? "right-1" : "left-1",
                          ].join(" ")}
                        />
                      </button>
                    </div>

                    {/* Play/stop + volume */}
                    {settings.musicEnabled && (
                      <div className="p-3 bg-purple/5 border border-purple/20 rounded-xl space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-medium text-foreground">
                            {isPlaying ? "▶ Tocando agora" : "⏸ Pausado"}
                          </span>
                          <button
                            type="button"
                            onClick={toggleMusic}
                            className={[
                              "px-3 py-1 rounded-lg text-[11px] font-semibold transition-colors",
                              isPlaying
                                ? "bg-danger/15 text-danger hover:bg-danger/25"
                                : "bg-purple text-white hover:bg-purple/90",
                            ].join(" ")}
                          >
                            {isPlaying ? "Pausar" : "Tocar"}
                          </button>
                        </div>
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-[10px] text-muted-foreground">
                              Volume
                            </span>
                            <span className="text-[10px] font-medium text-foreground">
                              {Math.round(settings.musicVolume * 100)}%
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <VolumeX className="w-3 h-3 text-muted-foreground" />
                            <input
                              type="range"
                              min={0}
                              max={1}
                              step={0.05}
                              value={settings.musicVolume}
                              onChange={(e) => {
                                setMusicVolume(Number(e.target.value));
                                updateSettings({
                                  musicVolume: Number(e.target.value),
                                });
                              }}
                              className="flex-1 accent-purple cursor-pointer"
                              aria-label="Volume da música"
                            />
                            <Volume2 className="w-3 h-3 text-muted-foreground" />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-bold text-foreground uppercase tracking-wider mb-3">
                    🔔 Sons e Notificações
                  </h3>
                  <div className="space-y-2">
                    {/* Sounds toggle */}
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-xl border border-border">
                      <div className="flex items-center gap-2.5">
                        {settings.soundsEnabled ? (
                          <Volume2 className="w-4 h-4 text-blue-500" />
                        ) : (
                          <VolumeX className="w-4 h-4 text-muted-foreground" />
                        )}
                        <div>
                          <div className="text-[12px] font-semibold text-foreground">
                            Sons da IA
                          </div>
                          <div className="text-[10px] text-muted-foreground">
                            Sucesso, erro, surpresa
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          updateSettings({
                            soundsEnabled: !settings.soundsEnabled,
                          })
                        }
                        className={[
                          "w-10 h-6 rounded-full transition-colors relative",
                          settings.soundsEnabled
                            ? "bg-blue-500"
                            : "bg-muted-foreground/30",
                        ].join(" ")}
                        aria-label="Alternar sons"
                      >
                        <span
                          className={[
                            "absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all",
                            settings.soundsEnabled ? "right-1" : "left-1",
                          ].join(" ")}
                        />
                      </button>
                    </div>

                    {/* Notifications toggle */}
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-xl border border-border">
                      <div className="flex items-center gap-2.5">
                        {settings.notificationsEnabled ? (
                          <Bell className="w-4 h-4 text-amber-500" />
                        ) : (
                          <BellOff className="w-4 h-4 text-muted-foreground" />
                        )}
                        <div>
                          <div className="text-[12px] font-semibold text-foreground">
                            Som de notificações
                          </div>
                          <div className="text-[10px] text-muted-foreground">
                            Ding ao receber resposta da IA
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          updateSettings({
                            notificationsEnabled:
                              !settings.notificationsEnabled,
                          })
                        }
                        className={[
                          "w-10 h-6 rounded-full transition-colors relative",
                          settings.notificationsEnabled
                            ? "bg-amber-500"
                            : "bg-muted-foreground/30",
                        ].join(" ")}
                        aria-label="Alternar notificações"
                      >
                        <span
                          className={[
                            "absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all",
                            settings.notificationsEnabled
                              ? "right-1"
                              : "left-1",
                          ].join(" ")}
                        />
                      </button>
                    </div>

                    {/* Volume sons */}
                    {settings.soundsEnabled && (
                      <div className="p-3 bg-blue-500/5 border border-blue-500/20 rounded-xl">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[10px] text-muted-foreground">
                            Volume dos sons
                          </span>
                          <span className="text-[10px] font-medium text-foreground">
                            {Math.round(settings.soundsVolume * 100)}%
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <VolumeX className="w-3 h-3 text-muted-foreground" />
                          <input
                            type="range"
                            min={0}
                            max={1}
                            step={0.05}
                            value={settings.soundsVolume}
                            onChange={(e) =>
                              updateSettings({
                                soundsVolume: Number(e.target.value),
                              })
                            }
                            className="flex-1 accent-blue-500 cursor-pointer"
                            aria-label="Volume dos sons"
                          />
                          <Volume2 className="w-3 h-3 text-muted-foreground" />
                        </div>
                      </div>
                    )}

                    {/* Test sounds */}
                    {settings.soundsEnabled && (
                      <div className="p-3 bg-muted/30 rounded-xl border border-border">
                        <div className="text-[10px] text-muted-foreground mb-2 font-medium">
                          Testar sons:
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {(
                            [
                              { label: "🔔 Notif.", type: "notification" },
                              { label: "✅ Sucesso", type: "success" },
                              { label: "❌ Erro", type: "error" },
                              { label: "😲 Surpresa", type: "surprise" },
                            ] as const
                          ).map((s) => (
                            <button
                              key={s.type}
                              type="button"
                              onClick={() => playSound(s.type)}
                              className="px-2 py-1 text-[10px] rounded-lg bg-muted border border-border hover:bg-purple/10 hover:border-purple/30 hover:text-purple transition-colors"
                            >
                              {s.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-3 bg-muted/30 rounded-xl border border-border">
                  <p className="text-[10px] text-muted-foreground leading-relaxed">
                    🎵 A música é gerada em tempo real pelo navegador via Web
                    Audio API — não usa arquivos externos. Sons de notificação,
                    sucesso, erro e surpresa também são sintetizados.
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
