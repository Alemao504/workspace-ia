import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertTriangle,
  Bug,
  ChevronRight,
  Flag,
  RefreshCw,
  Search,
  Shield,
  Terminal,
} from "lucide-react";
import { useState } from "react";

type FeatureFlag = {
  id: string;
  nome: string;
  descricao: string;
  ativo: boolean;
  grupo: string;
};

const initialFlags: FeatureFlag[] = [
  {
    id: "ia_daial",
    nome: "N.I.N.A",
    descricao: "Habilita o avatar e N.I.N.A para todos os usuários",
    ativo: true,
    grupo: "IA",
  },
  {
    id: "modo_auto",
    nome: "Modo Automático",
    descricao: "Permite que a IA execute tarefas sem confirmação",
    ativo: true,
    grupo: "IA",
  },
  {
    id: "comandos_voz",
    nome: "Comandos de Voz",
    descricao: "Ativa microfone e reconhecimento de voz",
    ativo: false,
    grupo: "IA",
  },
  {
    id: "portal_cliente",
    nome: "Portal do Cliente",
    descricao: "Habilita login e área exclusiva para clientes finais",
    ativo: true,
    grupo: "Portal",
  },
  {
    id: "assinatura_eletron",
    nome: "Assinatura Eletrônica",
    descricao: "Permite assinatura digital de documentos pelo portal",
    ativo: false,
    grupo: "Portal",
  },
  {
    id: "backup_auto",
    nome: "Backup Automático",
    descricao: "Salva dados automaticamente a cada ação importante",
    ativo: true,
    grupo: "Sistema",
  },
  {
    id: "sped_ecf",
    nome: "SPED ECF",
    descricao: "Gerador de arquivo SPED ECF para Lucro Real/Presumido",
    ativo: true,
    grupo: "Fiscal",
  },
  {
    id: "ibs_cbs",
    nome: "IBS/CBS 2026",
    descricao: "Habilita cálculos da reforma tributária 2026",
    ativo: true,
    grupo: "Fiscal",
  },
  {
    id: "pix_gateway",
    nome: "Pix Gateway Nacional",
    descricao: "Integração com gateway Pix nativo (requer config)",
    ativo: false,
    grupo: "Pagamentos",
  },
];

const logs = [
  {
    ts: "2026-04-03 14:32:18",
    tipo: "info",
    msg: "Usuário ana@escritorioabc.com.br fez login",
    ip: "187.66.12.45",
  },
  {
    ts: "2026-04-03 14:28:05",
    tipo: "warn",
    msg: "Tentativa de login falha: email nao encontrado - x@test.com",
    ip: "200.134.22.99",
  },
  {
    ts: "2026-04-03 14:15:41",
    tipo: "info",
    msg: "Backup automático concluído: 142 registros",
    ip: "sistema",
  },
  {
    ts: "2026-04-03 13:59:02",
    tipo: "error",
    msg: "Erro ao gerar SPED ECD para cliente ID 34: timeout",
    ip: "sistema",
  },
  {
    ts: "2026-04-03 13:44:17",
    tipo: "info",
    msg: "Feature flag 'modo_auto' alterada para true pelo superadmin",
    ip: "admin",
  },
  {
    ts: "2026-04-03 12:30:55",
    tipo: "warn",
    msg: "Múltiplos acessos do mesmo IP: 189.22.34.55 (8x em 5min)",
    ip: "189.22.34.55",
  },
  {
    ts: "2026-04-03 11:12:33",
    tipo: "info",
    msg: "Novo usuário cadastrado: carlos@contabilcxl.com",
    ip: "201.55.78.12",
  },
  {
    ts: "2026-04-03 10:05:22",
    tipo: "error",
    msg: "Caixa Preta: Exceção não tratada em ConciliacaoBancaria.tsx linha 342",
    ip: "sistema",
  },
];

const logColor: Record<string, string> = {
  info: "text-blue-600",
  warn: "text-amber-600",
  error: "text-red-600",
};

const logBg: Record<string, string> = {
  info: "bg-info-tint",
  warn: "bg-warning-tint",
  error: "bg-danger-tint",
};

export default function PainelMasterFlagsPage() {
  const [flags, setFlags] = useState<FeatureFlag[]>(initialFlags);
  const [logSearch, setLogSearch] = useState("");
  const [killSwitch, setKillSwitch] = useState(false);

  const toggleFlag = (id: string) => {
    setFlags((prev) =>
      prev.map((f) => (f.id === id ? { ...f, ativo: !f.ativo } : f)),
    );
  };

  const grupos = [...new Set(flags.map((f) => f.grupo))];

  const filteredLogs = logs.filter(
    (l) =>
      l.msg.toLowerCase().includes(logSearch.toLowerCase()) ||
      l.ip.includes(logSearch),
  );

  return (
    <div className="p-6 space-y-6 bg-background min-h-full">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Flags, Logs e Caixa Preta
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Controle de funcionalidades, auditoria e eventos do sistema
          </p>
        </div>
        <Button
          variant={killSwitch ? "destructive" : "outline"}
          size="sm"
          onClick={() => setKillSwitch(!killSwitch)}
          className="gap-2 font-bold"
        >
          <AlertTriangle className="w-4 h-4" />
          {killSwitch ? "MANUTENÇÃO ATIVA" : "Ativar Manutenção"}
        </Button>
      </div>

      {killSwitch && (
        <div className="rounded-xl bg-red-600 text-white px-5 py-4 flex items-center gap-3">
          <AlertTriangle className="w-6 h-6" />
          <div className="flex-1">
            <p className="font-bold">
              Modo Manutenção ATIVO — Kill-Switch ligado
            </p>
            <p className="text-sm opacity-80">
              Todos os usuários veem: "Sistema em manutenção. Voltaremos em
              breve."
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="text-red-700 border-white bg-white"
            onClick={() => setKillSwitch(false)}
          >
            Desativar
          </Button>
        </div>
      )}

      <Tabs defaultValue="flags">
        <TabsList>
          <TabsTrigger value="flags">
            <Flag className="w-4 h-4 mr-1" />
            Feature Flags
          </TabsTrigger>
          <TabsTrigger value="logs">
            <Terminal className="w-4 h-4 mr-1" />
            Logs do Sistema
          </TabsTrigger>
          <TabsTrigger value="caixa">
            <Bug className="w-4 h-4 mr-1" />
            Caixa Preta
          </TabsTrigger>
        </TabsList>

        <TabsContent value="flags" className="mt-4 space-y-6">
          {grupos.map((grupo) => (
            <div key={grupo}>
              <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                <Shield className="w-4 h-4 text-blue-500" /> {grupo}
              </h3>
              <div className="space-y-2">
                {flags
                  .filter((f) => f.grupo === grupo)
                  .map((flag) => (
                    <div
                      key={flag.id}
                      className="flex items-center gap-4 p-4 rounded-xl border hover:bg-muted/30 transition-colors"
                    >
                      <Switch
                        checked={flag.ativo}
                        onCheckedChange={() => toggleFlag(flag.id)}
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-foreground">
                            {flag.nome}
                          </span>
                          <Badge
                            variant={flag.ativo ? "default" : "outline"}
                            className="text-xs"
                          >
                            {flag.ativo ? "Ativo" : "Inativo"}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {flag.descricao}
                        </p>
                      </div>
                      <code className="text-xs text-muted-foreground font-mono bg-muted px-2 py-1 rounded">
                        {flag.id}
                      </code>
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="logs" className="mt-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
              <input
                className="w-full pl-9 pr-3 py-2 text-sm border rounded-lg bg-input text-foreground border-border focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="Filtrar logs..."
                value={logSearch}
                onChange={(e) => setLogSearch(e.target.value)}
              />
            </div>
            <Button size="sm" variant="outline" className="gap-1">
              <RefreshCw className="w-3 h-3" /> Atualizar
            </Button>
          </div>
          <div className="space-y-1 font-mono text-xs">
            {filteredLogs.map((log) => (
              <div
                key={log.ts + log.ip}
                className={`flex items-start gap-3 px-4 py-2.5 rounded-lg ${logBg[log.tipo]}`}
              >
                <span className="text-muted-foreground whitespace-nowrap">
                  {log.ts}
                </span>
                <span
                  className={`uppercase font-bold ${logColor[log.tipo]} w-10 flex-shrink-0`}
                >
                  {log.tipo}
                </span>
                <span className="text-foreground flex-1">{log.msg}</span>
                <span className="text-muted-foreground whitespace-nowrap">
                  {log.ip}
                </span>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="caixa" className="mt-4">
          <div className="space-y-3">
            <div className="rounded-xl border border-red-200 bg-red-50 p-4">
              <h3 className="font-semibold text-red-800 flex items-center gap-2 mb-3">
                <Bug className="w-4 h-4" /> Erros Críticos Registrados
              </h3>
              {logs
                .filter((l) => l.tipo === "error")
                .map((log) => (
                  <div
                    key={log.ts}
                    className="flex items-start gap-3 p-3 bg-card rounded-lg border border-red-100 mb-2"
                  >
                    <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-red-700">
                        {log.msg}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">{log.ts}</p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="ml-auto h-7 text-xs gap-1"
                    >
                      <ChevronRight className="w-3 h-3" /> Ver Stack
                    </Button>
                  </div>
                ))}
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
              <h3 className="font-semibold text-amber-800 flex items-center gap-2 mb-3">
                <AlertTriangle className="w-4 h-4" /> Alertas de Segurança
              </h3>
              {logs
                .filter((l) => l.tipo === "warn")
                .map((log) => (
                  <div
                    key={log.ts}
                    className="flex items-start gap-3 p-3 bg-card rounded-lg border border-amber-100 mb-2"
                  >
                    <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm text-amber-800">{log.msg}</p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {log.ts} — IP: {log.ip}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="ml-auto h-7 text-xs border-amber-300 text-amber-700"
                    >
                      Bloquear IP
                    </Button>
                  </div>
                ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
