import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertTriangle,
  Check,
  ChevronRight,
  Eye,
  FileText,
  Loader2,
  Save,
  Send,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

// ─── Types ───────────────────────────────────────────────────────────────────

interface PrestadorData {
  cnpj: string;
  razaoSocial: string;
  endereco: string;
  numero: string;
  complemento: string;
  bairro: string;
  cep: string;
  codigoMunicipio: string;
  nomeMunicipio: string;
  uf: string;
  simplesNacional: boolean;
  regimeTributario: string;
}

interface TomadorData {
  cnpjCpf: string;
  razaoSocial: string;
  logradouro: string;
  numero: string;
  complemento: string;
  bairro: string;
  cep: string;
  codigoMunicipio: string;
  nomeMunicipio: string;
  uf: string;
  email: string;
  telefone: string;
}

interface ServicoData {
  codigoMunicipioPrestacao: string;
  ufPrestacao: string;
  nomeMunicipioPrestacao: string;
  codigoServico: string;
  descricaoServico: string;
  nbs: string;
  localIncidencia: string;
  situacaoTributaria: string;
  aliquota: string;
}

interface ValoresData {
  valorServico: string;
  descontoIncondicional: string;
  valorDeducao: string;
  issRetido: boolean;
  issrf: string;
  descricaoServico: string;
}

interface ComplementarData {
  infoComplementares: string;
  competencia: string;
  numeroRPS: string;
  serieRPS: string;
  codigoTributacao: string;
}

interface NFSeData {
  prestador: PrestadorData;
  tomador: TomadorData;
  servico: ServicoData;
  valores: ValoresData;
  complementar: ComplementarData;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const UF_LIST = [
  "AC",
  "AL",
  "AP",
  "AM",
  "BA",
  "CE",
  "DF",
  "ES",
  "GO",
  "MA",
  "MT",
  "MS",
  "MG",
  "PA",
  "PB",
  "PR",
  "PE",
  "PI",
  "RJ",
  "RN",
  "RS",
  "RO",
  "RR",
  "SC",
  "SP",
  "SE",
  "TO",
];

const MUNICIPIOS = [
  { codigo: "3550308", nome: "São Paulo", uf: "SP" },
  { codigo: "3304557", nome: "Rio de Janeiro", uf: "RJ" },
  { codigo: "3106200", nome: "Belo Horizonte", uf: "MG" },
  { codigo: "2927408", nome: "Salvador", uf: "BA" },
  { codigo: "4106902", nome: "Curitiba", uf: "PR" },
  { codigo: "1302603", nome: "Manaus", uf: "AM" },
  { codigo: "2304400", nome: "Fortaleza", uf: "CE" },
  { codigo: "4314902", nome: "Porto Alegre", uf: "RS" },
  { codigo: "1501402", nome: "Belém", uf: "PA" },
  { codigo: "2611606", nome: "Recife", uf: "PE" },
  { codigo: "5300108", nome: "Brasília", uf: "DF" },
  { codigo: "3518800", nome: "Guarulhos", uf: "SP" },
  { codigo: "3509502", nome: "Campinas", uf: "SP" },
  { codigo: "3170206", nome: "Uberlândia", uf: "MG" },
  { codigo: "5208707", nome: "Goiânia", uf: "GO" },
  { codigo: "4205407", nome: "Florianópolis", uf: "SC" },
  { codigo: "2111300", nome: "São Luís", uf: "MA" },
  { codigo: "2704302", nome: "Maceió", uf: "AL" },
  { codigo: "2800308", nome: "Aracaju", uf: "SE" },
  { codigo: "1100205", nome: "Porto Velho", uf: "RO" },
];

const SERVICOS_LC116 = [
  { codigo: "01.01", descricao: "Análise e desenvolvimento de sistemas" },
  { codigo: "01.02", descricao: "Programação" },
  { codigo: "01.03", descricao: "Processamento de dados e congêneres" },
  { codigo: "01.04", descricao: "Elaboração de programas de computadores" },
  {
    codigo: "01.05",
    descricao:
      "Licenciamento ou cessão de direito de uso de programas de computação",
  },
  { codigo: "04.01", descricao: "Medicina e biomedicina" },
  {
    codigo: "04.02",
    descricao: "Análises clínicas, patologia, eletricidade médica",
  },
  { codigo: "04.12", descricao: "Odontologia" },
  { codigo: "04.13", descricao: "Podologia" },
  {
    codigo: "06.01",
    descricao: "Barbearia, cabeleireiros, manicuros, pedicuros",
  },
  {
    codigo: "07.01",
    descricao:
      "Engenharia, agronomia, agrimensura, arquitetura, geologia, urbanismo",
  },
  {
    codigo: "08.01",
    descricao: "Ensino regular pré-escolar, fundamental, médio e superior",
  },
  {
    codigo: "10.01",
    descricao:
      "Agenciamento, corretagem ou intermediação de câmbio, de seguros",
  },
  {
    codigo: "11.01",
    descricao: "Guarda e estacionamento de veículos terrestres automotores",
  },
  { codigo: "12.01", descricao: "Espetáculos teatrais" },
  {
    codigo: "14.01",
    descricao: "Lubrificação, limpeza, lustração, revisão, carga e recarga",
  },
  {
    codigo: "17.01",
    descricao: "Assessoria ou consultoria de qualquer natureza",
  },
  {
    codigo: "17.06",
    descricao: "Planejamento, coordenação, programação ou organização técnica",
  },
  {
    codigo: "17.10",
    descricao: "Datilografia, digitação, estenografia, expediente, secretaria",
  },
  { codigo: "17.14", descricao: "Auditoria" },
  { codigo: "17.15", descricao: "Análise de Organização e Métodos" },
  {
    codigo: "17.16",
    descricao: "Atuária e cálculos técnicos de qualquer natureza",
  },
  {
    codigo: "17.17",
    descricao: "Contabilidade, inclusive serviços técnicos e auxiliares",
  },
  {
    codigo: "17.18",
    descricao: "Consultoria e assessoria econômica ou financeira",
  },
  { codigo: "17.19", descricao: "Estatística" },
  {
    codigo: "17.20",
    descricao: "Cobranças, recebimentos por conta de terceiros",
  },
  { codigo: "17.22", descricao: "Serviços de cálculos judiciais" },
  {
    codigo: "17.23",
    descricao:
      "Assessoria, análise, avaliação, atendimento, consulta, cadastro",
  },
  {
    codigo: "21.01",
    descricao: "Serviços de registros públicos, cartorários e notariais",
  },
  {
    codigo: "22.01",
    descricao: "Serviços de exploração de rodovia mediante cobrança de pedágio",
  },
];

const SITUACOES_TRIBUTARIAS = [
  {
    value: "T1",
    label: "T1 - Tributada no Município - Tributada integralmente",
  },
  {
    value: "T2",
    label: "T2 - Tributada no Município - Com dedução de materiais",
  },
  { value: "T3", label: "T3 - Isenta" },
  { value: "T4", label: "T4 - Imune" },
  { value: "T5", label: "T5 - Suspensa por decisão judicial" },
  { value: "T6", label: "T6 - Suspensa por procedimento administrativo" },
  { value: "EX", label: "EX - Exportação" },
];

const REGIMES_TRIBUTARIOS = [
  { value: "1", label: "Simples Nacional" },
  { value: "2", label: "Lucro Presumido" },
  { value: "3", label: "Lucro Real" },
];

const LOCAL_INCIDENCIA = [
  { value: "prestador", label: "No Município do Prestador" },
  { value: "tomador", label: "No Município do Tomador" },
  { value: "exterior", label: "Exterior" },
];

const INITIAL_PRESTADOR: PrestadorData = {
  cnpj: "",
  razaoSocial: "",
  endereco: "",
  numero: "",
  complemento: "",
  bairro: "",
  cep: "",
  codigoMunicipio: "",
  nomeMunicipio: "",
  uf: "",
  simplesNacional: false,
  regimeTributario: "1",
};
const INITIAL_TOMADOR: TomadorData = {
  cnpjCpf: "",
  razaoSocial: "",
  logradouro: "",
  numero: "",
  complemento: "",
  bairro: "",
  cep: "",
  codigoMunicipio: "",
  nomeMunicipio: "",
  uf: "",
  email: "",
  telefone: "",
};
const INITIAL_SERVICO: ServicoData = {
  codigoMunicipioPrestacao: "",
  ufPrestacao: "",
  nomeMunicipioPrestacao: "",
  codigoServico: "",
  descricaoServico: "",
  nbs: "",
  localIncidencia: "prestador",
  situacaoTributaria: "T1",
  aliquota: "2",
};
const INITIAL_VALORES: ValoresData = {
  valorServico: "",
  descontoIncondicional: "",
  valorDeducao: "",
  issRetido: false,
  issrf: "",
  descricaoServico: "",
};
const INITIAL_COMPLEMENTAR: ComplementarData = {
  infoComplementares: "",
  competencia: "",
  numeroRPS: "",
  serieRPS: "",
  codigoTributacao: "",
};

const RASCUNHO_KEY = "nina_nfse_rascunho";

// ─── Helpers ─────────────────────────────────────────────────────────────────

function maskCNPJ(v: string) {
  return v
    .replace(/\D/g, "")
    .slice(0, 14)
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d)/, "$1-$2");
}

function maskCPF(v: string) {
  return v
    .replace(/\D/g, "")
    .slice(0, 11)
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1-$2");
}

function maskCEP(v: string) {
  return v
    .replace(/\D/g, "")
    .slice(0, 8)
    .replace(/(\d{5})(\d)/, "$1-$2");
}

function maskPhone(v: string) {
  return v
    .replace(/\D/g, "")
    .slice(0, 11)
    .replace(/^(\d{2})(\d)/, "($1) $2")
    .replace(/(\d{4,5})(\d{4})$/, "$1-$2");
}

function parseCurrency(v: string): number {
  return Number.parseFloat(v.replace(/[^\d,]/g, "").replace(",", ".")) || 0;
}

function formatCurrency(v: number): string {
  return v.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function maskCurrency(v: string): string {
  const digits = v.replace(/\D/g, "");
  if (!digits) return "";
  const num = Number.parseInt(digits) / 100;
  return num.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

// ─── Step Indicator ───────────────────────────────────────────────────────────

const STEPS = [
  { label: "Prestador" },
  { label: "Tomador" },
  { label: "Serviço" },
  { label: "Valores" },
  { label: "Complementar" },
];

function StepIndicator({ current }: { current: number }) {
  return (
    <div className="flex items-center justify-center gap-0 flex-wrap">
      {STEPS.map((step, idx) => {
        const num = idx + 1;
        const isDone = num < current;
        const isActive = num === current;
        return (
          <div key={step.label} className="flex items-center">
            <div className="flex flex-col items-center gap-1">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold border-2 transition-all ${
                  isDone
                    ? "bg-green-600 border-green-600 text-white"
                    : isActive
                      ? "bg-primary border-primary text-primary-foreground"
                      : "bg-card border-border text-muted-foreground"
                }`}
              >
                {isDone ? <Check className="w-4 h-4" /> : num}
              </div>
              <span
                className={`text-xs font-medium whitespace-nowrap ${
                  isActive
                    ? "text-primary"
                    : isDone
                      ? "text-green-600"
                      : "text-muted-foreground"
                }`}
              >
                {step.label}
              </span>
            </div>
            {idx < STEPS.length - 1 && (
              <div
                className={`w-8 h-0.5 mb-5 mx-1 ${
                  num < current ? "bg-green-500" : "bg-border"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Field helpers ────────────────────────────────────────────────────────────

function FieldGroup({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{children}</div>
  );
}

function Field({
  label,
  children,
  full,
}: { label: string; children: React.ReactNode; full?: boolean }) {
  return (
    <div className={full ? "sm:col-span-2" : ""}>
      <Label className="mb-1 block text-sm font-medium text-foreground">
        {label}
      </Label>
      {children}
    </div>
  );
}

// ─── Step 1: Prestador ────────────────────────────────────────────────────────

function Step1Prestador({
  data,
  onChange,
}: { data: PrestadorData; onChange: (d: PrestadorData) => void }) {
  const set = (k: keyof PrestadorData, v: string | boolean) =>
    onChange({ ...data, [k]: v });

  // biome-ignore lint/correctness/useExhaustiveDependencies: run only once on mount to auto-fill from certificate
  useEffect(() => {
    try {
      const certs = JSON.parse(
        localStorage.getItem("nina_certificados") || "[]",
      );
      if (certs.length > 0 && !data.cnpj) {
        const c = certs[0];
        onChange({
          ...data,
          cnpj: maskCNPJ(c.cnpj || ""),
          razaoSocial: c.titular || "",
        });
      }
    } catch {}
  }, []);

  return (
    <div className="space-y-4">
      <FieldGroup>
        <Field label="CNPJ do Prestador *">
          <Input
            data-ocid="nfse.prestador.cnpj"
            value={data.cnpj}
            onChange={(e) => set("cnpj", maskCNPJ(e.target.value))}
            placeholder="00.000.000/0001-00"
          />
        </Field>
        <Field label="Razão Social / Nome Empresarial *">
          <Input
            data-ocid="nfse.prestador.razaoSocial"
            value={data.razaoSocial}
            onChange={(e) => set("razaoSocial", e.target.value)}
            placeholder="Nome da empresa"
          />
        </Field>
        <Field label="Endereço">
          <Input
            value={data.endereco}
            onChange={(e) => set("endereco", e.target.value)}
            placeholder="Logradouro"
          />
        </Field>
        <Field label="Número">
          <Input
            value={data.numero}
            onChange={(e) => set("numero", e.target.value)}
            placeholder="Nº"
          />
        </Field>
        <Field label="Complemento">
          <Input
            value={data.complemento}
            onChange={(e) => set("complemento", e.target.value)}
            placeholder="Apto, sala..."
          />
        </Field>
        <Field label="Bairro">
          <Input
            value={data.bairro}
            onChange={(e) => set("bairro", e.target.value)}
            placeholder="Bairro"
          />
        </Field>
        <Field label="CEP">
          <Input
            value={data.cep}
            onChange={(e) => set("cep", maskCEP(e.target.value))}
            placeholder="00000-000"
          />
        </Field>
        <Field label="UF">
          <Select value={data.uf} onValueChange={(v) => set("uf", v)}>
            <SelectTrigger data-ocid="nfse.prestador.uf">
              <SelectValue placeholder="Selecione" />
            </SelectTrigger>
            <SelectContent>
              {UF_LIST.map((uf) => (
                <SelectItem key={uf} value={uf}>
                  {uf}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Município *">
          <Select
            value={data.codigoMunicipio}
            onValueChange={(v) => {
              const m = MUNICIPIOS.find((x) => x.codigo === v);
              onChange({
                ...data,
                codigoMunicipio: v,
                nomeMunicipio: m?.nome || "",
                uf: m?.uf || data.uf,
              });
            }}
          >
            <SelectTrigger data-ocid="nfse.prestador.municipio">
              <SelectValue placeholder="Selecione município" />
            </SelectTrigger>
            <SelectContent>
              {MUNICIPIOS.map((m) => (
                <SelectItem key={m.codigo} value={m.codigo}>
                  {m.nome} - {m.uf}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Regime Tributário">
          <Select
            value={data.regimeTributario}
            onValueChange={(v) => set("regimeTributario", v)}
          >
            <SelectTrigger data-ocid="nfse.prestador.regime">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {REGIMES_TRIBUTARIOS.map((r) => (
                <SelectItem key={r.value} value={r.value}>
                  {r.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Optante Simples Nacional" full>
          <div className="flex items-center gap-2 mt-1">
            <Checkbox
              id="simplesNacional"
              data-ocid="nfse.prestador.simples"
              checked={data.simplesNacional}
              onCheckedChange={(v) => set("simplesNacional", !!v)}
            />
            <label htmlFor="simplesNacional" className="text-sm cursor-pointer">
              Sim, sou optante do Simples Nacional
            </label>
          </div>
        </Field>
      </FieldGroup>
    </div>
  );
}

// ─── Step 2: Tomador ──────────────────────────────────────────────────────────

function Step2Tomador({
  data,
  onChange,
}: { data: TomadorData; onChange: (d: TomadorData) => void }) {
  const [loading, setLoading] = useState(false);
  const set = (k: keyof TomadorData, v: string) =>
    onChange({ ...data, [k]: v });

  const isCNPJ = data.cnpjCpf.replace(/\D/g, "").length > 11;

  async function buscarCNPJ() {
    const raw = data.cnpjCpf.replace(/\D/g, "");
    if (raw.length !== 14) {
      toast.error("CNPJ inválido");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${raw}`);
      if (!res.ok) throw new Error("Não encontrado");
      const json = await res.json();
      onChange({
        ...data,
        razaoSocial: json.razao_social || "",
        logradouro: json.logradouro || "",
        numero: json.numero || "",
        complemento: json.complemento || "",
        bairro: json.bairro || "",
        cep: maskCEP(json.cep || ""),
        nomeMunicipio: json.municipio || "",
        uf: json.uf || "",
        email: json.email || "",
        telefone: maskPhone(json.ddd_telefone_1 || ""),
      });
      toast.success("Dados preenchidos com sucesso");
    } catch {
      toast.error("CNPJ não encontrado na Receita Federal");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <Label className="mb-1 block text-sm font-medium">
          CNPJ / CPF do Tomador *
        </Label>
        <div className="flex gap-2">
          <Input
            data-ocid="nfse.tomador.cnpjCpf"
            value={data.cnpjCpf}
            onChange={(e) => {
              const raw = e.target.value.replace(/\D/g, "");
              set(
                "cnpjCpf",
                raw.length > 11
                  ? maskCNPJ(e.target.value)
                  : maskCPF(e.target.value),
              );
            }}
            placeholder="000.000.000-00 ou 00.000.000/0001-00"
            className="flex-1"
          />
          {isCNPJ && (
            <Button
              variant="outline"
              size="sm"
              onClick={buscarCNPJ}
              disabled={loading}
              data-ocid="nfse.tomador.buscarCNPJ"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Consultar Receita"
              )}
            </Button>
          )}
        </div>
      </div>
      <FieldGroup>
        <Field label="Razão Social / Nome *" full>
          <Input
            value={data.razaoSocial}
            onChange={(e) => set("razaoSocial", e.target.value)}
            placeholder="Nome completo ou razão social"
          />
        </Field>
        <Field label="Logradouro">
          <Input
            value={data.logradouro}
            onChange={(e) => set("logradouro", e.target.value)}
            placeholder="Rua, Av., etc."
          />
        </Field>
        <Field label="Número">
          <Input
            value={data.numero}
            onChange={(e) => set("numero", e.target.value)}
            placeholder="Nº"
          />
        </Field>
        <Field label="Complemento">
          <Input
            value={data.complemento}
            onChange={(e) => set("complemento", e.target.value)}
            placeholder="Sala, apto..."
          />
        </Field>
        <Field label="Bairro">
          <Input
            value={data.bairro}
            onChange={(e) => set("bairro", e.target.value)}
            placeholder="Bairro"
          />
        </Field>
        <Field label="CEP">
          <Input
            value={data.cep}
            onChange={(e) => set("cep", maskCEP(e.target.value))}
            placeholder="00000-000"
          />
        </Field>
        <Field label="UF">
          <Select value={data.uf} onValueChange={(v) => set("uf", v)}>
            <SelectTrigger>
              <SelectValue placeholder="UF" />
            </SelectTrigger>
            <SelectContent>
              {UF_LIST.map((uf) => (
                <SelectItem key={uf} value={uf}>
                  {uf}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Município">
          <Input
            value={data.nomeMunicipio}
            onChange={(e) => set("nomeMunicipio", e.target.value)}
            placeholder="Nome do município"
          />
        </Field>
        <Field label="E-mail">
          <Input
            type="email"
            value={data.email}
            onChange={(e) => set("email", e.target.value)}
            placeholder="email@empresa.com"
          />
        </Field>
        <Field label="Telefone">
          <Input
            value={data.telefone}
            onChange={(e) => set("telefone", maskPhone(e.target.value))}
            placeholder="(00) 00000-0000"
          />
        </Field>
      </FieldGroup>
    </div>
  );
}

// ─── Step 3: Serviço ──────────────────────────────────────────────────────────

function Step3Servico({
  data,
  onChange,
}: { data: ServicoData; onChange: (d: ServicoData) => void }) {
  const [search, setSearch] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const set = (k: keyof ServicoData, v: string) =>
    onChange({ ...data, [k]: v });

  const filtered = SERVICOS_LC116.filter(
    (s) =>
      s.codigo.includes(search) ||
      s.descricao.toLowerCase().includes(search.toLowerCase()),
  ).slice(0, 12);

  return (
    <div className="space-y-4">
      <FieldGroup>
        <Field label="Código do Município de Prestação">
          <Select
            value={data.codigoMunicipioPrestacao}
            onValueChange={(v) => {
              const m = MUNICIPIOS.find((x) => x.codigo === v);
              onChange({
                ...data,
                codigoMunicipioPrestacao: v,
                nomeMunicipioPrestacao: m?.nome || "",
                ufPrestacao: m?.uf || "",
              });
            }}
          >
            <SelectTrigger data-ocid="nfse.servico.municipio">
              <SelectValue placeholder="Selecione município" />
            </SelectTrigger>
            <SelectContent>
              {MUNICIPIOS.map((m) => (
                <SelectItem key={m.codigo} value={m.codigo}>
                  {m.nome} - {m.uf}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label="UF / Município (auto)">
          <Input
            readOnly
            value={
              data.ufPrestacao
                ? `${data.ufPrestacao} — ${data.nomeMunicipioPrestacao}`
                : ""
            }
            className="bg-muted"
            placeholder="Preenchido automaticamente"
          />
        </Field>
        <Field label="Lista de Serviços LC 116/2003 *" full>
          <div className="relative">
            <Input
              data-ocid="nfse.servico.codigoServico"
              value={
                search ||
                (data.codigoServico
                  ? `${data.codigoServico} - ${data.descricaoServico}`
                  : "")
              }
              onFocus={() => {
                setSearch("");
                setShowDropdown(true);
              }}
              onChange={(e) => {
                setSearch(e.target.value);
                setShowDropdown(true);
              }}
              placeholder="Digite código ou descrição do serviço..."
            />
            {showDropdown && (
              <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-card border border-border rounded-md shadow-lg max-h-56 overflow-y-auto">
                {filtered.length === 0 ? (
                  <div className="p-3 text-sm text-muted-foreground">
                    Nenhum serviço encontrado
                  </div>
                ) : (
                  filtered.map((s) => (
                    <button
                      key={s.codigo}
                      type="button"
                      className="w-full text-left px-3 py-2 text-sm hover:bg-accent transition-colors"
                      onClick={() => {
                        onChange({
                          ...data,
                          codigoServico: s.codigo,
                          descricaoServico: s.descricao,
                        });
                        setSearch("");
                        setShowDropdown(false);
                      }}
                    >
                      <span className="font-mono text-primary font-medium">
                        {s.codigo}
                      </span>
                      {" — "}
                      {s.descricao}
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
          {data.codigoServico && (
            <Badge variant="secondary" className="mt-1 text-xs">
              {data.codigoServico} — {data.descricaoServico}
            </Badge>
          )}
        </Field>
        <Field label="NBS (opcional)">
          <Input
            value={data.nbs}
            onChange={(e) => set("nbs", e.target.value)}
            placeholder="Código NBS"
          />
        </Field>
        <Field label="Local de Incidência">
          <Select
            value={data.localIncidencia}
            onValueChange={(v) => set("localIncidencia", v)}
          >
            <SelectTrigger data-ocid="nfse.servico.localIncidencia">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LOCAL_INCIDENCIA.map((l) => (
                <SelectItem key={l.value} value={l.value}>
                  {l.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Situação Tributária *">
          <Select
            value={data.situacaoTributaria}
            onValueChange={(v) => set("situacaoTributaria", v)}
          >
            <SelectTrigger data-ocid="nfse.servico.situacaoTributaria">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SITUACOES_TRIBUTARIAS.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Alíquota do Município (%)">
          <Input
            data-ocid="nfse.servico.aliquota"
            type="number"
            min="0"
            max="100"
            step="0.01"
            value={data.aliquota}
            onChange={(e) => set("aliquota", e.target.value)}
            placeholder="2.00"
          />
        </Field>
      </FieldGroup>
    </div>
  );
}

// ─── Step 4: Valores ──────────────────────────────────────────────────────────

function Step4Valores({
  data,
  onChange,
  aliquota,
}: {
  data: ValoresData;
  onChange: (d: ValoresData) => void;
  aliquota: string;
}) {
  const set = (k: keyof ValoresData, v: string | boolean) =>
    onChange({ ...data, [k]: v });

  const valorServico = parseCurrency(data.valorServico);
  const desconto = parseCurrency(data.descontoIncondicional);
  const deducao = parseCurrency(data.valorDeducao);
  const baseCalculo = Math.max(0, valorServico - desconto - deducao);
  const aliq = Number.parseFloat(aliquota) || 0;
  const issqn = baseCalculo * (aliq / 100);

  const charCount = data.descricaoServico.length;

  return (
    <div className="space-y-4">
      <FieldGroup>
        <Field label="Valor do Serviço (R$) *">
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
              R$
            </span>
            <Input
              data-ocid="nfse.valores.valorServico"
              className="pl-9"
              value={data.valorServico}
              onChange={(e) =>
                set("valorServico", maskCurrency(e.target.value))
              }
              placeholder="0,00"
            />
          </div>
        </Field>
        <Field label="Desconto Incondicional (R$)">
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
              R$
            </span>
            <Input
              className="pl-9"
              value={data.descontoIncondicional}
              onChange={(e) =>
                set("descontoIncondicional", maskCurrency(e.target.value))
              }
              placeholder="0,00"
            />
          </div>
        </Field>
        <Field label="Valor da Dedução (R$)">
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
              R$
            </span>
            <Input
              className="pl-9"
              value={data.valorDeducao}
              onChange={(e) =>
                set("valorDeducao", maskCurrency(e.target.value))
              }
              placeholder="0,00"
            />
          </div>
        </Field>
        <Field label="Base de Cálculo (R$)">
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
              R$
            </span>
            <Input
              readOnly
              className="pl-9 bg-muted font-semibold"
              value={formatCurrency(baseCalculo)}
            />
          </div>
        </Field>
        <Field label={`ISSQN (${aliquota || "0"}%)`}>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
              R$
            </span>
            <Input
              readOnly
              className="pl-9 bg-muted font-semibold text-primary"
              value={formatCurrency(issqn)}
            />
          </div>
        </Field>
        <Field label="ISS Retido na Fonte">
          <div className="flex items-center gap-2 mt-2">
            <Checkbox
              id="issRetido"
              data-ocid="nfse.valores.issRetido"
              checked={data.issRetido}
              onCheckedChange={(v) => set("issRetido", !!v)}
            />
            <label htmlFor="issRetido" className="text-sm cursor-pointer">
              ISS deve ser retido pelo tomador
            </label>
          </div>
        </Field>
        {data.issRetido && (
          <Field label="ISSRF — ISS Retido (R$)">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                R$
              </span>
              <Input
                className="pl-9"
                value={data.issrf || formatCurrency(issqn)}
                onChange={(e) => set("issrf", maskCurrency(e.target.value))}
                placeholder={formatCurrency(issqn)}
              />
            </div>
          </Field>
        )}
        <Field label="Descrição do Serviço *" full>
          <Textarea
            data-ocid="nfse.valores.descricao"
            value={data.descricaoServico}
            onChange={(e) =>
              set("descricaoServico", e.target.value.slice(0, 2000))
            }
            placeholder="Descreva detalhadamente o serviço prestado..."
            rows={4}
          />
          <span
            className={`text-xs mt-1 block text-right ${charCount > 1900 ? "text-destructive" : "text-muted-foreground"}`}
          >
            {charCount}/2000 caracteres
          </span>
        </Field>
      </FieldGroup>

      {valorServico > 0 && (
        <div className="rounded-lg bg-muted/60 p-4 border border-border">
          <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">
            Resumo de Valores
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Valor Bruto", val: valorServico },
              { label: "Base Cálculo", val: baseCalculo },
              { label: "ISSQN", val: issqn },
              {
                label: "Valor Líquido",
                val: valorServico - (data.issRetido ? issqn : 0),
              },
            ].map(({ label, val }) => (
              <div
                key={label}
                className="bg-card rounded p-2 text-center border border-border"
              >
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="text-sm font-bold text-foreground">
                  R$ {formatCurrency(val)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Step 5: Complementar ─────────────────────────────────────────────────────

function Step5Complementar({
  data,
  onChange,
}: { data: ComplementarData; onChange: (d: ComplementarData) => void }) {
  const set = (k: keyof ComplementarData, v: string) =>
    onChange({ ...data, [k]: v });

  return (
    <div className="space-y-4">
      <FieldGroup>
        <Field label="Competência da NFS-e (MM/AAAA)">
          <Input
            data-ocid="nfse.complementar.competencia"
            value={data.competencia}
            onChange={(e) => {
              let v = e.target.value.replace(/\D/g, "").slice(0, 6);
              if (v.length >= 3) v = `${v.slice(0, 2)}/${v.slice(2)}`;
              set("competencia", v);
            }}
            placeholder="MM/AAAA"
          />
        </Field>
        <Field label="Número do RPS">
          <Input
            value={data.numeroRPS}
            onChange={(e) => set("numeroRPS", e.target.value)}
            placeholder="Opcional"
          />
        </Field>
        <Field label="Série RPS">
          <Input
            value={data.serieRPS}
            onChange={(e) => set("serieRPS", e.target.value)}
            placeholder="Opcional"
          />
        </Field>
        <Field label="Código de Tributação Municipal">
          <Input
            value={data.codigoTributacao}
            onChange={(e) => set("codigoTributacao", e.target.value)}
            placeholder="Opcional"
          />
        </Field>
        <Field label="Informações Complementares" full>
          <Textarea
            data-ocid="nfse.complementar.infoComplementares"
            value={data.infoComplementares}
            onChange={(e) => set("infoComplementares", e.target.value)}
            placeholder="Observações adicionais para a nota fiscal..."
            rows={4}
          />
        </Field>
      </FieldGroup>
    </div>
  );
}

// ─── Pré-Visualização Modal ───────────────────────────────────────────────────

function PreVisualizacaoModal({
  open,
  onClose,
  nfse,
}: { open: boolean; onClose: () => void; nfse: NFSeData }) {
  const { prestador, tomador, servico, valores, complementar } = nfse;
  const valorServico = parseCurrency(valores.valorServico);
  const desconto = parseCurrency(valores.descontoIncondicional);
  const deducao = parseCurrency(valores.valorDeducao);
  const baseCalculo = Math.max(0, valorServico - desconto - deducao);
  const aliq = Number.parseFloat(servico.aliquota) || 0;
  const issqn = baseCalculo * (aliq / 100);

  function Section({
    title,
    rows,
  }: { title: string; rows: [string, string][] }) {
    return (
      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-primary mb-2">
          {title}
        </h4>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
          {rows
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <div key={k} className="contents">
                <span className="text-muted-foreground">{k}:</span>
                <span className="font-medium text-foreground break-words">
                  {v}
                </span>
              </div>
            ))}
        </div>
      </div>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Eye className="w-5 h-5 text-primary" />
            Pré-Visualização da NFS-e
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 text-sm">
          <Section
            title="Prestador de Serviços"
            rows={[
              ["CNPJ", prestador.cnpj],
              ["Razão Social", prestador.razaoSocial],
              [
                "Regime Tributário",
                REGIMES_TRIBUTARIOS.find(
                  (r) => r.value === prestador.regimeTributario,
                )?.label || "",
              ],
              ["Simples Nacional", prestador.simplesNacional ? "Sim" : "Não"],
              [
                "Endereço",
                [prestador.endereco, prestador.numero, prestador.complemento]
                  .filter(Boolean)
                  .join(", "),
              ],
              [
                "Município/UF",
                prestador.nomeMunicipio
                  ? `${prestador.nomeMunicipio} - ${prestador.uf}`
                  : "",
              ],
            ]}
          />
          <Separator />
          <Section
            title="Tomador de Serviços"
            rows={[
              ["CNPJ/CPF", tomador.cnpjCpf],
              ["Nome/Razão Social", tomador.razaoSocial],
              ["E-mail", tomador.email],
              ["Telefone", tomador.telefone],
              [
                "Endereço",
                [tomador.logradouro, tomador.numero, tomador.bairro]
                  .filter(Boolean)
                  .join(", "),
              ],
              [
                "Município/UF",
                tomador.nomeMunicipio
                  ? `${tomador.nomeMunicipio} - ${tomador.uf}`
                  : "",
              ],
            ]}
          />
          <Separator />
          <Section
            title="Serviço"
            rows={[
              ["Código LC 116/2003", servico.codigoServico],
              ["Descrição", servico.descricaoServico],
              [
                "Situação Tributária",
                SITUACOES_TRIBUTARIAS.find(
                  (s) => s.value === servico.situacaoTributaria,
                )?.label || "",
              ],
              [
                "Local de Incidência",
                LOCAL_INCIDENCIA.find(
                  (l) => l.value === servico.localIncidencia,
                )?.label || "",
              ],
              [
                "Município de Prestação",
                servico.nomeMunicipioPrestacao
                  ? `${servico.codigoMunicipioPrestacao} — ${servico.nomeMunicipioPrestacao}`
                  : "",
              ],
            ]}
          />
          <Separator />
          <Section
            title="Valores"
            rows={[
              ["Valor do Serviço", `R$ ${formatCurrency(valorServico)}`],
              [
                "Desconto Incondicional",
                desconto > 0 ? `R$ ${formatCurrency(desconto)}` : "",
              ],
              [
                "Valor da Dedução",
                deducao > 0 ? `R$ ${formatCurrency(deducao)}` : "",
              ],
              ["Base de Cálculo", `R$ ${formatCurrency(baseCalculo)}`],
              ["Alíquota ISSQN", `${aliq}%`],
              ["ISSQN", `R$ ${formatCurrency(issqn)}`],
              ["ISS Retido", valores.issRetido ? "Sim" : "Não"],
            ]}
          />
          {valores.descricaoServico && (
            <>
              <Separator />
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-primary mb-2">
                  Descrição do Serviço
                </h4>
                <p className="text-sm text-foreground bg-muted rounded p-3 whitespace-pre-wrap">
                  {valores.descricaoServico}
                </p>
              </div>
            </>
          )}
          {(complementar.competencia || complementar.infoComplementares) && (
            <>
              <Separator />
              <Section
                title="Complementar"
                rows={[
                  ["Competência", complementar.competencia],
                  ["Nº RPS", complementar.numeroRPS],
                  ["Série RPS", complementar.serieRPS],
                  ["Informações", complementar.infoComplementares],
                ]}
              />
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Confirmação Emissão Modal ────────────────────────────────────────────────

function ConfirmacaoEmissaoModal({
  open,
  onClose,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-primary">
            <Send className="w-5 h-5" />
            Confirmar Emissão da NFS-e
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-amber-800">Atenção</p>
              <p className="text-xs text-amber-700 mt-1">
                O XML da NFS-e será gerado conforme os dados informados. A
                transmissão para a prefeitura requer um servidorde integração
                com certificado digital. Deseja continuar e gerar o XML?
              </p>
            </div>
          </div>
          <div className="flex gap-3 justify-end">
            <Button variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button onClick={onConfirm} data-ocid="nfse.emitir.confirmar">
              <Send className="w-4 h-4 mr-2" />
              Gerar XML e Emitir
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function EmissaoNFSePage() {
  const [step, setStep] = useState(1);
  const [prestador, setPrestador] = useState<PrestadorData>(INITIAL_PRESTADOR);
  const [tomador, setTomador] = useState<TomadorData>(INITIAL_TOMADOR);
  const [servico, setServico] = useState<ServicoData>(INITIAL_SERVICO);
  const [valores, setValores] = useState<ValoresData>(INITIAL_VALORES);
  const [complementar, setComplementar] =
    useState<ComplementarData>(INITIAL_COMPLEMENTAR);
  const [showPreview, setShowPreview] = useState(false);
  const [showConfirmEmissao, setShowConfirmEmissao] = useState(false);
  const [showCloseConfirm, setShowCloseConfirm] = useState(false);

  const nfse: NFSeData = { prestador, tomador, servico, valores, complementar };

  // Load rascunho on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(RASCUNHO_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<NFSeData>;
        if (parsed.prestador)
          setPrestador({ ...INITIAL_PRESTADOR, ...parsed.prestador });
        if (parsed.tomador)
          setTomador({ ...INITIAL_TOMADOR, ...parsed.tomador });
        if (parsed.servico)
          setServico({ ...INITIAL_SERVICO, ...parsed.servico });
        if (parsed.valores)
          setValores({ ...INITIAL_VALORES, ...parsed.valores });
        if (parsed.complementar)
          setComplementar({ ...INITIAL_COMPLEMENTAR, ...parsed.complementar });
        toast.success("Rascunho recuperado");
      }
    } catch {}
  }, []);

  function salvarRascunho() {
    localStorage.setItem(RASCUNHO_KEY, JSON.stringify(nfse));
    toast.success("Rascunho salvo com sucesso");
  }

  function validateStep(): boolean {
    if (step === 1) {
      if (!prestador.cnpj || !prestador.razaoSocial) {
        toast.error("CNPJ e Razão Social do prestador são obrigatórios");
        return false;
      }
    }
    if (step === 2) {
      if (!tomador.cnpjCpf || !tomador.razaoSocial) {
        toast.error("CNPJ/CPF e nome do tomador são obrigatórios");
        return false;
      }
    }
    if (step === 3) {
      if (!servico.codigoServico) {
        toast.error("Selecione o código de serviço LC 116/2003");
        return false;
      }
    }
    if (step === 4) {
      if (!valores.valorServico || parseCurrency(valores.valorServico) === 0) {
        toast.error("Informe o valor do serviço");
        return false;
      }
      if (!valores.descricaoServico.trim()) {
        toast.error("Descrição do serviço é obrigatória");
        return false;
      }
    }
    return true;
  }

  function next() {
    if (!validateStep()) return;
    setStep((s) => Math.min(s + 1, 5));
  }

  function prev() {
    setStep((s) => Math.max(s - 1, 1));
  }

  function handleEmitir() {
    if (!validateStep()) return;
    setShowConfirmEmissao(true);
  }

  function confirmarEmissao() {
    setShowConfirmEmissao(false);
    // Generate XML structure (real NFS-e ABRASF 2.0 structure)
    const valorServico = parseCurrency(valores.valorServico);
    const desconto = parseCurrency(valores.descontoIncondicional);
    const deducao = parseCurrency(valores.valorDeducao);
    const baseCalculo = Math.max(0, valorServico - desconto - deducao);
    const aliq = Number.parseFloat(servico.aliquota) || 0;
    const issqn = baseCalculo * (aliq / 100);

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<GerarNfseEnvio xmlns="http://www.abrasf.org.br/nfse.xsd">
  <RPS>
    <InfDeclaracaoPrestacaoServico>
      <Rps>
        <IdentificacaoRps>
          <Numero>${complementar.numeroRPS || "1"}</Numero>
          <Serie>${complementar.serieRPS || "A"}</Serie>
          <Tipo>1</Tipo>
        </IdentificacaoRps>
        <DataEmissao>${new Date().toISOString().split("T")[0]}</DataEmissao>
        <Status>1</Status>
      </Rps>
      <Competencia>${complementar.competencia ? `20${complementar.competencia.slice(3)}-${complementar.competencia.slice(0, 2)}-01` : new Date().toISOString().split("T")[0]}</Competencia>
      <Servico>
        <Valores>
          <ValorServicos>${valorServico.toFixed(2)}</ValorServicos>
          <ValorDeducoes>${deducao.toFixed(2)}</ValorDeducoes>
          <ValorPis>0.00</ValorPis>
          <ValorCofins>0.00</ValorCofins>
          <ValorInss>0.00</ValorInss>
          <ValorIr>0.00</ValorIr>
          <ValorCsll>0.00</ValorCsll>
          <IssRetido>${valores.issRetido ? "1" : "2"}</IssRetido>
          <ValorIss>${issqn.toFixed(2)}</ValorIss>
          <Aliquota>${(aliq / 100).toFixed(4)}</Aliquota>
          <BaseCalculo>${baseCalculo.toFixed(2)}</BaseCalculo>
          <ValorLiquidoNfse>${(valorServico - (valores.issRetido ? issqn : 0)).toFixed(2)}</ValorLiquidoNfse>
          <ValorIssRetido>${valores.issRetido ? issqn.toFixed(2) : "0.00"}</ValorIssRetido>
          <DescontoIncondicionado>${desconto.toFixed(2)}</DescontoIncondicionado>
        </Valores>
        <ItemListaServico>${servico.codigoServico}</ItemListaServico>
        <CodigoTributacaoMunicipio>${complementar.codigoTributacao || servico.codigoServico}</CodigoTributacaoMunicipio>
        <Discriminacao>${valores.descricaoServico}</Discriminacao>
        <CodigoMunicipio>${servico.codigoMunicipioPrestacao || prestador.codigoMunicipio}</CodigoMunicipio>
      </Servico>
      <Prestador>
        <CpfCnpj><Cnpj>${prestador.cnpj.replace(/\D/g, "")}</Cnpj></CpfCnpj>
      </Prestador>
      <Tomador>
        <IdentificacaoTomador>
          <CpfCnpj>${tomador.cnpjCpf.replace(/\D/g, "").length === 14 ? `<Cnpj>${tomador.cnpjCpf.replace(/\D/g, "")}</Cnpj>` : `<Cpf>${tomador.cnpjCpf.replace(/\D/g, "")}</Cpf>`}</CpfCnpj>
        </IdentificacaoTomador>
        <RazaoSocial>${tomador.razaoSocial}</RazaoSocial>
      </Tomador>
      <OptanteSimplesNacional>${prestador.simplesNacional ? "1" : "2"}</OptanteSimplesNacional>
      <IncentivoFiscal>2</IncentivoFiscal>
    </InfDeclaracaoPrestacaoServico>
  </RPS>
</GerarNfseEnvio>`;

    // Save and download
    const blob = new Blob([xml], { type: "application/xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nfse_${prestador.cnpj.replace(/\D/g, "")}_${new Date().toISOString().split("T")[0]}.xml`;
    a.click();
    URL.revokeObjectURL(url);

    // Clear rascunho
    localStorage.removeItem(RASCUNHO_KEY);
    toast.success(
      "XML da NFS-e gerado e baixado com sucesso! Transmita via prefeitura ou integrador.",
    );
  }

  const hasData = prestador.cnpj || tomador.cnpjCpf || valores.valorServico;

  return (
    <div className="min-h-full bg-background flex flex-col">
      {/* Header */}
      <div className="bg-card border-b border-border px-6 py-4 sticky top-0 z-10 shadow-sm">
        <div className="flex items-center justify-between max-w-4xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
              <FileText className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground">
                Emissão de NFS-e
              </h1>
              <p className="text-xs text-muted-foreground">
                Nota Fiscal de Serviços Eletrônica — ABRASF 2.0
              </p>
            </div>
          </div>
          <Badge variant="outline" className="text-xs">
            Passo {step} de 5
          </Badge>
        </div>
      </div>

      {/* Steps */}
      <div className="bg-card border-b border-border py-4 px-4">
        <div className="max-w-4xl mx-auto">
          <StepIndicator current={step} />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-4 py-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-card rounded-xl border border-border shadow-sm p-6">
            <h2 className="text-base font-semibold text-foreground mb-4 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">
                {step}
              </span>
              {STEPS[step - 1].label}
            </h2>

            {step === 1 && (
              <Step1Prestador data={prestador} onChange={setPrestador} />
            )}
            {step === 2 && (
              <Step2Tomador data={tomador} onChange={setTomador} />
            )}
            {step === 3 && (
              <Step3Servico data={servico} onChange={setServico} />
            )}
            {step === 4 && (
              <Step4Valores
                data={valores}
                onChange={setValores}
                aliquota={servico.aliquota}
              />
            )}
            {step === 5 && (
              <Step5Complementar
                data={complementar}
                onChange={setComplementar}
              />
            )}

            {/* Navigation */}
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-border">
              <Button
                variant="outline"
                onClick={prev}
                disabled={step === 1}
                data-ocid="nfse.nav.anterior"
              >
                Anterior
              </Button>
              {step < 5 ? (
                <Button onClick={next} data-ocid="nfse.nav.proximo">
                  Próximo <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              ) : (
                <Button
                  onClick={handleEmitir}
                  data-ocid="nfse.emitir"
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  <Send className="w-4 h-4 mr-2" />
                  Emitir NFS-e
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Footer actions */}
      <div className="bg-card border-t border-border px-4 py-3 sticky bottom-0 z-10">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={salvarRascunho}
              data-ocid="nfse.salvarRascunho"
            >
              <Save className="w-4 h-4 mr-1.5" />
              Salvar Rascunho
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowPreview(true)}
              data-ocid="nfse.preVisualizar"
            >
              <Eye className="w-4 h-4 mr-1.5" />
              Pré-Visualizar
            </Button>
          </div>
          <Button
            variant="ghost"
            size="sm"
            data-ocid="nfse.fechar"
            onClick={() => {
              if (hasData) setShowCloseConfirm(true);
              else toast.info("NFS-e fechada");
            }}
          >
            <X className="w-4 h-4 mr-1.5" />
            Fechar
          </Button>
        </div>
      </div>

      {/* Modals */}
      <PreVisualizacaoModal
        open={showPreview}
        onClose={() => setShowPreview(false)}
        nfse={nfse}
      />
      <ConfirmacaoEmissaoModal
        open={showConfirmEmissao}
        onClose={() => setShowConfirmEmissao(false)}
        onConfirm={confirmarEmissao}
      />

      {/* Close confirm */}
      <Dialog open={showCloseConfirm} onOpenChange={setShowCloseConfirm}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Fechar sem salvar?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Há dados preenchidos que não foram salvos como rascunho. Deseja
            salvar antes de fechar?
          </p>
          <div className="flex gap-2 justify-end mt-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowCloseConfirm(false)}
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => {
                setShowCloseConfirm(false);
                toast.info("NFS-e fechada");
              }}
            >
              Fechar sem salvar
            </Button>
            <Button
              size="sm"
              onClick={() => {
                salvarRascunho();
                setShowCloseConfirm(false);
              }}
            >
              Salvar e Fechar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
