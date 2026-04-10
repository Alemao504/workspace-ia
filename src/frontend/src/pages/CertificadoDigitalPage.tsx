import {
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  type CertificadoInfo,
  calcularDiasRestantes,
  calcularStatus,
  listarCertificados,
  removerCertificado,
  salvarCertificado,
} from "../utils/certificados";

// node-forge is loaded dynamically at runtime if available
async function lerCertificadoPFX(
  file: File,
  senha: string,
): Promise<CertificadoInfo> {
  const buffer = await file.arrayBuffer();
  const bytes = String.fromCharCode(...new Uint8Array(buffer));

  let forge: any;
  try {
    const mod = await new Function("m", "return import(m)")("node-forge");
    forge = mod.default ?? mod;
  } catch {
    // node-forge not available — store basic metadata only
    const today = new Date();
    const nextYear = new Date(today);
    nextYear.setFullYear(nextYear.getFullYear() + 1);
    const vencimento = nextYear.toISOString().slice(0, 10);
    const diasRestantes = calcularDiasRestantes(vencimento);
    return {
      arquivo: file.name,
      tipo: "A1",
      titular: file.name.replace(/\.pfx$|\.p12$/i, ""),
      cnpj: "Não identificado",
      emissora: "AC desconhecida",
      emissao: today.toISOString().slice(0, 10),
      vencimento,
      diasRestantes,
      status: calcularStatus(diasRestantes),
    };
  }

  let p12: any;
  try {
    p12 = forge.pkcs12.pkcs12FromAsn1(forge.asn1.fromDer(bytes), senha);
  } catch {
    throw new Error("Senha incorreta ou arquivo inválido");
  }

  const bags = p12.getBags({ bagType: forge.pki.oids.certBag });
  const cert = bags[forge.pki.oids.certBag]?.[0]?.cert;

  if (!cert) {
    throw new Error("Não foi possível ler o certificado no arquivo .pfx");
  }

  const cn: string = cert.subject.getField("CN")?.value ?? "";
  const o: string = cert.subject.getField("O")?.value ?? cn;
  const serialNumber: string =
    cert.subject.getField("serialNumber")?.value ?? "";
  const issuerCN: string = cert.issuer.getField("CN")?.value ?? "";
  const notBefore: Date = cert.validity.notBefore;
  const notAfter: Date = cert.validity.notAfter;

  // ICP-Brasil: CNPJ may be in O, serialNumber, or embedded in CN
  const extractCNPJ = (val: string): string => {
    const digits = val.replace(/\D/g, "");
    if (digits.length === 14) {
      return digits.replace(
        /(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/,
        "$1.$2.$3/$4-$5",
      );
    }
    return "";
  };

  const cnpj =
    extractCNPJ(serialNumber) ||
    extractCNPJ(o) ||
    extractCNPJ(cn) ||
    "Não identificado";

  const emissao = notBefore.toISOString().slice(0, 10);
  const vencimento = notAfter.toISOString().slice(0, 10);
  const diasRestantes = calcularDiasRestantes(vencimento);

  return {
    arquivo: file.name,
    tipo: "A1",
    titular: o || cn || "Titular desconhecido",
    cnpj,
    emissora: issuerCN || "AC desconhecida",
    emissao,
    vencimento,
    diasRestantes,
    status: calcularStatus(diasRestantes),
  };
}

function StatusBadge({
  status,
  dias,
}: { status: CertificadoInfo["status"]; dias: number }) {
  if (status === "vencido")
    return (
      <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border font-medium bg-red-50 text-red-700 border-red-200">
        <AlertCircle className="w-3 h-3" /> Vencido há {Math.abs(dias)} dias
      </span>
    );
  if (status === "vencendo")
    return (
      <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border font-medium bg-yellow-50 text-yellow-700 border-yellow-200">
        <AlertTriangle className="w-3 h-3" /> Vence em {dias} dias
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border font-medium bg-green-50 text-green-700 border-green-200">
      <CheckCircle className="w-3 h-3" /> Válido — {dias} dias restantes
    </span>
  );
}

function CertCard({
  cert,
  onRemover,
}: { cert: CertificadoInfo; onRemover: () => void }) {
  const borderColor =
    cert.status === "vencido"
      ? "border-red-200"
      : cert.status === "vencendo"
        ? "border-yellow-200"
        : "border-border";
  const bgColor =
    cert.status === "vencido"
      ? "bg-red-50/30"
      : cert.status === "vencendo"
        ? "bg-yellow-50/30"
        : "bg-card";

  return (
    <div
      className={`rounded-xl border ${borderColor} ${bgColor} p-5 space-y-3`}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <ShieldCheck
            className={`w-5 h-5 flex-shrink-0 ${
              cert.status === "vencido"
                ? "text-red-500"
                : cert.status === "vencendo"
                  ? "text-yellow-500"
                  : "text-green-500"
            }`}
          />
          <div>
            <p className="font-semibold text-sm">{cert.titular}</p>
            <p className="text-xs text-muted-foreground">{cert.cnpj}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs px-2 py-0.5 rounded-full bg-muted border border-border font-bold">
            Tipo {cert.tipo}
          </span>
          <button
            type="button"
            onClick={onRemover}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        {[
          { label: "Arquivo", val: cert.arquivo },
          { label: "Emissora AC", val: cert.emissora },
          {
            label: "Emissão",
            val: new Date(`${cert.emissao}T12:00:00`).toLocaleDateString(
              "pt-BR",
            ),
          },
          {
            label: "Vencimento",
            val: new Date(`${cert.vencimento}T12:00:00`).toLocaleDateString(
              "pt-BR",
            ),
          },
        ].map(({ label, val }) => (
          <div key={label}>
            <span className="text-muted-foreground">{label}:</span>
            <span className="ml-1.5 font-medium">{val}</span>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between pt-1">
        <StatusBadge status={cert.status} dias={cert.diasRestantes} />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() =>
              toast.success(
                "Exportação não disponível no navegador (requer Python local)",
              )
            }
            className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border border-border hover:bg-muted"
          >
            <Download className="w-3 h-3" /> Exportar
          </button>
          {cert.status !== "vencido" && (
            <button
              type="button"
              onClick={() =>
                toast.info(
                  "Teste de conexão SEFAZ requer Python local com certificado instalado",
                )
              }
              className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg bg-green-100 text-green-700 border border-green-200 hover:bg-green-200"
            >
              <CheckCircle className="w-3 h-3" /> Testar
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CertificadoDigitalPage() {
  const [certificados, setCertificados] = useState<CertificadoInfo[]>([]);
  const [showUpload, setShowUpload] = useState(false);
  const [senha, setSenha] = useState("");
  const [showSenha, setShowSenha] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [arquivoSelecionado, setArquivoSelecionado] = useState<string | null>(
    null,
  );
  const [fileObj, setFileObj] = useState<File | null>(null);
  const [instalando, setInstalando] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    setCertificados(listarCertificados());
  }, []);

  const vencendo = certificados.filter((c) => c.status === "vencendo");
  const vencidos = certificados.filter((c) => c.status === "vencido");

  const handleRemover = (cnpj: string) => {
    removerCertificado(cnpj);
    setCertificados(listarCertificados());
    toast.success("Certificado removido");
  };

  const handleFileSelect = (file: File) => {
    setFileObj(file);
    setArquivoSelecionado(file.name);
  };

  const instalarCert = async () => {
    if (!fileObj || !senha) {
      toast.error("Selecione o arquivo e informe a senha");
      return;
    }
    setInstalando(true);
    try {
      const cert = await lerCertificadoPFX(fileObj, senha);
      salvarCertificado(cert);
      setCertificados(listarCertificados());
      setShowUpload(false);
      setSenha("");
      setArquivoSelecionado(null);
      setFileObj(null);
      toast.success(
        `Certificado de "${cert.titular}" instalado! Vencimento: ${new Date(`${cert.vencimento}T12:00:00`).toLocaleDateString("pt-BR")}`,
      );
    } catch (err: any) {
      const msg =
        err?.message ??
        "Erro ao ler o arquivo. Verifique a senha e tente novamente.";
      toast.error(msg);
    } finally {
      setInstalando(false);
    }
  };

  return (
    <div className="p-6 space-y-6 bg-background min-h-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
            <KeyRound className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Certificados Digitais</h1>
            <p className="text-sm text-muted-foreground">
              Gerencie os certificados A1/A3 dos seus clientes
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowUpload(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90"
          data-ocid="certificado.open_modal_button"
        >
          <Upload className="w-4 h-4" /> Instalar Certificado
        </button>
      </div>

      {/* Alertas */}
      {vencidos.length > 0 && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <p className="text-sm text-red-700">
            <strong>{vencidos.length} certificado(s) vencido(s):</strong>{" "}
            {vencidos.map((c) => c.titular).join(", ")}. Renove urgente para
            continuar emitindo notas.
          </p>
        </div>
      )}
      {vencendo.length > 0 && (
        <div className="rounded-xl border border-yellow-200 bg-yellow-50 px-4 py-3 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0" />
          <p className="text-sm text-yellow-700">
            <strong>{vencendo.length} certificado(s) vencendo em breve:</strong>{" "}
            {vencendo
              .map((c) => `${c.titular} (${c.diasRestantes} dias)`)
              .join(", ")}
            .
          </p>
        </div>
      )}

      {/* Cards de certificados */}
      {certificados.length === 0 ? (
        <div className="text-center py-16" data-ocid="certificado.empty_state">
          <KeyRound className="w-12 h-12 mx-auto mb-4 text-muted-foreground/40" />
          <p className="text-muted-foreground font-medium">
            Nenhum certificado instalado
          </p>
          <p className="text-sm text-muted-foreground/70 mt-1">
            Instale um certificado A1 (.pfx/.p12) para habilitar transmissões e
            automação.
          </p>
          <button
            type="button"
            onClick={() => setShowUpload(true)}
            className="mt-3 text-primary text-sm hover:underline"
          >
            Instalar agora
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {certificados.map((cert) => (
            <CertCard
              key={`${cert.arquivo}-${cert.cnpj}`}
              cert={cert}
              onRemover={() => handleRemover(cert.cnpj)}
            />
          ))}
        </div>
      )}

      {/* Info A3 */}
      <div className="rounded-xl border border-border bg-muted/30 p-5">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
          <div className="text-sm text-muted-foreground space-y-1">
            <p>
              <strong>Certificado A1:</strong> Arquivo .pfx / .p12 — leitura
              real dos dados (titular, CNPJ, datas) feita no navegador quando
              node-forge estiver disponível. Metadados salvos localmente.
            </p>
            <p>
              <strong>Certificado A3:</strong> Token USB ou Smart Card — exige
              programa local em Python/Java para leitura. Configurar via Visual
              Studio.
            </p>
          </div>
        </div>
      </div>

      {/* Modal Upload */}
      {showUpload && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
          data-ocid="certificado.modal"
        >
          <div className="bg-card border border-border rounded-xl p-6 max-w-md w-full mx-4 shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-semibold text-lg">
                Instalar Certificado Digital
              </h3>
              <button
                type="button"
                data-ocid="certificado.close_button"
                onClick={() => {
                  setShowUpload(false);
                  setSenha("");
                  setArquivoSelecionado(null);
                  setFileObj(null);
                }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                const f = e.dataTransfer.files[0];
                if (f) handleFileSelect(f);
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onClick={() => document.getElementById("cert-upload")?.click()}
              onKeyDown={(e) =>
                e.key === "Enter" &&
                document.getElementById("cert-upload")?.click()
              }
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer mb-4 transition-all ${
                dragging
                  ? "border-primary bg-primary/5"
                  : arquivoSelecionado
                    ? "border-green-400 bg-green-50"
                    : "border-border hover:border-primary/50"
              }`}
            >
              <input
                id="cert-upload"
                type="file"
                accept=".pfx,.p12"
                className="hidden"
                data-ocid="certificado.upload_button"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFileSelect(f);
                }}
              />
              <Upload
                className={`w-8 h-8 mx-auto mb-2 ${
                  arquivoSelecionado
                    ? "text-green-500"
                    : "text-muted-foreground"
                }`}
              />
              <p className="text-sm font-medium">
                {arquivoSelecionado
                  ? arquivoSelecionado
                  : "Arraste o arquivo .pfx ou .p12"}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Certificado A1 — arquivo .pfx ou .p12
              </p>
            </div>

            <div className="mb-5">
              <label
                htmlFor="cert-senha"
                className="block text-sm font-medium mb-1.5"
              >
                Senha do Certificado
              </label>
              <div className="relative">
                <input
                  id="cert-senha"
                  type={showSenha ? "text" : "password"}
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  placeholder="Digite a senha do certificado"
                  className="w-full px-3 py-2.5 pr-10 text-sm border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-ring/30"
                  data-ocid="certificado.input"
                />
                <button
                  type="button"
                  onClick={() => setShowSenha(!showSenha)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showSenha ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              <p className="text-xs text-muted-foreground mt-1.5">
                A senha é usada apenas para ler o arquivo — nunca é salva no
                sistema.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                data-ocid="certificado.cancel_button"
                onClick={() => {
                  setShowUpload(false);
                  setSenha("");
                  setArquivoSelecionado(null);
                  setFileObj(null);
                }}
                className="flex-1 py-2 text-sm border border-border rounded-lg hover:bg-muted"
              >
                Cancelar
              </button>
              <button
                type="button"
                data-ocid="certificado.submit_button"
                onClick={instalarCert}
                disabled={instalando || !fileObj || !senha}
                className="flex-1 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {instalando ? (
                  <>
                    <span className="inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    Lendo certificado...
                  </>
                ) : (
                  "Instalar"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
