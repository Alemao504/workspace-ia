import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Monitor, Palette, Printer, Type } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

const CORES = [
  { nome: "Azul Padrão", hex: "#2563eb", oklch: "oklch(0.55 0.22 265)" },
  { nome: "Índigo", hex: "#4f46e5", oklch: "oklch(0.50 0.24 280)" },
  { nome: "Violeta", hex: "#7c3aed", oklch: "oklch(0.50 0.25 295)" },
  { nome: "Esmeralda", hex: "#059669", oklch: "oklch(0.55 0.18 162)" },
  { nome: "Teal", hex: "#0d9488", oklch: "oklch(0.55 0.15 185)" },
  { nome: "Laranja", hex: "#ea580c", oklch: "oklch(0.60 0.22 44)" },
  { nome: "Rosa", hex: "#db2777", oklch: "oklch(0.55 0.25 340)" },
  { nome: "Cinza", hex: "#475569", oklch: "oklch(0.45 0.04 250)" },
];

const FONTES = [
  "Inter",
  "Plus Jakarta Sans",
  "Satoshi",
  "DM Sans",
  "Figtree",
  "Bricolage Grotesque",
  "Geist",
];

const RODAPES_PADRAO = [
  "N.I.N.A Workspace: AI — Documento confidencial.",
  "Escritório Contábil — Todos os direitos reservados.",
  "Produzido por [nome do escritório]. Data de geração: [data].",
  "Este documento é de uso exclusivo do cliente destinatário.",
];

export default function WhiteLabelPage() {
  const [nomeEscritorio, setNomeEscritorio] = useState(
    "Meu Escritório Contábil",
  );
  const [slogan, setSlogan] = useState(
    "Contabilidade inteligente para o seu negócio.",
  );
  const [corPrimaria, setCorPrimaria] = useState(CORES[0]);
  const [fonte, setFonte] = useState("Inter");
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoRelatorio, setLogoRelatorio] = useState<string | null>(null);
  const [rodape, setRodape] = useState(RODAPES_PADRAO[0]);
  const [mostrarLogo, setMostrarLogo] = useState(true);
  const [mostrarEnderecoRodape, setMostrarEnderecoRodape] = useState(true);
  const [corSecundaria, setCorSecundaria] = useState(CORES[3]);
  const [borderRadius, setBorderRadius] = useState([8]);
  const [darkSidebar, setDarkSidebar] = useState(true);
  const logoRef = useRef<HTMLInputElement>(null);
  const logoRelRef = useRef<HTMLInputElement>(null);

  const handleLogoChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (v: string) => void,
  ) => {
    const f = e.target.files?.[0];
    if (f) {
      const reader = new FileReader();
      reader.onload = (ev) => setter(ev.target?.result as string);
      reader.readAsDataURL(f);
    }
  };

  const handleSalvar = () =>
    toast.success("Configurações de White Label salvas!");
  const handleExportarCSS = () => {
    const css = `:root {\n  --primary: ${corPrimaria.oklch};\n  --secondary: ${corSecundaria.oklch};\n  --radius: ${borderRadius[0]}px;\n}\n`;
    const blob = new Blob([css], { type: "text/css" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "contafacil-theme.css";
    a.click();
    toast.success("Arquivo CSS exportado!");
  };

  return (
    <div className="p-6 space-y-6 animate-fade-in bg-background min-h-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center">
            <Palette className="w-5 h-5 text-violet-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">White Label</h1>
            <p className="text-sm text-muted-foreground">
              Personalize o sistema com a identidade do seu escritório
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={handleExportarCSS}
            className="gap-2"
            data-ocid="wl.exportar_css.button"
          >
            <Type className="w-4 h-4" /> Exportar CSS
          </Button>
          <Button onClick={handleSalvar} data-ocid="wl.salvar.button">
            Salvar Configurações
          </Button>
        </div>
      </div>

      <Tabs defaultValue="identidade">
        <TabsList className="flex flex-wrap gap-1 h-auto p-1">
          <TabsTrigger value="identidade" data-ocid="wl.identidade.tab">
            <Monitor className="w-3.5 h-3.5 mr-1" /> Identidade
          </TabsTrigger>
          <TabsTrigger value="cores" data-ocid="wl.cores.tab">
            <Palette className="w-3.5 h-3.5 mr-1" /> Cores
          </TabsTrigger>
          <TabsTrigger value="relatorios" data-ocid="wl.relatorios.tab">
            <Printer className="w-3.5 h-3.5 mr-1" /> Relatórios
          </TabsTrigger>
          <TabsTrigger value="preview" data-ocid="wl.preview.tab">
            👁️ Preview
          </TabsTrigger>
        </TabsList>

        {/* Identidade */}
        <TabsContent value="identidade" className="space-y-5 pt-4">
          <div className="border border-border rounded-xl p-5 shadow-sm bg-card space-y-5">
            <h3 className="font-semibold">Perfil Visual</h3>
            <div className="grid grid-cols-2 gap-5">
              {/* Logo Principal */}
              <div className="space-y-2">
                <Label>Logo Principal</Label>
                <button
                  type="button"
                  className="w-full border-2 border-dashed border-border rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer hover:bg-muted/20 transition-colors"
                  onClick={() => logoRef.current?.click()}
                  data-ocid="wl.logo_principal.dropzone"
                >
                  {logoPreview ? (
                    <img
                      src={logoPreview}
                      alt="Logo"
                      className="max-h-20 object-contain"
                    />
                  ) : (
                    <>
                      <div className="text-3xl mb-2">🖼️</div>
                      <p className="text-sm text-muted-foreground">
                        Logo da sidebar e header
                      </p>
                      <p className="text-xs text-muted-foreground">
                        PNG, SVG — fundo transparente
                      </p>
                    </>
                  )}
                </button>
                <input
                  ref={logoRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleLogoChange(e, setLogoPreview)}
                />
              </div>
              {/* Favicon / Ícone */}
              <div className="space-y-2">
                <Label>Logo para Relatórios</Label>
                <button
                  type="button"
                  className="w-full border-2 border-dashed border-border rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer hover:bg-muted/20 transition-colors"
                  onClick={() => logoRelRef.current?.click()}
                  data-ocid="wl.logo_relatorio.dropzone"
                >
                  {logoRelatorio ? (
                    <img
                      src={logoRelatorio}
                      alt="Logo Rel"
                      className="max-h-20 object-contain"
                    />
                  ) : (
                    <>
                      <div className="text-3xl mb-2">📄</div>
                      <p className="text-sm text-muted-foreground">
                        Logo para PDFs e relatórios
                      </p>
                      <p className="text-xs text-muted-foreground">
                        PNG — fundo branco recomendado
                      </p>
                    </>
                  )}
                </button>
                <input
                  ref={logoRelRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleLogoChange(e, setLogoRelatorio)}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nome do Escritório</Label>
                <Input
                  value={nomeEscritorio}
                  onChange={(e) => setNomeEscritorio(e.target.value)}
                  data-ocid="wl.nome.input"
                />
              </div>
              <div className="space-y-2">
                <Label>Slogan / Subtítulo</Label>
                <Input
                  value={slogan}
                  onChange={(e) => setSlogan(e.target.value)}
                  data-ocid="wl.slogan.input"
                  placeholder="Opcional"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Tipografia</Label>
              <Select value={fonte} onValueChange={setFonte}>
                <SelectTrigger data-ocid="wl.fonte.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FONTES.map((f) => (
                    <SelectItem key={f} value={f}>
                      {f}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border border-border">
              <div>
                <p className="text-sm font-medium">Sidebar escura</p>
                <p className="text-xs text-muted-foreground">
                  Barra lateral com fundo escuro (padrão)
                </p>
              </div>
              <Switch
                checked={darkSidebar}
                onCheckedChange={setDarkSidebar}
                data-ocid="wl.dark_sidebar.switch"
              />
            </div>
          </div>
        </TabsContent>

        {/* Cores */}
        <TabsContent value="cores" className="space-y-5 pt-4">
          <div className="border border-border rounded-xl p-5 shadow-sm bg-card space-y-5">
            <h3 className="font-semibold">Paleta de Cores</h3>
            <div className="space-y-3">
              <Label>Cor Primária</Label>
              <div className="grid grid-cols-4 gap-3">
                {CORES.map((cor) => (
                  <button
                    key={cor.hex}
                    type="button"
                    className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left ${
                      corPrimaria.hex === cor.hex
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/40"
                    }`}
                    onClick={() => setCorPrimaria(cor)}
                    data-ocid={`wl.cor_${cor.hex.replace("#", "")}.button`}
                  >
                    <div
                      className="w-7 h-7 rounded-lg flex-shrink-0"
                      style={{ background: cor.hex }}
                    />
                    <span className="text-xs font-medium">{cor.nome}</span>
                    {corPrimaria.hex === cor.hex && (
                      <span className="ml-auto text-primary">✓</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-3">
              <Label>Cor Secundária / Acento</Label>
              <div className="grid grid-cols-4 gap-3">
                {CORES.map((cor) => (
                  <button
                    key={cor.hex}
                    type="button"
                    className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left ${
                      corSecundaria.hex === cor.hex
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/40"
                    }`}
                    onClick={() => setCorSecundaria(cor)}
                    data-ocid={`wl.cor2_${cor.hex.replace("#", "")}.button`}
                  >
                    <div
                      className="w-7 h-7 rounded-lg flex-shrink-0"
                      style={{ background: cor.hex }}
                    />
                    <span className="text-xs font-medium">{cor.nome}</span>
                    {corSecundaria.hex === cor.hex && (
                      <span className="ml-auto text-primary">✓</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-3">
              <Label>Raio dos Cantos ({borderRadius[0]}px)</Label>
              <Slider
                value={borderRadius}
                onValueChange={setBorderRadius}
                min={0}
                max={20}
                step={1}
                className="w-full"
                data-ocid="wl.border_radius.slider"
              />
              <div className="flex gap-4">
                {[0, 6, 10, 16, 20].map((v) => (
                  <div
                    key={v}
                    className="w-12 h-8 bg-primary/20 border-2 border-primary/40 flex items-center justify-center text-xs"
                    style={{ borderRadius: v }}
                  >
                    {v}px
                  </div>
                ))}
              </div>
            </div>
            <div className="p-4 rounded-xl border border-border bg-muted/20 space-y-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Preview das cores selecionadas
              </p>
              <div className="flex gap-3 mt-2">
                <div
                  className="h-10 flex-1 rounded-lg"
                  style={{ background: corPrimaria.hex }}
                />
                <div
                  className="h-10 flex-1 rounded-lg"
                  style={{ background: corSecundaria.hex }}
                />
                <div className="h-10 flex-1 rounded-lg bg-muted border border-border" />
                <div className="h-10 flex-1 rounded-lg bg-white border border-border" />
              </div>
              <div className="flex gap-2 mt-1">
                <span className="text-xs text-muted-foreground">
                  Primária: {corPrimaria.nome}
                </span>
                <span className="text-xs text-muted-foreground">•</span>
                <span className="text-xs text-muted-foreground">
                  Secundária: {corSecundaria.nome}
                </span>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Relatórios */}
        <TabsContent value="relatorios" className="space-y-5 pt-4">
          <div className="border border-border rounded-xl p-5 shadow-sm bg-card space-y-5">
            <h3 className="font-semibold">Configurações de PDF e Relatórios</h3>
            <div className="space-y-3">
              <Label>Rodapé dos Relatórios</Label>
              <div className="grid grid-cols-2 gap-2 mb-2">
                {RODAPES_PADRAO.map((r, i) => (
                  <button
                    key={r}
                    type="button"
                    className={`text-left text-xs p-2.5 rounded-lg border transition-all ${
                      rodape === r
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/40"
                    }`}
                    onClick={() => setRodape(r)}
                    data-ocid={`wl.rodape_preset.${i + 1}`}
                  >
                    {r}
                  </button>
                ))}
              </div>
              <Textarea
                value={rodape}
                onChange={(e) => setRodape(e.target.value)}
                rows={2}
                placeholder="Texto personalizado do rodapé..."
                data-ocid="wl.rodape.textarea"
              />
            </div>
            {[
              {
                id: "mostrarLogo",
                label: "Exibir logo nos relatórios",
                value: mostrarLogo,
                setter: setMostrarLogo,
              },
              {
                id: "mostrarEndereco",
                label: "Exibir endereço no rodapé",
                value: mostrarEnderecoRodape,
                setter: setMostrarEnderecoRodape,
              },
            ].map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-3 rounded-lg border border-border"
              >
                <p className="text-sm font-medium">{item.label}</p>
                <Switch
                  checked={item.value}
                  onCheckedChange={item.setter}
                  data-ocid={`wl.${item.id}.switch`}
                />
              </div>
            ))}
            <div className="p-4 rounded-xl bg-muted/20 border border-border">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                Preview do Rodapé de Relatório
              </p>
              <div className="bg-white border border-border rounded-lg p-6">
                <div className="flex items-center justify-between border-b border-gray-200 pb-4 mb-4">
                  {mostrarLogo && logoRelatorio ? (
                    <img
                      src={logoRelatorio}
                      alt="Logo"
                      className="h-10 object-contain"
                    />
                  ) : (
                    <div
                      className="font-bold text-lg"
                      style={{ color: corPrimaria.hex }}
                    >
                      {nomeEscritorio}
                    </div>
                  )}
                  <div className="text-right text-xs text-gray-500">
                    <div>Relatório Contábil</div>
                    <div>Abril/2026</div>
                  </div>
                </div>
                <div className="h-16 bg-gray-50 rounded border border-dashed border-gray-300 flex items-center justify-center text-gray-400 text-xs">
                  Conteúdo do relatório aqui...
                </div>
                <div className="border-t border-gray-200 mt-4 pt-3 text-xs text-gray-500 text-center">
                  {rodape}
                  {mostrarEnderecoRodape && (
                    <span className="ml-2">| Rua Exemplo, 123 — Cidade/UF</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Preview */}
        <TabsContent value="preview" className="space-y-5 pt-4">
          <div className="border border-border rounded-xl p-5 shadow-sm bg-card space-y-4">
            <h3 className="font-semibold">Preview da Interface</h3>
            <div className="border border-border rounded-xl overflow-hidden">
              {/* Mini sidebar */}
              <div className="flex h-64">
                <div
                  className="w-40 flex flex-col p-3 space-y-2"
                  style={{
                    background: darkSidebar ? "#1e293b" : corPrimaria.hex,
                    borderRadius: borderRadius[0],
                  }}
                >
                  {logoPreview ? (
                    <img
                      src={logoPreview}
                      alt="Logo"
                      className="h-8 object-contain mb-2"
                    />
                  ) : (
                    <div
                      className="text-white font-bold text-sm mb-2"
                      style={{ fontFamily: fonte }}
                    >
                      {nomeEscritorio}
                    </div>
                  )}
                  {["Dashboard", "Clientes", "Fiscal", "Relatórios"].map(
                    (item) => (
                      <div
                        key={item}
                        className="text-white/70 text-xs py-1 px-2 rounded cursor-pointer hover:bg-white/10"
                      >
                        {item}
                      </div>
                    ),
                  )}
                </div>
                <div className="flex-1 bg-white p-4">
                  <div
                    className="h-8 rounded mb-3"
                    style={{
                      background: corPrimaria.hex,
                      borderRadius: borderRadius[0],
                      width: "60%",
                      opacity: 0.15,
                    }}
                  />
                  <div className="grid grid-cols-3 gap-2">
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className="border border-gray-200 rounded p-3"
                        style={{ borderRadius: borderRadius[0] }}
                      >
                        <div
                          className="h-4 rounded mb-1"
                          style={{
                            background:
                              i === 1 ? corPrimaria.hex : corSecundaria.hex,
                            opacity: 0.3,
                          }}
                        />
                        <div className="h-2 bg-gray-100 rounded" />
                      </div>
                    ))}
                  </div>
                  <div
                    className="mt-3 text-xs font-semibold"
                    style={{ color: corPrimaria.hex, fontFamily: fonte }}
                  >
                    {nomeEscritorio}
                  </div>
                  {slogan && (
                    <div
                      className="text-xs text-gray-500"
                      style={{ fontFamily: fonte }}
                    >
                      {slogan}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
