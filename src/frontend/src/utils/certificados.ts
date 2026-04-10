export interface CertificadoInfo {
  arquivo: string;
  tipo: "A1" | "A3";
  titular: string;
  cnpj: string;
  emissora: string;
  emissao: string;
  vencimento: string;
  diasRestantes: number;
  status: "valido" | "vencendo" | "vencido";
}

export function calcularDiasRestantes(vencimento: string): number {
  return Math.floor(
    (new Date(vencimento).getTime() - Date.now()) / (1000 * 60 * 60 * 24),
  );
}

export function calcularStatus(
  diasRestantes: number,
): "valido" | "vencendo" | "vencido" {
  if (diasRestantes < 0) return "vencido";
  if (diasRestantes <= 30) return "vencendo";
  return "valido";
}

export function salvarCertificado(cert: CertificadoInfo): void {
  const certs = listarCertificados();
  const idx = certs.findIndex(
    (c) => c.cnpj.replace(/\D/g, "") === cert.cnpj.replace(/\D/g, ""),
  );
  if (idx >= 0) certs[idx] = cert;
  else certs.push(cert);
  localStorage.setItem("nina_certs", JSON.stringify(certs));
}

export function listarCertificados(): CertificadoInfo[] {
  try {
    const raw = localStorage.getItem("nina_certs");
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CertificadoInfo[];
    // Recalculate diasRestantes and status on load (they may be stale)
    return parsed.map((c) => {
      const dias = calcularDiasRestantes(c.vencimento);
      return { ...c, diasRestantes: dias, status: calcularStatus(dias) };
    });
  } catch {
    return [];
  }
}

export function buscarCertificadoPorCNPJ(cnpj: string): CertificadoInfo | null {
  const cleaned = cnpj.replace(/\D/g, "");
  return (
    listarCertificados().find((c) => c.cnpj.replace(/\D/g, "") === cleaned) ??
    null
  );
}

export function removerCertificado(cnpj: string): void {
  const certs = listarCertificados().filter(
    (c) => c.cnpj.replace(/\D/g, "") !== cnpj.replace(/\D/g, ""),
  );
  localStorage.setItem("nina_certs", JSON.stringify(certs));
}
