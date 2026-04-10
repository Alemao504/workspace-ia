import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calculator, Info, TrendingUp } from "lucide-react";
import { useState } from "react";

// ────────────────────────────────────────────────────────────────────────────
// DATA
// ────────────────────────────────────────────────────────────────────────────

interface Faixa {
  label: string;
  ate: number; // limite superior em R$
  aliquota: number; // nominal %
  deducao: number; // R$
}

interface ReparticaoFaixa {
  faixa: string;
  irpj: number;
  csll: number;
  cofins: number;
  pis: number;
  cpp: number;
  icmsIss: number;
}

interface AnexoData {
  id: string;
  nome: string;
  descricao: string;
  icmsOuIss: "ICMS" | "ISS";
  faixas: Faixa[];
  reparticao: ReparticaoFaixa[];
}

const fmt = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const fmtPct = (v: number) => `${v.toFixed(2).replace(".", ",")}%`;

const ANEXOS: AnexoData[] = [
  {
    id: "I",
    nome: "Anexo I",
    descricao: "Comércio",
    icmsOuIss: "ICMS",
    faixas: [
      { label: "1ª", ate: 180000, aliquota: 4.0, deducao: 0 },
      { label: "2ª", ate: 360000, aliquota: 7.3, deducao: 5940 },
      { label: "3ª", ate: 720000, aliquota: 9.5, deducao: 13860 },
      { label: "4ª", ate: 1800000, aliquota: 10.7, deducao: 22500 },
      { label: "5ª", ate: 3600000, aliquota: 14.3, deducao: 87300 },
      { label: "6ª", ate: 4800000, aliquota: 19.0, deducao: 378000 },
    ],
    reparticao: [
      {
        faixa: "1ª",
        irpj: 5.5,
        csll: 3.5,
        cofins: 12.74,
        pis: 2.76,
        cpp: 41.5,
        icmsIss: 34.0,
      },
      {
        faixa: "2ª",
        irpj: 5.5,
        csll: 3.5,
        cofins: 12.74,
        pis: 2.76,
        cpp: 41.5,
        icmsIss: 34.0,
      },
      {
        faixa: "3ª",
        irpj: 5.5,
        csll: 3.5,
        cofins: 12.74,
        pis: 2.76,
        cpp: 42.0,
        icmsIss: 33.5,
      },
      {
        faixa: "4ª",
        irpj: 5.5,
        csll: 3.5,
        cofins: 12.74,
        pis: 2.76,
        cpp: 42.0,
        icmsIss: 33.5,
      },
      {
        faixa: "5ª",
        irpj: 5.5,
        csll: 3.5,
        cofins: 12.74,
        pis: 2.76,
        cpp: 42.0,
        icmsIss: 33.5,
      },
      {
        faixa: "6ª",
        irpj: 13.5,
        csll: 10.0,
        cofins: 28.27,
        pis: 6.13,
        cpp: 42.1,
        icmsIss: 0,
      },
    ],
  },
  {
    id: "II",
    nome: "Anexo II",
    descricao: "Indústria",
    icmsOuIss: "ICMS",
    faixas: [
      { label: "1ª", ate: 180000, aliquota: 4.5, deducao: 0 },
      { label: "2ª", ate: 360000, aliquota: 7.8, deducao: 5940 },
      { label: "3ª", ate: 720000, aliquota: 10.0, deducao: 13860 },
      { label: "4ª", ate: 1800000, aliquota: 11.2, deducao: 22500 },
      { label: "5ª", ate: 3600000, aliquota: 14.7, deducao: 85500 },
      { label: "6ª", ate: 4800000, aliquota: 30.0, deducao: 720000 },
    ],
    reparticao: [
      {
        faixa: "1ª",
        irpj: 5.5,
        csll: 3.5,
        cofins: 11.51,
        pis: 2.49,
        cpp: 37.5,
        icmsIss: 7.5,
      },
      {
        faixa: "2ª",
        irpj: 5.5,
        csll: 3.5,
        cofins: 11.51,
        pis: 2.49,
        cpp: 37.5,
        icmsIss: 7.5,
      },
      {
        faixa: "3ª",
        irpj: 5.5,
        csll: 3.5,
        cofins: 11.51,
        pis: 2.49,
        cpp: 37.5,
        icmsIss: 7.5,
      },
      {
        faixa: "4ª",
        irpj: 5.5,
        csll: 3.5,
        cofins: 11.51,
        pis: 2.49,
        cpp: 37.5,
        icmsIss: 7.5,
      },
      {
        faixa: "5ª",
        irpj: 5.5,
        csll: 3.5,
        cofins: 11.51,
        pis: 2.49,
        cpp: 37.5,
        icmsIss: 7.5,
      },
      {
        faixa: "6ª",
        irpj: 8.0,
        csll: 7.5,
        cofins: 20.96,
        pis: 4.54,
        cpp: 23.5,
        icmsIss: 35.5,
      },
    ],
  },
  {
    id: "III",
    nome: "Anexo III",
    descricao: "Serviços §5º-B",
    icmsOuIss: "ISS",
    faixas: [
      { label: "1ª", ate: 180000, aliquota: 6.0, deducao: 0 },
      { label: "2ª", ate: 360000, aliquota: 11.2, deducao: 9360 },
      { label: "3ª", ate: 720000, aliquota: 13.5, deducao: 17640 },
      { label: "4ª", ate: 1800000, aliquota: 16.0, deducao: 35640 },
      { label: "5ª", ate: 3600000, aliquota: 21.0, deducao: 125640 },
      { label: "6ª", ate: 4800000, aliquota: 33.0, deducao: 648000 },
    ],
    reparticao: [
      {
        faixa: "1ª",
        irpj: 4.0,
        csll: 3.5,
        cofins: 12.82,
        pis: 2.78,
        cpp: 43.4,
        icmsIss: 33.5,
      },
      {
        faixa: "2ª",
        irpj: 4.0,
        csll: 3.5,
        cofins: 14.05,
        pis: 3.05,
        cpp: 43.4,
        icmsIss: 32.0,
      },
      {
        faixa: "3ª",
        irpj: 4.0,
        csll: 3.5,
        cofins: 13.64,
        pis: 2.96,
        cpp: 43.4,
        icmsIss: 32.5,
      },
      {
        faixa: "4ª",
        irpj: 4.0,
        csll: 3.5,
        cofins: 13.64,
        pis: 2.96,
        cpp: 43.4,
        icmsIss: 32.5,
      },
      {
        faixa: "5ª",
        irpj: 4.0,
        csll: 3.5,
        cofins: 12.82,
        pis: 2.78,
        cpp: 43.4,
        icmsIss: 33.5,
      },
      {
        faixa: "6ª",
        irpj: 35.0,
        csll: 15.0,
        cofins: 16.03,
        pis: 3.47,
        cpp: 30.5,
        icmsIss: 0,
      },
    ],
  },
  {
    id: "IV",
    nome: "Anexo IV",
    descricao: "Serviços §5º-C",
    icmsOuIss: "ISS",
    faixas: [
      { label: "1ª", ate: 180000, aliquota: 4.5, deducao: 0 },
      { label: "2ª", ate: 360000, aliquota: 9.0, deducao: 8100 },
      { label: "3ª", ate: 720000, aliquota: 10.2, deducao: 12420 },
      { label: "4ª", ate: 1800000, aliquota: 14.0, deducao: 39780 },
      { label: "5ª", ate: 3600000, aliquota: 22.0, deducao: 183780 },
      { label: "6ª", ate: 4800000, aliquota: 33.0, deducao: 828000 },
    ],
    reparticao: [
      {
        faixa: "1ª",
        irpj: 18.8,
        csll: 15.2,
        cofins: 17.67,
        pis: 3.83,
        cpp: 0,
        icmsIss: 44.5,
      },
      {
        faixa: "2ª",
        irpj: 19.8,
        csll: 15.2,
        cofins: 20.55,
        pis: 4.45,
        cpp: 0,
        icmsIss: 40.0,
      },
      {
        faixa: "3ª",
        irpj: 20.8,
        csll: 15.2,
        cofins: 19.73,
        pis: 4.27,
        cpp: 0,
        icmsIss: 40.0,
      },
      {
        faixa: "4ª",
        irpj: 17.8,
        csll: 19.2,
        cofins: 18.9,
        pis: 4.1,
        cpp: 0,
        icmsIss: 40.0,
      },
      {
        faixa: "5ª",
        irpj: 18.8,
        csll: 19.2,
        cofins: 18.08,
        pis: 3.92,
        cpp: 0,
        icmsIss: 40.0,
      },
      {
        faixa: "6ª",
        irpj: 53.5,
        csll: 21.5,
        cofins: 20.55,
        pis: 4.45,
        cpp: 0,
        icmsIss: 0,
      },
    ],
  },
  {
    id: "V",
    nome: "Anexo V",
    descricao: "Serviços §5º-D",
    icmsOuIss: "ISS",
    faixas: [
      { label: "1ª", ate: 180000, aliquota: 15.5, deducao: 0 },
      { label: "2ª", ate: 360000, aliquota: 18.0, deducao: 4500 },
      { label: "3ª", ate: 720000, aliquota: 19.5, deducao: 9900 },
      { label: "4ª", ate: 1800000, aliquota: 20.5, deducao: 17100 },
      { label: "5ª", ate: 3600000, aliquota: 23.0, deducao: 62100 },
      { label: "6ª", ate: 4800000, aliquota: 30.5, deducao: 540000 },
    ],
    reparticao: [
      {
        faixa: "1ª",
        irpj: 25.0,
        csll: 15.0,
        cofins: 14.1,
        pis: 3.05,
        cpp: 28.85,
        icmsIss: 14.0,
      },
      {
        faixa: "2ª",
        irpj: 23.0,
        csll: 15.0,
        cofins: 14.1,
        pis: 3.05,
        cpp: 27.85,
        icmsIss: 17.0,
      },
      {
        faixa: "3ª",
        irpj: 24.0,
        csll: 15.0,
        cofins: 14.92,
        pis: 3.23,
        cpp: 27.85,
        icmsIss: 15.0,
      },
      {
        faixa: "4ª",
        irpj: 21.0,
        csll: 15.0,
        cofins: 15.74,
        pis: 3.41,
        cpp: 23.85,
        icmsIss: 21.0,
      },
      {
        faixa: "5ª",
        irpj: 23.0,
        csll: 12.5,
        cofins: 14.1,
        pis: 3.05,
        cpp: 23.85,
        icmsIss: 23.5,
      },
      {
        faixa: "6ª",
        irpj: 35.0,
        csll: 15.5,
        cofins: 16.44,
        pis: 3.56,
        cpp: 29.5,
        icmsIss: 0,
      },
    ],
  },
  {
    id: "VI",
    nome: "Anexo VI",
    descricao: "Serviços §5º-I",
    icmsOuIss: "ISS",
    faixas: [
      { label: "1ª", ate: 180000, aliquota: 16.93, deducao: 0 },
      { label: "2ª", ate: 360000, aliquota: 17.72, deducao: 1422 },
      { label: "3ª", ate: 720000, aliquota: 18.43, deducao: 4150.5 },
      { label: "4ª", ate: 1800000, aliquota: 18.77, deducao: 6747.9 },
      { label: "5ª", ate: 3600000, aliquota: 19.04, deducao: 11647.1 },
      { label: "6ª", ate: 4800000, aliquota: 21.9, deducao: 22823.3 },
    ],
    reparticao: [
      {
        faixa: "1ª",
        irpj: 16.93,
        csll: 17.72,
        cofins: 18.43,
        pis: 18.77,
        cpp: 19.04,
        icmsIss: 21.9,
      },
      {
        faixa: "2ª",
        irpj: 25.01,
        csll: 15.0,
        cofins: 14.1,
        pis: 3.05,
        cpp: 28.85,
        icmsIss: 14.0,
      },
      {
        faixa: "3ª",
        irpj: 26.01,
        csll: 15.0,
        cofins: 14.1,
        pis: 3.05,
        cpp: 27.85,
        icmsIss: 14.0,
      },
      {
        faixa: "4ª",
        irpj: 24.01,
        csll: 15.0,
        cofins: 14.92,
        pis: 3.23,
        cpp: 27.85,
        icmsIss: 14.99,
      },
      {
        faixa: "5ª",
        irpj: 22.01,
        csll: 15.0,
        cofins: 15.74,
        pis: 3.41,
        cpp: 27.85,
        icmsIss: 15.99,
      },
      {
        faixa: "6ª",
        irpj: 35.0,
        csll: 15.5,
        cofins: 16.44,
        pis: 3.56,
        cpp: 29.5,
        icmsIss: 0,
      },
    ],
  },
];

// ────────────────────────────────────────────────────────────────────────────
// SIMULATOR LOGIC
// ────────────────────────────────────────────────────────────────────────────

interface SimResult {
  faixaLabel: string;
  aliquotaNominal: number;
  deducao: number;
  aliquotaEfetiva: number;
  valorDAS: number;
  tributos: { nome: string; pct: number; valor: number }[];
}

function calcularDAS(
  anexo: AnexoData,
  rb12: number,
  rbMes: number,
): SimResult | null {
  if (rb12 <= 0 || rbMes <= 0) return null;

  let faixaIdx = -1;
  for (let i = 0; i < anexo.faixas.length; i++) {
    if (rb12 <= anexo.faixas[i].ate) {
      faixaIdx = i;
      break;
    }
  }
  if (faixaIdx === -1) faixaIdx = anexo.faixas.length - 1;

  const faixa = anexo.faixas[faixaIdx];
  const rep = anexo.reparticao[faixaIdx];

  // Alíquota efetiva = (RB12 * Alíq.Nominal - Dedução) / RB12
  const aliquotaEfetiva =
    ((rb12 * (faixa.aliquota / 100) - faixa.deducao) / rb12) * 100;
  const valorDAS = rbMes * (aliquotaEfetiva / 100);

  const icmsIssNome = anexo.icmsOuIss;
  const tributosPct = [
    { nome: "IRPJ", pct: rep.irpj },
    { nome: "CSLL", pct: rep.csll },
    { nome: "COFINS", pct: rep.cofins },
    { nome: "PIS/PASEP", pct: rep.pis },
    { nome: "CPP", pct: rep.cpp },
    { nome: icmsIssNome, pct: rep.icmsIss },
  ];

  const tributos = tributosPct.map((t) => ({
    nome: t.nome,
    pct: t.pct,
    valor: valorDAS * (t.pct / 100),
  }));

  return {
    faixaLabel: faixa.label,
    aliquotaNominal: faixa.aliquota,
    deducao: faixa.deducao,
    aliquotaEfetiva,
    valorDAS,
    tributos,
  };
}

// ────────────────────────────────────────────────────────────────────────────
// COMPONENTS
// ────────────────────────────────────────────────────────────────────────────

function FaixasTable({ faixas }: { faixas: Faixa[] }) {
  const cores = [
    "bg-green-50 text-green-700",
    "bg-blue-50 text-blue-700",
    "bg-yellow-50 text-yellow-700",
    "bg-orange-50 text-orange-700",
    "bg-red-50 text-red-700",
    "bg-purple-50 text-purple-700",
  ];

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-muted/60 border-b border-border">
            <th className="text-left px-4 py-3 font-semibold text-foreground">
              Faixa
            </th>
            <th className="text-left px-4 py-3 font-semibold text-foreground">
              Receita Bruta em 12 meses
            </th>
            <th className="text-right px-4 py-3 font-semibold text-foreground">
              Alíquota Nominal
            </th>
            <th className="text-right px-4 py-3 font-semibold text-foreground">
              Valor a Deduzir
            </th>
          </tr>
        </thead>
        <tbody>
          {faixas.map((f, i) => {
            const from = i === 0 ? 0 : faixas[i - 1].ate;
            const to = f.ate;
            return (
              <tr
                key={f.label}
                className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
              >
                <td className="px-4 py-3">
                  <Badge
                    className={`${cores[i]} border-0 font-semibold`}
                    variant="secondary"
                  >
                    {f.label} Faixa
                  </Badge>
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {from === 0 ? (
                    <span>Até {fmt(to)}</span>
                  ) : (
                    <span>
                      De {fmt(from)} a {fmt(to)}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-right font-bold text-foreground">
                  {fmtPct(f.aliquota)}
                </td>
                <td className="px-4 py-3 text-right text-muted-foreground">
                  {f.deducao === 0 ? "—" : fmt(f.deducao)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function ReparticaoTable({
  reparticao,
  icmsOuIss,
}: {
  reparticao: ReparticaoFaixa[];
  icmsOuIss: "ICMS" | "ISS";
}) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-muted/60 border-b border-border">
            <th className="text-left px-4 py-3 font-semibold text-foreground">
              Faixa
            </th>
            <th className="text-right px-4 py-3 font-semibold text-foreground">
              IRPJ
            </th>
            <th className="text-right px-4 py-3 font-semibold text-foreground">
              CSLL
            </th>
            <th className="text-right px-4 py-3 font-semibold text-foreground">
              COFINS
            </th>
            <th className="text-right px-4 py-3 font-semibold text-foreground">
              PIS/PASEP
            </th>
            <th className="text-right px-4 py-3 font-semibold text-foreground">
              CPP
            </th>
            <th className="text-right px-4 py-3 font-semibold text-foreground">
              {icmsOuIss}
            </th>
          </tr>
        </thead>
        <tbody>
          {reparticao.map((r) => (
            <tr
              key={r.faixa}
              className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
            >
              <td className="px-4 py-3 font-medium text-foreground">
                {r.faixa}
              </td>
              <td className="px-4 py-3 text-right text-muted-foreground">
                {fmtPct(r.irpj)}
              </td>
              <td className="px-4 py-3 text-right text-muted-foreground">
                {fmtPct(r.csll)}
              </td>
              <td className="px-4 py-3 text-right text-muted-foreground">
                {fmtPct(r.cofins)}
              </td>
              <td className="px-4 py-3 text-right text-muted-foreground">
                {fmtPct(r.pis)}
              </td>
              <td className="px-4 py-3 text-right text-muted-foreground">
                {fmtPct(r.cpp)}
              </td>
              <td className="px-4 py-3 text-right font-semibold text-foreground">
                {r.icmsIss === 0 ? (
                  <span className="text-muted-foreground">—</span>
                ) : (
                  fmtPct(r.icmsIss)
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SimulatorPanel({ anexo }: { anexo: AnexoData }) {
  const [rb12, setRb12] = useState("");
  const [rbMes, setRbMes] = useState("");
  const [result, setResult] = useState<SimResult | null>(null);

  const parse = (v: string) =>
    Number.parseFloat(v.replace(/\./g, "").replace(",", ".")) || 0;

  const handleCalc = () => {
    const r = calcularDAS(anexo, parse(rb12), parse(rbMes));
    setResult(r);
  };

  const colors = [
    "bg-blue-50 border-blue-200 text-blue-700",
    "bg-green-50 border-green-200 text-green-700",
    "bg-purple-50 border-purple-200 text-purple-700",
    "bg-orange-50 border-orange-200 text-orange-700",
    "bg-red-50 border-red-200 text-red-700",
    "bg-yellow-50 border-yellow-200 text-yellow-700",
  ];

  return (
    <Card className="p-6 bg-card border-border mt-6">
      <div className="flex items-center gap-2 mb-5">
        <div className="p-2 rounded-lg bg-primary/10">
          <Calculator className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h3 className="font-semibold text-foreground">Simulador de DAS</h3>
          <p className="text-xs text-muted-foreground">
            {anexo.nome} — {anexo.descricao}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <Label
            htmlFor={`rb12-${anexo.id}`}
            className="text-sm font-medium text-foreground mb-1.5 block"
          >
            Receita Bruta últimos 12 meses (R$)
          </Label>
          <Input
            id={`rb12-${anexo.id}`}
            data-ocid={`sim.rb12.${anexo.id}`}
            placeholder="Ex: 250.000,00"
            value={rb12}
            onChange={(e) => setRb12(e.target.value)}
            className="bg-background border-input"
          />
        </div>
        <div>
          <Label
            htmlFor={`rbmes-${anexo.id}`}
            className="text-sm font-medium text-foreground mb-1.5 block"
          >
            Receita Bruta do mês (R$)
          </Label>
          <Input
            id={`rbmes-${anexo.id}`}
            data-ocid={`sim.rbmes.${anexo.id}`}
            placeholder="Ex: 25.000,00"
            value={rbMes}
            onChange={(e) => setRbMes(e.target.value)}
            className="bg-background border-input"
          />
        </div>
      </div>

      <Button
        data-ocid={`sim.calcular.${anexo.id}`}
        onClick={handleCalc}
        className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold"
      >
        <Calculator className="w-4 h-4 mr-2" />
        Calcular DAS
      </Button>

      {result && (
        <div className="mt-6 space-y-4">
          {/* Summary */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="rounded-lg border border-border bg-muted/30 p-3 text-center">
              <p className="text-xs text-muted-foreground mb-1">Faixa</p>
              <p className="text-lg font-bold text-foreground">
                {result.faixaLabel}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-muted/30 p-3 text-center">
              <p className="text-xs text-muted-foreground mb-1">
                Alíquota Nominal
              </p>
              <p className="text-lg font-bold text-foreground">
                {fmtPct(result.aliquotaNominal)}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-blue-50 p-3 text-center">
              <p className="text-xs text-blue-600 mb-1">Alíquota Efetiva</p>
              <p className="text-lg font-bold text-blue-700">
                {fmtPct(result.aliquotaEfetiva)}
              </p>
            </div>
            <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-center">
              <p className="text-xs text-green-600 mb-1">Valor DAS</p>
              <p className="text-lg font-bold text-green-700">
                {fmt(result.valorDAS)}
              </p>
            </div>
          </div>

          {/* Breakdown */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
              Repartição por Tributo
            </p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {result.tributos.map((t, i) => (
                <div
                  key={t.nome}
                  className={`rounded-lg border p-3 ${colors[i % colors.length]}`}
                >
                  <p className="text-xs font-semibold mb-0.5">{t.nome}</p>
                  <p className="text-xs opacity-75">
                    {fmtPct(t.pct)} da alíquota
                  </p>
                  <p className="text-sm font-bold mt-1">{fmt(t.valor)}</p>
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <Info className="w-3 h-3" />
            Cálculo baseado na fórmula: (RB12 × Alíq. Nominal − Dedução) ÷ RB12
            = Alíq. Efetiva
          </p>
        </div>
      )}
    </Card>
  );
}

function AnexoTab({ anexo }: { anexo: AnexoData }) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold text-foreground">
            {anexo.nome} — {anexo.descricao}
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Tabela vigente 2026 ·{" "}
            {anexo.icmsOuIss === "ICMS"
              ? "Inclui ICMS na repartição"
              : "Inclui ISS na repartição"}
          </p>
        </div>
        <Badge
          variant="secondary"
          className="bg-primary/10 text-primary border-0 text-xs font-semibold px-3 py-1.5"
        >
          {anexo.icmsOuIss === "ICMS"
            ? "Comércio/Indústria"
            : "Prestação de Serviços"}
        </Badge>
      </div>

      {/* Faixas */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide">
            Tabela de Faixas
          </h3>
        </div>
        <FaixasTable faixas={anexo.faixas} />
      </div>

      {/* Repartição */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Info className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide">
            Repartição dos Tributos
          </h3>
        </div>
        <ReparticaoTable
          reparticao={anexo.reparticao}
          icmsOuIss={anexo.icmsOuIss}
        />
      </div>

      {/* Simulator */}
      <SimulatorPanel anexo={anexo} />
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────────
// PAGE
// ────────────────────────────────────────────────────────────────────────────

export default function TabelasSimplesnacionalPage() {
  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">
          Tabelas do Simples Nacional 2026
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Anexos I a VI com alíquotas, deduções e repartição de tributos.
          Simulador integrado de DAS por faixa.
        </p>
      </div>

      <Tabs defaultValue="I">
        <TabsList
          data-ocid="tabelas.tabs"
          className="flex flex-wrap gap-1 h-auto bg-muted/60 p-1 rounded-lg mb-6"
        >
          {ANEXOS.map((a) => (
            <TabsTrigger
              key={a.id}
              value={a.id}
              data-ocid={`tabelas.tab.${a.id}`}
              className="rounded-md data-[state=active]:bg-card data-[state=active]:shadow-sm data-[state=active]:text-foreground text-muted-foreground font-medium text-xs sm:text-sm px-3 py-2"
            >
              <span className="font-bold mr-1">{a.nome}</span>
              <span className="hidden sm:inline text-muted-foreground">
                · {a.descricao}
              </span>
            </TabsTrigger>
          ))}
        </TabsList>

        {ANEXOS.map((a) => (
          <TabsContent key={a.id} value={a.id} className="mt-0">
            <AnexoTab anexo={a} />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
