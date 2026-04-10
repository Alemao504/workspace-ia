import type {
  Cliente,
  RegimeTributario,
  SaudeFinanceira,
  StatusCliente,
  TipoPessoa,
} from "../types/domain";

const now = BigInt(Date.now()) * BigInt(1_000_000); // nanoseconds
const daysAgo = (d: number) =>
  now - BigInt(d * 24 * 60 * 60) * BigInt(1_000_000_000);

export const sampleClientes: Cliente[] = [
  {
    id: BigInt(1),
    razaoSocial: "Posto Gasolina Alfa",
    tipoPessoa: "pj" as TipoPessoa,
    cpfCnpj: { __kind__: "cnpj", cnpj: "11222333000181" },
    regimeTributario: "simplesNacional" as RegimeTributario,
    saudeFinanceira: "regular" as SaudeFinanceira,
    status: "prontoParaProcessar" as StatusCliente,
    faturamentoMesAtual: BigInt(4800000), // R$ 48.000
    faturamentoAnoAtual: BigInt(52000000), // R$ 520.000
    limiteAnualRegime: BigInt(480000000), // R$ 4.800.000
    email: "contato@postgasolinaalfa.com.br",
    telefone: "(45) 98765-4321",
    endereco: "Av. Brasil, 1500, Cascavel - PR",
    dataCreatedAt: daysAgo(180),
    ultimaAcao: daysAgo(2),
  },
  {
    id: BigInt(2),
    razaoSocial: "Clínica Dental Sorriso",
    tipoPessoa: "pj" as TipoPessoa,
    cpfCnpj: { __kind__: "cnpj", cnpj: "22333444000195" },
    regimeTributario: "lucroPresumido" as RegimeTributario,
    saudeFinanceira: "alerta" as SaudeFinanceira,
    status: "aguardandoDocumentos" as StatusCliente,
    faturamentoMesAtual: BigInt(12000000), // R$ 120.000
    faturamentoAnoAtual: BigInt(145000000),
    limiteAnualRegime: BigInt(7800000000), // R$ 78.000.000
    email: "financeiro@clinicasorriso.com.br",
    telefone: "(41) 3456-7890",
    endereco: "Rua das Flores, 200, Curitiba - PR",
    dataCreatedAt: daysAgo(365),
    ultimaAcao: daysAgo(5),
  },
  {
    id: BigInt(3),
    razaoSocial: "Padaria Central Ltda",
    tipoPessoa: "pj" as TipoPessoa,
    cpfCnpj: { __kind__: "cnpj", cnpj: "33444555000109" },
    regimeTributario: "simplesNacional" as RegimeTributario,
    saudeFinanceira: "critico" as SaudeFinanceira,
    status: "aguardandoDocumentos" as StatusCliente,
    faturamentoMesAtual: BigInt(3500000), // R$ 35.000
    faturamentoAnoAtual: BigInt(410000000), // R$ 4.100.000 (perto do limite)
    limiteAnualRegime: BigInt(480000000),
    email: "padaria.central@email.com",
    telefone: "(42) 99876-5432",
    endereco: "Rua XV de Novembro, 450, Ponta Grossa - PR",
    dataCreatedAt: daysAgo(730),
    ultimaAcao: daysAgo(10),
  },
  {
    id: BigInt(4),
    razaoSocial: "João Paulo Machado",
    tipoPessoa: "pf" as TipoPessoa,
    cpfCnpj: { __kind__: "cpf", cpf: "52998224725" },
    regimeTributario: "irpf" as RegimeTributario,
    saudeFinanceira: "regular" as SaudeFinanceira,
    status: "finalizado" as StatusCliente,
    faturamentoMesAtual: BigInt(1200000), // R$ 12.000
    faturamentoAnoAtual: BigInt(14400000),
    limiteAnualRegime: BigInt(0),
    email: "joao.machado@email.com",
    telefone: "(11) 91234-5678",
    endereco: "Rua Augusta, 800, São Paulo - SP",
    dataCreatedAt: daysAgo(90),
    ultimaAcao: daysAgo(1),
  },
  {
    id: BigInt(5),
    razaoSocial: "Oficina Mecânica do Paulo",
    tipoPessoa: "pj" as TipoPessoa,
    cpfCnpj: { __kind__: "cnpj", cnpj: "44555666000172" },
    regimeTributario: "mei" as RegimeTributario,
    saudeFinanceira: "alerta" as SaudeFinanceira,
    status: "prontoParaProcessar" as StatusCliente,
    faturamentoMesAtual: BigInt(700000), // R$ 7.000
    faturamentoAnoAtual: BigInt(7900000), // R$ 79.000 (perto do limite MEI R$81.000)
    limiteAnualRegime: BigInt(8100000), // R$ 81.000
    email: "paulo.mecanica@email.com",
    telefone: "(44) 99888-7766",
    endereco: "Av. Colombo, 2200, Maringá - PR",
    dataCreatedAt: daysAgo(200),
    ultimaAcao: daysAgo(3),
  },
  {
    id: BigInt(6),
    razaoSocial: "TechSolutions LTDA",
    tipoPessoa: "pj" as TipoPessoa,
    cpfCnpj: { __kind__: "cnpj", cnpj: "55666777000148" },
    regimeTributario: "simplesNacional" as RegimeTributario,
    saudeFinanceira: "regular" as SaudeFinanceira,
    status: "finalizado" as StatusCliente,
    faturamentoMesAtual: BigInt(2500000), // R$ 25.000
    faturamentoAnoAtual: BigInt(28000000),
    limiteAnualRegime: BigInt(480000000),
    email: "financeiro@techsolutions.com.br",
    telefone: "(51) 3200-9000",
    endereco: "Av. Ipiranga, 5500, Porto Alegre - RS",
    dataCreatedAt: daysAgo(120),
    ultimaAcao: daysAgo(0),
  },
  {
    id: BigInt(7),
    razaoSocial: "Maria Fernanda Costa",
    tipoPessoa: "pf" as TipoPessoa,
    cpfCnpj: { __kind__: "cpf", cpf: "87748248800" },
    regimeTributario: "irpf" as RegimeTributario,
    saudeFinanceira: "regular" as SaudeFinanceira,
    status: "prontoParaProcessar" as StatusCliente,
    faturamentoMesAtual: BigInt(850000), // R$ 8.500
    faturamentoAnoAtual: BigInt(10200000),
    limiteAnualRegime: BigInt(0),
    email: "maria.costa@gmail.com",
    telefone: "(21) 97654-3210",
    endereco: "Rua Voluntários da Pátria, 300, Rio de Janeiro - RJ",
    dataCreatedAt: daysAgo(60),
    ultimaAcao: daysAgo(7),
  },
  {
    id: BigInt(8),
    razaoSocial: "Supermercado Bom Preço",
    tipoPessoa: "pj" as TipoPessoa,
    cpfCnpj: { __kind__: "cnpj", cnpj: "66777888000127" },
    regimeTributario: "lucroPresumido" as RegimeTributario,
    saudeFinanceira: "critico" as SaudeFinanceira,
    status: "aguardandoDocumentos" as StatusCliente,
    faturamentoMesAtual: BigInt(18000000), // R$ 180.000
    faturamentoAnoAtual: BigInt(220000000),
    limiteAnualRegime: BigInt(7800000000),
    email: "financeiro@bompreco.com.br",
    telefone: "(62) 3300-4400",
    endereco: "Setor Bueno, 1200, Goiânia - GO",
    dataCreatedAt: daysAgo(500),
    ultimaAcao: daysAgo(15),
  },
];
