import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArchiveRestore,
  CheckCircle2,
  Cloud,
  Download,
  HardDrive,
  RefreshCw,
  Trash2,
  Upload,
  Users,
} from "lucide-react";
import { useState } from "react";

type BackupContador = {
  id: string;
  nome: string;
  email: string;
  totalArquivos: number;
  totalSize: string;
  ultimoBackup: string;
  status: "ok" | "atrasado" | "erro";
  plano: string;
};

const contadores: BackupContador[] = [
  {
    id: "1",
    nome: "Ana Costa",
    email: "ana@escritorioabc.com.br",
    totalArquivos: 342,
    totalSize: "847 MB",
    ultimoBackup: "Hoje 03:15",
    status: "ok",
    plano: "Pro",
  },
  {
    id: "2",
    nome: "Carlos Lima",
    email: "carlos@contabilcel.com",
    totalArquivos: 198,
    totalSize: "412 MB",
    ultimoBackup: "Hoje 03:15",
    status: "ok",
    plano: "Master",
  },
  {
    id: "3",
    nome: "Ricardo Mendes",
    email: "r.mendes@rmcontab.com",
    totalArquivos: 77,
    totalSize: "156 MB",
    ultimoBackup: "Ontem 03:15",
    status: "atrasado",
    plano: "Pro",
  },
  {
    id: "4",
    nome: "Julia Ferreira",
    email: "julia@contabil.me",
    totalArquivos: 23,
    totalSize: "48 MB",
    ultimoBackup: "Hoje 03:15",
    status: "ok",
    plano: "Básico",
  },
  {
    id: "5",
    nome: "Patricia Oliveira",
    email: "patricia@pol.com.br",
    totalArquivos: 0,
    totalSize: "0 MB",
    ultimoBackup: "Nunca",
    status: "erro",
    plano: "Básico",
  },
];

const historico = [
  {
    id: 1,
    data: "2026-04-03 03:15",
    tipo: "Automático",
    contadores: 4,
    arquivos: 640,
    size: "1.46 GB",
    status: "ok",
  },
  {
    id: 2,
    data: "2026-04-02 03:15",
    tipo: "Automático",
    contadores: 4,
    arquivos: 621,
    size: "1.38 GB",
    status: "ok",
  },
  {
    id: 3,
    data: "2026-04-01 03:15",
    tipo: "Automático",
    contadores: 5,
    arquivos: 598,
    size: "1.35 GB",
    status: "ok",
  },
  {
    id: 4,
    data: "2026-03-31 14:22",
    tipo: "Manual",
    contadores: 5,
    arquivos: 598,
    size: "1.35 GB",
    status: "ok",
  },
  {
    id: 5,
    data: "2026-03-30 03:15",
    tipo: "Automático",
    contadores: 3,
    arquivos: 412,
    size: "0.98 GB",
    status: "parcial",
  },
];

const statusColor: Record<string, string> = {
  ok: "bg-emerald-100 text-emerald-700",
  atrasado: "bg-amber-100 text-amber-700",
  erro: "bg-red-100 text-red-700",
  parcial: "bg-amber-100 text-amber-700",
};

export default function PainelMasterBackupPage() {
  const [loading, setLoading] = useState(false);

  const totalSize = 1.46;
  const maxSize = 10;
  const percent = (totalSize / maxSize) * 100;

  const handleBackup = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 2000);
  };

  return (
    <div className="p-6 space-y-6 bg-background min-h-full">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Backup Central</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Cópia espelhada de todos os contadores do sistema
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="gap-1">
            <Download className="w-4 h-4" /> Exportar Tudo
          </Button>
          <Button
            size="sm"
            className="gap-1"
            onClick={handleBackup}
            disabled={loading}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            {loading ? "Fazendo backup..." : "Backup Agora"}
          </Button>
        </div>
      </div>

      {/* Armazenamento total */}
      <Card className="border-0 bg-gradient-to-br from-blue-50 to-indigo-50">
        <CardContent className="p-5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-500 flex items-center justify-center">
              <Cloud className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <div className="flex justify-between text-sm mb-2">
                <span className="font-semibold text-gray-700">
                  Armazenamento Central Usado
                </span>
                <span className="text-blue-700 font-bold">
                  {totalSize} GB / {maxSize} GB
                </span>
              </div>
              <Progress value={percent} className="h-3" />
              <p className="text-xs text-gray-500 mt-1">
                {(maxSize - totalSize).toFixed(2)} GB disponíveis •{" "}
                {contadores.length} contadores monitorados
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="contadores">
        <TabsList>
          <TabsTrigger value="contadores">
            <Users className="w-4 h-4 mr-1" />
            Por Contador
          </TabsTrigger>
          <TabsTrigger value="historico">
            <ArchiveRestore className="w-4 h-4 mr-1" />
            Histórico de Backups
          </TabsTrigger>
          <TabsTrigger value="destino">
            <Cloud className="w-4 h-4 mr-1" />
            Destino de Backup
          </TabsTrigger>
        </TabsList>

        <TabsContent value="contadores" className="mt-4">
          <div className="rounded-xl border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/30">
                <tr className="text-muted-foreground text-xs">
                  <th className="text-left px-4 py-3">Contador</th>
                  <th className="text-right px-4 py-3">Arquivos</th>
                  <th className="text-right px-4 py-3">Tamanho</th>
                  <th className="text-left px-4 py-3">Último Backup</th>
                  <th className="text-left px-4 py-3">Status</th>
                  <th className="text-left px-4 py-3">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {contadores.map((c) => (
                  <tr key={c.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <p className="font-medium text-foreground">{c.nome}</p>
                      <p className="text-xs text-muted-foreground">{c.email}</p>
                    </td>
                    <td className="px-4 py-3 text-right text-muted-foreground">
                      {c.totalArquivos}
                    </td>
                    <td className="px-4 py-3 text-right text-muted-foreground">
                      {c.totalSize}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {c.ultimoBackup}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor[c.status]}`}
                      >
                        {c.status.charAt(0).toUpperCase() + c.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 px-2 text-xs gap-1"
                        >
                          <ArchiveRestore className="w-3 h-3" /> Resgatar
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 px-2 text-xs"
                        >
                          <Download className="w-3 h-3" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="historico" className="mt-4">
          <div className="space-y-2">
            {historico.map((h) => (
              <div
                key={h.id}
                className="flex items-center gap-4 p-4 rounded-xl border hover:bg-muted/30"
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${h.status === "ok" ? "bg-emerald-100" : "bg-amber-100"}`}
                >
                  {h.status === "ok" ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <RefreshCw className="w-5 h-5 text-amber-600" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-foreground">
                      {h.data}
                    </span>
                    <Badge variant="outline" className="text-xs">
                      {h.tipo}
                    </Badge>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor[h.status]}`}
                    >
                      {h.status}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {h.contadores} contadores • {h.arquivos} arquivos • {h.size}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs gap-1"
                  >
                    <Download className="w-3 h-3" /> Baixar
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs text-red-500"
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="destino" className="mt-4">
          <div className="grid grid-cols-3 gap-4">
            {[
              {
                nome: "Google Drive",
                icon: Cloud,
                cor: "text-blue-500",
                bg: "bg-blue-50",
                status: "Configurar",
                desc: "Requer OAuth Google Console",
              },
              {
                nome: "OneDrive",
                icon: HardDrive,
                cor: "text-blue-600",
                bg: "bg-blue-50",
                status: "Configurar",
                desc: "Requer OAuth Microsoft",
              },
              {
                nome: "Servidor Local",
                icon: HardDrive,
                cor: "text-emerald-600",
                bg: "bg-emerald-50",
                status: "Ativo",
                desc: "Armazenamento interno",
              },
            ].map((dest) => {
              const Icon = dest.icon;
              return (
                <Card key={dest.nome}>
                  <CardContent className="p-5 text-center">
                    <div
                      className={`w-12 h-12 rounded-xl ${dest.bg} flex items-center justify-center mx-auto mb-3`}
                    >
                      <Icon className={`w-6 h-6 ${dest.cor}`} />
                    </div>
                    <p className="font-semibold text-gray-800">{dest.nome}</p>
                    <p className="text-xs text-gray-500 mt-1">{dest.desc}</p>
                    <Button
                      size="sm"
                      className="mt-3 w-full"
                      variant={dest.status === "Ativo" ? "default" : "outline"}
                    >
                      {dest.status === "Ativo" ? "Gerenciar" : "Conectar"}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
