import { Input } from "@/components/ui/input";
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  HelpCircle,
  Lightbulb,
  MessageSquare,
  Search,
  Video,
} from "lucide-react";
import { useState } from "react";

type FAQ = {
  pergunta: string;
  resposta: string;
  categoria: string;
};

const FAQS: FAQ[] = [
  {
    pergunta: "Como faço para calcular o DAS do Simples Nacional?",
    resposta:
      "Acesse Fiscal → Simples Nacional, selecione o cliente, informe a receita bruta do mês e clique em 'Calcular DAS'. O sistema calcula automaticamente usando as tabelas 2026. Para emitir em lote, use a aba 'Processamento em Lote' e selecione vários clientes.",
    categoria: "Fiscal",
  },
  {
    pergunta: "Como importar uma NF-e (XML) para o sistema?",
    resposta:
      "Acesse Fiscal → Notas Fiscais. Clique na área de dropzone ou em 'Selecionar XML'. O sistema aceita arquivos .xml de NF-e, CT-e e MDF-e. Após o upload, o parsing é automático e aparece o semáforo SEFAZ indicando o status.",
    categoria: "Fiscal",
  },
  {
    pergunta: "Como cadastrar um novo cliente com CNPJ?",
    resposta:
      "Acesse Clientes, clique em 'Novo Cliente'. Digite o CNPJ e clique em 'Consultar CNPJ' — o sistema buscará automaticamente os dados via BrasilAPI (razão social, endereço, atividade). Complete as informações adicionais e salve.",
    categoria: "Clientes",
  },
  {
    pergunta: "O que é a IA e como usar?",
    resposta:
      "A IA do WORKSPACE é o assistente integrado ao sistema. Ela pode preparar tarefas semi-automaticamente para sua aprovação, processar lotes de clientes por ordem alfabética, e aprender com suas correções. Use os módulos em IA: Status ao Vivo, Semi-Automático, Comandos de Voz e Aprendizado.",
    categoria: "IA",
  },
  {
    pergunta: "Como fazer o backup dos dados do meu escritório?",
    resposta:
      "Acesse Sistema → Backup. Você pode configurar backup automático (por ação importante) ou fazer manualmente. Formatos disponíveis: exportação .zip local, Google Drive ou OneDrive (requer OAuth configurado). Para Google Drive/OneDrive, siga a configuração em Painel Master → Configurações Globais.",
    categoria: "Backup",
  },
  {
    pergunta: "Como gerar o arquivo SPED ECD ou ECF?",
    resposta:
      "Acesse Contabilidade → SPED. Selecione o cliente, o tipo (ECD/ECF/EFD), o período competência e clique em 'Gerar Arquivo'. O sistema monta os blocos do arquivo .txt conforme layout da Receita Federal e disponibiliza para download. A transmissão real exige programa externo (Python/SignaTrust).",
    categoria: "Contabilidade",
  },
  {
    pergunta: "Como configurar o Pix para receber mensalidades?",
    resposta:
      "Acesse Portal & Pagamentos → QR Code Pix. Configure sua chave Pix (CPF, CNPJ, e-mail ou aleatória), nome do beneficiário e banco. O sistema gera o QR Code automaticamente. Para integração com gateway de pagamento real, acesse Painel Master → Configurações Globais → Pix.",
    categoria: "Pagamentos",
  },
  {
    pergunta: "Como calcular o IRPF 2026?",
    resposta:
      "Acesse Fiscal → IRPF. Selecione o cliente, informe os rendimentos tributáveis, deduções (dependentes, instrução, saúde, previdência) e o sistema aplica a tabela progressiva 2026 automaticamente. O resultado mostra imposto devido, alíquota efetiva e comparativo com declaração anterior.",
    categoria: "Fiscal",
  },
  {
    pergunta: "O que é o 2FA e como funciona no sistema?",
    resposta:
      "O 2FA (autenticação de dois fatores) é uma camada extra de segurança. Após o login com e-mail e senha, o sistema envia um código de 6 dígitos por e-mail (ou exibe na tela em modo de teste). Você tem 60 segundos para informar o código. O Super Admin entra sem 2FA.",
    categoria: "Segurança",
  },
  {
    pergunta: "Como acessar o Painel Master (desenvolvedor)?",
    resposta:
      "O Painel Master é acessível pelo menu lateral, grupo 'Painel Master'. Ele requer credenciais de Super Admin. O Super Admin entra via tela de login → 'Acesso Super Admin', usando e-mail superadmin@contafacil.com.br e senha SuperAdmin2026!. Dentro do painel você encontra dashboard global, logs, kill-switch, hardware ID, suporte remoto e mais.",
    categoria: "Sistema",
  },
  {
    pergunta: "Como gerar o relatório de folha de pagamento?",
    resposta:
      "Acesse Contabilidade → Folha de Pagamento. Selecione o cliente e o período. Configure os funcionários com salário base, benefícios e horas extras. Clique em 'Processar Folha' para calcular INSS, IRRF, FGTS, férias e 13º automaticamente. O relatório pode ser exportado em PDF.",
    categoria: "Folha",
  },
  {
    pergunta: "Como usar o editor de PDF integrado?",
    resposta:
      "Acesse Documentos → Editor de PDF. Clique em 'Novo Documento' ou abra um PDF existente da sua pasta. Você pode adicionar texto, anotações, extrair páginas, imprimir ou exportar. O histórico de versões fica salvo automaticamente para cada documento.",
    categoria: "Documentos",
  },
];

const CATEGORIAS = [
  "Todas",
  "Fiscal",
  "Clientes",
  "Contabilidade",
  "IA",
  "Backup",
  "Pagamentos",
  "Documentos",
  "Segurança",
  "Folha",
  "Sistema",
];

const TUTORIAIS = [
  {
    titulo: "Primeiros Passos — Login e Dashboard",
    duracao: "3 min",
    tipo: "video",
  },
  {
    titulo: "Cadastrando Clientes com CNPJ Real",
    duracao: "5 min",
    tipo: "video",
  },
  {
    titulo: "Calculando DAS — Simples Nacional",
    duracao: "7 min",
    tipo: "video",
  },
  { titulo: "Importando NF-e e CT-e XML", duracao: "4 min", tipo: "video" },
  { titulo: "Gerando SPED ECD e ECF", duracao: "8 min", tipo: "artigo" },
  {
    titulo: "Usando a IA para automação",
    duracao: "6 min",
    tipo: "video",
  },
  { titulo: "Configurando o Painel Master", duracao: "10 min", tipo: "artigo" },
  { titulo: "Backup e restauração de dados", duracao: "4 min", tipo: "artigo" },
];

export default function AjudaPage() {
  const [busca, setBusca] = useState("");
  const [catAtiva, setCatAtiva] = useState("Todas");
  const [faqAberta, setFaqAberta] = useState<string | null>(null);
  const [abaAtiva, setAbaAtiva] = useState<"faq" | "tutoriais" | "suporte">(
    "faq",
  );

  const faqs = FAQS.filter((f) => {
    const matchCat = catAtiva === "Todas" || f.categoria === catAtiva;
    const matchBusca =
      busca === "" ||
      f.pergunta.toLowerCase().includes(busca.toLowerCase()) ||
      f.resposta.toLowerCase().includes(busca.toLowerCase());
    return matchCat && matchBusca;
  });

  return (
    <div className="p-6 space-y-6 animate-fade-in bg-background min-h-full">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-sky-100 flex items-center justify-center">
          <HelpCircle className="w-5 h-5 text-sky-600" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-foreground">
            Ajuda e Documentação
          </h1>
          <p className="text-sm text-muted-foreground">
            Guias, tutoriais e perguntas frequentes do WORKSPACE IA
          </p>
        </div>
      </div>

      {/* Busca */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <Input
          className="pl-12 h-12 text-base"
          placeholder="Buscar na documentação..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          data-ocid="ajuda.busca.input"
        />
      </div>

      {/* Abas */}
      <div className="flex gap-2 border-b border-border">
        {(["faq", "tutoriais", "suporte"] as const).map((aba) => {
          const labels = {
            faq: "Perguntas Frequentes",
            tutoriais: "Tutoriais",
            suporte: "Suporte",
          };
          return (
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
              {labels[aba]}
            </button>
          );
        })}
      </div>

      {abaAtiva === "faq" && (
        <>
          {/* Categorias */}
          <div className="flex flex-wrap gap-2">
            {CATEGORIAS.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                  catAtiva === cat
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
                onClick={() => setCatAtiva(cat)}
                data-ocid={`ajuda.cat_${cat.toLowerCase()}.button`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* FAQs */}
          <div className="space-y-2">
            {faqs.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <BookOpen className="w-10 h-10 mx-auto mb-3 opacity-40" />
                <p>Nenhum resultado encontrado.</p>
              </div>
            )}
            {faqs.map((faq, idx) => (
              <div
                key={faq.pergunta}
                className="border border-border rounded-xl overflow-hidden"
                data-ocid={`ajuda.faq.${idx + 1}`}
              >
                <button
                  type="button"
                  className="w-full flex items-center justify-between p-4 text-left hover:bg-muted/20 transition-colors"
                  onClick={() =>
                    setFaqAberta(
                      faqAberta === faq.pergunta ? null : faq.pergunta,
                    )
                  }
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 flex-shrink-0">
                      {faq.categoria}
                    </span>
                    <span className="text-sm font-medium">{faq.pergunta}</span>
                  </div>
                  {faqAberta === faq.pergunta ? (
                    <ChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  )}
                </button>
                {faqAberta === faq.pergunta && (
                  <div className="px-5 pb-4 text-sm text-muted-foreground leading-relaxed border-t border-border pt-3">
                    {faq.resposta}
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {abaAtiva === "tutoriais" && (
        <div className="grid grid-cols-2 gap-4">
          {TUTORIAIS.map((t, i) => (
            <div
              key={t.titulo}
              className="border border-border rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
              data-ocid={`ajuda.tutorial.${i + 1}`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    t.tipo === "video" ? "bg-red-100" : "bg-blue-100"
                  }`}
                >
                  {t.tipo === "video" ? (
                    <Video className="w-4 h-4 text-red-600" />
                  ) : (
                    <BookOpen className="w-4 h-4 text-blue-600" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium leading-tight">
                    {t.titulo}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-muted-foreground">
                      {t.duracao}
                    </span>
                    <span className="text-xs px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                      {t.tipo === "video" ? "Vídeo" : "Artigo"}
                    </span>
                  </div>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
              </div>
            </div>
          ))}
        </div>
      )}

      {abaAtiva === "suporte" && (
        <div className="grid grid-cols-3 gap-5">
          {[
            {
              icon: <MessageSquare className="w-6 h-6 text-blue-600" />,
              bg: "bg-blue-100",
              titulo: "Chat de Suporte",
              desc: "Fale com a equipe N.I.N.A em tempo real. Disponível de segunda a sábado, das 8h às 18h.",
              cta: "Abrir Chat",
            },
            {
              icon: <Lightbulb className="w-6 h-6 text-amber-600" />,
              bg: "bg-amber-100",
              titulo: "Sugestões e Feedback",
              desc: "Sugira novas funcionalidades, reporte bugs ou envie feedback sobre o sistema.",
              cta: "Enviar Feedback",
            },
            {
              icon: <HelpCircle className="w-6 h-6 text-violet-600" />,
              bg: "bg-violet-100",
              titulo: "Suporte Remoto",
              desc: "Solicite acesso remoto para que a equipe de suporte veja e resolva problemas na sua tela.",
              cta: "Solicitar Acesso",
            },
          ].map((card, i) => (
            <div
              key={card.titulo}
              className="border border-border rounded-xl p-5 shadow-sm"
              data-ocid={`ajuda.suporte.card.${i + 1}`}
            >
              <div
                className={`w-12 h-12 rounded-xl ${card.bg} flex items-center justify-center mb-4`}
              >
                {card.icon}
              </div>
              <h3 className="font-semibold text-base mb-2">{card.titulo}</h3>
              <p className="text-sm text-muted-foreground mb-4">{card.desc}</p>
              <button
                type="button"
                className="w-full py-2 px-4 rounded-lg text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                data-ocid={`ajuda.suporte.cta.${i + 1}`}
              >
                {card.cta}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
