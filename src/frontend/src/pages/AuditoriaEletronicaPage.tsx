import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSearch,
  Loader2,
  Play,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type Severidade = "Alta" | "Média" | "Baixa";
type StatusIncon = "Pendente" | "Resolvida";

type Inconsistencia = {
  id: string;
  tipo: string;
  cliente: string;
  descricao: string;
  severidade: Severidade;
  status: StatusIncon;
  detalhes: string;
};

const initialInconsistencias: Inconsistencia[] = [
  {
    id: "INC-001",
    tipo: "Fiscal",
    cliente: "Tech Solutions Ltda",
    descricao: "DAS Simples Nacional com valor divergente do calculado",
    severidade: "Alta",
    status: "Pendente",
    detalhes:
      "O DAS emitido em 03/2026 apresenta valor de R$ 1.850,00 porém o cálculo automático indica R$ 1.920,00. Diferença de R$ 70,00. Verifique o anexo utilizado e o faturamento informado.",
  },
  {
    id: "INC-002",
    tipo: "Folha",
    cliente: "Comércio Brasil S.A.",
    descricao: "INSS patronal calculado abaixo da alíquota vigente",
    severidade: "Alta",
    status: "Pendente",
    detalhes:
      "A folha de março/2026 apresenta INSS patronal de 18% quando a alíquota vigente é 20%. Revisar o cálculo e reemitir DARF.",
  },
  {
    id: "INC-003",
    tipo: "SPED",
    cliente: "Serviços Nacionais ME",
    descricao: "Registro D100 sem código de participante correspondente",
    severidade: "Média",
    status: "Pendente",
    detalhes:
      "O arquivo SPED EFD gerado contém registros D100 referenciando participantes não cadastrados no bloco 0. Adicionar os participantes ausentes.",
  },
  {
    id: "INC-004",
    tipo: "Fiscal",
    cliente: "Auto Peças Premium",
    descricao: "NF-e sem número de série definido",
    severidade: "Baixa",
    status: "Resolvida",
    detalhes:
      "Duas notas fiscais de entrada (NF-e) foram importadas sem o campo de série preenchido. Recomenda-se atualizar o cadastro para fins de organização.",
  },
  {
    id: "INC-005",
    tipo: "Folha",
    cliente: "Construtora Horizonte",
    descricao: "Férias proporcionais não contabilizadas no período",
    severidade: "Média",
    status: "Pendente",
    detalhes:
      "Dois funcionários completaram 12 meses de vínculo em fevereiro/2026 mas não constam na provisão de férias. Atualizar folha para incluir provisão de 1/12 de férias por mês.",
  },
];

const MODULOS_AUDITADOS = [
  { nome: "NF-e", verificadas: 12, divergencias: 0, alertas: 0, status: "ok" },
  {
    nome: "Simples Nacional",
    verificadas: 5,
    divergencias: 1,
    alertas: 0,
    status: "aviso",
  },
  { nome: "IRPF", verificadas: 3, divergencias: 0, alertas: 0, status: "ok" },
  {
    nome: "Folha de Pagamento",
    verificadas: 8,
    divergencias: 0,
    alertas: 2,
    status: "aviso",
  },
  {
    nome: "SPED",
    verificadas: 3,
    divergencias: 0,
    alertas: 0,
    status: "erro",
    erros: 1,
  },
  {
    nome: "Livros Contábeis",
    verificadas: 4,
    divergencias: 0,
    alertas: 0,
    status: "ok",
  },
];

const ETAPAS = [
  "Analisando NF-e",
  "Verificando divergências fiscais",
  "Comparando base histórica",
  "Gerando relatório",
];

export default function AuditoriaEletronicaPage() {
  const [inconsistencias, setInconsistencias] = useState<Inconsistencia[]>(
    initialInconsistencias,
  );
  const [varrendo, setVarrendo] = useState(false);
  const [progresso, setProgresso] = useState(0);
  const [etapaAtual, setEtapaAtual] = useState(0);
  const [selectedIncon, setSelectedIncon] = useState<Inconsistencia | null>(
    null,
  );

  const handleVarredura = () => {
    setVarrendo(true);
    setProgresso(0);
    setEtapaAtual(0);
    let step = 0;
    const interval = setInterval(() => {
      step += 5;
      setProgresso(step);
      setEtapaAtual(Math.floor((step / 100) * ETAPAS.length));
      if (step >= 100) {
        clearInterval(interval);
        setVarrendo(false);
        toast.success("Varredura concluída! 87/100 de conformidade.");
      }
    }, 120);
  };

  const handleResolve = (id: string) => {
    setInconsistencias((prev) =>
      prev.map((i) => (i.id === id ? { ...i, status: "Resolvida" } : i)),
    );
    toast.success("Inconsistência marcada como resolvida!");
  };

  const handleExportar = () => {
    toast.success("Relatório de auditoria exportado em PDF!");
  };

  const pendentes = inconsistencias.filter(
    (i) => i.status === "Pendente",
  ).length;
  const resolvidas = inconsistencias.filter(
    (i) => i.status === "Resolvida",
  ).length;

  return (
    <div className="p-6 space-y-6 animate-fade-in bg-background min-h-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center">
            <FileSearch className="w-5 h-5 text-rose-600" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-foreground">
                Auditoria Eletrônica da IA
              </h1>
              <Badge className="bg-violet-100 text-violet-700 border-violet-200 text-xs">
                Powered by N.I.N.A
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Varredura automática de inconsistências
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            data-ocid="auditoria.exportar.button"
            onClick={handleExportar}
            className="gap-2"
          >
            <Download className="w-4 h-4" /> Exportar PDF
          </Button>
          <Button
            data-ocid="auditoria.varredura.button"
            onClick={handleVarredura}
            disabled={varrendo}
            className="gap-2"
          >
            {varrendo ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Play className="w-4 h-4" />
            )}
            Iniciar Nova Varredura
          </Button>
        </div>
      </div>

      {/* Score Card */}
      <div className="border border-border rounded-xl p-5 shadow-sm bg-card">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">
              Score de Conformidade
            </p>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-4xl font-bold text-green-600">87</span>
              <span className="text-xl text-muted-foreground">/100</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Última varredura: hoje às 09:45
            </p>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-4 text-sm">
              <div className="text-center">
                <div className="text-2xl font-bold text-red-500">
                  {pendentes}
                </div>
                <div className="text-xs text-muted-foreground">Pendentes</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-500">
                  {resolvidas}
                </div>
                <div className="text-xs text-muted-foreground">Resolvidas</div>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-4">
          <Progress value={87} className="h-3" />
        </div>
      </div>

      {/* Varredura Progress */}
      {varrendo && (
        <div
          className="border border-violet-200 bg-violet-50 rounded-xl p-4 space-y-3"
          data-ocid="auditoria.varredura.loading_state"
        >
          <div className="flex justify-between text-sm">
            <span className="text-violet-700 font-medium">
              {ETAPAS[Math.min(etapaAtual, ETAPAS.length - 1)]}
            </span>
            <span className="font-medium">{progresso}%</span>
          </div>
          <Progress value={progresso} className="h-2" />
          <div className="flex gap-3">
            {ETAPAS.map((etapa, i) => (
              <div
                key={etapa}
                className={`flex items-center gap-1.5 text-xs ${
                  i < etapaAtual
                    ? "text-green-600"
                    : i === etapaAtual
                      ? "text-violet-600 font-medium"
                      : "text-muted-foreground"
                }`}
              >
                {i < etapaAtual ? (
                  <CheckCircle2 className="w-3 h-3" />
                ) : (
                  <span className="w-3 h-3 rounded-full border border-current inline-block" />
                )}
                {etapa}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Módulos Grid */}
      <div>
        <h2 className="text-base font-semibold mb-3">Módulos Auditados</h2>
        <div className="grid grid-cols-3 gap-3">
          {MODULOS_AUDITADOS.map((mod) => (
            <div
              key={mod.nome}
              className="border border-border rounded-xl p-4 shadow-sm bg-card"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-sm">{mod.nome}</span>
                {mod.status === "ok" && (
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                )}
                {mod.status === "aviso" && (
                  <AlertTriangle className="w-4 h-4 text-yellow-500" />
                )}
                {mod.status === "erro" && (
                  <XCircle className="w-4 h-4 text-red-500" />
                )}
              </div>
              <div className="text-xs text-muted-foreground">
                {mod.verificadas} verificadas
              </div>
              {mod.divergencias > 0 && (
                <div className="text-xs text-yellow-600 mt-0.5">
                  {mod.divergencias} divergência
                  {mod.divergencias > 1 ? "s" : ""}
                </div>
              )}
              {(mod.alertas ?? 0) > 0 && (
                <div className="text-xs text-orange-600 mt-0.5">
                  {mod.alertas} alerta{(mod.alertas ?? 0) > 1 ? "s" : ""}
                </div>
              )}
              {(mod.erros ?? 0) > 0 && (
                <div className="text-xs text-red-600 mt-0.5">
                  {mod.erros} erro{(mod.erros ?? 0) > 1 ? "s" : ""}
                </div>
              )}
              {mod.status === "ok" && (
                <div className="text-xs text-green-600 mt-0.5">
                  0 divergências ✅
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Inconsistências */}
      <div>
        <h2 className="text-base font-semibold mb-3">
          Inconsistências Detectadas
        </h2>
        <div className="border border-border rounded-xl overflow-hidden shadow-sm">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30">
                <TableHead>ID</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Descrição</TableHead>
                <TableHead>Severidade</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {inconsistencias.map((incon, idx) => (
                <TableRow
                  key={incon.id}
                  data-ocid={`auditoria.incon.item.${idx + 1}`}
                >
                  <TableCell className="font-mono text-xs">
                    {incon.id}
                  </TableCell>
                  <TableCell>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                      {incon.tipo}
                    </span>
                  </TableCell>
                  <TableCell className="text-sm">{incon.cliente}</TableCell>
                  <TableCell className="text-sm max-w-xs truncate">
                    {incon.descricao}
                  </TableCell>
                  <TableCell>
                    {incon.severidade === "Alta" && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700">
                        Alta
                      </span>
                    )}
                    {incon.severidade === "Média" && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700">
                        Média
                      </span>
                    )}
                    {incon.severidade === "Baixa" && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                        Baixa
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    {incon.status === "Pendente" ? (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-orange-100 text-orange-700">
                        Pendente
                      </span>
                    ) : (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700">
                        Resolvida
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        data-ocid={`auditoria.detalhes.button.${idx + 1}`}
                        onClick={() => setSelectedIncon(incon)}
                      >
                        Ver Detalhes
                      </Button>
                      {incon.status === "Pendente" && (
                        <Button
                          size="sm"
                          data-ocid={`auditoria.resolver.button.${idx + 1}`}
                          onClick={() => handleResolve(incon.id)}
                        >
                          Marcar Resolvida
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Detail Modal */}
      <Dialog
        open={!!selectedIncon}
        onOpenChange={(open) => !open && setSelectedIncon(null)}
      >
        <DialogContent data-ocid="auditoria.detail.dialog">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <span className="font-mono text-sm text-muted-foreground">
                {selectedIncon?.id}
              </span>
              {selectedIncon?.descricao}
            </DialogTitle>
          </DialogHeader>
          {selectedIncon && (
            <div className="space-y-4">
              <div className="flex gap-2">
                <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                  {selectedIncon.tipo}
                </span>
                {selectedIncon.severidade === "Alta" && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700">
                    Alta Severidade
                  </span>
                )}
                {selectedIncon.severidade === "Média" && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700">
                    Média Severidade
                  </span>
                )}
                {selectedIncon.severidade === "Baixa" && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                    Baixa Severidade
                  </span>
                )}
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Cliente</p>
                <p className="font-medium">{selectedIncon.cliente}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">
                  Análise Detalhada
                </p>
                <div className="p-3 rounded-lg bg-muted/30 text-sm leading-relaxed">
                  {selectedIncon.detalhes}
                </div>
              </div>
              <div className="flex gap-2">
                {selectedIncon.status === "Pendente" && (
                  <Button
                    data-ocid="auditoria.detail.resolver.button"
                    onClick={() => {
                      handleResolve(selectedIncon.id);
                      setSelectedIncon(null);
                    }}
                  >
                    Marcar como Resolvida
                  </Button>
                )}
                <Button
                  variant="outline"
                  data-ocid="auditoria.detail.close.button"
                  onClick={() => setSelectedIncon(null)}
                >
                  Fechar
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
