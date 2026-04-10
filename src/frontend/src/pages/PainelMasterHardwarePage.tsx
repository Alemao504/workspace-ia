import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertTriangle,
  Ban,
  Computer,
  Eye,
  Lock,
  MonitorOff,
  Shield,
  Unlock,
  Wifi,
  X,
} from "lucide-react";
import { useState } from "react";

type Dispositivo = {
  id: string;
  usuario: string;
  email: string;
  hwid: string;
  ip: string;
  status: "ativo" | "bloqueado" | "suspeito";
  ultimoAcesso: string;
  plano: string;
};

const dispositivos: Dispositivo[] = [
  {
    id: "1",
    usuario: "Ana Costa",
    email: "ana@escritorioabc.com.br",
    hwid: "HW-A3F9-2C1D",
    ip: "187.66.12.45",
    status: "ativo",
    ultimoAcesso: "Hoje 14:32",
    plano: "Pro",
  },
  {
    id: "2",
    usuario: "Carlos Lima",
    email: "carlos@contabilcel.com",
    hwid: "HW-B7K2-9E4A",
    ip: "201.55.78.12",
    status: "ativo",
    ultimoAcesso: "Hoje 13:15",
    plano: "Master",
  },
  {
    id: "3",
    usuario: "Copia Ilegal 1",
    email: "pirata@hack.com",
    hwid: "HW-A3F9-2C1D",
    ip: "189.22.34.55",
    status: "suspeito",
    ultimoAcesso: "Hoje 12:01",
    plano: "Básico",
  },
  {
    id: "4",
    usuario: "Patricia Oliveira",
    email: "patricia@pol.com.br",
    hwid: "HW-D9M5-1B3C",
    ip: "200.134.22.99",
    status: "bloqueado",
    ultimoAcesso: "15/03/2026",
    plano: "Básico",
  },
  {
    id: "5",
    usuario: "Copia Ilegal 2",
    email: "clone@mail.com",
    hwid: "HW-B7K2-9E4A",
    ip: "177.44.88.33",
    status: "suspeito",
    ultimoAcesso: "Hoje 09:45",
    plano: "Master",
  },
];

const listaVermelha = [
  {
    ip: "189.22.34.55",
    motivo: "Múltiplos logins com HWID duplicado",
    data: "2026-04-03",
  },
  {
    ip: "200.134.22.99",
    motivo: "Tentativas de login com credenciais inválidas (15x)",
    data: "2026-03-28",
  },
  { ip: "177.44.88.33", motivo: "HWID clonado detectado", data: "2026-04-03" },
];

const statusConfig: Record<
  string,
  { label: string; color: string; bg: string }
> = {
  ativo: { label: "Ativo", color: "text-emerald-700", bg: "bg-emerald-100" },
  bloqueado: { label: "Bloqueado", color: "text-red-700", bg: "bg-red-100" },
  suspeito: { label: "Suspeito", color: "text-amber-700", bg: "bg-amber-100" },
};

export default function PainelMasterHardwarePage() {
  const [devs, setDevs] = useState(dispositivos);

  const toggleBloquear = (id: string) => {
    setDevs((prev) =>
      prev.map((d) =>
        d.id === id
          ? { ...d, status: d.status === "bloqueado" ? "ativo" : "bloqueado" }
          : d,
      ),
    );
  };

  const duplicados = devs.filter(
    (d) => devs.filter((x) => x.hwid === d.hwid).length > 1,
  );

  return (
    <div className="p-6 space-y-6 bg-background min-h-full">
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Hardware ID e Bloqueio Remoto
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Detecção de cópias ilegais e gerenciamento de dispositivos
        </p>
      </div>

      {duplicados.length > 0 && (
        <div className="rounded-xl border border-red-300 bg-red-50 px-5 py-4 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <div className="flex-1">
            <p className="font-semibold text-red-800">
              {duplicados.length} dispositivos com HWID duplicado detectados
            </p>
            <p className="text-sm text-red-600">
              Possível cópia ilegal do software. Verifique a lista abaixo.
            </p>
          </div>
          <Badge variant="destructive">{duplicados.length} alerta(s)</Badge>
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-4 gap-4">
        {[
          {
            label: "Dispositivos Ativos",
            value: devs.filter((d) => d.status === "ativo").length,
            color: "text-emerald-600",
            bg: "bg-emerald-50",
            icon: Computer,
          },
          {
            label: "Bloqueados",
            value: devs.filter((d) => d.status === "bloqueado").length,
            color: "text-red-600",
            bg: "bg-red-50",
            icon: Lock,
          },
          {
            label: "Suspeitos",
            value: devs.filter((d) => d.status === "suspeito").length,
            color: "text-amber-600",
            bg: "bg-amber-50",
            icon: AlertTriangle,
          },
          {
            label: "IPs Bloqueados",
            value: listaVermelha.length,
            color: "text-purple-600",
            bg: "bg-purple-50",
            icon: Ban,
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label} className="border-0 shadow-sm">
              <CardContent className="p-4 flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl ${item.bg} flex items-center justify-center`}
                >
                  <Icon className={`w-5 h-5 ${item.color}`} />
                </div>
                <div>
                  <p className="text-xs text-gray-500">{item.label}</p>
                  <p className={`text-2xl font-bold ${item.color}`}>
                    {item.value}
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Tabs defaultValue="dispositivos">
        <TabsList>
          <TabsTrigger value="dispositivos">
            <Computer className="w-4 h-4 mr-1" />
            Dispositivos
          </TabsTrigger>
          <TabsTrigger value="lista">
            <Ban className="w-4 h-4 mr-1" />
            Lista Vermelha de IPs
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dispositivos" className="mt-4">
          <div className="rounded-xl border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/30">
                <tr className="text-muted-foreground text-xs">
                  <th className="text-left px-4 py-3">Usuário</th>
                  <th className="text-left px-4 py-3">Hardware ID</th>
                  <th className="text-left px-4 py-3">IP</th>
                  <th className="text-left px-4 py-3">Último Acesso</th>
                  <th className="text-left px-4 py-3">Status</th>
                  <th className="text-left px-4 py-3">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {devs.map((d) => {
                  const isDuplicated =
                    devs.filter((x) => x.hwid === d.hwid).length > 1;
                  const sc = statusConfig[d.status];
                  return (
                    <tr
                      key={d.id}
                      className={`hover:bg-muted/30 ${isDuplicated ? "bg-warning-tint" : ""}`}
                    >
                      <td className="px-4 py-3">
                        <p className="font-medium text-foreground">
                          {d.usuario}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {d.email}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <code className="text-xs bg-muted px-2 py-1 rounded font-mono">
                          {d.hwid}
                        </code>
                        {isDuplicated && (
                          <span className="ml-2 text-xs text-amber-600 font-semibold">
                            DUPLICADO
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-foreground">{d.ip}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {d.ultimoAcesso}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full font-medium ${sc.bg} ${sc.color}`}
                        >
                          {sc.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 px-2 text-xs gap-1"
                          >
                            <Eye className="w-3 h-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className={`h-7 px-2 text-xs gap-1 ${d.status === "bloqueado" ? "text-emerald-600" : "text-red-600"}`}
                            onClick={() => toggleBloquear(d.id)}
                          >
                            {d.status === "bloqueado" ? (
                              <Unlock className="w-3 h-3" />
                            ) : (
                              <Lock className="w-3 h-3" />
                            )}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="lista" className="mt-4">
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <p className="text-sm text-gray-600">
                IPs bloqueados permanentemente
              </p>
              <Button
                size="sm"
                variant="outline"
                className="gap-1 text-red-600"
              >
                <Ban className="w-3 h-3" /> Bloquear IP
              </Button>
            </div>
            {listaVermelha.map((item) => (
              <div
                key={item.ip}
                className="flex items-center gap-4 p-4 rounded-xl border border-red-200 bg-red-50"
              >
                <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
                  <MonitorOff className="w-5 h-5 text-red-600" />
                </div>
                <div className="flex-1">
                  <p className="font-mono font-bold text-red-700">{item.ip}</p>
                  <p className="text-xs text-gray-600 mt-0.5">{item.motivo}</p>
                  <p className="text-xs text-gray-400">
                    Bloqueado em{" "}
                    {new Date(`${item.data}T00:00:00`).toLocaleDateString(
                      "pt-BR",
                    )}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-xs h-7 gap-1"
                >
                  <X className="w-3 h-3" /> Remover
                </Button>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
