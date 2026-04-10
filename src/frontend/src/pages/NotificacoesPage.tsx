import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  AlertTriangle,
  Bell,
  BellOff,
  CheckCircle2,
  FileText,
  Info,
  Shield,
  ShieldCheck,
  Trash2,
  XCircle,
} from "lucide-react";
import type React from "react";
import { useState } from "react";
import { toast } from "sonner";

type NivelNotif = "info" | "aviso" | "urgente" | "sucesso";
type CategoriaNotif =
  | "fiscal"
  | "folha"
  | "cnd"
  | "certificado"
  | "sistema"
  | "backup";

type Notificacao = {
  id: string;
  nivel: NivelNotif;
  categoria: CategoriaNotif;
  titulo: string;
  mensagem: string;
  data: string;
  lida: boolean;
  cliente?: string;
};

const notificacoesIniciais: Notificacao[] = [
  {
    id: "N001",
    nivel: "urgente",
    categoria: "cnd",
    titulo: "CND Irregular — Farmácia Saúde Total",
    mensagem:
      "A CND Federal da Farmácia Saúde Total venceu. Regularizar pendências com urgência para evitar bloqueio de operações.",
    data: "03/04/2026 14:32",
    lida: false,
    cliente: "Farmácia Saúde Total",
  },
  {
    id: "N002",
    nivel: "aviso",
    categoria: "certificado",
    titulo: "Certificado Digital vencendo em 8 dias",
    mensagem:
      "O certificado digital A1 de Auto Peças Premium vence em 11/04/2026. Providenciar renovação para não interromper transmissões.",
    data: "03/04/2026 09:15",
    lida: false,
    cliente: "Auto Peças Premium",
  },
  {
    id: "N003",
    nivel: "urgente",
    categoria: "fiscal",
    titulo: "DCTF vence em 2 dias",
    mensagem:
      "A DCTF de março/2026 vence em 05/04/2026. 3 clientes ainda não tiveram a obrigação entregue: Tech Solutions, Comércio Brasil e Serviços Nacionais ME.",
    data: "03/04/2026 08:00",
    lida: false,
  },
  {
    id: "N004",
    nivel: "sucesso",
    categoria: "backup",
    titulo: "Backup automático concluído",
    mensagem:
      "Backup automático de todos os clientes realizado com sucesso. 15 clientes, 2,4 GB compactados em .zip às 02:00.",
    data: "03/04/2026 02:00",
    lida: true,
  },
  {
    id: "N005",
    nivel: "aviso",
    categoria: "folha",
    titulo: "eSocial — prazo em 4 dias",
    mensagem:
      "O prazo para envio do eSocial de março/2026 é 07/04/2026. 2 clientes com folha não processada: Consultoria Apex e Restaurante Sabores.",
    data: "02/04/2026 18:00",
    lida: false,
  },
  {
    id: "N006",
    nivel: "info",
    categoria: "sistema",
    titulo: "N.I.N.A concluiu processamento em lote",
    mensagem:
      "Processamento em lote de DAS — Simples Nacional concluído para 8 clientes. 7 aprovados, 1 aguardando revisão (Tech Solutions Ltda).",
    data: "02/04/2026 16:45",
    lida: true,
  },
  {
    id: "N007",
    nivel: "sucesso",
    categoria: "fiscal",
    titulo: "DIRF 2026 entregue com sucesso",
    mensagem:
      "DIRF 2026 transmitida para todos os clientes obrigados. Protocolo de transmissão disponível no módulo SPED.",
    data: "01/04/2026 15:30",
    lida: true,
  },
  {
    id: "N008",
    nivel: "aviso",
    categoria: "cnd",
    titulo: "CND Vencendo — Auto Peças Premium",
    mensagem:
      "A CND Estadual de Auto Peças Premium vencerá em 10 dias (13/04/2026). Verificar pendências estaduais.",
    data: "01/04/2026 10:00",
    lida: false,
    cliente: "Auto Peças Premium",
  },
  {
    id: "N009",
    nivel: "info",
    categoria: "sistema",
    titulo: "Atualização de tabelas 2026 disponível",
    mensagem:
      "Tabelas de IRPF, INSS e Simples Nacional foram atualizadas para competência 2026. Valores vigentes a partir de 01/01/2026.",
    data: "31/03/2026 08:00",
    lida: true,
  },
];

const iconeNivel: Record<NivelNotif, React.ReactNode> = {
  urgente: <XCircle className="w-4 h-4 text-red-500" />,
  aviso: <AlertTriangle className="w-4 h-4 text-yellow-500" />,
  sucesso: <CheckCircle2 className="w-4 h-4 text-green-500" />,
  info: <Info className="w-4 h-4 text-blue-500" />,
};

const bgNivel: Record<NivelNotif, string> = {
  urgente: "border-l-4 border-l-red-400 bg-red-50/40",
  aviso: "border-l-4 border-l-yellow-400 bg-yellow-50/40",
  sucesso: "border-l-4 border-l-green-400 bg-green-50/40",
  info: "border-l-4 border-l-blue-400 bg-blue-50/40",
};

const iconeCategoria: Record<CategoriaNotif, React.ReactNode> = {
  fiscal: <FileText className="w-3.5 h-3.5" />,
  folha: <FileText className="w-3.5 h-3.5" />,
  cnd: <ShieldCheck className="w-3.5 h-3.5" />,
  certificado: <Shield className="w-3.5 h-3.5" />,
  sistema: <Info className="w-3.5 h-3.5" />,
  backup: <CheckCircle2 className="w-3.5 h-3.5" />,
};

const PREFERENCIAS = [
  {
    id: "notif_cnd",
    label: "Alertas de CND",
    desc: "Vencimento e irregularidades de CND",
    ativa: true,
  },
  {
    id: "notif_cert",
    label: "Certificado Digital",
    desc: "Vencimento próximo e expirado",
    ativa: true,
  },
  {
    id: "notif_fiscal",
    label: "Obrigações Fiscais",
    desc: "DCTF, EFD, DIRF, DAS — prazos",
    ativa: true,
  },
  {
    id: "notif_folha",
    label: "Folha e eSocial",
    desc: "Prazos de folha e obrigações trabalhistas",
    ativa: true,
  },
  {
    id: "notif_backup",
    label: "Backup",
    desc: "Confirmações de backup automático",
    ativa: false,
  },
  {
    id: "notif_daial",
    label: "N.I.N.A (IA)",
    desc: "Conclusões de processamento em lote",
    ativa: true,
  },
];

export default function NotificacoesPage() {
  const [notificacoes, setNotificacoes] =
    useState<Notificacao[]>(notificacoesIniciais);
  const [filtro, setFiltro] = useState("todas");
  const [abaAtiva, setAbaAtiva] = useState<"lista" | "preferencias">("lista");
  const [prefs, setPrefs] = useState(PREFERENCIAS);

  const naoLidas = notificacoes.filter((n) => !n.lida).length;

  const filtradas = notificacoes.filter((n) => {
    if (filtro === "nao_lidas") return !n.lida;
    if (filtro === "urgentes") return n.nivel === "urgente";
    if (filtro === "avisos") return n.nivel === "aviso";
    return true;
  });

  const marcarTodas = () => {
    setNotificacoes((prev) => prev.map((n) => ({ ...n, lida: true })));
    toast.success("Todas notificações marcadas como lidas.");
  };

  const _marcarLida = (id: string) => {
    setNotificacoes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, lida: true } : n)),
    );
  };

  const excluir = (id: string) => {
    setNotificacoes((prev) => prev.filter((n) => n.id !== id));
    toast.success("Notificação removida.");
  };

  const togglePref = (id: string) => {
    setPrefs((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ativa: !p.ativa } : p)),
    );
  };

  return (
    <div className="p-6 space-y-6 animate-fade-in bg-background min-h-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
            <Bell className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-foreground">
                Central de Notificações
              </h1>
              {naoLidas > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-red-500 text-white text-xs font-bold">
                  {naoLidas}
                </span>
              )}
            </div>
            <p className="text-sm text-muted-foreground">
              Alertas, prazos e avisos do sistema
            </p>
          </div>
        </div>
        {naoLidas > 0 && (
          <Button
            variant="outline"
            className="gap-2"
            onClick={marcarTodas}
            data-ocid="notif.marcar_todas.button"
          >
            <BellOff className="w-4 h-4" /> Marcar todas como lidas
          </Button>
        )}
      </div>

      {/* Abas */}
      <div className="flex gap-2 border-b border-border">
        {(["lista", "preferencias"] as const).map((aba) => (
          <button
            key={aba}
            type="button"
            onClick={() => setAbaAtiva(aba)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              abaAtiva === aba
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {aba === "lista" ? "Notificações" : "Preferências"}
          </button>
        ))}
      </div>

      {abaAtiva === "lista" && (
        <>
          {/* Filtros */}
          <div className="flex items-center gap-3">
            <Select value={filtro} onValueChange={setFiltro}>
              <SelectTrigger className="w-44" data-ocid="notif.filtro.select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todas">Todas</SelectItem>
                <SelectItem value="nao_lidas">Não lidas</SelectItem>
                <SelectItem value="urgentes">Urgentes</SelectItem>
                <SelectItem value="avisos">Avisos</SelectItem>
              </SelectContent>
            </Select>
            <span className="text-sm text-muted-foreground">
              {filtradas.length} notificação
              {filtradas.length !== 1 ? "ões" : ""}
            </span>
          </div>

          {/* Lista */}
          <div className="space-y-2">
            {filtradas.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <BellOff className="w-10 h-10 mx-auto mb-3 opacity-40" />
                <p>Nenhuma notificação no momento.</p>
              </div>
            )}
            {filtradas.map((n, idx) => (
              <div
                key={n.id}
                className={`flex items-start gap-4 p-4 rounded-xl border border-border transition-all ${
                  bgNivel[n.nivel]
                } ${!n.lida ? "" : "opacity-70"}`}
                data-ocid={`notif.item.${idx + 1}`}
              >
                <div className="mt-0.5 flex-shrink-0">
                  {iconeNivel[n.nivel]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p
                      className={`text-sm font-semibold ${!n.lida ? "text-foreground" : "text-muted-foreground"}`}
                    >
                      {n.titulo}
                    </p>
                    {!n.lida && (
                      <span className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                    {n.mensagem}
                  </p>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="text-xs text-muted-foreground/70">
                      {n.data}
                    </span>
                    {n.cliente && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-white/60 border border-border text-muted-foreground">
                        {n.cliente}
                      </span>
                    )}
                    <span className="flex items-center gap-1 text-xs text-muted-foreground/70">
                      {iconeCategoria[n.categoria]}
                      {n.categoria}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  className="flex-shrink-0 p-1.5 rounded-lg hover:bg-destructive/10 hover:text-destructive transition-colors"
                  onClick={(e) => {
                    e.stopPropagation();
                    excluir(n.id);
                  }}
                  data-ocid={`notif.excluir.button.${idx + 1}`}
                  aria-label="Excluir notificação"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </>
      )}

      {abaAtiva === "preferencias" && (
        <div className="border border-border rounded-xl overflow-hidden shadow-sm">
          <div className="px-5 py-4 bg-muted/20 border-b border-border">
            <p className="text-sm font-semibold">Preferências de Notificação</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Configure quais alertas deseja receber
            </p>
          </div>
          <div className="divide-y divide-border">
            {prefs.map((pref, i) => (
              <div
                key={pref.id}
                className="flex items-center justify-between px-5 py-4"
                data-ocid={`notif.pref.${i + 1}`}
              >
                <div>
                  <p className="text-sm font-medium">{pref.label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {pref.desc}
                  </p>
                </div>
                <Switch
                  checked={pref.ativa}
                  onCheckedChange={() => togglePref(pref.id)}
                  data-ocid={`notif.pref_toggle.${i + 1}`}
                />
              </div>
            ))}
          </div>
          <div className="px-5 py-4 bg-muted/10">
            <Button
              className="w-full"
              onClick={() => toast.success("Preferências salvas!")}
              data-ocid="notif.salvar_prefs.button"
            >
              Salvar Preferências
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
