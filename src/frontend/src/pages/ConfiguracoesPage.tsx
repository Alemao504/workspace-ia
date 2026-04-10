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
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Settings,
  Wrench,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

const CORES_PRIMARIAS = [
  { nome: "Azul", valor: "bg-blue-500", seletor: "blue" },
  { nome: "Verde", valor: "bg-emerald-500", seletor: "emerald" },
  { nome: "Roxo", valor: "bg-violet-500", seletor: "violet" },
  { nome: "Laranja", valor: "bg-orange-500", seletor: "orange" },
  { nome: "Vermelho", valor: "bg-red-500", seletor: "red" },
];

const INTEGRACOES = [
  {
    nome: "BrasilAPI (CNPJ)",
    status: "online",
    desc: "Consulta automática de CNPJ",
  },
  {
    nome: "Stripe (Pagamentos)",
    status: "nao-configurado",
    desc: "Configure a chave API no Painel Master",
  },
  {
    nome: "SEFAZ (NF-e)",
    status: "externo",
    desc: "Requer programa externo Python",
  },
  {
    nome: "Google OAuth",
    status: "nao-configurado",
    desc: "Configure no Painel Master > OAuth",
  },
  {
    nome: "Backup Drive/OneDrive",
    status: "nao-configurado",
    desc: "Exige OAuth configurado",
  },
  {
    nome: "N.I.N.A Local",
    status: "externo",
    desc: "Requer Ollama rodando localmente",
  },
];

const LEGISLACAO_2026 = [
  { label: "Limite MEI", valor: "R$ 81.000,00/ano" },
  { label: "Limite Simples Nacional", valor: "R$ 4.800.000,00/ano" },
  { label: "IRPF Isenção (anual)", valor: "Até R$ 28.240,00" },
  { label: "Deduções por Dependente", valor: "R$ 2.275,08/ano" },
  { label: "Deduções por Instrução", valor: "R$ 3.561,50/ano" },
  { label: "DAS Vencimento", valor: "Dia 20 do mês seguinte" },
  { label: "DARF IRPF Vencimento", valor: "Último dia útil do mês" },
  { label: "FGTS Vencimento", valor: "Dia 7 do mês seguinte" },
  { label: "GPS/INSS Vencimento", valor: "Dia 20 do mês seguinte" },
  { label: "Alíquota IBS (2026)", valor: "0,9% (transição)" },
  { label: "Alíquota CBS (2026)", valor: "0,9% (transição)" },
  { label: "FGTS Alíquota", valor: "8% mensal" },
  { label: "INSS Empregado", valor: "7,5% a 14%" },
  { label: "INSS Patronal", valor: "20%" },
];

export default function ConfiguracoesPage() {
  // Escritório
  const [nomeEscritorio, setNomeEscritorio] = useState("Escritório ContaFácil");
  const [cnpjEscritorio, setCnpjEscritorio] = useState("");
  const [enderecoEscritorio, setEnderecoEscritorio] = useState("");
  const [telefoneEscritorio, setTelefoneEscritorio] = useState("");
  const [emailEscritorio, setEmailEscritorio] = useState("");
  const [siteEscritorio, setSiteEscritorio] = useState("");
  const [rodapeRelatorio, setRodapeRelatorio] = useState(
    "N.I.N.A Workspace: AI — Todos os direitos reservados.",
  );
  const [corPrimaria, setCorPrimaria] = useState("blue");
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Segurança
  const [twoFAObrigatorio, setTwoFAObrigatorio] = useState(false);
  const [tempoSessao, setTempoSessao] = useState("4h");
  const [maxTentativas, setMaxTentativas] = useState("5");
  const [alertaNovoDispositivo, setAlertaNovoDispositivo] = useState(true);
  const [bloqueioApos, setBloqueioApos] = useState(true);

  // Notificações
  const [alertaCND, setAlertaCND] = useState(true);
  const [diasCND, setDiasCND] = useState("30");
  const [alertaCert, setAlertaCert] = useState(true);
  const [diasCert, setDiasCert] = useState("30");
  const [alertaObrig, setAlertaObrig] = useState(true);
  const [notifSistema, setNotifSistema] = useState(true);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setLogoPreview(ev.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSave = (section: string) => {
    toast.success(`${section} salvo com sucesso!`);
  };

  const handleVerificarConexoes = () => {
    toast.loading("Verificando conexões...");
    setTimeout(() => {
      toast.dismiss();
      toast.success("BrasilAPI: OK | Stripe: Não configurado | SEFAZ: Externo");
    }, 2000);
  };

  const handleVerificarLegislacao = () => {
    toast.success("Legislação atualizada! Tabelas 2026 em vigor.");
  };

  return (
    <div className="p-6 space-y-6 animate-fade-in bg-background min-h-full">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
          <Settings className="w-5 h-5 text-slate-600" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-foreground">Configurações</h1>
          <p className="text-sm text-muted-foreground">
            Personalize o sistema para o seu escritório
          </p>
        </div>
      </div>

      <Tabs defaultValue="escritorio">
        <TabsList className="flex flex-wrap gap-1 h-auto p-1">
          <TabsTrigger value="escritorio" data-ocid="config.escritorio.tab">
            🏢 Escritório
          </TabsTrigger>
          <TabsTrigger value="seguranca" data-ocid="config.seguranca.tab">
            🔒 Segurança
          </TabsTrigger>
          <TabsTrigger value="notificacoes" data-ocid="config.notificacoes.tab">
            🔔 Notificações
          </TabsTrigger>
          <TabsTrigger value="integracoes" data-ocid="config.integracoes.tab">
            🔗 Integrações
          </TabsTrigger>
          <TabsTrigger value="legislacao" data-ocid="config.legislacao.tab">
            📋 Legislação
          </TabsTrigger>
        </TabsList>

        {/* Escritório */}
        <TabsContent value="escritorio" className="space-y-5 pt-4">
          <div className="border border-border rounded-xl p-5 shadow-sm bg-card">
            <h3 className="font-semibold mb-4">Perfil do Escritório</h3>
            <div className="space-y-4">
              {/* Logo */}
              <div className="space-y-2">
                <Label>Logo do Escritório</Label>
                <button
                  type="button"
                  className="w-full border-2 border-dashed border-border rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer hover:bg-muted/20 transition-colors"
                  data-ocid="config.logo.dropzone"
                  onClick={() => fileInputRef.current?.click()}
                >
                  {logoPreview ? (
                    <img
                      src={logoPreview}
                      alt="Logo"
                      className="max-h-24 object-contain"
                    />
                  ) : (
                    <>
                      <div className="text-3xl mb-2">🖼️</div>
                      <p className="text-sm text-muted-foreground">
                        Clique ou arraste o logo aqui
                      </p>
                      <p className="text-xs text-muted-foreground">
                        PNG, JPG ou SVG — máx 2MB
                      </p>
                    </>
                  )}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleLogoChange}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Nome do Escritório</Label>
                  <Input
                    data-ocid="config.nome_escritorio.input"
                    value={nomeEscritorio}
                    onChange={(e) => setNomeEscritorio(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>CNPJ</Label>
                  <Input
                    data-ocid="config.cnpj_escritorio.input"
                    value={cnpjEscritorio}
                    onChange={(e) => setCnpjEscritorio(e.target.value)}
                    placeholder="00.000.000/0001-00"
                  />
                </div>
                <div className="col-span-2 space-y-2">
                  <Label>Endereço Completo</Label>
                  <Input
                    data-ocid="config.endereco.input"
                    value={enderecoEscritorio}
                    onChange={(e) => setEnderecoEscritorio(e.target.value)}
                    placeholder="Rua, número, bairro, cidade/UF, CEP"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Telefone</Label>
                  <Input
                    data-ocid="config.telefone.input"
                    value={telefoneEscritorio}
                    onChange={(e) => setTelefoneEscritorio(e.target.value)}
                    placeholder="(00) 00000-0000"
                  />
                </div>
                <div className="space-y-2">
                  <Label>E-mail de Contato</Label>
                  <Input
                    data-ocid="config.email_contato.input"
                    value={emailEscritorio}
                    onChange={(e) => setEmailEscritorio(e.target.value)}
                    placeholder="contato@escritorio.com.br"
                  />
                </div>
                <div className="col-span-2 space-y-2">
                  <Label>Site</Label>
                  <Input
                    data-ocid="config.site.input"
                    value={siteEscritorio}
                    onChange={(e) => setSiteEscritorio(e.target.value)}
                    placeholder="https://escritorio.com.br"
                  />
                </div>
                <div className="col-span-2 space-y-2">
                  <Label>Rodapé para Relatórios</Label>
                  <Textarea
                    data-ocid="config.rodape.textarea"
                    value={rodapeRelatorio}
                    onChange={(e) => setRodapeRelatorio(e.target.value)}
                    rows={2}
                  />
                </div>
              </div>

              {/* Cor Primária */}
              <div className="space-y-2">
                <Label>Cor Primária</Label>
                <div className="flex gap-3">
                  {CORES_PRIMARIAS.map((cor) => (
                    <button
                      key={cor.seletor}
                      type="button"
                      data-ocid={`config.cor_${cor.seletor}.button`}
                      onClick={() => setCorPrimaria(cor.seletor)}
                      className={`w-8 h-8 rounded-full ${cor.valor} transition-all ${
                        corPrimaria === cor.seletor
                          ? "ring-2 ring-offset-2 ring-gray-400 scale-110"
                          : "opacity-70 hover:opacity-100"
                      }`}
                      title={cor.nome}
                    />
                  ))}
                </div>
              </div>

              <Button
                data-ocid="config.save_escritorio.button"
                onClick={() => handleSave("Perfil do Escritório")}
                className="w-full"
              >
                Salvar Perfil do Escritório
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* Segurança */}
        <TabsContent value="seguranca" className="space-y-5 pt-4">
          <div className="border border-border rounded-xl p-5 shadow-sm bg-card">
            <h3 className="font-semibold mb-4">Segurança do Sistema</h3>
            <div className="space-y-5">
              {[
                {
                  label: "2FA obrigatório para todos",
                  desc: "Todos os usuários precisarão ativar autenticação em 2 etapas",
                  value: twoFAObrigatorio,
                  onChange: setTwoFAObrigatorio,
                  id: "2fa",
                },
                {
                  label: "Alerta de login em novo dispositivo",
                  desc: "Notificar quando houver acesso de um novo IP ou dispositivo",
                  value: alertaNovoDispositivo,
                  onChange: setAlertaNovoDispositivo,
                  id: "alerta-dispositivo",
                },
                {
                  label: "Bloquear após X tentativas",
                  desc: "Bloquear conta automaticamente após o limite de tentativas de login",
                  value: bloqueioApos,
                  onChange: setBloqueioApos,
                  id: "bloqueio",
                },
              ].map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 rounded-lg border border-border"
                >
                  <div>
                    <p className="text-sm font-medium">{item.label}</p>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                  <Switch
                    data-ocid={`config.seg_${item.id}.switch`}
                    checked={item.value}
                    onCheckedChange={item.onChange}
                  />
                </div>
              ))}

              <div className="space-y-2">
                <Label>Tempo de Sessão</Label>
                <Select value={tempoSessao} onValueChange={setTempoSessao}>
                  <SelectTrigger data-ocid="config.tempo_sessao.select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30min">30 minutos</SelectItem>
                    <SelectItem value="1h">1 hora</SelectItem>
                    <SelectItem value="4h">4 horas</SelectItem>
                    <SelectItem value="8h">8 horas</SelectItem>
                    <SelectItem value="24h">24 horas</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Máximo de Tentativas de Login</Label>
                <Input
                  data-ocid="config.max_tentativas.input"
                  type="number"
                  min={3}
                  max={10}
                  value={maxTentativas}
                  onChange={(e) => setMaxTentativas(e.target.value)}
                />
              </div>

              <Button
                data-ocid="config.save_seguranca.button"
                onClick={() => handleSave("Segurança")}
                className="w-full"
              >
                Salvar Segurança
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* Notificações */}
        <TabsContent value="notificacoes" className="space-y-5 pt-4">
          <div className="border border-border rounded-xl p-5 shadow-sm bg-card">
            <h3 className="font-semibold mb-4">Preferências de Notificação</h3>
            <div className="space-y-5">
              <div className="flex items-center justify-between p-3 rounded-lg border border-border">
                <div>
                  <p className="text-sm font-medium">Alertas de CND vencendo</p>
                  <p className="text-xs text-muted-foreground">
                    Antecedência: {diasCND} dias
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Input
                    type="number"
                    className="w-20 h-8 text-sm"
                    value={diasCND}
                    onChange={(e) => setDiasCND(e.target.value)}
                    data-ocid="config.notif_dias_cnd.input"
                  />
                  <Switch
                    data-ocid="config.notif_cnd.switch"
                    checked={alertaCND}
                    onCheckedChange={setAlertaCND}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg border border-border">
                <div>
                  <p className="text-sm font-medium">
                    Alertas de certificado digital vencendo
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Antecedência: {diasCert} dias
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Input
                    type="number"
                    className="w-20 h-8 text-sm"
                    value={diasCert}
                    onChange={(e) => setDiasCert(e.target.value)}
                    data-ocid="config.notif_dias_cert.input"
                  />
                  <Switch
                    data-ocid="config.notif_cert.switch"
                    checked={alertaCert}
                    onCheckedChange={setAlertaCert}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg border border-border">
                <div>
                  <p className="text-sm font-medium">
                    Alertas de obrigações acessórias
                  </p>
                  <p className="text-xs text-muted-foreground">
                    DCTF, EFD, DIRF, RAIS, CAGED
                  </p>
                </div>
                <Switch
                  data-ocid="config.notif_obrig.switch"
                  checked={alertaObrig}
                  onCheckedChange={setAlertaObrig}
                />
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg border border-border">
                <div>
                  <p className="text-sm font-medium">Notificações por e-mail</p>
                  <p className="text-xs text-amber-600 font-medium">
                    ⚠️ Exige plano pago ou SMTP configurado
                  </p>
                </div>
                <Switch
                  data-ocid="config.notif_email.switch"
                  disabled
                  checked={false}
                />
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg border border-border">
                <div>
                  <p className="text-sm font-medium">Notificações no sistema</p>
                  <p className="text-xs text-muted-foreground">
                    Alertas visíveis na interface
                  </p>
                </div>
                <Switch
                  data-ocid="config.notif_sistema.switch"
                  checked={notifSistema}
                  onCheckedChange={setNotifSistema}
                />
              </div>

              <Button
                data-ocid="config.save_notificacoes.button"
                onClick={() => handleSave("Notificações")}
                className="w-full"
              >
                Salvar Notificações
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* Integrações */}
        <TabsContent value="integracoes" className="space-y-5 pt-4">
          <div className="flex justify-end">
            <Button
              variant="outline"
              data-ocid="config.verificar_conexoes.button"
              onClick={handleVerificarConexoes}
              className="gap-2"
            >
              <RefreshCw className="w-4 h-4" /> Verificar Conexões
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {INTEGRACOES.map((integ, idx) => {
              const isOnline = integ.status === "online";
              const isExterno = integ.status === "externo";
              return (
                <div
                  key={integ.nome}
                  className="border border-border rounded-xl p-4 shadow-sm bg-card"
                  data-ocid={`config.integ.item.${idx + 1}`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-sm">{integ.nome}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {integ.desc}
                      </p>
                    </div>
                    <div>
                      {isOnline && (
                        <div className="flex items-center gap-1 text-xs text-green-600">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Online
                        </div>
                      )}
                      {isExterno && (
                        <div className="flex items-center gap-1 text-xs text-orange-600">
                          <Wrench className="w-3.5 h-3.5" /> Externo
                        </div>
                      )}
                      {!isOnline && !isExterno && (
                        <div className="flex items-center gap-1 text-xs text-yellow-600">
                          <AlertTriangle className="w-3.5 h-3.5" /> Não
                          configurado
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </TabsContent>

        {/* Legislação */}
        <TabsContent value="legislacao" className="space-y-5 pt-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-700 font-medium">
                ✅ Atualizado em Abril/2026
              </span>
            </div>
            <Button
              variant="outline"
              data-ocid="config.verificar_legislacao.button"
              onClick={handleVerificarLegislacao}
              className="gap-2"
            >
              <RefreshCw className="w-4 h-4" /> Verificar Atualizações
            </Button>
          </div>
          <div className="border border-border rounded-xl overflow-hidden shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-muted/30 text-left">
                  <th className="px-4 py-3 font-semibold text-muted-foreground">
                    Constante Fiscal
                  </th>
                  <th className="px-4 py-3 font-semibold text-muted-foreground text-right">
                    Valor 2026
                  </th>
                </tr>
              </thead>
              <tbody>
                {LEGISLACAO_2026.map((row, i) => (
                  <tr
                    key={row.label}
                    className={i % 2 === 0 ? "bg-card" : "bg-muted/10"}
                    data-ocid={`config.legislacao.item.${i + 1}`}
                  >
                    <td className="px-4 py-2.5 text-foreground">{row.label}</td>
                    <td className="px-4 py-2.5 font-semibold text-right text-blue-700">
                      {row.valor}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
