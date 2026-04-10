import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Nat "mo:core/Nat";
import Nat8 "mo:core/Nat8";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Text "mo:core/Text";

import AccessControl "mo:caffeineai-authorization/access-control";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import MixinObjectStorage "mo:caffeineai-object-storage/Mixin";

actor {
  // Authorization
  // Installing canister sets caller as controller.
  let accessControlState = AccessControl.initState();

  include MixinAuthorization(accessControlState);
  // Storage
  include MixinObjectStorage();

  // Verified Brazilian National Identification Number - CPF (Cadastro de Pessoa Física)
  module CPF {
    type Digit = Nat8; // Must be in [{0}..{9}]
    public type Verified = Text; // Must contain exactly 11 digits as verified above
    public func from(digits : [Digit]) : Verified {
      assert (digits.size() == 11);
      let digitText = digits.values().map(func(digit) { digit.toText() });
      digitText.join("") : Verified;
    };
  };

  // Verified Brazilian National Company Identification Number - CGC (Cadastro Geral de Contribuintes)
  module CNPJ {
    type Digit = Nat8; // Must be in [{0}..{9}]
    public type Verified = Text; // Must contain exactly 14 digits as verified above
    public func from(digits : [Digit]) : Verified {
      assert (digits.size() == 14);
      let digitText = digits.values().map(func(digit) { digit.toText() });
      digitText.join("") : Verified;
    };
  };

  public type Id = Nat;

  public type Cliente = {
    id : Id;
    razaoSocial : Text;
    cpfCnpj : {
      #cpf : CPF.Verified;
      #cnpj : CNPJ.Verified;
    };
    tipoPessoa : TipoPessoa;
    regimeTributario : RegimeTributario;
    email : Text;
    telefone : Text;
    endereco : Text;
    status : StatusCliente;
    saudeFinanceira : SaudeFinanceira;
    faturamentoMesAtual : Nat;
    faturamentoAnoAtual : Nat;
    limiteAnualRegime : Nat;
    ultimaAcao : Time.Time;
    dataCreatedAt : Time.Time;
  };

  module Cliente {
    public func compare(cliente1 : Cliente, cliente2 : Cliente) : Order.Order {
      Nat.compare(cliente1.id, cliente2.id);
    };
  };

  public type TipoPessoa = {
    #pf;
    #pj;
  };

  public type RegimeTributario = {
    #simplesNacional;
    #lucroPresumido;
    #lucroReal;
    #mei;
    #irpf;
  };

  public type StatusCliente = {
    #aguardandoDocumentos;
    #prontoParaProcessar;
    #finalizado;
    #emProcessamento;
  };

  public type SaudeFinanceira = {
    #regular;
    #alerta;
    #critico;
  };

  public type NotaFiscal = {
    id : Id;
    clienteId : Id;
    numero : Text;
    valor : Nat;
    dataEmissao : Time.Time;
    dataVencimento : ?Time.Time;
    status : StatusNotaFiscal;
    descricao : Text;
    tipoNota : TipoNota;
    cnpjPrestador : Text;
    cnpjTomador : Text;
  };

  module NotaFiscal {
    public func compare(notaFiscal1 : NotaFiscal, notaFiscal2 : NotaFiscal) : Order.Order {
      Nat.compare(notaFiscal1.id, notaFiscal2.id);
    };
  };

  public type StatusNotaFiscal = {
    #autorizada;
    #pendente;
    #rejeitada;
    #cancelada;
    #atrasada;
  };

  public type TipoNota = {
    #nfe;
    #nfse;
    #cte;
  };

  public type ObrigacaoFiscal = {
    id : Id;
    clienteId : Id;
    tipo : TipoObrigacao;
    competencia : Text;
    dataVencimento : Time.Time;
    valor : Nat;
    status : StatusObrigacaoFiscal;
    codigoPagamento : ?Text;
  };

  module ObrigacaoFiscal {
    public func compare(obrigacao1 : ObrigacaoFiscal, obrigacao2 : ObrigacaoFiscal) : Order.Order {
      Nat.compare(obrigacao1.id, obrigacao2.id);
    };
  };

  public type TipoObrigacao = {
    #das;
    #darf;
    #fgts;
    #inss;
    #irpj;
    #csll;
    #pis;
    #cofins;
    #iss;
    #gps;
    #sefip;
    #esocial;
    #ibs;
    #cbs;
  };

  public type StatusObrigacaoFiscal = {
    #pendente;
    #paga;
    #atrasada;
    #processando;
  };

  public type Alerta = {
    id : Id;
    clienteId : Id;
    tipo : TipoAlerta;
    titulo : Text;
    descricao : Text;
    severity : Severity;
    resolvido : Bool;
    createdAt : Time.Time;
  };

  module Alerta {
    public func compare(alerta1 : Alerta, alerta2 : Alerta) : Order.Order {
      Nat.compare(alerta1.id, alerta2.id);
    };
  };

  public type TipoAlerta = {
    #notaAtrasada;
    #impostoVencido;
    #documentoFaltante;
    #limiteProximo;
    #reformaTributaria;
    #erroProcessamento;
  };

  public type Severity = {
    #critico;
    #aviso;
    #info;
  };

  public type ProcessamentoCNPJ = {
    cnpj : Text;
    dadosReceita : Text;
    validadoEm : Time.Time;
  };

  public type UserProfile = {
    name : Text;
    email : Text;
    role : Text;
  };

  var nextId = 1;

  let clientes = Map.empty<Id, Cliente>();
  let notasFiscais = Map.empty<Id, NotaFiscal>();
  let obrigacoesFiscais = Map.empty<Id, ObrigacaoFiscal>();
  let alertas = Map.empty<Id, Alerta>();
  let processamentosCNPJ = Map.empty<Text, ProcessamentoCNPJ>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Cliente Management
  public shared ({ caller }) func criarCliente(clienteInput : ClienteInput) : async Id {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can create clients");
    };
    let id = nextId;
    nextId += 1;
    let cliente : Cliente = {
      clienteInput with
      id;
      faturamentoMesAtual = 0;
      faturamentoAnoAtual = 0;
      limiteAnualRegime = switch (clienteInput.regimeTributario) {
        case (#mei) { 81_000_000 };
        case (#simplesNacional) { 4_800_000_000 };
        case (_) { 0 };
      };
      ultimaAcao = Time.now();
      dataCreatedAt = Time.now();
    };
    clientes.add(id, cliente);
    id;
  };

  public type ClienteInput = {
    razaoSocial : Text;
    cpfCnpj : {
      #cpf : CPF.Verified;
      #cnpj : CNPJ.Verified;
    };
    tipoPessoa : TipoPessoa;
    regimeTributario : RegimeTributario;
    email : Text;
    telefone : Text;
    endereco : Text;
    status : StatusCliente;
    saudeFinanceira : SaudeFinanceira;
  };

  public shared ({ caller }) func atualizarCliente(id : Id, cliente : Cliente) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update clients");
    };
    if (not clientes.containsKey(id)) {
      Runtime.trap("Cliente não encontrado");
    };
    clientes.add(id, cliente);
  };

  public query ({ caller }) func buscarClientePorId(id : Id) : async ?Cliente {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view clients");
    };
    clientes.get(id);
  };

  public query ({ caller }) func listarClientes() : async [Cliente] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can list clients");
    };
    clientes.values().toArray().sort();
  };

  public query ({ caller }) func filtrarClientesPorStatus(status : StatusCliente) : async [Cliente] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can filter clients");
    };
    clientes.values().toArray().filter(func(c) { c.status == status }).sort();
  };

  public query ({ caller }) func pesquisarClientesPorNome(nome : Text) : async [Cliente] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can search clients");
    };
    clientes.values().toArray().filter(func(c) { c.razaoSocial.contains(#text nome) }).sort();
  };

  // Nota Fiscal Management
  public shared ({ caller }) func criarNotaFiscal(input : NotaFiscalInput) : async Id {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create notas fiscais");
    };
    let id = nextId;
    nextId += 1;
    let nota : NotaFiscal = {
      input with
      id;
    };
    notasFiscais.add(id, nota);
    id;
  };

  public type NotaFiscalInput = {
    clienteId : Id;
    numero : Text;
    valor : Nat;
    dataEmissao : Time.Time;
    dataVencimento : ?Time.Time;
    status : StatusNotaFiscal;
    descricao : Text;
    tipoNota : TipoNota;
    cnpjPrestador : Text;
    cnpjTomador : Text;
  };

  public shared ({ caller }) func atualizarNotaFiscal(id : Id, nota : NotaFiscal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update notas fiscais");
    };
    if (not notasFiscais.containsKey(id)) {
      Runtime.trap("Nota fiscal não encontrada");
    };
    notasFiscais.add(id, nota);
  };

  public query ({ caller }) func buscarNotaFiscalPorId(id : Id) : async ?NotaFiscal {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view notas fiscais");
    };
    notasFiscais.get(id);
  };

  public query ({ caller }) func listarNotasPorCliente(clienteId : Id) : async [NotaFiscal] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can list notas fiscais");
    };
    notasFiscais.values().toArray().filter(func(n) { n.clienteId == clienteId }).sort();
  };

  public query ({ caller }) func listarNotasAtrasadas() : async [NotaFiscal] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can list notas atrasadas");
    };
    notasFiscais.values().toArray().filter(func(n) { n.status == #atrasada }).sort();
  };

  // Obrigacao Fiscal Management
  public shared ({ caller }) func criarObrigacaoFiscal(input : ObrigacaoFiscalInput) : async Id {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create obrigações fiscais");
    };
    let id = nextId;
    nextId += 1;
    let obrigacao : ObrigacaoFiscal = {
      input with
      id;
    };
    obrigacoesFiscais.add(id, obrigacao);
    id;
  };

  public type ObrigacaoFiscalInput = {
    clienteId : Id;
    tipo : TipoObrigacao;
    competencia : Text;
    dataVencimento : Time.Time;
    valor : Nat;
    status : StatusObrigacaoFiscal;
    codigoPagamento : ?Text;
  };

  public shared ({ caller }) func atualizarObrigacaoFiscal(id : Id, obrigacao : ObrigacaoFiscal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update obrigações fiscais");
    };
    if (not obrigacoesFiscais.containsKey(id)) {
      Runtime.trap("Obrigação fiscal não encontrada");
    };
    obrigacoesFiscais.add(id, obrigacao);
  };

  public query ({ caller }) func buscarObrigacaoFiscalPorId(id : Id) : async ?ObrigacaoFiscal {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view obrigações fiscais");
    };
    obrigacoesFiscais.get(id);
  };

  public query ({ caller }) func listarObrigacoesPorCliente(clienteId : Id) : async [ObrigacaoFiscal] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can list obrigações fiscais");
    };
    obrigacoesFiscais.values().toArray().filter(func(o) { o.clienteId == clienteId }).sort();
  };

  public query ({ caller }) func listarObrigacoesAtrasadas() : async [ObrigacaoFiscal] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can list obrigações atrasadas");
    };
    obrigacoesFiscais.values().toArray().filter(func(o) { o.status == #atrasada }).sort();
  };

  // Alerta Management
  public shared ({ caller }) func criarAlerta(input : AlertaInput) : async Id {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create alertas");
    };
    let id = nextId;
    nextId += 1;
    let alerta : Alerta = {
      input with
      id;
      resolvido = false;
      createdAt = Time.now();
    };
    alertas.add(id, alerta);
    id;
  };

  public type AlertaInput = {
    clienteId : Id;
    tipo : TipoAlerta;
    titulo : Text;
    descricao : Text;
    severity : Severity;
  };

  public shared ({ caller }) func resolverAlerta(id : Id) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can resolve alertas");
    };
    switch (alertas.get(id)) {
      case (null) { Runtime.trap("Alerta não encontrado") };
      case (?alerta) {
        let alertaAtualizado = {
          alerta with
          resolvido = true;
        };
        alertas.add(id, alertaAtualizado);
      };
    };
  };

  public query ({ caller }) func listarAlertas() : async [Alerta] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can list alertas");
    };
    alertas.values().toArray().sort();
  };

  public query ({ caller }) func listarAlertasPorCliente(clienteId : Id) : async [Alerta] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can list alertas by client");
    };
    alertas.values().toArray().filter(func(a) { a.clienteId == clienteId }).sort();
  };

  // Processamento CNPJ
  public shared ({ caller }) func salvarProcessamentoCNPJ(cnpj : Text, dadosReceita : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save processamento CNPJ");
    };
    let processamento : ProcessamentoCNPJ = {
      cnpj;
      dadosReceita;
      validadoEm = Time.now();
    };
    processamentosCNPJ.add(cnpj, processamento);
  };

  public query ({ caller }) func buscarProcessamentoCNPJ(cnpj : Text) : async ?ProcessamentoCNPJ {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view processamento CNPJ");
    };
    processamentosCNPJ.get(cnpj);
  };

  public query ({ caller }) func isAuthorizedAsAdmin() : async Bool {
    AccessControl.isAdmin(accessControlState, caller);
  };
};
