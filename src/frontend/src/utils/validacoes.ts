// Real CNPJ validation algorithm
export function validarCNPJ(cnpj: string): boolean {
  const cleaned = cnpj.replace(/\D/g, "");
  if (cleaned.length !== 14) return false;
  if (/^(\d)\1+$/.test(cleaned)) return false; // all same digits

  const calc = (weights: number[]) => {
    let sum = 0;
    for (let i = 0; i < weights.length; i++) {
      sum += Number.parseInt(cleaned[i]) * weights[i];
    }
    const remainder = sum % 11;
    return remainder < 2 ? 0 : 11 - remainder;
  };

  const d1 = calc([5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  const d2 = calc([6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);

  return (
    Number.parseInt(cleaned[12]) === d1 && Number.parseInt(cleaned[13]) === d2
  );
}

export function formatarCNPJ(value: string): string {
  const n = value.replace(/\D/g, "").slice(0, 14);
  return n
    .replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5")
    .replace(/^(\d{2})(\d{3})(\d{3})(\d{4})$/, "$1.$2.$3/$4")
    .replace(/^(\d{2})(\d{3})(\d{3})$/, "$1.$2.$3")
    .replace(/^(\d{2})(\d{3})$/, "$1.$2")
    .replace(/^(\d{2})$/, "$1");
}

// Real CPF validation algorithm
export function validarCPF(cpf: string): boolean {
  const cleaned = cpf.replace(/\D/g, "");
  if (cleaned.length !== 11) return false;
  if (/^(\d)\1+$/.test(cleaned)) return false;

  const calc = (length: number) => {
    let sum = 0;
    for (let i = 0; i < length; i++) {
      sum += Number.parseInt(cleaned[i]) * (length + 1 - i);
    }
    const remainder = (sum * 10) % 11;
    return remainder === 10 || remainder === 11 ? 0 : remainder;
  };

  return (
    calc(9) === Number.parseInt(cleaned[9]) &&
    calc(10) === Number.parseInt(cleaned[10])
  );
}

export function formatarCPF(value: string): string {
  const n = value.replace(/\D/g, "").slice(0, 11);
  return n
    .replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4")
    .replace(/^(\d{3})(\d{3})(\d{3})$/, "$1.$2.$3")
    .replace(/^(\d{3})(\d{3})$/, "$1.$2")
    .replace(/^(\d{3})$/, "$1");
}

export function validarDocumento(doc: string, tipo: "cpf" | "cnpj"): boolean {
  return tipo === "cpf" ? validarCPF(doc) : validarCNPJ(doc);
}

export function formatarDocumento(value: string, tipo: "cpf" | "cnpj"): string {
  return tipo === "cpf" ? formatarCPF(value) : formatarCNPJ(value);
}

// CNPJ lookup via ReceitaWS (real API)
export async function consultarCNPJ(cnpj: string): Promise<ReceitaWSResponse> {
  const cleaned = cnpj.replace(/\D/g, "");
  if (!validarCNPJ(cleaned)) throw new Error("CNPJ inválido");

  const response = await fetch(`https://receitaws.com.br/v1/cnpj/${cleaned}`, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Erro ao consultar CNPJ: ${response.statusText}`);
  }

  const data = await response.json();
  if (data.status === "ERROR") {
    throw new Error(data.message || "CNPJ não encontrado na Receita Federal");
  }

  return data as ReceitaWSResponse;
}

export interface ReceitaWSResponse {
  cnpj: string;
  nome: string;
  fantasia: string;
  logradouro: string;
  numero: string;
  complemento: string;
  bairro: string;
  municipio: string;
  uf: string;
  cep: string;
  telefone: string;
  email: string;
  situacao: string;
  tipo: string;
  natureza_juridica: string;
  porte: string;
  abertura: string;
  atividade_principal: Array<{ code: string; text: string }>;
  status: string;
  message?: string;
}
