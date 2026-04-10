import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowRight, Check, GitBranch, Link, Pencil, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type AprovacaoStatus = "aguardando" | "aprovado" | "editando" | "cancelado";

type Aprovacao = {
  id: number;
  cliente: string;
  iniciais: string;
  cor: string;
  tipo: string;
  resumo: string;
  valor: string;
  modulo: string;
  status: AprovacaoStatus;
};

const INITIAL_APROVACOES: Aprovacao[] = [
  {
    id: 1,
    cliente: "Bruno Mendes",
    iniciais: "BM",
    cor: "bg-blue-100 text-blue-700",
    tipo: "NF-e",
    resumo: "Nota Fiscal eletrônica pronta para envio",
    valor: "R$ 4.800,00",
    modulo: "notas",
    status: "aguardando",
  },
  {
    id: 2,
    cliente: "Posto Gasolina Alfa",
    iniciais: "PA",
    cor: "bg-orange-100 text-orange-700",
    tipo: "DAS",
    resumo: "DAS Simples Nacional — Março/2026",
    valor: "R$ 2.347,20",
    modulo: "simplesnacional",
    status: "aguardando",
  },
  {
    id: 3,
    cliente: "Clínica Sorriso",
    iniciais: "CS",
    cor: "bg-emerald-100 text-emerald-700",
    tipo: "Folha",
    resumo: "Folha de pagamento — 12 colaboradores",
    valor: "R$ 38.920,00",
    modulo: "folha",
    status: "aguardando",
  },
  {
    id: 4,
    cliente: "TechSolutions Ltda",
    iniciais: "TS",
    cor: "bg-violet-100 text-violet-700",
    tipo: "Balancete",
    resumo: "Balancete de verificação Março/2026",
    valor: "—",
    modulo: "livros",
    status: "aguardando",
  },
  {
    id: 5,
    cliente: "Ana Ferreira",
    iniciais: "AF",
    cor: "bg-pink-100 text-pink-700",
    tipo: "IRPF",
    resumo: "Declaração IRPF 2026 — Cálculo concluído",
    valor: "R$ 1.240,80",
    modulo: "irpf",
    status: "aguardando",
  },
  {
    id: 6,
    cliente: "Padaria Pão Quente",
    iniciais: "PP",
    cor: "bg-amber-100 text-amber-700",
    tipo: "DCTF",
    resumo: "DCTF Mensal — pronta para transmissão",
    valor: "—",
    modulo: "obrigacoes",
    status: "aguardando",
  },
];

const HISTORICO = [
  {
    data: "03/04/2026 14:32",
    cliente: "Bruno Mendes",
    tipo: "NF-e",
    acao: "Aprovado",
    tempo: "12s",
  },
  {
    data: "03/04/2026 14:15",
    cliente: "Posto Alfa",
    tipo: "DAS",
    acao: "Editado",
    tempo: "45s",
  },
  {
    data: "03/04/2026 13:58",
    cliente: "Clínica Sorriso",
    tipo: "Folha",
    acao: "Aprovado",
    tempo: "8s",
  },
  {
    data: "03/04/2026 13:40",
    cliente: "TechSolutions",
    tipo: "SPED",
    acao: "Aprovado",
    tempo: "5s",
  },
  {
    data: "03/04/2026 13:20",
    cliente: "Ana Ferreira",
    tipo: "IRPF",
    acao: "Cancelado",
    tempo: "1m 12s",
  },
  {
    data: "02/04/2026 17:45",
    cliente: "Padaria Pão Quente",
    tipo: "DCTF",
    acao: "Aprovado",
    tempo: "6s",
  },
  {
    data: "02/04/2026 16:30",
    cliente: "Bruno Mendes",
    tipo: "Balancete",
    acao: "Aprovado",
    tempo: "9s",
  },
  {
    data: "02/04/2026 15:10",
    cliente: "Transportes RS",
    tipo: "CT-e",
    acao: "Editado",
    tempo: "34s",
  },
  {
    data: "02/04/2026 14:00",
    cliente: "Gráfica Visual",
    tipo: "IRPF",
    acao: "Aprovado",
    tempo: "7s",
  },
  {
    data: "01/04/2026 11:22",
    cliente: "Posto Alfa",
    tipo: "NF-e",
    acao: "Aprovado",
    tempo: "11s",
  },
];

export default function NinaSemiAutoPage() {
  const [aprovacoes, setAprovacoes] = useState<Aprovacao[]>(INITIAL_APROVACOES);
  const [deepLinkBadge, setDeepLinkBadge] = useState<number | null>(null);
  const [toggles, setToggles] = useState({
    som: true,
    autoAprovar: false,
    silencioso: false,
  });

  const handleOK = (id: number) => {
    setAprovacoes((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: "aprovado" } : a)),
    );
    toast.success("✅ Aprovado e enviado!");
    setTimeout(() => {
      setAprovacoes((prev) => prev.filter((a) => a.id !== id));
    }, 1200);
  };

  const handleEditar = (item: Aprovacao) => {
    setDeepLinkBadge(item.id);
    toast.info(`🔗 Abrindo ${item.tipo} para ${item.cliente}...`);
    setTimeout(() => setDeepLinkBadge(null), 3000);
  };

  const handleCancelar = (id: number) => {
    setAprovacoes((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: "cancelado" } : a)),
    );
    setTimeout(() => {
      setAprovacoes((prev) => prev.filter((a) => a.id !== id));
    }, 800);
  };

  const aguardando = aprovacoes.filter(
    (a) => a.status === "aguardando" || a.status === "editando",
  );

  return (
    <div className="p-6 space-y-6 bg-background min-h-full">
      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-orange-50 flex-shrink-0">
          <GitBranch className="w-7 h-7 text-orange-500" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Fluxo Semi-Automático — Aprovação IA
          </h1>
          <p className="text-muted-foreground mt-1">
            A IA prepara, você revisa e autoriza. Segurança total nas suas mãos.
          </p>
        </div>
      </div>

      {/* How it works */}
      <Card className="rounded-xl border border-border bg-gradient-to-r from-orange-50 to-amber-50">
        <CardContent className="p-5">
          <p className="text-sm font-semibold text-orange-800 mb-4">
            Como funciona o fluxo semi-automático:
          </p>
          <div className="flex items-center gap-3 flex-wrap">
            {[
              {
                step: "1",
                label: "IA prepara",
                desc: "Processa documentos e calcula automaticamente",
                emoji: "🤖",
              },
              {
                step: "2",
                label: "Você revisa",
                desc: "Vê o resumo e decide: OK, Editar ou Cancelar",
                emoji: "👁️",
              },
              {
                step: "3",
                label: "Sistema executa",
                desc: "Após aprovação, envia e registra tudo",
                emoji: "✅",
              },
            ].map((s, i) => (
              <div key={s.step} className="flex items-center gap-3">
                <div className="flex flex-col items-center bg-white rounded-xl p-3 border border-orange-200 w-44">
                  <span className="text-2xl mb-1">{s.emoji}</span>
                  <span className="text-xs font-bold text-orange-700">
                    {s.step}. {s.label}
                  </span>
                  <span className="text-xs text-orange-600 text-center mt-1">
                    {s.desc}
                  </span>
                </div>
                {i < 2 && (
                  <ArrowRight className="w-4 h-4 text-orange-400 flex-shrink-0" />
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Approval queue */}
      <Card className="rounded-xl border border-border">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-orange-500" />
              Fila de Aprovações
            </CardTitle>
            {aguardando.length > 0 && (
              <Badge className="bg-orange-100 text-orange-700 hover:bg-orange-100">
                {aguardando.length} aguardando
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {aguardando.length === 0 ? (
            <div
              className="text-center py-10 text-muted-foreground"
              data-ocid="semiauto.empty_state"
            >
              <Check className="w-10 h-10 mx-auto mb-2 text-emerald-400" />
              <p className="text-sm">Nenhuma aprovação pendente.</p>
              <p className="text-xs mt-1">
                A IA está trabalhando nas próximas tarefas.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {aguardando.map((item, idx) => (
                <div
                  key={item.id}
                  className={`flex items-center gap-3 p-3 rounded-xl border transition-all duration-500 ${
                    item.status === "aprovado"
                      ? "border-emerald-300 bg-emerald-50"
                      : item.status === "cancelado"
                        ? "border-red-300 bg-red-50 opacity-50"
                        : "border-border hover:border-orange-200 hover:bg-orange-50/30"
                  }`}
                  data-ocid={`semiauto.approval.item.${idx + 1}`}
                >
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${item.cor}`}
                  >
                    {item.iniciais}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-foreground">
                        {item.cliente}
                      </span>
                      <Badge variant="outline" className="text-xs px-1.5 py-0">
                        {item.tipo}
                      </Badge>
                      {deepLinkBadge === item.id && (
                        <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 text-xs">
                          <Link className="w-3 h-3 mr-1" /> Deep Link Ativo
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {item.resumo}
                    </p>
                    <p className="text-xs font-semibold text-foreground mt-0.5">
                      {item.valor}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Button
                      size="sm"
                      className="bg-emerald-500 hover:bg-emerald-600 text-white h-8 text-xs"
                      onClick={() => handleOK(item.id)}
                      data-ocid={`semiauto.confirm_button.${idx + 1}`}
                    >
                      <Check className="w-3 h-3 mr-1" /> OK
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-blue-300 text-blue-600 hover:bg-blue-50 h-8 text-xs"
                      onClick={() => handleEditar(item)}
                      data-ocid={`semiauto.edit_button.${idx + 1}`}
                    >
                      <Pencil className="w-3 h-3 mr-1" /> Editar
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-red-300 text-red-600 hover:bg-red-50 h-8 text-xs"
                      onClick={() => handleCancelar(item.id)}
                      data-ocid={`semiauto.cancel_button.${idx + 1}`}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Settings */}
      <Card className="rounded-xl border border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Configurações do Fluxo</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {[
            {
              key: "som" as const,
              label: "Notificar por som quando nova aprovação",
              desc: "Emite um alerta sonoro ao chegar nova tarefa",
            },
            {
              key: "autoAprovar" as const,
              label: "Auto-aprovar tarefas rotineiras (DAS < R$500)",
              desc: "IA aprova automaticamente tarefas de baixo risco",
            },
            {
              key: "silencioso" as const,
              label: "Modo silencioso (só badge no menu)",
              desc: "Sem popups, apenas contador no menu lateral",
            },
          ].map(({ key, label, desc }) => (
            <div
              key={key}
              className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border border-border"
            >
              <div>
                <Label className="text-sm font-medium text-foreground">
                  {label}
                </Label>
                <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
              </div>
              <Switch
                checked={toggles[key]}
                onCheckedChange={(v) => setToggles((t) => ({ ...t, [key]: v }))}
                data-ocid={`semiauto.${key}.switch`}
              />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* History */}
      <Card className="rounded-xl border border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Histórico de Aprovações</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Data/Hora</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Ação</TableHead>
                <TableHead>Tempo</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {HISTORICO.map((h) => (
                <TableRow key={`${h.data}-${h.cliente}-${h.tipo}`}>
                  <TableCell className="text-xs text-muted-foreground">
                    {h.data}
                  </TableCell>
                  <TableCell className="text-sm font-medium">
                    {h.cliente}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs">
                      {h.tipo}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={`text-xs ${
                        h.acao === "Aprovado"
                          ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100"
                          : h.acao === "Editado"
                            ? "bg-blue-100 text-blue-700 hover:bg-blue-100"
                            : "bg-red-100 text-red-700 hover:bg-red-100"
                      }`}
                    >
                      {h.acao}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {h.tempo}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
