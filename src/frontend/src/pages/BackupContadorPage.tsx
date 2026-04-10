import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  ArchiveRestore,
  CheckCircle2,
  Cloud,
  Download,
  HardDrive,
  Info,
  RefreshCcw,
  Trash2,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const historicoBackup = [
  {
    id: 1,
    data: "03/04/2026 14:32",
    tamanho: "12.4 MB",
    destino: "Google Drive",
    status: "Sucesso",
  },
  {
    id: 2,
    data: "02/04/2026 09:15",
    tamanho: "12.1 MB",
    destino: "OneDrive",
    status: "Sucesso",
  },
  {
    id: 3,
    data: "01/04/2026 18:00",
    tamanho: "11.8 MB",
    destino: ".zip local",
    status: "Sucesso",
  },
  {
    id: 4,
    data: "31/03/2026 14:32",
    tamanho: "11.5 MB",
    destino: "Google Drive",
    status: "Sucesso",
  },
  {
    id: 5,
    data: "30/03/2026 11:20",
    tamanho: "2.1 MB",
    destino: "OneDrive",
    status: "Falha",
  },
  {
    id: 6,
    data: "29/03/2026 14:32",
    tamanho: "11.0 MB",
    destino: ".zip local",
    status: "Sucesso",
  },
  {
    id: 7,
    data: "28/03/2026 20:45",
    tamanho: "10.7 MB",
    destino: "Google Drive",
    status: "Sucesso",
  },
  {
    id: 8,
    data: "27/03/2026 14:32",
    tamanho: "15.4 MB",
    destino: "OneDrive",
    status: "Sucesso",
  },
];

export default function BackupContadorPage() {
  const [autoBackup, setAutoBackup] = useState(true);
  const [frequencia, setFrequencia] = useState("acao");
  const [destinos, setDestinos] = useState({
    drive: true,
    onedrive: true,
    dropbox: false,
    local: true,
  });
  const [backingUp, setBackingUp] = useState(false);
  const [dataExclusao, setDataExclusao] = useState("");
  const [restoreId, setRestoreId] = useState<number | null>(null);

  const handleBackupAgora = () => {
    setBackingUp(true);
    toast.loading("Criando backup...", { id: "backup-now" });
    setTimeout(() => {
      setBackingUp(false);
      toast.success(
        "Backup realizado com sucesso! 12.5 MB salvo no Google Drive.",
        { id: "backup-now" },
      );
    }, 2200);
  };

  const handleExportarZip = () => {
    const blob = new Blob(
      [
        JSON.stringify(
          { backup: "WORKSPACE IA", data: new Date().toISOString() },
          null,
          2,
        ),
      ],
      { type: "application/zip" },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `contafacil-backup-${new Date().toISOString().split("T")[0]}.zip`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Arquivo .zip exportado com sucesso!");
  };

  const handleRestore = (id: number) => {
    const backup = historicoBackup.find((b) => b.id === id);
    toast.success(
      `Restauração de ${backup?.data} iniciada! O sistema será atualizado em instantes.`,
    );
    setRestoreId(null);
  };

  const handleExcluirAntigos = () => {
    if (!dataExclusao) {
      toast.error("Selecione uma data limite para exclusão.");
      return;
    }
    toast.success(`Dados anteriores a ${dataExclusao} excluídos com sucesso.`);
  };

  const toggleDestino = (key: keyof typeof destinos) => {
    setDestinos((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="p-6 space-y-6 bg-background min-h-full">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Backup e Restauração
        </h1>
        <p className="text-muted-foreground mt-1">
          Seus dados sempre seguros e acessíveis
        </p>
      </div>

      {/* Status card */}
      <Card className="rounded-xl border-green-200 bg-green-50">
        <CardContent className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="font-semibold text-green-900">
                Último backup: Hoje às 14:32
              </p>
              <p className="text-sm text-green-700">
                12.4 MB · Google Drive · Status: OK
              </p>
            </div>
          </div>
          <Badge className="bg-green-600 text-white border-0">OK</Badge>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-6">
        {/* Config */}
        <Card className="rounded-xl border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Cloud className="w-5 h-5 text-blue-600" />
              Configurações de Backup
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Backup automático</p>
                <p className="text-xs text-muted-foreground">
                  Salva automaticamente seus dados
                </p>
              </div>
              <Switch
                data-ocid="backup.switch"
                checked={autoBackup}
                onCheckedChange={setAutoBackup}
              />
            </div>

            <div className="space-y-1.5">
              <Label>Frequência</Label>
              <Select value={frequencia} onValueChange={setFrequencia}>
                <SelectTrigger data-ocid="backup.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="acao">A cada ação importante</SelectItem>
                  <SelectItem value="hora">A cada hora</SelectItem>
                  <SelectItem value="diario">Diário</SelectItem>
                  <SelectItem value="semanal">Semanal</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Destinos</Label>
              {[
                {
                  key: "drive" as const,
                  label: "Google Drive",
                  cor: "text-blue-600",
                },
                {
                  key: "onedrive" as const,
                  label: "OneDrive",
                  cor: "text-sky-600",
                },
                {
                  key: "dropbox" as const,
                  label: "Dropbox",
                  cor: "text-indigo-600",
                },
                {
                  key: "local" as const,
                  label: "Arquivo local (.zip)",
                  cor: "text-gray-600",
                },
              ].map(({ key, label }) => (
                <div key={key} className="flex items-center gap-2">
                  <Checkbox
                    id={`dest-${key}`}
                    data-ocid="backup.checkbox"
                    checked={destinos[key]}
                    onCheckedChange={() => toggleDestino(key)}
                  />
                  <Label
                    htmlFor={`dest-${key}`}
                    className="text-sm cursor-pointer"
                  >
                    {label}
                  </Label>
                </div>
              ))}
              <div className="flex items-start gap-1.5 mt-2">
                <Info className="w-3.5 h-3.5 text-muted-foreground mt-0.5 flex-shrink-0" />
                <p className="text-xs text-muted-foreground">
                  Requer OAuth configurado para Drive / OneDrive / Dropbox
                </p>
              </div>
            </div>

            <Button
              data-ocid="backup.save_button"
              variant="outline"
              className="w-full"
              onClick={() => toast.success("Configurações de backup salvas!")}
            >
              Salvar configurações
            </Button>
          </CardContent>
        </Card>

        {/* Manual backup */}
        <Card className="rounded-xl border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <HardDrive className="w-5 h-5 text-blue-600" />
              Backup Manual
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Crie um backup instantâneo de todos os seus dados contábeis,
              clientes e documentos.
            </p>
            <Button
              data-ocid="backup.primary_button"
              className="w-full h-12 text-base"
              onClick={handleBackupAgora}
              disabled={backingUp}
            >
              <RefreshCcw
                className={`w-5 h-5 mr-2 ${backingUp ? "animate-spin" : ""}`}
              />
              {backingUp ? "Fazendo backup..." : "Fazer Backup Agora"}
            </Button>
            <Button
              data-ocid="backup.secondary_button"
              variant="outline"
              className="w-full gap-2"
              onClick={handleExportarZip}
            >
              <Download className="w-4 h-4" />
              Exportar .zip
            </Button>

            {/* Delete old data */}
            <div className="pt-4 border-t border-border space-y-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                <p className="text-sm font-semibold text-red-700">
                  Excluir dados antigos
                </p>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">
                  Excluir dados anteriores a:
                </Label>
                <Input
                  data-ocid="backup.input"
                  type="date"
                  value={dataExclusao}
                  onChange={(e) => setDataExclusao(e.target.value)}
                />
              </div>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    data-ocid="backup.delete_button"
                    variant="outline"
                    size="sm"
                    className="w-full text-red-600 border-red-200 hover:bg-red-50"
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                    Excluir dados antigos
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent data-ocid="backup.dialog">
                  <AlertDialogHeader>
                    <AlertDialogTitle className="text-red-700">
                      ⚠️ Confirmar exclusão permanente
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      Esta ação é <strong>irreversível</strong>. Todos os dados
                      contábeis, documentos e históricos anteriores a{" "}
                      <strong>{dataExclusao || "[data selecionada]"}</strong>{" "}
                      serão permanentemente excluídos.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel data-ocid="backup.cancel_button">
                      Cancelar
                    </AlertDialogCancel>
                    <AlertDialogAction
                      data-ocid="backup.confirm_button"
                      className="bg-red-600 hover:bg-red-700"
                      onClick={handleExcluirAntigos}
                    >
                      Excluir permanentemente
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Backup history */}
      <Card className="rounded-xl border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <ArchiveRestore className="w-5 h-5 text-blue-600" />
            Histórico de Backups
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-border">
            {historicoBackup.map((item, idx) => (
              <div
                key={item.id}
                data-ocid={`backup.item.${idx + 1}`}
                className="flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  {item.status === "Sucesso" ? (
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-500" />
                  )}
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {item.data}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {item.tamanho} · {item.destino}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge
                    className={`border-0 text-xs ${
                      item.status === "Sucesso"
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {item.status}
                  </Badge>
                  {item.status === "Sucesso" && (
                    <>
                      <AlertDialog
                        open={restoreId === item.id}
                        onOpenChange={(v) => setRestoreId(v ? item.id : null)}
                      >
                        <AlertDialogTrigger asChild>
                          <Button
                            data-ocid={`backup.secondary_button.${idx + 1}`}
                            variant="outline"
                            size="sm"
                            className="gap-1.5"
                          >
                            <RefreshCcw className="w-3.5 h-3.5" />
                            Restaurar
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent data-ocid="backup.dialog">
                          <AlertDialogHeader>
                            <AlertDialogTitle>
                              Restaurar backup?
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                              Isso substituirá os dados atuais pelo backup de{" "}
                              <strong>{item.data}</strong>. Certifique-se de ter
                              um backup recente antes de continuar.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel data-ocid="backup.cancel_button">
                              Cancelar
                            </AlertDialogCancel>
                            <AlertDialogAction
                              data-ocid="backup.confirm_button"
                              onClick={() => handleRestore(item.id)}
                            >
                              Confirmar restauração
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                      <Button
                        data-ocid={`backup.delete_button.${idx + 1}`}
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-muted-foreground hover:text-red-500"
                        onClick={() =>
                          toast.success(`Backup de ${item.data} excluído.`)
                        }
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
