// Tabela IRPF 2026 (valores anuais em centavos -> bigint baseados em reais)
const tabelaIR2026 = [
  { ate: 28240.0, aliquota: 0, deducao: 0 },
  { ate: 37510.5, aliquota: 0.075, deducao: 2118.0 },
  { ate: 46646.8, aliquota: 0.15, deducao: 4932.75 },
  { ate: 61010.6, aliquota: 0.225, deducao: 8429.77 },
  { ate: Number.POSITIVE_INFINITY, aliquota: 0.275, deducao: 11481.7 },
];

export interface ResultadoIRPF {
  rendimentoAnual: number;
  baseCalculo: number;
  aliquota: number;
  aliquotaEfetiva: number;
  impostoDevido: number;
  impostoMensal: number;
  faixa: string;
  deducaoTotal: number;
}

export function calcularIRPF(
  rendimentoMensal: number,
  deducoes = 0,
): ResultadoIRPF {
  const rendimentoAnual = rendimentoMensal * 12;
  const baseCalculo = Math.max(0, rendimentoAnual - deducoes);

  const faixaObj = tabelaIR2026.find((f) => baseCalculo <= f.ate);
  const aliquota = faixaObj?.aliquota ?? 0.275;
  const deducaoTabela = faixaObj?.deducao ?? 11481.7;

  const impostoDevido = Math.max(0, baseCalculo * aliquota - deducaoTabela);
  const aliquotaEfetiva =
    baseCalculo > 0 ? (impostoDevido / baseCalculo) * 100 : 0;

  let faixa: string;
  if (aliquota === 0) faixa = "Isento";
  else if (aliquota === 0.075) faixa = "7,5%";
  else if (aliquota === 0.15) faixa = "15%";
  else if (aliquota === 0.225) faixa = "22,5%";
  else faixa = "27,5%";

  return {
    rendimentoAnual,
    baseCalculo,
    aliquota,
    aliquotaEfetiva,
    impostoDevido,
    impostoMensal: impostoDevido / 12,
    faixa,
    deducaoTotal: deducoes,
  };
}

// Simples Nacional - Tabela Anexo I (Comércio) 2026
const simplesAnexoI = [
  { ate: 180000, aliquota: 0.04, parcela: 0 },
  { ate: 360000, aliquota: 0.073, parcela: 5940 },
  { ate: 720000, aliquota: 0.095, parcela: 13860 },
  { ate: 1800000, aliquota: 0.107, parcela: 22500 },
  { ate: 3600000, aliquota: 0.143, parcela: 87300 },
  { ate: 4800000, aliquota: 0.19, parcela: 378000 },
];

// Simples Nacional - Tabela Anexo III (Serviços) 2026
const simplesAnexoIII = [
  { ate: 180000, aliquota: 0.06, parcela: 0 },
  { ate: 360000, aliquota: 0.112, parcela: 9360 },
  { ate: 720000, aliquota: 0.135, parcela: 17640 },
  { ate: 1800000, aliquota: 0.16, parcela: 35640 },
  { ate: 3600000, aliquota: 0.21, parcela: 125640 },
  { ate: 4800000, aliquota: 0.33, parcela: 648000 },
];

export interface ResultadoDAS {
  faturamento12meses: number;
  receitaBruta: number;
  aliquotaNominal: number;
  aliquotaEfetiva: number;
  valorDAS: number;
  faixa: string;
  percentualLimite: number;
}

export function calcularDAS(
  faturamento12meses: number,
  receitaBruta: number,
  anexo: "I" | "II" | "III" | "IV" | "V" = "I",
): ResultadoDAS {
  const limite = 4800000;
  const tabela =
    anexo === "III" || anexo === "IV" || anexo === "V"
      ? simplesAnexoIII
      : simplesAnexoI;

  const faixaObj =
    tabela.find((f) => faturamento12meses <= f.ate) ??
    tabela[tabela.length - 1];
  const aliquotaNominal = faixaObj.aliquota;
  const parcela = faixaObj.parcela;

  const aliquotaEfetiva =
    faturamento12meses > 0
      ? (faturamento12meses * aliquotaNominal - parcela) / faturamento12meses
      : 0;

  const valorDAS = receitaBruta * aliquotaEfetiva;
  const faixaIndex = tabela.indexOf(faixaObj);

  const faixaLabels = ["1ª", "2ª", "3ª", "4ª", "5ª", "6ª"];

  return {
    faturamento12meses,
    receitaBruta,
    aliquotaNominal,
    aliquotaEfetiva,
    valorDAS: Math.max(0, valorDAS),
    faixa: `${faixaLabels[faixaIndex] ?? "6ª"} faixa (${(aliquotaNominal * 100).toFixed(1)}% nominal)`,
    percentualLimite: (faturamento12meses / limite) * 100,
  };
}

export function calcularDeducaoSimplificada(rendimentoMensal: number): number {
  const deducaoMaxima = 16754.34;
  const deducao = rendimentoMensal * 12 * 0.2;
  return Math.min(deducao, deducaoMaxima);
}

export function formatarMoeda(valor: number): string {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function formatarPorcentagem(valor: number, decimais = 1): string {
  return `${(valor * 100).toFixed(decimais)}%`;
}
