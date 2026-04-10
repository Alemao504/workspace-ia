import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  Filter,
  Loader2,
  Play,
  Search,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type Severidade = "Alta" | "Média" | "Baixa";
type StatusAudit = "Pendente" | "Em Análise" | "Resolvida" | "Ignorada";
type TipoAudit = "Fiscal" | "Folha" | "SPED" | "Contábil" | "Documental";

type ItemAuditoria = {
  id: string;
  tipo: TipoAudit;
  cliente: string;
  descricao: string;
  severidade: Severidade;
  status: StatusAudit;
  detalhes: string;
  data: string;
  modulo: string;
};

const auditoriasIniciais: ItemAuditoria[] = [
  {
    id: "AUD-001",
    tipo: "Fiscal",
    cliente: "Tech Solutions Ltda",
    descricao: "Receita bruta informada difere do total de NF-e",
    severidade: "Alta",
    status: "Pendente",
    detalhes:
      "A receita bruta declarada no DAS de março/2026 (R$ 48.200) diverge da soma das NF-e importadas (R$ 51.400). Diferença de R$ 3.200. Verificar notas canceladas ou não importadas.",
    data: "03/04/2026",
    modulo: "Simples Nacional",
  },
  {
    id: "AUD-002",
    tipo: "Folha",
    cliente: "Comércio Brasil S.A.",
    descricao: "INSS patronal com alíquota desatualizada (18% vs 20%)",
    severidade: "Alta",
    status: "Em Análise",
    detalhes:
      "A folha de pagamento de março/2026 utiliza alíquota de INSS patronal de 18%. A alíquota vigente é de 20%. Isso gera uma diferença de R$ 840 no DARF. Recomenda-se reprocessar a folha.",
    data: "02/04/2026",
    modulo: "Folha de Pagamento",
  },
  {
    id: "AUD-003",
    tipo: "SPED",
    cliente: "Serviços Nacionais ME",
    descricao: "Registro D100 sem participante no bloco 0",
    severidade: "Média",
    status: "Pendente",
    detalhes:
      "Existem 3 registros D100 no SPED EFD com código de participante não cadastrado no bloco 0. Isso causará rejeição na transmissão. Adicionar os participantes ausentes antes de transmitir.",
    data: "02/04/2026",
    modulo: "SPED EFD",
  },
  {
    id: "AUD-004",
    tipo: "Contábil",
    cliente: "Construtora Horizonte",
    descricao: "Balancete com saldo devedor em conta de resultado",
    severidade: "Média",
    status: "Resolvida",
    detalhes:
      "A conta 4.1.1.01 (Receita de Serviços) apresenta saldo devedor no balancete de março/2026. Isso é incomum para uma conta de resultado. Verificar estornos ou lançamentos incorretos.",
    data: "01/04/2026",
    modulo: "Livros Contábeis",
  },
  {
    id: "AUD-005",
    tipo: "Fiscal",
    cliente: "Farmácia Saúde Total",
    descricao: "Três NF-e importadas com CNPJ de emitente inválido",
    severidade: "Alta",
    status: "Pendente",
    detalhes:
      "Durante a importação de NF-e de março/2026, foram detectadas 3 notas com CNPJ do emitente que não passa na validação matemática. Provavelmente documentos fraudulentos ou com erro de digitação.",
    data: "01/04/2026",
    modulo: "NF-e",
  },
  {
    id: "AUD-006",
    tipo: "Documental",
    cliente: "Auto Peças Premium",
    descricao: "Certificado digital com vencimento em 8 dias",
    severidade: "Baixa",
    status: "Pendente",
    detalhes:
      "O certificado digital A1 cadastrado vencerá em 11/04/2026 (8 dias). Sem renovação, não será possível transmitir NF-e, SPED e eSocial. Providenciar renovação com urgência.",
    data: "03/04/2026",
    modulo: "Certificado Digital",
  },
  {
    id: "AUD-007",
    tipo: "Folha",
    cliente: "Restaurante Sabores",
    descricao: "Férias proporcionais de 2 funcionários não provisionadas",
    severidade: "Média",
    status: "Pendente",
    detalhes:
      "Dois funcionários completaram 12 meses de vínculo empregatício em fevereiro/2026 mas não constam na provisão de férias do balanço. Regularizar a provisão para evitar contingência.",
    data: "31/03/2026",
    modulo: "Folha de Pagamento",
  },
  {
    id: "AUD-008",
    tipo: "Contábil",
    cliente: "Consultoria Apex",
    descricao: "DRE sem lançamento de depreciação no período",
    severidade: "Baixa",
    status: "Ignorada",
    detalhes:
      "Nenhum lançamento de depreciação foi registrado no período de janeiro a março/2026. Se existem ativos imobilizados, a depreciação deveria constar na DRE. Verificar se houve omissão.",
    data: "30/03/2026",
    modulo: "Balanço Patrimonial / DRE",
  },
];

const REGRAS_ATIVAS = [
  {
    id: "R01",
    descricao: "Receita NF-e vs receita declarada no DAS",
    ativa: true,
  },
  { id: "R02", descricao: "Alíquotas de INSS e FGTS atualizadas", ativa: true },
  { id: "R03", descricao: "Participantes SPED completos", ativa: true },
  {
    id: "R04",
    descricao: "Certificados digitais com antecedência 30 dias",
    ativa: true,
  },
  {
    id: "R05",
    descricao: "Validação matemática de CNPJ em NF-e",
    ativa: true,
  },
  {
    id: "R06",
    descricao: "Férias e 13º provisionados mensalmente",
    ativa: true,
  },
  {
    id: "R07",
    descricao: "Depreciação contabilizada em ativos imobilizados",
    ativa: true,
  },
  {
    id: "R08",
    descricao: "Saldo de contas de resultado sem inversão",
    ativa: true,
  },
];

function BadgeSev({ s }: { s: Severidade }) {
  if (s === "Alta")
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">
        <XCircle className="w-3 h-3" /> Alta
      </span>
    );
  if (s === "Média")
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">
        <AlertTriangle className="w-3 h-3" /> Média
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
      Baixa
    </span>
  );
}

function BadgeStatus({ s }: { s: StatusAudit }) {
  const map: Record<StatusAudit, string> = {
    Pendente: "bg-orange-100 text-orange-700",
    "Em Análise": "bg-blue-100 text-blue-700",
    Resolvida: "bg-green-100 text-green-700",
    Ignorada: "bg-gray-100 text-gray-500",
  };
  return (
    <span
      className={`inline-flex text-xs px-2 py-0.5 rounded-full font-medium ${map[s]}`}
    >
      {s}
    </span>
  );
}

export default function AuditoriaBasicaPage() {
  const [auditorias, setAuditorias] =
    useState<ItemAuditoria[]>(auditoriasIniciais);
  const [varrendo, setVarrendo] = useState(false);
  const [progresso, setProgresso] = useState(0);
  const [selected, setSelected] = useState<ItemAuditoria | null>(null);
  const [filtroTipo, setFiltroTipo] = useState<string>("Todos");
  const [filtroSev, setFiltroSev] = useState<string>("Todas");
  const [busca, setBusca] = useState("");
  const [abaAtiva, setAbaAtiva] = useState<"inconsistencias" | "regras">(
    "inconsistencias",
  );

  const pendentes = auditorias.filter((a) => a.status === "Pendente").length;
  const emAnalise = auditorias.filter((a) => a.status === "Em Análise").length;
  const resolvidas = auditorias.filter((a) => a.status === "Resolvida").length;
  const total = auditorias.length;
  const score = Math.round(((resolvidas + emAnalise * 0.5) / total) * 100);

  const filtradas = auditorias.filter((a) => {
    const matchTipo = filtroTipo === "Todos" || a.tipo === filtroTipo;
    const matchSev = filtroSev === "Todas" || a.severidade === filtroSev;
    const matchBusca =
      busca === "" ||
      a.descricao.toLowerCase().includes(busca.toLowerCase()) ||
      a.cliente.toLowerCase().includes(busca.toLowerCase());
    return matchTipo && matchSev && matchBusca;
  });

  const handleVarredura = () => {
    setVarrendo(true);
    setProgresso(0);
    let p = 0;
    const iv = setInterval(() => {
      p += 4;
      setProgresso(p);
      if (p >= 100) {
        clearInterval(iv);
        setVarrendo(false);
        toast.success(
          `Varredura concluída — score de conformidade: ${score}/100`,
        );
      }
    }, 120);
  };

  const handleStatus = (id: string, s: StatusAudit) => {
    setAuditorias((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: s } : a)),
    );
    toast.success(`Status atualizado para "${s}".`);
  };

  const handleExportar = () =>
    toast.success("Relatório de auditoria exportado em PDF!");

  return (
    <div className="p-6 space-y-6 animate-fade-in bg-background min-h-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center">
            <FileSearch className="w-5 h-5 text-rose-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">
              Auditoria Básica
            </h1>
            <p className="text-sm text-muted-foreground">
              Rastreamento de inconsistências e conformidade contábil
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            className="gap-2"
            onClick={handleExportar}
            data-ocid="auditoria.exportar.button"
          >
            <Download className="w-4 h-4" /> Exportar PDF
          </Button>
          <Button
            className="gap-2"
            onClick={handleVarredura}
            disabled={varrendo}
            data-ocid="auditoria.varrer.button"
          >
            {varrendo ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Play className="w-4 h-4" />
            )}
            Nova Varredura
          </Button>
        </div>
      </div>

      {/* Score */}
      <div className="grid grid-cols-5 gap-4">
        <div className="col-span-1 border border-border rounded-xl p-5 shadow-sm bg-card flex flex-col items-center justify-center">
          <div className="text-5xl font-bold text-green-600">{score}</div>
          <div className="text-xs text-muted-foreground mt-1">Score /100</div>
          <Progress value={score} className="h-2 mt-3 w-full" />
        </div>
        {[
          {
            label: "Total",
            value: total,
            color: "text-slate-600",
            bg: "bg-slate-50",
          },
          {
            label: "Pendentes",
            value: pendentes,
            color: "text-orange-600",
            bg: "bg-orange-50",
          },
          {
            label: "Em Análise",
            value: emAnalise,
            color: "text-blue-600",
            bg: "bg-blue-50",
          },
          {
            label: "Resolvidas",
            value: resolvidas,
            color: "text-green-600",
            bg: "bg-green-50",
          },
        ].map(({ label, value, color, bg }, i) => (
          <div
            key={label}
            className={`border border-border rounded-xl p-5 shadow-sm ${bg}`}
            data-ocid={`auditoria.kpi.${i + 1}`}
          >
            <div className={`text-3xl font-bold ${color}`}>{value}</div>
            <div className="text-sm text-muted-foreground mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Varredura */}
      {varrendo && (
        <div className="border border-rose-200 bg-rose-50 rounded-xl p-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-rose-700 font-medium">
              Analisando dados contábeis...
            </span>
            <span className="font-medium">{progresso}%</span>
          </div>
          <Progress value={progresso} className="h-2" />
        </div>
      )}

      {/* Abas */}
      <div className="flex gap-2 border-b border-border">
        {(["inconsistencias", "regras"] as const).map((aba) => (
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
            {aba === "inconsistencias"
              ? "Inconsistências"
              : "Regras de Auditoria"}
          </button>
        ))}
      </div>

      {abaAtiva === "inconsistencias" && (
        <>
          {/* Filtros */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 min-w-48">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                className="pl-9"
                placeholder="Buscar por cliente ou descrição..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                data-ocid="auditoria.busca.input"
              />
            </div>
            <Filter className="w-4 h-4 text-muted-foreground" />
            <Select value={filtroTipo} onValueChange={setFiltroTipo}>
              <SelectTrigger
                className="w-40"
                data-ocid="auditoria.filtro_tipo.select"
              >
                <SelectValue placeholder="Tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Todos">Todos os tipos</SelectItem>
                {["Fiscal", "Folha", "SPED", "Contábil", "Documental"].map(
                  (t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ),
                )}
              </SelectContent>
            </Select>
            <Select value={filtroSev} onValueChange={setFiltroSev}>
              <SelectTrigger
                className="w-36"
                data-ocid="auditoria.filtro_sev.select"
              >
                <SelectValue placeholder="Severidade" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Todas">Todas</SelectItem>
                <SelectItem value="Alta">Alta</SelectItem>
                <SelectItem value="Média">Média</SelectItem>
                <SelectItem value="Baixa">Baixa</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Tabela */}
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
                  <TableHead>Data</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtradas.map((item, idx) => (
                  <TableRow
                    key={item.id}
                    data-ocid={`auditoria.item.${idx + 1}`}
                  >
                    <TableCell className="font-mono text-xs">
                      {item.id}
                    </TableCell>
                    <TableCell>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                        {item.tipo}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm font-medium">
                      {item.cliente}
                    </TableCell>
                    <TableCell className="text-sm max-w-xs">
                      <div className="truncate max-w-52" title={item.descricao}>
                        {item.descricao}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {item.modulo}
                      </div>
                    </TableCell>
                    <TableCell>
                      <BadgeSev s={item.severidade} />
                    </TableCell>
                    <TableCell>
                      <BadgeStatus s={item.status} />
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {item.data}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelected(item)}
                          data-ocid={`auditoria.ver.button.${idx + 1}`}
                        >
                          Detalhes
                        </Button>
                        {item.status === "Pendente" && (
                          <Button
                            size="sm"
                            onClick={() => handleStatus(item.id, "Em Análise")}
                            data-ocid={`auditoria.analisar.button.${idx + 1}`}
                          >
                            Analisar
                          </Button>
                        )}
                        {item.status === "Em Análise" && (
                          <Button
                            size="sm"
                            className="bg-green-600 hover:bg-green-700"
                            onClick={() => handleStatus(item.id, "Resolvida")}
                            data-ocid={`auditoria.resolver.button.${idx + 1}`}
                          >
                            Resolver
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {filtradas.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={8}
                      className="text-center text-muted-foreground py-8"
                    >
                      Nenhuma inconsistência encontrada com os filtros
                      selecionados.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </>
      )}

      {abaAtiva === "regras" && (
        <div className="border border-border rounded-xl overflow-hidden shadow-sm">
          <div className="px-5 py-4 bg-muted/20 border-b border-border">
            <p className="text-sm font-semibold">Regras de Auditoria Ativas</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Verificações automáticas executadas a cada varredura
            </p>
          </div>
          <div className="divide-y divide-border">
            {REGRAS_ATIVAS.map((regra, i) => (
              <div
                key={regra.id}
                className="flex items-center justify-between px-5 py-3.5"
                data-ocid={`auditoria.regra.${i + 1}`}
              >
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                  <div>
                    <span className="font-mono text-xs text-muted-foreground">
                      {regra.id}
                    </span>
                    <p className="text-sm">{regra.descricao}</p>
                  </div>
                </div>
                <Badge className="bg-green-100 text-green-700 border-green-200 text-xs">
                  Ativa
                </Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal detalhe */}
      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent data-ocid="auditoria.detail.dialog">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <span className="font-mono text-sm text-muted-foreground">
                {selected?.id}
              </span>
              {selected?.descricao}
            </DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-4">
              <div className="flex gap-2">
                <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                  {selected.tipo}
                </span>
                <BadgeSev s={selected.severidade} />
                <BadgeStatus s={selected.status} />
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground">Cliente</p>
                  <p className="font-medium">{selected.cliente}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Módulo</p>
                  <p className="font-medium">{selected.modulo}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Data</p>
                  <p className="font-medium">{selected.data}</p>
                </div>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1.5">
                  Análise Detalhada
                </p>
                <div className="p-3 rounded-lg bg-muted/30 text-sm leading-relaxed">
                  {selected.detalhes}
                </div>
              </div>
              <div className="flex gap-2">
                {selected.status === "Pendente" && (
                  <Button
                    onClick={() => {
                      handleStatus(selected.id, "Em Análise");
                      setSelected(null);
                    }}
                  >
                    Iniciar Análise
                  </Button>
                )}
                {selected.status === "Em Análise" && (
                  <Button
                    className="bg-green-600 hover:bg-green-700"
                    onClick={() => {
                      handleStatus(selected.id, "Resolvida");
                      setSelected(null);
                    }}
                  >
                    Marcar como Resolvida
                  </Button>
                )}
                <Button variant="outline" onClick={() => setSelected(null)}>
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
