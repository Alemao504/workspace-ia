import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Brain,
  Gift,
  Star,
  Thermometer,
  Ticket,
  Timer,
  TrendingUp,
  Zap,
} from "lucide-react";
import { useState } from "react";

type Cupom = {
  id: number;
  codigo: string;
  desconto: string;
  tipo: "percentual" | "fixo";
  usos: number;
  limite: number;
  validade: string;
  ativo: boolean;
};

const cupons: Cupom[] = [
  {
    id: 1,
    codigo: "BEMVINDO30",
    desconto: "30%",
    tipo: "percentual",
    usos: 14,
    limite: 50,
    validade: "2026-06-30",
    ativo: true,
  },
  {
    id: 2,
    codigo: "CONTADOR2026",
    desconto: "R$ 50,00",
    tipo: "fixo",
    usos: 7,
    limite: 20,
    validade: "2026-05-31",
    ativo: true,
  },
  {
    id: 3,
    codigo: "PROMOABRIL",
    desconto: "15%",
    tipo: "percentual",
    usos: 31,
    limite: 30,
    validade: "2026-04-30",
    ativo: false,
  },
];

const trials = [
  {
    nome: "Ana Costa",
    email: "ana@escritorioabc.com.br",
    inicio: "2026-03-24",
    fim: "2026-04-07",
    dias: 14,
    restantes: 4,
  },
  {
    nome: "Ricardo Mendes",
    email: "r.mendes@rmcontab.com",
    inicio: "2026-03-28",
    fim: "2026-04-11",
    dias: 14,
    restantes: 8,
  },
  {
    nome: "Julia Ferreira",
    email: "julia@contabil.me",
    inicio: "2026-04-01",
    fim: "2026-04-15",
    dias: 14,
    restantes: 12,
  },
];

export default function PainelMasterCuponsPage() {
  const [tempDaial, setTempDaial] = useState(76);
  const [acertoIA, _setAcertoIA] = useState(92);
  const [modoDaial, setModoDaial] = useState(true);
  const [trialDias, setTrialDias] = useState("14");

  const tempColor =
    tempDaial > 85
      ? "text-red-500"
      : tempDaial > 65
        ? "text-amber-500"
        : "text-emerald-500";
  const tempBg =
    tempDaial > 85
      ? "bg-red-100"
      : tempDaial > 65
        ? "bg-amber-100"
        : "bg-emerald-100";

  return (
    <div className="p-6 space-y-6 bg-background min-h-full">
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Cupons, Trial e Termômetro
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Gestão de descontos, período gratuito e saúde da IA N.I.N.A
        </p>
      </div>

      <Tabs defaultValue="termometro">
        <TabsList>
          <TabsTrigger value="termometro">
            <Thermometer className="w-4 h-4 mr-1" />
            Termômetro N.I.N.A
          </TabsTrigger>
          <TabsTrigger value="cupons">
            <Ticket className="w-4 h-4 mr-1" />
            Cupons
          </TabsTrigger>
          <TabsTrigger value="trial">
            <Timer className="w-4 h-4 mr-1" />
            Períodos de Trial
          </TabsTrigger>
        </TabsList>

        <TabsContent value="termometro" className="mt-4">
          <div className="grid grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Brain className="w-4 h-4 text-purple-500" /> Saúde da N.I.N.A
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                {/* Termômetro visual */}
                <div className="flex items-center gap-4">
                  <div
                    className={`w-16 h-16 rounded-2xl ${tempBg} flex items-center justify-center`}
                  >
                    <Thermometer className={`w-8 h-8 ${tempColor}`} />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-600">Temperature IA</span>
                      <span className={`font-bold ${tempColor}`}>
                        {tempDaial}%
                      </span>
                    </div>
                    <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-3 rounded-full transition-all ${tempDaial > 85 ? "bg-red-500" : tempDaial > 65 ? "bg-amber-500" : "bg-emerald-500"}`}
                        style={{ width: `${tempDaial}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-400 mt-1">
                      Ajusta a criatividade/precisão das respostas
                    </p>
                  </div>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={tempDaial}
                  onChange={(e) => setTempDaial(Number(e.target.value))}
                  className="w-full"
                />

                {/* Métricas */}
                {[
                  {
                    label: "Taxa de Acerto",
                    valor: `${acertoIA}%`,
                    icon: TrendingUp,
                    color: "text-emerald-600",
                  },
                  {
                    label: "Tarefas Processadas",
                    valor: "1.842",
                    icon: Zap,
                    color: "text-blue-600",
                  },
                  {
                    label: "Feedback Positivo",
                    valor: "94%",
                    icon: Star,
                    color: "text-amber-500",
                  },
                  {
                    label: "Memória Vetorial",
                    valor: "342 PDFs indexados",
                    icon: Brain,
                    color: "text-purple-600",
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                    >
                      <Icon className={`w-4 h-4 ${item.color}`} />
                      <span className="text-sm text-gray-600 flex-1">
                        {item.label}
                      </span>
                      <span className={`font-bold text-sm ${item.color}`}>
                        {item.valor}
                      </span>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">
                  Refinamento de Regras
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      Modo de Aprendizado
                    </p>
                    <p className="text-xs text-muted-foreground">
                      N.I.N.A aprende com correções dos contadores
                    </p>
                  </div>
                  <Switch checked={modoDaial} onCheckedChange={setModoDaial} />
                </div>
                <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">
                  Regras Ativas
                </p>
                {[
                  "Calcular DAS antes do dia 20",
                  "Priorizar clientes com CNPJ vencendo",
                  "Agrupar NF-e por cliente alfabeticamente",
                  "Alertar quando extrato OFX tiver divergência",
                  "Gerar DRE automaticamente no fim do mês",
                ].map((regra, i) => (
                  <div
                    key={regra}
                    className="flex items-center gap-2 p-2.5 border rounded-lg text-sm"
                  >
                    <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-700 text-xs font-bold flex items-center justify-center flex-shrink-0">
                      {i + 1}
                    </span>
                    <span className="flex-1 text-gray-700">{regra}</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 text-xs text-red-500 px-1"
                    >
                      X
                    </Button>
                  </div>
                ))}
                <Button size="sm" className="w-full gap-1">
                  <Zap className="w-3 h-3" /> Adicionar Regra
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="cupons" className="mt-4">
          <div className="flex justify-between items-center mb-4">
            <p className="text-sm text-gray-500">
              Gerencie descontos e códigos promocionais
            </p>
            <Button size="sm" className="gap-1">
              <Gift className="w-3 h-3" /> Criar Cupom
            </Button>
          </div>
          <div className="space-y-3">
            {cupons.map((c) => (
              <Card
                key={c.id}
                className={
                  c.ativo ? "border-l-4 border-l-blue-500" : "opacity-60"
                }
              >
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
                    <Ticket className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <code className="font-mono font-bold text-blue-700 text-sm">
                        {c.codigo}
                      </code>
                      <Badge variant={c.ativo ? "default" : "outline"}>
                        {c.ativo ? "Ativo" : "Inativo"}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 mt-0.5">
                      Desconto: <strong>{c.desconto}</strong> • Usos: {c.usos}/
                      {c.limite} • Validade:{" "}
                      {new Date(`${c.validade}T00:00:00`).toLocaleDateString(
                        "pt-BR",
                      )}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" className="h-7 text-xs">
                      Editar
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className={`h-7 text-xs ${c.ativo ? "text-red-600" : "text-emerald-600"}`}
                    >
                      {c.ativo ? "Desativar" : "Ativar"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="trial" className="mt-4">
          <div className="flex items-center gap-4 mb-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
            <Timer className="w-5 h-5 text-blue-600" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-blue-800">
                Configuração de Trial Padrão
              </p>
              <p className="text-xs text-blue-600">
                Novos usuários recebem acesso gratuito por:
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Input
                value={trialDias}
                onChange={(e) => setTrialDias(e.target.value)}
                className="w-16 h-8 text-center bg-white"
              />
              <span className="text-sm text-blue-700">dias</span>
              <Button size="sm">Salvar</Button>
            </div>
          </div>
          <div className="space-y-3">
            <p className="text-sm font-semibold text-gray-700">
              Trials Ativos ({trials.length})
            </p>
            {trials.map((t) => (
              <div
                key={t.email}
                className="flex items-center gap-4 p-4 rounded-xl border hover:bg-gray-50"
              >
                <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                  <span className="text-sm font-bold text-purple-700">
                    {t.nome[0]}
                  </span>
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-800">{t.nome}</p>
                  <p className="text-xs text-gray-500">
                    {t.email} • Iniciou em{" "}
                    {new Date(`${t.inicio}T00:00:00`).toLocaleDateString(
                      "pt-BR",
                    )}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-bold text-amber-600">
                    {t.restantes}
                  </p>
                  <p className="text-xs text-gray-400">dias restantes</p>
                </div>
                <div className="h-8 w-24">
                  <div className="h-2 bg-gray-100 rounded-full mt-3">
                    <div
                      className="h-2 bg-amber-400 rounded-full"
                      style={{ width: `${(t.restantes / t.dias) * 100}%` }}
                    />
                  </div>
                </div>
                <Button size="sm" variant="outline" className="text-xs h-7">
                  Estender
                </Button>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
