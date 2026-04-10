import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  DollarSign,
  Globe,
  Lock,
  RefreshCw,
  Shield,
  TrendingDown,
  TrendingUp,
  Users,
  XCircle,
  Zap,
} from "lucide-react";
import { useState } from "react";

const metricas = {
  totalUsuarios: 142,
  usuariosAtivos: 118,
  inadimplentes: 9,
  faturamentoMes: 87400,
  crescimentoMes: 12.4,
  planoBasico: 48,
  planoPro: 67,
  planoMaster: 27,
  servidoresOnline: 3,
  uptime: "99.8%",
};

const recentUsers = [
  {
    nome: "Ana Beatriz Costa",
    email: "ana@escritorioabc.com.br",
    plano: "Pro",
    status: "ativo",
    ultima: "Hoje 14:32",
  },
  {
    nome: "Carlos Eduardo Lima",
    email: "carlos@contabilcel.com",
    plano: "Master",
    status: "ativo",
    ultima: "Hoje 13:15",
  },
  {
    nome: "Fernanda Souza",
    email: "fernanda@fs-cont.com",
    plano: "Básico",
    status: "inadimplente",
    ultima: "Ontem 09:00",
  },
  {
    nome: "Ricardo Mendes",
    email: "r.mendes@rmcontab.com.br",
    plano: "Pro",
    status: "ativo",
    ultima: "Hoje 11:50",
  },
  {
    nome: "Patricia Oliveira",
    email: "patricia@pol.com.br",
    plano: "Básico",
    status: "bloqueado",
    ultima: "15/03/2026",
  },
];

const faturamento = [
  { mes: "Nov", valor: 71200 },
  { mes: "Dez", valor: 74800 },
  { mes: "Jan", valor: 79300 },
  { mes: "Fev", valor: 82100 },
  { mes: "Mar", valor: 84900 },
  { mes: "Abr", valor: 87400 },
];

const statusColor: Record<string, string> = {
  ativo: "bg-emerald-100 text-emerald-700",
  inadimplente: "bg-amber-100 text-amber-700",
  bloqueado: "bg-red-100 text-red-700",
};

export default function PainelMasterPage() {
  const [killSwitch, setKillSwitch] = useState(false);
  const maxFat = Math.max(...faturamento.map((f) => f.valor));

  return (
    <div className="p-6 space-y-6 bg-background min-h-full">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Painel Master</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Dashboard global do desenvolvedor — acesso restrito
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-semibold text-emerald-700">
              Sistema Online
            </span>
          </div>
          <Button
            variant={killSwitch ? "destructive" : "outline"}
            size="sm"
            onClick={() => setKillSwitch(!killSwitch)}
            className="gap-2"
          >
            <Zap className="w-4 h-4" />
            {killSwitch ? "Kill-Switch ATIVO" : "Kill-Switch"}
          </Button>
        </div>
      </div>

      {killSwitch && (
        <div className="rounded-xl border border-red-300 bg-red-50 px-5 py-4 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-red-600" />
          <div>
            <p className="font-semibold text-red-800">KILL-SWITCH ATIVADO</p>
            <p className="text-sm text-red-600">
              Todos os usuários vêem a tela de manutenção. O acesso ao sistema
              está bloqueado.
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="ml-auto border-red-300 text-red-700"
            onClick={() => setKillSwitch(false)}
          >
            Desativar
          </Button>
        </div>
      )}

      {/* KPIs principais */}
      <div className="grid grid-cols-4 gap-4">
        {[
          {
            label: "Usuários Totais",
            value: metricas.totalUsuarios,
            sub: `${metricas.usuariosAtivos} ativos`,
            icon: Users,
            color: "blue",
          },
          {
            label: "Faturamento/Mês",
            value: `R$ ${(metricas.faturamentoMes / 1000).toFixed(1)}k`,
            sub: `+${metricas.crescimentoMes}% vs mês anterior`,
            icon: DollarSign,
            color: "emerald",
          },
          {
            label: "Inadimplentes",
            value: metricas.inadimplentes,
            sub: "Aguardando pagamento",
            icon: AlertTriangle,
            color: "amber",
          },
          {
            label: "Uptime",
            value: metricas.uptime,
            sub: `${metricas.servidoresOnline} servidores online`,
            icon: Activity,
            color: "purple",
          },
        ].map((item) => {
          const Icon = item.icon;
          const colors: Record<string, string> = {
            blue: "bg-blue-500",
            emerald: "bg-emerald-500",
            amber: "bg-amber-500",
            purple: "bg-purple-500",
          };
          const textColors: Record<string, string> = {
            blue: "text-blue-700",
            emerald: "text-emerald-700",
            amber: "text-amber-700",
            purple: "text-purple-700",
          };
          return (
            <Card key={item.label} className="border-0 shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl ${colors[item.color]} flex items-center justify-center flex-shrink-0`}
                  >
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">
                      {item.label}
                    </p>
                    <p
                      className={`text-xl font-bold ${textColors[item.color]}`}
                    >
                      {item.value}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {item.sub}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Faturamento Chart */}
        <Card className="col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-500" /> Faturamento Mensal
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-3 h-32">
              {faturamento.map((f) => (
                <div
                  key={f.mes}
                  className="flex-1 flex flex-col items-center gap-1"
                >
                  <span className="text-xs text-muted-foreground">
                    R${(f.valor / 1000).toFixed(0)}k
                  </span>
                  <div
                    className="w-full rounded-t-md bg-gradient-to-t from-blue-600 to-blue-400 transition-all"
                    style={{ height: `${(f.valor / maxFat) * 90}px` }}
                  />
                  <span className="text-xs text-muted-foreground">{f.mes}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Distribuição de Planos */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Distribuição de Planos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              {
                plano: "Básico",
                qtd: metricas.planoBasico,
                cor: "bg-gray-400",
              },
              {
                plano: "Profissional",
                qtd: metricas.planoPro,
                cor: "bg-blue-500",
              },
              {
                plano: "Master",
                qtd: metricas.planoMaster,
                cor: "bg-purple-600",
              },
            ].map((item) => (
              <div key={item.plano}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">{item.plano}</span>
                  <span className="font-semibold">{item.qtd}</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full">
                  <div
                    className={`h-2 ${item.cor} rounded-full`}
                    style={{
                      width: `${(item.qtd / metricas.totalUsuarios) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Usuários Recentes */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-500" /> Usuários Recentes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <table className="w-full text-sm">
            <thead className="border-b">
              <tr className="text-muted-foreground text-xs">
                <th className="text-left pb-2">Nome</th>
                <th className="text-left pb-2">E-mail</th>
                <th className="text-left pb-2">Plano</th>
                <th className="text-left pb-2">Status</th>
                <th className="text-left pb-2">Último Acesso</th>
                <th className="text-left pb-2">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {recentUsers.map((u) => (
                <tr key={u.email} className="hover:bg-muted/30">
                  <td className="py-2.5 font-medium text-foreground">
                    {u.nome}
                  </td>
                  <td className="py-2.5 text-muted-foreground">{u.email}</td>
                  <td className="py-2.5">
                    <span className="text-xs font-medium text-blue-600">
                      {u.plano}
                    </span>
                  </td>
                  <td className="py-2.5">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor[u.status]}`}
                    >
                      {u.status.charAt(0).toUpperCase() + u.status.slice(1)}
                    </span>
                  </td>
                  <td className="py-2.5 text-gray-400">{u.ultima}</td>
                  <td className="py-2.5">
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-6 px-2 text-xs"
                      >
                        Ver
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-6 px-2 text-xs text-red-600"
                      >
                        <Lock className="w-3 h-3" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Mapa de IPs / Acesso Global */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Globe className="w-4 h-4 text-blue-500" /> Acessos por Estado
            (Brasil)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-6 gap-2">
            {[
              { uf: "SP", qtd: 42 },
              { uf: "MG", qtd: 28 },
              { uf: "RJ", qtd: 19 },
              { uf: "RS", qtd: 14 },
              { uf: "PR", qtd: 11 },
              { uf: "SC", qtd: 9 },
              { uf: "BA", qtd: 7 },
              { uf: "GO", qtd: 5 },
              { uf: "CE", qtd: 4 },
              { uf: "PE", qtd: 3 },
              { uf: "MT", qtd: 2 },
              { uf: "Outros", qtd: 6 },
            ].map((item) => (
              <div
                key={item.uf}
                className="text-center p-3 rounded-lg bg-muted/40 border"
              >
                <p className="font-bold text-sm text-foreground">{item.uf}</p>
                <p className="text-lg font-bold text-blue-600">{item.qtd}</p>
                <p className="text-xs text-muted-foreground">usuários</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
