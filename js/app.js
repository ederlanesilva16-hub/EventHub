/* ==========================================================
   EventHub - lógica principal da interface
   Organização do arquivo:
   1.  Dados de exemplo e armazenamento (localStorage)
   2.  Funções auxiliares (datas, dinheiro, mensagens)
   3.  Login e logout
   4.  Tema claro / escuro
   5.  Navegação entre telas
   6.  Janelas (modais)
   7.  Dashboard
   8.  Eventos (+ CEP, localização e clima)
   9.  Participantes
   10. Inscrições e check-in
   11. Palestrantes
   12. Programação
   13. Relatórios
   14. Configurações
   15. Início: liga os botões e desenha a tela
   ========================================================== */


/* ---------- 1. Dados de exemplo e armazenamento ---------- */

// Nome da "gaveta" do localStorage onde guardamos todos os dados
const STORAGE_KEY = "eventhub_db_v8";

// Credenciais fixas do login de demonstração
const DEMO_EMAIL = "admin@eventhub.com";
const DEMO_PASSWORD = "123456";

// Dados iniciais, usados na primeira vez que o sistema abre.
// Eles cobrem TODOS os cenários do sistema, para a demonstração:
// - eventos publicado, rascunho, finalizado, lotado e em data de feriado;
// - inscrições confirmadas, pendentes, na lista de espera, canceladas e reativadas;
// - presença (check-in) feita, falta (no-show) e certificado disponível;
// - participante em vários eventos e participante sem inscrição;
// - palestrante sem evento e atividade sem palestrante.
// As datas são calculadas a partir de hoje, para a demonstração funcionar em qualquer dia.
function createSampleData() {
  return {
    events: [
      { id: 1, name: "Tech Summit 2026", category: "Tecnologia", date: addDays(3), time: "09:00", endDate: addDays(4), endTime: "18:00", cep: "89010-000", location: "Centro de Inovação", number: "500", complement: "Bloco A", city: "Blumenau, SC", latitude: -26.9194, longitude: -49.0661, capacity: 180, ticketType: "Pago", price: 49.9, paymentLink: "https://www.mercadopago.com.br/", featured: true, visibility: "Aberto ao público", status: "Publicado", description: "Encontro sobre inovação e tecnologia.", weather: { description: "céu limpo", min: 18, max: 27, date: addDays(3) } },
      { id: 2, name: "Design Experience", category: "Design", date: addDays(10), time: "14:00", endDate: addDays(10), endTime: "18:00", cep: "", location: "Centro de Convenções", number: "1200", complement: "", city: "Florianópolis, SC", latitude: -27.5954, longitude: -48.548, capacity: 120, ticketType: "Pago", price: 35, paymentLink: "", featured: false, visibility: "Aberto ao público", status: "Publicado", description: "Criatividade e design de produtos.", weather: null },
      { id: 3, name: "Workshop de Empreendedorismo", category: "Negócios", date: addDays(-5), time: "19:00", endDate: addDays(-5), endTime: "22:00", cep: "", location: "Auditório Municipal", number: "45", complement: "", city: "Itajaí, SC", latitude: -26.9078, longitude: -48.6619, capacity: 60, ticketType: "Gratuito", price: 0, paymentLink: "", featured: false, visibility: "Aberto ao público", status: "Publicado", description: "Workshop para novos empreendedores. Evento já realizado: aparece como Finalizado automaticamente.", weather: null },
      { id: 4, name: "Workshop de UX na Prática", category: "Design", date: addDays(6), time: "18:30", endDate: addDays(6), endTime: "21:30", cep: "", location: "Rua XV de Novembro", number: "88", complement: "Sala de Treinamento 2", city: "Joinville, SC", latitude: -26.3045, longitude: -48.8487, capacity: 3, ticketType: "Pago", price: 20, paymentLink: "", featured: false, visibility: "Privado (só convidados)", status: "Publicado", description: "Turma pequena, com apenas 3 vagas: evento lotado e com lista de espera.", weather: null },
      { id: 6, name: "Palestra Carreira em Tecnologia", category: "Educação", date: addDays(8), time: "19:00", endDate: addDays(8), endTime: "21:00", cep: "", location: "Rua São Paulo", number: "1000", complement: "Auditório", city: "Blumenau, SC", latitude: -26.9165, longitude: -49.0717, capacity: 80, ticketType: "Gratuito", price: 0, paymentLink: "", featured: false, visibility: "Aberto ao público", status: "Publicado", description: "Palestra gratuita e aberta ao público: aparece na agenda pública.", weather: null },
      { id: 5, name: "Confraternização de Fim de Ano", category: "Outro", date: nextChristmas(), time: "20:00", endDate: nextChristmas(), endTime: "23:30", cep: "", location: "Salão de Eventos", number: "10", complement: "", city: "Blumenau, SC", capacity: 200, ticketType: "Gratuito", price: 0, paymentLink: "", featured: false, visibility: "Privado (só convidados)", status: "Rascunho", description: "Rascunho marcado no Natal (feriado) e ainda sem localização no mapa.", weather: null },
      { id: 7, name: "Hackathon Corporativo", category: "Tecnologia", date: addDays(15), time: "08:00", endDate: addDays(16), endTime: "18:00", cep: "", location: "Parque Tecnológico", number: "2500", complement: "Galpão 3", city: "Joinville, SC", latitude: -26.2846, longitude: -48.8436, capacity: 100, ticketType: "Pago", price: 80, paymentLink: "https://www.mercadopago.com.br/", featured: true, visibility: "Aberto ao público", status: "Publicado", description: "Maratona de 2 dias: equipes criam soluções para desafios reais de empresas.", weather: null },
      { id: 8, name: "Semana de Segurança da Informação", category: "Tecnologia", date: addDays(20), time: "09:00", endDate: addDays(22), endTime: "17:00", cep: "", location: "Centro de Eventos", number: "300", complement: "Auditório 1", city: "Florianópolis, SC", latitude: -27.5969, longitude: -48.5495, capacity: 250, ticketType: "Gratuito", price: 0, paymentLink: "", featured: false, visibility: "Aberto ao público", status: "Publicado", description: "Três dias de palestras sobre proteção de dados, LGPD e golpes digitais.", weather: null },
      { id: 9, name: "Treinamento de Liderança", category: "Negócios", date: addDays(12), time: "08:30", endDate: addDays(12), endTime: "17:30", cep: "", location: "Hotel Plaza", number: "150", complement: "Sala Executiva", city: "Blumenau, SC", latitude: -26.9201, longitude: -49.0654, capacity: 25, ticketType: "Pago", price: 150, paymentLink: "https://www.mercadopago.com.br/", featured: false, visibility: "Privado (só convidados)", status: "Publicado", description: "Treinamento fechado para gestores das empresas-clientes.", weather: null },
      { id: 10, name: "Meetup de Dados e IA", category: "Tecnologia", date: addDays(-15), time: "19:00", endDate: addDays(-15), endTime: "21:30", cep: "", location: "Coworking Hub", number: "77", complement: "", city: "Itajaí, SC", latitude: -26.9101, longitude: -48.6705, capacity: 40, ticketType: "Gratuito", price: 0, paymentLink: "", featured: false, visibility: "Aberto ao público", status: "Publicado", description: "Encontro já realizado sobre ciência de dados e inteligência artificial.", weather: null },
      { id: 11, name: "Workshop de Excel Avançado", category: "Educação", date: addDays(25), time: "13:30", endDate: addDays(25), endTime: "17:30", cep: "", location: "Laboratório de Informática", number: "40", complement: "Sala 105", city: "Brusque, SC", latitude: -27.0977, longitude: -48.9175, capacity: 30, ticketType: "Pago", price: 60, paymentLink: "", featured: false, visibility: "Aberto ao público", status: "Rascunho", description: "Rascunho ainda em montagem: não aceita inscrições até ser publicado.", weather: null }
    ],
    participants: [
      { id: 1, name: "Mariana Costa", cpf: "111.222.333-44", email: "mariana@email.com", phone: "(47) 99911-2233" },
      { id: 2, name: "Lucas Martins", cpf: "222.333.444-55", email: "lucas@email.com", phone: "(47) 98822-3344" },
      { id: 3, name: "Ana Oliveira", cpf: "333.444.555-66", email: "ana@email.com", phone: "(48) 97733-4455" },
      { id: 4, name: "Pedro Souza", cpf: "444.555.666-77", email: "pedro@email.com", phone: "(47) 96644-5566" },
      { id: 5, name: "Juliana Ramos", cpf: "555.666.777-88", email: "juliana@email.com", phone: "(47) 95555-6677" },
      { id: 6, name: "Rafael Lima", cpf: "666.777.888-99", email: "rafael@email.com", phone: "(48) 94466-7788" },
      { id: 7, name: "Beatriz Alves", cpf: "777.888.999-00", email: "beatriz@email.com", phone: "(47) 93377-8899" },
      { id: 8, name: "Carlos Mendes", cpf: "888.999.000-11", email: "carlos@email.com", phone: "(47) 92288-9900" },
      { id: 9, name: "Fernanda Gomes", cpf: "163.317.453-09", email: "fernanda.gomes@email.com", phone: "(48) 98899-1333" },
      { id: 10, name: "Thiago Barbosa", cpf: "170.330.470-10", email: "thiago@email.com", phone: "(47) 98910-1370" },
      { id: 11, name: "Camila Rocha", cpf: "177.343.487-11", email: "camila.rocha@email.com", phone: "(47) 98921-1407" },
      { id: 12, name: "Bruno Carvalho", cpf: "184.356.504-12", email: "bruno@email.com", phone: "(48) 98932-1444" },
      { id: 13, name: "Larissa Pinto", cpf: "191.369.521-13", email: "larissa.pinto@email.com", phone: "(47) 98943-1481" },
      { id: 14, name: "Diego Santos", cpf: "198.382.538-14", email: "diego@email.com", phone: "(47) 98954-1518" },
      { id: 15, name: "Patrícia Nunes", cpf: "205.395.555-15", email: "patricia@email.com", phone: "(48) 98965-1555" },
      { id: 16, name: "Gabriel Teixeira", cpf: "212.408.572-16", email: "gabriel@email.com", phone: "(47) 98976-1592" },
      { id: 17, name: "Vanessa Moreira", cpf: "219.421.589-17", email: "vanessa@email.com", phone: "(47) 98987-1629" },
      { id: 18, name: "Eduardo Freitas", cpf: "226.434.606-18", email: "eduardo@email.com", phone: "(48) 98998-1666" },
      { id: 19, name: "Aline Cardoso", cpf: "233.447.623-19", email: "aline@email.com", phone: "(47) 99009-1703" },
      { id: 20, name: "Marcelo Ribeiro", cpf: "240.460.640-20", email: "marcelo@email.com", phone: "(47) 99020-1740" },
      { id: 21, name: "Renata Azevedo", cpf: "247.473.657-21", email: "renata@email.com", phone: "(48) 99031-1777" },
      { id: 22, name: "Felipe Castro", cpf: "254.486.674-22", email: "felipe@email.com", phone: "(47) 99042-1814" },
      { id: 23, name: "Isabela Duarte", cpf: "261.499.691-23", email: "isabela@email.com", phone: "(47) 99053-1851" },
      { id: 24, name: "Rodrigo Pires", cpf: "268.512.708-24", email: "rodrigo@email.com", phone: "(48) 99064-1888" }
    ],
    registrations: [
      // Tech Summit: confirmada aguardando, presente (certificado) e reativada
      { id: 1, participantId: 1, eventId: 1, date: addDays(-6), status: "Confirmada", checkedIn: false },
      { id: 2, participantId: 2, eventId: 1, date: addDays(-5), status: "Confirmada", checkedIn: true },
      // Design Experience: pendente (precisa confirmar) e cancelada
      { id: 3, participantId: 3, eventId: 2, date: addDays(-2), status: "Pendente", checkedIn: false },
      { id: 4, participantId: 6, eventId: 2, date: addDays(-4), status: "Cancelada", checkedIn: false },
      // Workshop de Empreendedorismo (já aconteceu): presente e falta (no-show)
      { id: 5, participantId: 4, eventId: 3, date: addDays(-12), status: "Confirmada", checkedIn: true },
      { id: 6, participantId: 5, eventId: 3, date: addDays(-11), status: "Confirmada", checkedIn: false },
      // Workshop de UX: 3 vagas ocupadas (lotado) + 2 pessoas na lista de espera
      { id: 7, participantId: 1, eventId: 4, date: addDays(-3), status: "Confirmada", checkedIn: false },
      { id: 8, participantId: 6, eventId: 4, date: addDays(-3), status: "Confirmada", checkedIn: false },
      { id: 9, participantId: 7, eventId: 4, date: addDays(-2), status: "Pendente", checkedIn: false },
      { id: 10, participantId: 2, eventId: 4, date: addDays(-1), status: "Lista de espera", checkedIn: false },
      { id: 11, participantId: 3, eventId: 4, date: addDays(0), status: "Lista de espera", checkedIn: false },
      // Tech Summit: cancelou e depois voltou atrás (reativada)
      { id: 12, participantId: 5, eventId: 1, date: addDays(-7), status: "Confirmada", checkedIn: false, reactivatedOn: addDays(-1) },
      // Tech Summit: mais inscrições confirmadas e pendentes de pagamento
      { id: 13, participantId: 9, eventId: 1, date: addDays(-8), status: "Confirmada", checkedIn: false },
      { id: 14, participantId: 10, eventId: 1, date: addDays(-6), status: "Confirmada", checkedIn: false },
      { id: 15, participantId: 11, eventId: 1, date: addDays(-4), status: "Pendente", checkedIn: false },
      { id: 16, participantId: 12, eventId: 1, date: addDays(-2), status: "Confirmada", checkedIn: false },
      { id: 17, participantId: 13, eventId: 1, date: addDays(-1), status: "Pendente", checkedIn: false },
      // Design Experience
      { id: 18, participantId: 14, eventId: 2, date: addDays(-5), status: "Confirmada", checkedIn: false },
      { id: 19, participantId: 15, eventId: 2, date: addDays(-3), status: "Confirmada", checkedIn: false },
      { id: 20, participantId: 16, eventId: 2, date: addDays(-1), status: "Pendente", checkedIn: false },
      // Workshop de Empreendedorismo (já aconteceu): presenças e faltas
      { id: 21, participantId: 17, eventId: 3, date: addDays(-14), status: "Confirmada", checkedIn: true },
      { id: 22, participantId: 18, eventId: 3, date: addDays(-13), status: "Confirmada", checkedIn: true },
      { id: 23, participantId: 19, eventId: 3, date: addDays(-10), status: "Confirmada", checkedIn: false },
      { id: 24, participantId: 20, eventId: 3, date: addDays(-9), status: "Cancelada", checkedIn: false },
      // Palestra Carreira em Tecnologia (gratuita): várias confirmadas
      { id: 25, participantId: 1, eventId: 6, date: addDays(-4), status: "Confirmada", checkedIn: false },
      { id: 26, participantId: 2, eventId: 6, date: addDays(-4), status: "Confirmada", checkedIn: false },
      { id: 27, participantId: 21, eventId: 6, date: addDays(-3), status: "Confirmada", checkedIn: false },
      { id: 28, participantId: 22, eventId: 6, date: addDays(-2), status: "Confirmada", checkedIn: false },
      { id: 29, participantId: 23, eventId: 6, date: addDays(-1), status: "Confirmada", checkedIn: false },
      { id: 30, participantId: 24, eventId: 6, date: addDays(0), status: "Cancelada", checkedIn: false },
      // Hackathon Corporativo (pago, 2 dias)
      { id: 31, participantId: 3, eventId: 7, date: addDays(-3), status: "Confirmada", checkedIn: false },
      { id: 32, participantId: 9, eventId: 7, date: addDays(-2), status: "Pendente", checkedIn: false },
      { id: 33, participantId: 14, eventId: 7, date: addDays(-2), status: "Confirmada", checkedIn: false },
      { id: 34, participantId: 17, eventId: 7, date: addDays(-1), status: "Pendente", checkedIn: false },
      // Semana de Segurança da Informação (gratuita, 3 dias)
      { id: 35, participantId: 4, eventId: 8, date: addDays(-2), status: "Confirmada", checkedIn: false },
      { id: 36, participantId: 10, eventId: 8, date: addDays(-2), status: "Confirmada", checkedIn: false },
      { id: 37, participantId: 15, eventId: 8, date: addDays(-1), status: "Confirmada", checkedIn: false },
      { id: 38, participantId: 18, eventId: 8, date: addDays(-1), status: "Confirmada", checkedIn: false },
      { id: 39, participantId: 19, eventId: 8, date: addDays(0), status: "Confirmada", checkedIn: false },
      // Treinamento de Liderança (privado e pago)
      { id: 40, participantId: 11, eventId: 9, date: addDays(-2), status: "Confirmada", checkedIn: false },
      { id: 41, participantId: 12, eventId: 9, date: addDays(-1), status: "Pendente", checkedIn: false },
      // Meetup de Dados e IA (já aconteceu)
      { id: 42, participantId: 13, eventId: 10, date: addDays(-20), status: "Confirmada", checkedIn: true },
      { id: 43, participantId: 16, eventId: 10, date: addDays(-19), status: "Confirmada", checkedIn: true },
      { id: 44, participantId: 20, eventId: 10, date: addDays(-18), status: "Confirmada", checkedIn: true },
      { id: 45, participantId: 21, eventId: 10, date: addDays(-18), status: "Confirmada", checkedIn: false },
      { id: 46, participantId: 22, eventId: 10, date: addDays(-17), status: "Cancelada", checkedIn: false }
      // Carlos Mendes (participante 8) não tem inscrição
    ],
    // Convidados dos eventos privados (o código do convite é gerado a partir dos ids)
    guests: [
      { id: 1, eventId: 4, name: "Gustavo Reis", email: "gustavo@email.com", status: "Convidado" },
      { id: 2, eventId: 4, name: "Larissa Prado", email: "larissa@email.com", status: "Divulgação enviada" },
      { id: 3, eventId: 9, name: "Ricardo Almeida", email: "ricardo@email.com", status: "Convidado" },
      { id: 4, eventId: 9, name: "Sônia Batista", email: "sonia@email.com", status: "Divulgação enviada" },
      { id: 5, eventId: 9, name: "Camila Rocha", email: "camila.rocha@email.com", status: "Inscrito" }
    ],
    speakers: [
      { id: 1, name: "Camila Ferreira", role: "Especialista em inovação", bio: "Consultora de transformação digital.", eventId: 1 },
      { id: 2, name: "Rafael Mendes", role: "Product Designer", bio: "Atua com experiência do usuário.", eventId: 2 },
      { id: 3, name: "Fernanda Rocha", role: "UX Researcher", bio: "Pesquisa com usuários em produtos digitais.", eventId: 4 },
      { id: 4, name: "João Pereira", role: "Empreendedor", bio: "Convidado ainda sem evento definido.", eventId: null },
      { id: 5, name: "Luana Martins", role: "Engenheira de Software", bio: "Mentora de times em hackathons.", eventId: 7 },
      { id: 6, name: "André Kowalski", role: "Especialista em Segurança", bio: "Pesquisador em proteção de dados e LGPD.", eventId: 8 },
      { id: 7, name: "Helena Prado", role: "Coach Executiva", bio: "Desenvolve líderes em empresas de tecnologia.", eventId: 9 },
      { id: 8, name: "Marcos Vieira", role: "Cientista de Dados", bio: "Trabalha com IA aplicada a negócios.", eventId: 10 }
    ],
    sessions: [
      { id: 1, title: "Abertura e boas-vindas", date: addDays(3), time: "09:00", room: "Auditório principal", eventId: 1, speakerId: 1 },
      { id: 2, title: "O futuro da tecnologia", date: addDays(3), time: "10:00", room: "Auditório principal", eventId: 1, speakerId: 1 },
      { id: 3, title: "Painel com convidados", date: addDays(3), time: "14:00", room: "Sala 3", eventId: 1, speakerId: null },
      { id: 4, title: "Design centrado nas pessoas", date: addDays(10), time: "14:00", room: "Sala 2", eventId: 2, speakerId: 2 },
      { id: 5, title: "Mão na massa: protótipos", date: addDays(6), time: "18:30", room: "Sala de Treinamento 2", eventId: 4, speakerId: 3 },
      { id: 6, title: "Carreira em tecnologia: por onde começar", date: addDays(8), time: "19:00", room: "Auditório", eventId: 6, speakerId: null },
      { id: 7, title: "Apresentação dos desafios", date: addDays(15), time: "08:30", room: "Galpão 3", eventId: 7, speakerId: 5 },
      { id: 8, title: "Pitch das equipes", date: addDays(16), time: "15:00", room: "Galpão 3", eventId: 7, speakerId: null },
      { id: 9, title: "LGPD na prática", date: addDays(20), time: "09:30", room: "Auditório 1", eventId: 8, speakerId: 6 },
      { id: 10, title: "Como identificar golpes digitais", date: addDays(21), time: "10:00", room: "Auditório 1", eventId: 8, speakerId: 6 },
      { id: 11, title: "Liderança e comunicação", date: addDays(12), time: "09:00", room: "Sala Executiva", eventId: 9, speakerId: 7 },
      { id: 12, title: "IA generativa nos negócios", date: addDays(-15), time: "19:30", room: "Coworking Hub", eventId: 10, speakerId: 8 }
    ]
  };
}

// Próximo dia 25 de dezembro (feriado de Natal), para demonstrar o alerta de feriado
function nextChristmas() {
  const year = new Date().getFullYear();
  const christmas = year + "-12-25";
  return christmas >= addDays(0) ? christmas : (year + 1) + "-12-25";
}

// Lê os dados salvos. Se não houver nada (ou estiver corrompido), usa os de exemplo.
function loadData() {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (error) {
      console.error("Dados salvos inválidos. Carregando dados de exemplo.", error);
    }
  }

  const sample = createSampleData();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sample));
  return sample;
}

// Salva todos os dados no localStorage (sempre como texto JSON)
function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

// "db" guarda todos os dados enquanto a página está aberta
const db = loadData();
if (!db.guests) db.guests = []; // dados antigos, de antes da lista de convidados
// Dados antigos: a situação "Convite enviado" passou a se chamar "Divulgação enviada"
db.guests.forEach(function (guest) {
  if (guest.status === "Convite enviado") guest.status = "Divulgação enviada";
});

// Guardam qual item está sendo editado (null = cadastro novo)
let editingEventId = null;
let editingParticipantId = null;
let editingSpeakerId = null;
let editingSessionId = null;

// Guardam as tabelas do DataTables para podermos recriá-las
let eventsTable = null;
let participantsTable = null;
let registrationsTable = null;

// Textos do DataTables em português
const TABLE_LANGUAGE = {
  search: "Buscar:",
  lengthMenu: "Mostrar _MENU_",
  info: "Mostrando _START_ a _END_ de _TOTAL_",
  infoEmpty: "Nenhum registro",
  infoFiltered: "(filtrado de _MAX_)",
  zeroRecords: "Nada encontrado",
  emptyTable: "Nenhum registro cadastrado",
  // Setas no lugar das palavras (« ‹ › »), deixando a paginação mais limpa
  paginate: { first: "«", last: "»", next: "›", previous: "‹" },
  // Nomes lidos por leitores de tela para cada seta
  aria: {
    paginate: { first: "Primeira página", last: "Última página", next: "Próxima página", previous: "Página anterior" }
  }
};


/* ---------- 2. Funções auxiliares ---------- */

// Data de hoje + N dias no formato "AAAA-MM-DD" (o mesmo do input type="date")
function addDays(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return date.getFullYear() + "-" + month + "-" + day;
}

// "2026-12-01" -> "01/12/2026"
function formatDate(isoDate) {
  if (!isoDate) return "—";
  const parts = isoDate.split("-");
  return parts[2] + "/" + parts[1] + "/" + parts[0];
}

// 49.9 -> "R$ 49,90"
function formatMoney(value) {
  return Number(value || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// "11122233344" -> "111.222.333-44"
function formatCpf(numbers) {
  return numbers.slice(0, 3) + "." + numbers.slice(3, 6) + "." + numbers.slice(6, 9) + "-" + numbers.slice(9, 11);
}

// Evita que um texto digitado vire HTML ao ser colocado na tela
function escapeHTML(text) {
  if (text === null || text === undefined) {
    text = "";
  }
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// Próximo id livre de uma lista (maior id + 1)
function nextId(list) {
  let biggest = 0;
  list.forEach(function (item) {
    if (item.id > biggest) biggest = item.id;
  });
  return biggest + 1;
}

// Busca um item pelo id dentro de uma lista
function findById(list, id) {
  return list.find(function (item) {
    return item.id === Number(id);
  });
}

function getEventName(eventId) {
  const event = findById(db.events, eventId);
  return event ? event.name : "Sem evento";
}

function getParticipantName(participantId) {
  const participant = findById(db.participants, participantId);
  return participant ? participant.name : "Participante removido";
}

function getSpeakerName(speakerId) {
  const speaker = findById(db.speakers, speakerId);
  return speaker ? speaker.name : "A definir";
}

// Data e hora de agora no formato "AAAA-MM-DD HH:MM" (ex.: "2026-11-29 17:40")
function nowText() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  return addDays(0) + " " + hours + ":" + minutes;
}

// Quando o evento termina, no mesmo formato: data de término + horário de término.
// Eventos antigos sem esses campos terminam no dia de início, às 23:59.
function eventEndText(event) {
  return (event.endDate || event.date) + " " + (event.endTime || "23:59");
}

// Quando o evento começa: data de início + horário de início
function eventStartText(event) {
  return event.date + " " + event.time;
}

// Verdadeiro se o evento já terminou (data e horário de término no passado).
// Comparar os textos funciona porque o formato vai do maior para o menor:
// ano, mês, dia, hora, minuto. Ex.: "2026-11-29 17:00" < "2026-11-29 18:00".
function hasEventEnded(event) {
  return eventEndText(event) < nowText();
}

// Status do evento que aparece na tela.
// O sistema guarda só "Rascunho" ou "Publicado" (o botão que o usuário clicou).
// "Finalizado" é calculado: um evento publicado que já terminou.
function getEventStatus(event) {
  if (event.status === "Publicado" && hasEventEnded(event)) {
    return "Finalizado";
  }
  return event.status;
}

// Verdadeiro se o evento termina em outro dia (evento de mais de um dia)
function isMultiDay(event) {
  return event.endDate && event.endDate !== event.date;
}

// "09:00 às 18:00" (ou só "09:00" em eventos antigos sem término)
function eventHours(event) {
  return event.endTime ? event.time + " às " + event.endTime : event.time;
}

// Período completo do evento:
// mesmo dia      -> "02/12/2026, das 09:00 às 18:00"
// mais de um dia -> "02/12/2026, 09:00 até 03/12/2026, 18:00"
function eventPeriod(event) {
  if (isMultiDay(event)) {
    return formatDate(event.date) + ", " + event.time + " até " + formatDate(event.endDate) + ", " + event.endTime;
  }
  return formatDate(event.date) + ", das " + eventHours(event);
}

// Só as datas: "02/12/2026" ou "02/12/2026 a 03/12/2026"
function eventDates(event) {
  if (isMultiDay(event)) {
    return formatDate(event.date) + " a " + formatDate(event.endDate);
  }
  return formatDate(event.date);
}

// Endereço com número e complemento: "Centro de Inovação, 500 - Bloco A"
function eventAddress(event) {
  let address = event.location;
  if (event.number) address += ", " + event.number;
  if (event.complement) address += " - " + event.complement;
  return address;
}

// Evento pago? (eventos antigos sem o campo: pago se o valor for maior que zero)
function isPaidEvent(event) {
  if (event.ticketType) return event.ticketType === "Pago";
  return Number(event.price) > 0;
}

// "Gratuito" ou "R$ 49,90"
function priceText(event) {
  return isPaidEvent(event) ? formatMoney(event.price) : "Gratuito";
}

function isPrivateEvent(event) {
  return event.visibility === "Privado (só convidados)";
}

// Eventos abertos para inscrição: só os publicados.
// Rascunho ainda não foi divulgado; finalizado já aconteceu.
function getOpenEvents() {
  return db.events.filter(function (event) {
    return getEventStatus(event) === "Publicado";
  });
}

function isEventOpen(eventId) {
  const event = findById(db.events, eventId);
  return event && getEventStatus(event) === "Publicado";
}

// Inscrições que ocupam vaga: confirmadas e pendentes.
// (Lista de espera e canceladas NÃO ocupam vaga.)
function getActiveRegistrations() {
  return db.registrations.filter(function (registration) {
    return registration.status === "Confirmada" || registration.status === "Pendente";
  });
}

// Lista de espera de um evento, na ordem de chegada (menor id primeiro)
function getWaitlist(eventId) {
  return db.registrations.filter(function (registration) {
    return registration.eventId === eventId && registration.status === "Lista de espera";
  });
}

// Inscrição da pessoa no evento que NÃO está cancelada (ou undefined se não houver)
function findOpenRegistration(participantId, eventId) {
  return db.registrations.find(function (registration) {
    return registration.participantId === participantId &&
      registration.eventId === eventId &&
      registration.status !== "Cancelada";
  });
}

// Quantas inscrições ativas um evento tem
function countEventRegistrations(eventId) {
  return getActiveRegistrations().filter(function (registration) {
    return registration.eventId === eventId;
  }).length;
}

// Em quantos eventos um participante tem inscrição ativa
function countParticipantRegistrations(participantId) {
  return getActiveRegistrations().filter(function (registration) {
    return registration.participantId === participantId;
  }).length;
}

// Verdadeiro se o evento já atingiu a capacidade
function isEventFull(eventId) {
  const event = findById(db.events, eventId);
  return countEventRegistrations(eventId) >= event.capacity;
}

// Classe CSS da etiqueta de status
function getStatusClass(status) {
  if (status === "Pendente" || status === "Rascunho") return "pending";
  if (status === "Finalizado") return "finished";
  if (status === "Cancelada") return "cancelled";
  if (status === "Lista de espera") return "waitlist";
  return "";
}

// Mostra uma mensagem no canto da tela por 3 segundos (RF14).
// type = "success" (verde), "warning" (laranja) ou "error" (vermelho)
function showToast(message, type) {
  const toast = document.createElement("div");
  toast.className = "toast";
  if (type === "error" || type === "warning") {
    toast.classList.add(type);
  }
  toast.textContent = message;

  document.getElementById("toastArea").appendChild(toast);

  setTimeout(function () {
    toast.remove();
  }, 3000);
}

// Preenche um <select> com uma lista (eventos, participantes ou palestrantes)
function fillSelect(selectId, list, selectedId, emptyText) {
  const select = document.getElementById(selectId);
  let options = '<option value="">' + emptyText + "</option>";

  list.forEach(function (item) {
    const selected = item.id === selectedId ? " selected" : "";
    options += '<option value="' + item.id + '"' + selected + ">" + escapeHTML(item.name) + "</option>";
  });

  select.innerHTML = options;
}


/* ---------- 3. Acesso: login, recuperação de senha e cadastro ----------
   Atenção: como o projeto não tem servidor, usuários e senhas ficam no
   localStorage. Num sistema real isso ficaria no backend, com a senha
   criptografada. Aqui o objetivo é simular o fluxo da interface. */

// Empresas-clientes (cada uma tem um código que libera o cadastro)
const CLIENT_COMPANIES = [
  { code: "EMP-001", name: "Tech Solutions Ltda" },
  { code: "EMP-002", name: "Escola Futuro" },
  { code: "EMP-003", name: "Eventos Sul" }
];

const MAX_LOGIN_ATTEMPTS = 3;   // tentativas antes de bloquear
const LOCK_SECONDS = 30;        // tempo de bloqueio
let loginAttempts = 0;
let lockTimer = null;

// Lista de usuários salva no navegador. Na primeira vez, só o administrador.
function loadUsers() {
  const saved = localStorage.getItem("eventhub_users");
  if (saved) return JSON.parse(saved);
  // Primeira vez: o administrador e uma usuária de empresa-cliente
  return [
    { name: "Administrador", email: DEMO_EMAIL, password: DEMO_PASSWORD, company: "EventHub" },
    { name: "Carla Souza", email: "carla@techsolutions.com.br", password: "123456", company: "Tech Solutions Ltda" }
  ];
}

function saveUsers(users) {
  localStorage.setItem("eventhub_users", JSON.stringify(users));
}

function findUser(email) {
  return loadUsers().find(function (user) {
    return user.email === email;
  });
}

// Validação simples de e-mail: tem "@", algo antes e um "." depois
function isValidEmail(email) {
  const parts = email.split("@");
  if (parts.length !== 2 || parts[0] === "") return false;
  const domain = parts[1];
  return domain.includes(".") && !domain.startsWith(".") && !domain.endsWith(".");
}

// Mostra (ou apaga, se message for "") o erro embaixo de um campo
function setFieldError(fieldId, message) {
  document.getElementById(fieldId + "Error").textContent = message;
  const input = document.getElementById(fieldId);
  // No login o input fica dentro de uma caixa com ícone (.input-icon):
  // nesse caso o contorno vermelho vai na caixa; senão, no próprio input
  const parent = input.parentElement;
  const box = parent.classList.contains("input-icon") ? parent : input;
  box.classList.toggle("invalid", message !== "");
}

// Apaga todos os erros de um formulário
function clearErrors(formId) {
  document.querySelectorAll("#" + formId + " .field-error").forEach(function (error) {
    error.textContent = "";
  });
  document.querySelectorAll("#" + formId + " .invalid").forEach(function (field) {
    field.classList.remove("invalid");
  });
}

// Troca a tela de acesso: "login", "forgot", "signup" ou "leadSuccess"
function showAuthView(view) {
  // Esconde as quatro áreas e mostra só a escolhida
  document.getElementById("loginForm").classList.toggle("hidden", view !== "login");
  document.getElementById("forgotForm").classList.toggle("hidden", view !== "forgot");
  document.getElementById("signupForm").classList.toggle("hidden", view !== "signup");
  document.getElementById("leadSuccess").classList.toggle("hidden", view !== "leadSuccess");

  // Sempre que abre "Esqueci a senha", começa no passo 1
  if (view === "forgot") {
    document.getElementById("forgotForm").reset();
    clearErrors("forgotForm");
    document.getElementById("forgotStep1").classList.remove("hidden");
    document.getElementById("forgotStep2").classList.add("hidden");
  }
}

// ----- Login -----
function handleLogin(event) {
  event.preventDefault(); // não deixa o formulário recarregar a página
  clearErrors("loginForm");
  hideLoginMessage();

  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const password = document.getElementById("loginPassword").value;

  // Validações dos campos
  let valid = true;
  if (email === "") {
    setFieldError("loginEmail", "Informe seu e-mail.");
    valid = false;
  } else if (!isValidEmail(email)) {
    setFieldError("loginEmail", "Digite um e-mail válido, como nome@empresa.com.");
    valid = false;
  }
  if (password === "") {
    setFieldError("loginPassword", "Informe sua senha.");
    valid = false;
  } else if (password.length < 6) {
    setFieldError("loginPassword", "A senha tem pelo menos 6 caracteres.");
    valid = false;
  }
  if (!valid) return;

  // Confere e-mail e senha.
  // A mensagem é a mesma para e-mail errado e senha errada: assim ninguém
  // descobre quais e-mails estão cadastrados (boa prática de segurança).
  const user = findUser(email);
  if (!user || user.password !== password) {
    loginAttempts++;
    const remaining = MAX_LOGIN_ATTEMPTS - loginAttempts;

    if (remaining <= 0) {
      lockLogin();
    } else {
      showLoginMessage("E-mail ou senha incorretos. Tentativas restantes: " + remaining + ".");
    }
    return;
  }

  // Deu certo
  loginAttempts = 0;
  localStorage.setItem("eventhub_logged", user.email);
  showApp();
  showToast("Bem-vindo(a), " + user.name.split(" ")[0] + "!", "success");
}

// Depois de 3 erros, bloqueia o botão por 30 segundos com contagem regressiva
function lockLogin() {
  const button = document.getElementById("loginSubmit");
  let seconds = LOCK_SECONDS;
  button.disabled = true;
  showLoginMessage("Muitas tentativas. Tente de novo em " + seconds + "s ou use \"Esqueceu sua senha?\".");

  lockTimer = setInterval(function () {
    seconds--;
    if (seconds > 0) {
      showLoginMessage("Muitas tentativas. Tente de novo em " + seconds + "s ou use \"Esqueceu sua senha?\".");
    } else {
      clearInterval(lockTimer);
      loginAttempts = 0;
      button.disabled = false;
      hideLoginMessage();
    }
  }, 1000); // roda a cada 1 segundo
}

function showLoginMessage(text) {
  const message = document.getElementById("loginMessage");
  message.textContent = text;
  message.classList.remove("hidden");
}

function hideLoginMessage() {
  document.getElementById("loginMessage").classList.add("hidden");
}

// Mostra ou oculta a senha trocando o type do input (RF01)
function togglePassword() {
  const input = document.getElementById("loginPassword");
  const button = document.getElementById("togglePassword");

  if (input.type === "password") {
    input.type = "text";
    button.innerHTML = '<i class="bi bi-eye-slash"></i>';
    button.setAttribute("aria-label", "Ocultar senha");
  } else {
    input.type = "password";
    button.innerHTML = '<i class="bi bi-eye"></i>';
    button.setAttribute("aria-label", "Mostrar senha");
  }
}

// ----- Esqueci minha senha (2 passos) -----
let recoveryEmail = "";

function handleForgot(event) {
  event.preventDefault();
  clearErrors("forgotForm");

  const stepOneVisible = !document.getElementById("forgotStep1").classList.contains("hidden");

  if (stepOneVisible) {
    // Passo 1: valida o e-mail e "envia" o link
    const email = document.getElementById("forgotEmail").value.trim().toLowerCase();
    if (!isValidEmail(email)) {
      setFieldError("forgotEmail", "Digite um e-mail válido.");
      return;
    }
    recoveryEmail = email;
    document.getElementById("forgotStep1").classList.add("hidden");
    document.getElementById("forgotStep2").classList.remove("hidden");
    return;
  }

  // Passo 2: valida e salva a nova senha
  const password = document.getElementById("resetPassword").value;
  const confirmation = document.getElementById("resetConfirm").value;

  if (password.length < 6) {
    setFieldError("resetPassword", "A senha precisa ter pelo menos 6 caracteres.");
    return;
  }
  if (password !== confirmation) {
    setFieldError("resetConfirm", "As senhas não são iguais.");
    return;
  }

  const users = loadUsers();
  const user = users.find(function (item) {
    return item.email === recoveryEmail;
  });

  if (!user) {
    // Na simulação, avisamos; num sistema real o e-mail nem teria chegado
    setFieldError("resetConfirm", "Não existe conta com este e-mail. Crie uma conta.");
    return;
  }

  user.password = password;
  saveUsers(users);
  showAuthView("login");
  document.getElementById("loginEmail").value = recoveryEmail;
  showToast("Senha alterada! Entre com a nova senha.", "success");
}

// ----- Criar acesso: cliente ou interessado -----

// Mostra os campos certos conforme a resposta "Sua empresa já é cliente?"
function updateSignupType() {
  const isClient = getSignupType() === "client";

  // Destaca o cartão da opção marcada (classe "selected" no <label>)
  document.querySelectorAll(".choice").forEach(function (label) {
    const radio = label.querySelector("input");
    label.classList.toggle("selected", radio.checked);
  });

  document.getElementById("clientFields").classList.toggle("hidden", !isClient);
  document.getElementById("leadFields").classList.toggle("hidden", isClient);
  document.getElementById("signupSubmit").textContent = isClient ? "Criar conta" : "Quero conhecer o EventHub";
  clearErrors("signupForm");
}

function getSignupType() {
  return document.querySelector('input[name="customerType"]:checked').value;
}

function handleSignup(event) {
  event.preventDefault();
  clearErrors("signupForm");

  if (getSignupType() === "client") {
    createClientAccount();
  } else {
    saveLead();
  }
}

// Cliente: o código da empresa precisa existir para liberar a conta
function createClientAccount() {
  const name = document.getElementById("signupName").value.trim();
  const email = document.getElementById("signupEmail").value.trim().toLowerCase();
  const code = document.getElementById("companyCode").value.trim().toUpperCase();
  const password = document.getElementById("signupPassword").value;
  const confirmation = document.getElementById("signupConfirm").value;

  const company = CLIENT_COMPANIES.find(function (item) {
    return item.code === code;
  });

  let valid = true;
  if (name.length < 3) {
    setFieldError("signupName", "Informe seu nome completo.");
    valid = false;
  }
  if (!isValidEmail(email)) {
    setFieldError("signupEmail", "Digite um e-mail válido.");
    valid = false;
  } else if (findUser(email)) {
    setFieldError("signupEmail", "Já existe uma conta com este e-mail. Use \"Esqueceu sua senha?\".");
    valid = false;
  }
  if (!company) {
    setFieldError("companyCode", "Código não encontrado. Confira com sua empresa ou escolha \"Não, quero conhecer\".");
    valid = false;
  }
  if (password.length < 6) {
    setFieldError("signupPassword", "A senha precisa ter pelo menos 6 caracteres.");
    valid = false;
  }
  if (password !== confirmation) {
    setFieldError("signupConfirm", "As senhas não são iguais.");
    valid = false;
  }
  if (!valid) return;

  const users = loadUsers();
  users.push({ name: name, email: email, password: password, company: company.name });
  saveUsers(users);

  document.getElementById("signupForm").reset();
  updateSignupType();
  showAuthView("login");
  document.getElementById("loginEmail").value = email;
  showToast("Conta criada para " + company.name + "! Agora é só entrar.", "success");
}

// Interessado: vira um contato para a equipe comercial (aparece em Configurações)
function saveLead() {
  const name = document.getElementById("leadName").value.trim();
  const email = document.getElementById("leadEmail").value.trim().toLowerCase();
  const company = document.getElementById("leadCompany").value.trim();

  let valid = true;
  if (name.length < 3) {
    setFieldError("leadName", "Informe seu nome completo.");
    valid = false;
  }
  if (!isValidEmail(email)) {
    setFieldError("leadEmail", "Digite um e-mail válido.");
    valid = false;
  }
  if (company === "") {
    setFieldError("leadCompany", "Informe a empresa ou instituição.");
    valid = false;
  }
  if (!valid) return;

  const leads = loadLeads();
  leads.push({
    date: addDays(0),
    name: name,
    email: email,
    company: company,
    phone: document.getElementById("leadPhone").value.trim(),
    eventsPerYear: document.getElementById("leadEvents").value,
    message: document.getElementById("leadMessage").value.trim()
  });
  localStorage.setItem("eventhub_leads", JSON.stringify(leads));

  document.getElementById("signupForm").reset();
  updateSignupType();
  showAuthView("leadSuccess");
}

function loadLeads() {
  const saved = localStorage.getItem("eventhub_leads");
  if (saved) return JSON.parse(saved);

  // Primeira vez: dois pedidos de contato de exemplo
  return [
    { date: addDays(-3), name: "Roberto Nunes", email: "roberto@colegiovida.com.br", company: "Colégio Vida", phone: "(47) 3333-1010", eventsPerYear: "De 6 a 20", message: "Queremos organizar a feira de ciências." },
    { date: addDays(-1), name: "Patrícia Gomes", email: "patricia@agenciaeventos.com", company: "Agência Eventos+", phone: "", eventsPerYear: "Mais de 20", message: "" }
  ];
}

// ----- Entrar e sair do sistema -----
function logout() {
  localStorage.removeItem("eventhub_logged");
  document.getElementById("loginForm").reset();
  clearErrors("loginForm");
  hideLoginMessage();
  showAuthView("login");
  document.getElementById("appShell").classList.add("hidden");
  document.getElementById("loginScreen").classList.remove("hidden");
  showToast("Você saiu do sistema.", "success");
}

function showApp() {
  showLoggedUser();
  document.getElementById("loginScreen").classList.add("hidden");
  document.getElementById("appShell").classList.remove("hidden");
  showPage("dashboard");
  // Tour de primeiro acesso (js/tour-notifications.js)
  if (typeof startTourIfFirstAccess === "function") startTourIfFirstAccess();
}

// Mostra nome, e-mail e iniciais de quem entrou no menu e no topo
function showLoggedUser() {
  const user = findUser(localStorage.getItem("eventhub_logged")) || findUser(DEMO_EMAIL);
  const words = user.name.split(" ");
  // Duas letras: inicial do primeiro e do último nome ("Ana Souza" -> "AS").
  // Com um nome só, usa as duas primeiras letras ("Administrador" -> "AD").
  const initials = (words.length > 1
    ? words[0][0] + words[words.length - 1][0]
    : words[0].slice(0, 2)).toUpperCase();

  document.getElementById("sidebarUserName").textContent = user.name;
  document.getElementById("sidebarUserEmail").textContent = user.email;
  document.getElementById("sidebarAvatar").textContent = initials;
  document.getElementById("topbarAvatar").textContent = initials;

  // Saudação da Visão geral: primeiro nome e a data de hoje
  document.getElementById("greetingName").textContent = words[0];
  document.getElementById("dashboardDate").textContent = new Date().toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long"
  }).toUpperCase();
}


/* ---------- 4. Tema claro / escuro (RF02) ---------- */

function applyTheme(isDark) {
  // Liga ou desliga a classe "dark" na tag <html>; o CSS troca as cores.
  // Usamos o <html> porque o DataTables também reconhece "html.dark"
  // e aplica o tema escuro dele (paginação, busca, linhas da tabela).
  document.documentElement.classList.toggle("dark", isDark);

  // Salva a escolha para a próxima visita
  localStorage.setItem("eventhub_theme", isDark ? "dark" : "light");

  // Atualiza o ícone do botão e a chave liga/desliga em Configurações
  const icon = isDark ? "bi-sun" : "bi-moon-stars";
  document.getElementById("themeToggle").innerHTML = '<i class="bi ' + icon + '"></i>';
  document.getElementById("settingsTheme").checked = isDark;
}

function toggleTheme() {
  const isDarkNow = document.documentElement.classList.contains("dark");
  applyTheme(!isDarkNow);
}


/* ---------- 5. Navegação entre telas ---------- */

const PAGE_TITLES = {
  dashboard: "Visão geral",
  events: "Eventos",
  participants: "Participantes",
  registrations: "Inscrições",
  speakers: "Palestrantes",
  schedule: "Programação",
  reports: "Relatórios",
  ads: "Anúncios",
  settings: "Configurações"
};

// Mostra só a section da tela escolhida e marca o item do menu
function showPage(pageName) {
  document.querySelectorAll(".page").forEach(function (page) {
    page.classList.toggle("active", page.id === "page-" + pageName);
  });

  document.querySelectorAll(".nav-link").forEach(function (link) {
    link.classList.toggle("active", link.dataset.page === pageName);
  });

  document.getElementById("pageTitle").textContent = PAGE_TITLES[pageName];
  document.getElementById("sidebar").classList.remove("open"); // fecha o menu no celular

  renderAll();
}

function toggleMobileMenu() {
  document.getElementById("sidebar").classList.toggle("open");
}


/* ---------- 6. Janelas (modais) ---------- */

function openModal(modalId) {
  document.getElementById(modalId).classList.remove("hidden");
}

function closeModal(modalId) {
  document.getElementById(modalId).classList.add("hidden");
}



// --- Janela de confirmação (usada antes de excluir ou cancelar) ---
// Guarda o que deve acontecer se a pessoa clicar em "Excluir"
let actionToConfirm = null;

function askConfirmation(title, message, buttonText, action) {
  document.getElementById("confirmTitle").textContent = title;
  document.getElementById("confirmMessage").textContent = message;
  document.getElementById("confirmBtn").textContent = buttonText;
  actionToConfirm = action;
  openModal("modal-confirm");
}

function runConfirmedAction() {
  closeModal("modal-confirm");
  if (actionToConfirm) {
    actionToConfirm();
    actionToConfirm = null;
  }
}


/* ---------- 7. Dashboard ---------- */

function renderDashboard() {
  const active = getActiveRegistrations();

  // Cards do topo
  document.getElementById("statEvents").textContent = db.events.length;
  document.getElementById("statParticipants").textContent = db.participants.length;
  document.getElementById("statRegistrations").textContent = active.length;
  document.getElementById("statRevenue").textContent = formatMoney(calculateRevenue(active));

  renderRegistrationChart();
  renderUpcomingEvents();
  renderRecentEvents();
}

// Soma o valor de inscrição de cada inscrição ativa
function calculateRevenue(registrations) {
  let total = 0;
  registrations.forEach(function (registration) {
    const event = findById(db.events, registration.eventId);
    if (event) total += Number(event.price);
  });
  return total;
}

// Gráfico de barras feito com divs: a altura da barra é proporcional às inscrições
function renderRegistrationChart() {
  const chart = document.getElementById("registrationChart");

  if (db.events.length === 0) {
    chart.innerHTML = "<p>Nenhum evento cadastrado.</p>";
    return;
  }

  // Descobre o maior número para ser a barra de 100%
  let biggest = 1;
  db.events.forEach(function (event) {
    biggest = Math.max(biggest, countEventRegistrations(event.id));
  });

  let html = "";
  db.events.slice(0, 6).forEach(function (event) {
    const count = countEventRegistrations(event.id);
    const height = (count / biggest) * 100;
    // Sem inscrições: a barra fica vazia (só o fundo cinza)
    const fill = count > 0 ? '<div class="bar-fill" style="height:' + height + '%"></div>' : "";
    html +=
      '<div class="bar-item">' +
        "<b>" + count + "</b>" +
        '<div class="bar-track">' + fill + "</div>" +
        '<small title="' + escapeHTML(event.name) + '">' + escapeHTML(event.name) + "</small>" +
      "</div>";
  });
  chart.innerHTML = html;
}

function renderUpcomingEvents() {
  const today = addDays(0);

  const upcoming = db.events
    .filter(function (event) {
      return event.date >= today && getEventStatus(event) === "Publicado";
    })
    .sort(function (a, b) {
      return a.date.localeCompare(b.date); // ordena pela data
    })
    .slice(0, 4);

  const list = document.getElementById("upcomingList");

  if (upcoming.length === 0) {
    list.innerHTML = "<p>Nenhum evento próximo.</p>";
    return;
  }

  const months = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  let html = "";
  upcoming.forEach(function (event) {
    const parts = event.date.split("-");
    html +=
      '<div class="upcoming-item">' +
        '<div class="date-tile"><b>' + parts[2] + "</b><small>" + months[Number(parts[1]) - 1] + "</small></div>" +
        "<div><strong>" + escapeHTML(event.name) + "</strong>" +
        "<small>" + formatDate(event.date) + " · " + escapeHTML(event.location) + "</small></div>" +
      "</div>";
  });
  list.innerHTML = html;
}


// Atividade recente: os 5 últimos eventos cadastrados (maior id = mais novo)
function renderRecentEvents() {
  const recent = db.events
    .slice() // copia a lista para não mudar a ordem original
    .sort(function (a, b) {
      return b.id - a.id;
    })
    .slice(0, 5);

  let rows = "";
  recent.forEach(function (event) {
    rows +=
      "<tr>" +
        "<td><strong>" + escapeHTML(event.name) + "</strong></td>" +
        "<td>" + formatDate(event.date) + "</td>" +
        "<td>" + escapeHTML(event.location) + "</td>" +
        '<td><span class="status ' + getStatusClass(getEventStatus(event)) + '">' + getEventStatus(event) + "</span></td>" +
      "</tr>";
  });

  if (rows === "") {
    rows = '<tr><td colspan="4">Nenhum evento cadastrado.</td></tr>';
  }
  document.getElementById("recentBody").innerHTML = rows;
}


/* ---------- 8. Eventos ---------- */

function renderEvents() {
  // 1) Desfaz o DataTables anterior antes de redesenhar a tabela
  if (eventsTable) {
    eventsTable.destroy();
    eventsTable = null;
  }

  // 2) Aplica o filtro de status escolhido
  const statusFilter = document.getElementById("eventStatusFilter").value;
  const events = db.events.filter(function (event) {
    return statusFilter === "" || getEventStatus(event) === statusFilter;
  });

  // 3) Monta as linhas da tabela
  let rows = "";
  events.forEach(function (event) {
    rows +=
      "<tr>" +
        "<td><strong>" + escapeHTML(event.name) + "</strong><br><small>" + escapeHTML(event.category) + " · " + priceText(event) +
          (isPrivateEvent(event) ? ' · <i class="bi bi-lock"></i> Privado' : "") + "</small></td>" +
        "<td>" + eventDates(event) + "<br><small>" + escapeHTML(eventHours(event)) + "</small></td>" +
        "<td>" + escapeHTML(eventAddress(event)) + "<br><small>" + escapeHTML(event.city) + "</small></td>" +
        '<td><span class="status ' + getStatusClass(getEventStatus(event)) + '">' + getEventStatus(event) + "</span></td>" +
        "<td>" + countEventRegistrations(event.id) + " / " + event.capacity + "</td>" +
        "<td>" +
          (event.status === "Rascunho" ? iconButton("btn-event-publish", "Publicar evento", "bi-send", event.id) : "") +
          (isPrivateEvent(event) ? iconButton("btn-event-guests", "Convidados", "bi-person-lines-fill", event.id) : "") +
          (!isPrivateEvent(event) && getEventStatus(event) === "Publicado" ? iconButton("btn-event-share", "Compartilhar no WhatsApp", "bi-whatsapp", event.id) : "") +
          iconButton("btn-event-details", "Ver detalhes", "bi-eye", event.id) +
          iconButton("btn-event-edit", "Editar", "bi-pencil", event.id) +
          iconButton("btn-event-delete", "Excluir", "bi-trash", event.id, true) +
        "</td>" +
      "</tr>";
  });
  document.getElementById("eventsBody").innerHTML = rows;

  // 4) Liga os botões de cada linha (antes do DataTables paginar)
  connectButtons(".btn-event-details", showEventDetails);
  connectButtons(".btn-event-edit", openEventForm);
  connectButtons(".btn-event-delete", deleteEvent);
  connectButtons(".btn-event-publish", publishEvent);
  connectButtons(".btn-event-guests", openGuests);
  connectButtons(".btn-event-share", shareOnWhatsApp);

  // 5) Transforma a tabela em DataTables: busca, ordenação e paginação (RF05)
  eventsTable = new DataTable("#eventsTable", {
    pageLength: 5,
    lengthMenu: [5, 10, 25],
    order: [],
    autoWidth: false,
    language: TABLE_LANGUAGE
  });
}

// Liga um clique em todos os botões de uma classe.
// A função recebe o id guardado no atributo data-id do botão.
function connectButtons(selector, action) {
  document.querySelectorAll(selector).forEach(function (button) {
    button.addEventListener("click", function () {
      action(Number(button.dataset.id));
    });
  });
}

// Cria o HTML de um botão de ação com ícone.
// "tooltip" é a legenda que aparece ao passar o mouse (feita no CSS com data-tooltip)
// e também é lida por leitores de tela (aria-label).
function iconButton(className, tooltip, iconName, id, isDanger) {
  const danger = isDanger ? " danger" : "";
  return '<button class="icon-action' + danger + " " + className + '" type="button"' +
    ' data-id="' + id + '" data-tooltip="' + tooltip + '" aria-label="' + tooltip + '">' +
    '<i class="bi ' + iconName + '"></i></button>';
}

// Abre o formulário de evento: vazio (novo) ou preenchido (editar)
function openEventForm(eventId) {
  document.getElementById("eventForm").reset();
  editingEventId = eventId || null;
  pendingWeather = null; // limpa a previsão de uma consulta anterior
  pendingLocation = null;
  document.getElementById("holidayMessage").textContent = "";
  document.getElementById("cepMessage").textContent = "Digite o CEP para preencher o endereço.";
  document.getElementById("weatherMessage").textContent = "Preencha a cidade e a data do evento.";

  if (editingEventId) {
    const event = findById(db.events, editingEventId);
    document.getElementById("eventFormTitle").textContent = "Editar evento";
    document.getElementById("eventName").value = event.name;
    document.getElementById("eventCategory").value = event.category;
    document.getElementById("eventDate").value = event.date;
    document.getElementById("eventTime").value = event.time;
    document.getElementById("eventEndTime").value = event.endTime || "23:59";
    document.getElementById("eventEndDate").value = event.endDate || event.date;
    document.getElementById("eventNumber").value = event.number || "";
    document.getElementById("eventComplement").value = event.complement || "";
    document.getElementById("eventVisibility").value = event.visibility || "Aberto ao público";
    document.getElementById("eventTicketType").value = isPaidEvent(event) ? "Pago" : "Gratuito";
    document.getElementById("eventPaymentLink").value = event.paymentLink || "";
    document.getElementById("eventImage").value = event.image || "";
    document.getElementById("eventFeatured").checked = event.featured === true;
    document.getElementById("eventCep").value = event.cep || "";
    document.getElementById("eventLocation").value = event.location;
    document.getElementById("eventCity").value = event.city;
    document.getElementById("eventCapacity").value = event.capacity;
    document.getElementById("eventPrice").value = event.price;
    document.getElementById("eventDescription").value = event.description;
    if (event.weather) {
      document.getElementById("weatherMessage").textContent = "Previsão salva: " + weatherText(event.weather);
    }
    handleDateChange(); // já avisa se a data salva é feriado
  } else {
    document.getElementById("eventFormTitle").textContent = "Novo evento";
    document.getElementById("eventDate").value = addDays(7);
    document.getElementById("eventEndDate").value = addDays(7);
  }

  setDateLimits();
  updatePriceField();
  updateEventFormButtons();

  openModal("modal-event");
}

// Gratuito: valor bloqueado em zero. Pago: libera o campo de valor.
function updatePriceField() {
  const isPaid = document.getElementById("eventTicketType").value === "Pago";
  const price = document.getElementById("eventPrice");
  price.disabled = !isPaid;  // gratuito: o campo não pode ser editado
  if (!isPaid) price.value = 0;
  price.title = isPaid ? "" : "Evento gratuito: o valor é sempre R$ 0,00";
  // O link de pagamento só aparece para evento pago
  document.getElementById("paymentLinkField").classList.toggle("hidden", !isPaid);
}

// Ao mudar a data de início:
// - a data de término não pode ser anterior a ela (atributo "min" do input date);
// - se a de término ficou antes, ela acompanha a de início.
function syncEndDate() {
  const start = document.getElementById("eventDate").value;
  const end = document.getElementById("eventEndDate");
  end.min = start;
  if (end.value === "" || end.value < start) {
    end.value = start;
  }
}

// Limita o calendário para não escolher datas passadas (atributo "min").
// Ao editar um evento que já aconteceu, a data antiga continua permitida.
function setDateLimits() {
  const dateInput = document.getElementById("eventDate");
  const today = addDays(0);
  const event = editingEventId ? findById(db.events, editingEventId) : null;
  dateInput.min = (event && event.date < today) ? event.date : today;
  syncEndDate();
}

// Mostra os botões certos conforme o status do evento aberto
function updateEventFormButtons() {
  const draftButton = document.getElementById("saveDraftBtn");
  const publishButton = document.getElementById("publishBtn");
  const info = document.getElementById("eventStatusInfo");
  const event = editingEventId ? findById(db.events, editingEventId) : null;

  if (event && event.status === "Publicado") {
    // Evento já publicado (ou finalizado): só salva as alterações
    draftButton.classList.add("hidden");
    publishButton.innerHTML = '<i class="bi bi-check-lg"></i> Salvar alterações';
    info.textContent = "Status atual: " + getEventStatus(event) + ".";
  } else {
    // Evento novo ou rascunho: pode salvar para depois ou publicar
    draftButton.classList.remove("hidden");
    publishButton.innerHTML = '<i class="bi bi-send"></i> Publicar evento';
    info.textContent = event
      ? "Status atual: Rascunho. Publique quando quiser abrir as inscrições."
      : "Salve como rascunho para terminar depois ou publique para abrir as inscrições.";
  }
}

// Botão principal (submit): "Publicar evento" ou "Salvar alterações"
function saveEvent(submitEvent) {
  submitEvent.preventDefault();
  storeEvent("Publicado");
}

// Botão "Salvar rascunho": confere os campos obrigatórios e salva como rascunho
function saveEventDraft() {
  const form = document.getElementById("eventForm");
  if (!form.reportValidity()) return; // mostra os avisos de campo obrigatório
  storeEvent("Rascunho");
}

// Salva o evento com o status escolhido pelo botão clicado
function storeEvent(status) {
  // Lê os campos do formulário
  const eventData = {
    name: document.getElementById("eventName").value.trim(),
    category: document.getElementById("eventCategory").value,
    status: status,
    date: document.getElementById("eventDate").value,
    time: document.getElementById("eventTime").value,
    endDate: document.getElementById("eventEndDate").value,
    endTime: document.getElementById("eventEndTime").value,
    number: document.getElementById("eventNumber").value.trim(),
    complement: document.getElementById("eventComplement").value.trim(),
    visibility: document.getElementById("eventVisibility").value,
    ticketType: document.getElementById("eventTicketType").value,
    paymentLink: document.getElementById("eventPaymentLink").value.trim(),
    image: document.getElementById("eventImage").value.trim(),
    featured: document.getElementById("eventFeatured").checked,
    cep: document.getElementById("eventCep").value.trim(),
    location: document.getElementById("eventLocation").value.trim(),
    city: document.getElementById("eventCity").value.trim(),
    capacity: Number(document.getElementById("eventCapacity").value),
    price: Number(document.getElementById("eventPrice").value),
    description: document.getElementById("eventDescription").value.trim()
  };

  if (eventData.capacity < 1) {
    showToast("A capacidade precisa ser de pelo menos 1 vaga.", "error");
    return;
  }

  // Não deixa criar evento com data de início no passado (retroativo).
  // Ao editar, só bloqueia se a data foi alterada para o passado.
  const original = editingEventId ? findById(db.events, editingEventId) : null;
  const dateChanged = !original || original.date !== eventData.date;
  if (dateChanged && eventData.date < addDays(0)) {
    showToast("A data de início não pode ser anterior a hoje.", "error");
    return;
  }

  // A data de término deve ser igual ou posterior à data de início
  if (eventData.endDate < eventData.date) {
    showToast("A data de término deve ser igual ou posterior à data de início.", "error");
    return;
  }

  // No mesmo dia, o horário de término precisa ser depois do de início
  if (eventEndText(eventData) <= eventStartText(eventData)) {
    showToast("O horário de término precisa ser depois do horário de início.", "error");
    return;
  }

  // Evento pago precisa ter valor; evento gratuito fica com valor zero
  if (eventData.ticketType === "Pago" && eventData.price <= 0) {
    showToast("Informe o valor da inscrição do evento pago.", "error");
    return;
  }
  if (eventData.ticketType === "Gratuito") {
    eventData.price = 0;
    eventData.paymentLink = "";
  }
  // A imagem, se preenchida, também precisa ser um endereço https
  if (eventData.image !== "" && !eventData.image.startsWith("https://")) {
    showToast("O link da imagem deve começar com https://", "error");
    return;
  }

  // O link de pagamento, se preenchido, precisa ser um endereço seguro (https)
  if (eventData.paymentLink !== "" && !eventData.paymentLink.startsWith("https://")) {
    showToast("O link de pagamento deve começar com https://", "error");
    return;
  }

  // Para publicar, o evento não pode ter terminado (exceto ao editar um evento
  // que já foi publicado antes, por exemplo para corrigir um texto)
  const wasPublished = editingEventId && findById(db.events, editingEventId).status === "Publicado";
  if (status === "Publicado" && !wasPublished && hasEventEnded(eventData)) {
    showToast("Para publicar, a data e o horário de término precisam estar no futuro.", "error");
    return;
  }

  if (editingEventId) {
    // Editar: junta os dados novos com os que já existiam (ex.: previsão do tempo)
    const event = findById(db.events, editingEventId);
    Object.assign(event, eventData);
    if (pendingWeather) event.weather = pendingWeather;
    if (pendingLocation) {
      event.latitude = pendingLocation.latitude;
      event.longitude = pendingLocation.longitude;
    }
    if (wasPublished) {
      showToast("Alterações salvas.", "success");
    } else if (status === "Publicado") {
      showToast("Evento publicado! As inscrições estão abertas.", "success");
    } else {
      showToast("Rascunho salvo.", "success");
    }
    // Se a capacidade aumentou, quem está na lista de espera pode ganhar vaga
    promoteWaitlist(event.id);
  } else {
    // Novo: cria um id e adiciona na lista
    eventData.id = nextId(db.events);
    eventData.weather = pendingWeather;
    if (pendingLocation) {
      eventData.latitude = pendingLocation.latitude;
      eventData.longitude = pendingLocation.longitude;
    }
    db.events.push(eventData);
    showToast(status === "Publicado" ? "Evento publicado! As inscrições estão abertas." : "Rascunho salvo. Publique quando estiver pronto.", "success");
  }

  pendingWeather = null;
  pendingLocation = null;
  saveData();
  closeModal("modal-event");
  renderAll();
}

// Ícone "Publicar" na lista de eventos (só aparece em rascunhos)
function publishEvent(eventId) {
  const event = findById(db.events, eventId);

  if (hasEventEnded(event)) {
    showToast("Este rascunho já terminou (data e horário). Edite antes de publicar.", "error");
    return;
  }

  event.status = "Publicado";
  saveData();
  renderAll();
  showToast("\"" + event.name + "\" publicado! As inscrições estão abertas.", "success");
}

function deleteEvent(eventId) {
  askConfirmation("Excluir evento", "Excluir este evento? As inscrições e a programação dele também serão apagadas. Os participantes continuam cadastrados.", "Excluir", function () {
    // Remove o evento
    db.events = db.events.filter(function (event) {
      return event.id !== eventId;
    });

    // Remove o que só existe por causa dele: inscrições e atividades
    db.registrations = db.registrations.filter(function (registration) {
      return registration.eventId !== eventId;
    });
    db.sessions = db.sessions.filter(function (session) {
      return session.eventId !== eventId;
    });

    // Convidados do evento também saem
    db.guests = db.guests.filter(function (guest) {
      return guest.eventId !== eventId;
    });

    // Palestrantes continuam cadastrados, só ficam "Sem evento"
    db.speakers.forEach(function (speaker) {
      if (speaker.eventId === eventId) speaker.eventId = null;
    });

    saveData();
    renderAll();
    showToast("Evento excluído.", "error");
  });
}

function showEventDetails(eventId) {
  const event = findById(db.events, eventId);

  const speakers = db.speakers
    .filter(function (speaker) {
      return speaker.eventId === eventId;
    })
    .map(function (speaker) {
      return escapeHTML(speaker.name);
    });

  const weather = event.weather ? weatherText(event.weather) : "sem previsão salva (edite o evento e consulte o clima).";

  document.getElementById("detailsTitle").textContent = event.name;
  document.getElementById("detailsContent").innerHTML =
    "<p>" + escapeHTML(event.description || "Sem descrição.") + "</p>" +
    "<p><strong>Quando:</strong> " + escapeHTML(eventPeriod(event)) + "</p>" +
    "<p><strong>Local:</strong> " + escapeHTML(eventAddress(event)) + ", " + escapeHTML(event.city) + "</p>" +
    "<p><strong>Ingresso:</strong> " + priceText(event) + " · <strong>Participação:</strong> " + escapeHTML(event.visibility || "Aberto ao público") + "</p>" +
    "<p><strong>Vagas:</strong> " + countEventRegistrations(eventId) + " de " + event.capacity + " ocupadas</p>" +
    "<p><strong>Status:</strong> " + getEventStatus(event) + "</p>" +
    "<p><strong>Palestrantes:</strong> " + (speakers.length ? speakers.join(", ") : "a definir") + "</p>" +
    "<p><strong>Clima:</strong> " + weather + "</p>" +
    mapHTML(event);

  openModal("modal-details");
}

// Mapa do local (OpenStreetMap) usando a latitude e a longitude do evento
function mapHTML(event) {
  if (event.latitude === undefined || event.latitude === null) {
    return '<p class="note">Sem mapa: edite o evento e clique em "Consultar localização e clima".</p>';
  }
  return '<iframe class="event-map" title="Mapa do local do evento" loading="lazy" src="' +
    mapUrl(event.latitude, event.longitude) + '"></iframe>';
}

// "nublado, 18°C a 25°C em 01/12/2026"
function weatherText(weather) {
  return weather.description + ", " + weather.min + "°C a " + weather.max + "°C em " + formatDate(weather.date);
}

// --- Alerta de feriado: consulta a BrasilAPI quando a data muda ---
function handleDateChange() {
  const date = document.getElementById("eventDate").value;
  const message = document.getElementById("holidayMessage");
  message.textContent = "";

  if (date === "") return;

  const year = date.slice(0, 4);
  searchHolidays(
    year,
    function (holidays) {
      // Procura um feriado com a mesma data do evento
      const holiday = holidays.find(function (item) {
        return item.date === date;
      });
      if (holiday) {
        message.textContent = "Atenção: " + formatDate(date) + " é feriado nacional (" + holiday.name + ").";
        showToast("A data escolhida é feriado: " + holiday.name + ".", "warning");
      }
    },
    function () {
      // Se a API falhar, não atrapalha o cadastro: só não mostra o alerta
    }
  );
}

// --- CEP: preenche o endereço automaticamente (RF06) ---
function handleCepChange() {
  const cep = document.getElementById("eventCep").value;
  const message = document.getElementById("cepMessage");

  if (cep.trim() === "") return;

  message.textContent = "Buscando endereço...";

  searchCep(
    cep,
    function (address) {
      // Monta "Rua X, Bairro" e "Cidade, UF" com o que a BrasilAPI devolveu
      const street = address.street ? address.street + ", " : "";
      document.getElementById("eventLocation").value = street + (address.neighborhood || "");
      document.getElementById("eventCity").value = address.city + ", " + address.state;
      message.textContent = "Endereço preenchido. Complete com o número e o complemento.";
    },
    function (errorMessage) {
      message.textContent = errorMessage;
      showToast(errorMessage, "error");
    }
  );
}

// --- Localização (API Ninjas) + clima (Open-Meteo) ---
// A previsão consultada fica guardada aqui até o evento ser salvo
let pendingWeather = null;
// A localização (latitude e longitude) também fica guardada: ela desenha o mapa
let pendingLocation = null;

function handleWeatherLookup() {
  const city = document.getElementById("eventCity").value.trim();
  const date = document.getElementById("eventDate").value;
  const message = document.getElementById("weatherMessage");

  if (city === "" || date === "") {
    message.textContent = "Preencha a cidade e a data do evento.";
    return;
  }

  message.textContent = "Consultando localização...";

  // Passo 1: a API Ninjas devolve latitude e longitude da cidade
  searchCityLocation(
    city,
    function (place) {
      message.textContent = "Localização: " + place.name + " (" + place.state + "). Consultando clima...";
      pendingLocation = { latitude: place.latitude, longitude: place.longitude };

      // Passo 2: com as coordenadas, a Open-Meteo devolve a previsão
      searchWeather(
        place.latitude,
        place.longitude,
        date,
        function (weather) {
          pendingWeather = weather;
          message.textContent = place.name + " (lat. " + place.latitude.toFixed(2) + ", long. " + place.longitude.toFixed(2) + "): " + weatherText(weather);
          showToast("Previsão do tempo carregada.", "success");
        },
        function (errorMessage) {
          message.textContent = "Localização: " + place.name + ". " + errorMessage;
        }
      );
    },
    function (errorMessage) {
      message.textContent = errorMessage;
      showToast(errorMessage, "error");
    }
  );
}


/* ---------- 9. Participantes ---------- */

function renderParticipants() {
  if (participantsTable) {
    participantsTable.destroy();
    participantsTable = null;
  }

  let rows = "";
  db.participants.forEach(function (participant) {
    rows +=
      "<tr>" +
        "<td><strong>" + escapeHTML(participant.name) + "</strong></td>" +
        "<td>" + escapeHTML(participant.cpf) + "</td>" +
        "<td>" + escapeHTML(participant.email) + "</td>" +
        "<td>" + escapeHTML(participant.phone || "—") + "</td>" +
        "<td>" + countParticipantRegistrations(participant.id) + "</td>" +
        "<td>" +
          iconButton("btn-participant-register", "Inscrever em evento", "bi-ticket-perforated", participant.id) +
          iconButton("btn-participant-edit", "Editar", "bi-pencil", participant.id) +
          iconButton("btn-participant-delete", "Excluir", "bi-trash", participant.id, true) +
        "</td>" +
      "</tr>";
  });
  document.getElementById("participantsBody").innerHTML = rows;

  connectButtons(".btn-participant-register", openRegistrationForm);
  connectButtons(".btn-participant-edit", openParticipantForm);
  connectButtons(".btn-participant-delete", deleteParticipant);

  participantsTable = new DataTable("#participantsTable", {
    pageLength: 5,
    lengthMenu: [5, 10, 25],
    order: [],
    autoWidth: false,
    language: TABLE_LANGUAGE
  });
}

function openParticipantForm(participantId) {
  document.getElementById("participantForm").reset();
  editingParticipantId = participantId || null;

  if (editingParticipantId) {
    const participant = findById(db.participants, editingParticipantId);
    document.getElementById("participantFormTitle").textContent = "Editar participante";
    document.getElementById("participantName").value = participant.name;
    document.getElementById("participantCpf").value = participant.cpf;
    document.getElementById("participantEmail").value = participant.email;
    document.getElementById("participantPhone").value = participant.phone;
  } else {
    document.getElementById("participantFormTitle").textContent = "Novo participante";
  }

  openModal("modal-participant");
}

function saveParticipant(submitEvent) {
  submitEvent.preventDefault();

  const cpfNumbers = onlyNumbers(document.getElementById("participantCpf").value);

  // Validação 1: CPF com 11 números
  if (cpfNumbers.length !== 11) {
    showToast("Informe um CPF com 11 números.", "error");
    return;
  }

  // Validação 2: CPF não pode estar em outro participante
  const cpfInUse = db.participants.some(function (participant) {
    return onlyNumbers(participant.cpf) === cpfNumbers && participant.id !== editingParticipantId;
  });
  if (cpfInUse) {
    showToast("Já existe um participante com este CPF.", "error");
    return;
  }

  const participantData = {
    name: document.getElementById("participantName").value.trim(),
    cpf: formatCpf(cpfNumbers),
    email: document.getElementById("participantEmail").value.trim(),
    phone: document.getElementById("participantPhone").value.trim()
  };

  if (editingParticipantId) {
    Object.assign(findById(db.participants, editingParticipantId), participantData);
    showToast("Participante atualizado com sucesso.", "success");
  } else {
    participantData.id = nextId(db.participants);
    db.participants.push(participantData);
    showToast("Participante cadastrado. Use o ícone de ingresso para inscrevê-lo em um evento.", "success");
  }

  saveData();
  closeModal("modal-participant");
  renderAll();
}

function deleteParticipant(participantId) {
  askConfirmation("Excluir participante", "Excluir este participante? As inscrições dele também serão apagadas.", "Excluir", function () {
    db.participants = db.participants.filter(function (participant) {
      return participant.id !== participantId;
    });
    db.registrations = db.registrations.filter(function (registration) {
      return registration.participantId !== participantId;
    });

    saveData();
    renderAll();
    showToast("Participante excluído.", "error");
  });
}


/* ---------- 10. Inscrições e check-in ---------- */

function renderRegistrations() {
  if (registrationsTable) {
    registrationsTable.destroy();
    registrationsTable = null;
  }

  const active = getActiveRegistrations();
  const confirmed = active.filter(function (registration) {
    return registration.status === "Confirmada";
  });
  const present = confirmed.filter(function (registration) {
    return registration.checkedIn;
  }).length;
  const waiting = db.registrations.filter(function (registration) {
    return registration.status === "Lista de espera";
  }).length;

  document.getElementById("regTotal").textContent = active.length;
  document.getElementById("regPresent").textContent = present;
  document.getElementById("regPending").textContent = confirmed.length - present;
  document.getElementById("regWaitlist").textContent = waiting;

  let rows = "";
  db.registrations.forEach(function (registration) {
    rows +=
      "<tr>" +
        "<td>" + escapeHTML(getParticipantName(registration.participantId)) + "</td>" +
        "<td>" + escapeHTML(getEventName(registration.eventId)) + "</td>" +
        "<td data-order=\"" + escapeHTML(registration.date || "") + "\">" + formatDate(registration.date) + "</td>" +
        "<td>" + statusCell(registration) + "</td>" +
        "<td>" + checkinCell(registration) + "</td>" +
        "<td>" + actionButtons(registration) + "</td>" +
      "</tr>";
  });

  if (rows === "") {
    rows = '<tr><td colspan="6">Nenhuma inscrição cadastrada.</td></tr>';
  }
  document.getElementById("registrationsBody").innerHTML = rows;

  connectButtons(".btn-confirm-registration", confirmRegistration);
  connectButtons(".btn-checkin", toggleCheckin);
  connectButtons(".btn-cancel-registration", cancelRegistration);
  connectButtons(".btn-reactivate-registration", reactivateRegistration);
  connectButtons(".btn-ticket", showTicket);
  connectButtons(".btn-certificate", showCertificate);

  registrationsTable = new DataTable("#registrationsTable", {
    pageLength: 5,
    lengthMenu: [5, 10, 25],
    order: [],
    autoWidth: false,
    columnDefs: [
      { targets: 5, orderable: false }
    ],
    language: TABLE_LANGUAGE
  });
}

// Etiqueta de status + observação (posição na fila ou reativação)
function statusCell(registration) {
  let html = '<span class="status ' + getStatusClass(registration.status) + '">' + registration.status + "</span>";

  if (registration.status === "Lista de espera") {
    const position = getWaitlist(registration.eventId).indexOf(registration) + 1;
    html += '<small class="status-note">' + position + "º na fila</small>";
  }
  if (registration.reactivatedOn) {
    html += '<small class="status-note">Reativada em ' + formatDate(registration.reactivatedOn) + "</small>";
  }
  if (isAwaitingPayment(registration)) {
    html += '<small class="status-note">Aguardando pagamento</small>';
  }
  if (registration.source) {
    html += '<small class="status-note">Via ' + registration.source + "</small>";
  }
  return html;
}

// Inscrição pendente em evento pago = aguardando pagamento
function isAwaitingPayment(registration) {
  const event = findById(db.events, registration.eventId);
  return registration.status === "Pendente" && event && isPaidEvent(event);
}

// Coluna de check-in: só faz sentido para inscrição confirmada
function checkinCell(registration) {
  if (registration.status === "Confirmada") {
    return registration.checkedIn
      ? '<span class="status">Presente</span>'
      : '<span class="status pending">Aguardando</span>';
  }
  if (registration.status === "Pendente") {
    return '<small class="status-note">Confirme antes</small>';
  }
  return "—";
}

// Cada status tem as suas ações
function actionButtons(registration) {
  const id = registration.id;
  const cancel = iconButton("btn-cancel-registration", "Cancelar inscrição", "bi-x-circle", id, true);

  if (isAwaitingPayment(registration)) {
    return iconButton("btn-confirm-registration", "Confirmar pagamento", "bi-cash-coin", id) + cancel;
  }
  if (registration.status === "Pendente") {
    return iconButton("btn-confirm-registration", "Confirmar inscrição", "bi-check-lg", id) + cancel;
  }
  if (registration.status === "Confirmada") {
    const ticket = iconButton("btn-ticket", "Ver ingresso (QR Code)", "bi-qr-code", id);
    const checkin = registration.checkedIn
      ? iconButton("btn-checkin", "Desfazer check-in", "bi-arrow-counterclockwise", id)
      : iconButton("btn-checkin", "Fazer check-in (marcar presença)", "bi-person-check", id);
    // Certificado só para quem esteve presente
    const certificate = registration.checkedIn
      ? iconButton("btn-certificate", "Emitir certificado", "bi-award", id)
      : "";
    return ticket + checkin + certificate + cancel;
  }
  if (registration.status === "Lista de espera") {
    return cancel;
  }
  // Cancelada: pode voltar atrás
  return iconButton("btn-reactivate-registration", "Reativar inscrição", "bi-arrow-repeat", id);
}

// Abre a janela de inscrição. Se vier um participante (ícone de ingresso
// na tela Participantes), ele já aparece selecionado.
function openRegistrationForm(participantId) {
  document.getElementById("registrationForm").reset();
  fillSelect("registrationParticipant", db.participants, participantId || null, "Selecione o participante");
  // Só eventos publicados aparecem: rascunho e finalizado não recebem inscrições
  fillSelect("registrationEvent", getOpenEvents(), null, "Selecione o evento");
  openModal("modal-registration");
}

function createRegistration(participantId, eventId, status) {
  const registration = {
    id: nextId(db.registrations),
    participantId: participantId,
    eventId: eventId,
    date: addDays(0),
    status: status,
    checkedIn: false
  };
  db.registrations.push(registration);
  return registration;
}

function saveRegistration(submitEvent) {
  submitEvent.preventDefault();

  const participantId = Number(document.getElementById("registrationParticipant").value);
  const eventId = Number(document.getElementById("registrationEvent").value);
  const status = document.getElementById("registrationStatus").value;

  // Validação 0: o evento precisa estar publicado (proteção extra, além do select)
  if (!isEventOpen(eventId)) {
    showToast("Este evento não está aberto para inscrições (rascunho ou finalizado).", "error");
    return;
  }

  // Validação 1: a pessoa já tem inscrição aberta neste evento (inclusive na fila)
  const open = findOpenRegistration(participantId, eventId);
  if (open) {
    showToast("Este participante já tem inscrição neste evento (" + open.status + ").", "error");
    return;
  }

  // Validação 2: a pessoa já se inscreveu e cancelou -> reativa a inscrição antiga,
  // em vez de criar outra (assim o histórico fica em uma linha só)
  const cancelled = db.registrations.find(function (registration) {
    return registration.participantId === participantId &&
      registration.eventId === eventId &&
      registration.status === "Cancelada";
  });
  closeModal("modal-registration");
  if (cancelled) {
    reactivateRegistration(cancelled.id);
    return;
  }

  // Validação 3: evento lotado -> vai para a lista de espera
  if (isEventFull(eventId)) {
    createRegistration(participantId, eventId, "Lista de espera");
    const position = getWaitlist(eventId).length;
    showToast("Evento lotado: inscrição na lista de espera (" + position + "º na fila).", "warning");
  } else {
    createRegistration(participantId, eventId, status);
    showToast("Inscrição realizada com sucesso.", "success");
  }

  saveData();
  renderAll();
}

// Pendente -> Confirmada
// (em evento pago, este botão é o "Confirmar pagamento")
function confirmRegistration(registrationId) {
  const registration = findById(db.registrations, registrationId);
  const wasPayment = isAwaitingPayment(registration);
  registration.status = "Confirmada";

  saveData();
  renderAll();
  showToast(wasPayment ? "Pagamento confirmado: ingresso liberado." : "Inscrição confirmada.", "success");
}

// Check-in = marcar que a pessoa chegou ao evento (presença)
function toggleCheckin(registrationId) {
  const registration = findById(db.registrations, registrationId);
  registration.checkedIn = !registration.checkedIn;

  saveData();
  renderAll();
  showToast(registration.checkedIn ? "Check-in feito: presença registrada!" : "Check-in desfeito.", "success");
}

function cancelRegistration(registrationId) {
  askConfirmation("Cancelar inscrição", "Cancelar esta inscrição? A vaga será liberada para a lista de espera.", "Cancelar inscrição", function () {
    const registration = findById(db.registrations, registrationId);
    registration.status = "Cancelada";
    registration.checkedIn = false;

    showToast("Inscrição cancelada.", "error");

    // A vaga liberada vai para o primeiro da lista de espera
    promoteWaitlist(registration.eventId);

    saveData();
    renderAll();
  });
}

// Participante cancelou e voltou atrás
function reactivateRegistration(registrationId) {
  const registration = findById(db.registrations, registrationId);

  // Não reativa se o evento voltou para rascunho ou já foi finalizado
  if (!isEventOpen(registration.eventId)) {
    showToast("Não é possível reativar: o evento não está aberto para inscrições.", "error");
    return;
  }

  registration.reactivatedOn = addDays(0);

  // Se ainda há vaga, volta como confirmada; se lotou, entra no fim da fila
  if (isEventFull(registration.eventId)) {
    registration.status = "Lista de espera";
    // Sai do lugar antigo e vai para o fim da lista (fila por ordem de chegada)
    db.registrations = db.registrations.filter(function (item) {
      return item.id !== registration.id;
    });
    registration.id = nextId(db.registrations);
    db.registrations.push(registration);
    showToast("Inscrição reativada, mas o evento lotou: foi para a lista de espera.", "warning");
  } else {
    registration.status = "Confirmada";
    showToast("Inscrição reativada e confirmada.", "success");
  }

  saveData();
  renderAll();
}

// Enquanto houver vaga, o primeiro da lista de espera sobe para "Pendente"
function promoteWaitlist(eventId) {
  let waitlist = getWaitlist(eventId);

  while (waitlist.length > 0 && !isEventFull(eventId)) {
    const next = waitlist[0];
    next.status = "Pendente";
    showToast(getParticipantName(next.participantId) + " saiu da lista de espera. Confirme a inscrição.", "success");
    waitlist = getWaitlist(eventId);
  }
}


// ----- Ingresso com QR Code -----

// Código do ingresso: "EVH-" + id com 4 dígitos. Ex.: inscrição 5 -> "EVH-0005"
function ticketCode(registrationId) {
  return "EVH-" + String(registrationId).padStart(4, "0");
}

function showTicket(registrationId) {
  document.getElementById("ticketContent").innerHTML = ticketHTML(registrationId);
  openModal("modal-ticket");
}

// HTML do ingresso (usado pelo organizador e na inscrição pela agenda pública)
function ticketHTML(registrationId) {
  const registration = findById(db.registrations, registrationId);
  const event = findById(db.events, registration.eventId);
  const code = ticketCode(registrationId);

  return '<p class="eyebrow">INGRESSO</p>' +
    "<h3>" + escapeHTML(event.name) + "</h3>" +
    "<p>" + escapeHTML(eventPeriod(event)) + "</p>" +
    "<p>" + escapeHTML(eventAddress(event)) + ", " + escapeHTML(event.city) + "</p>" +
    '<img class="ticket-qr" src="' + qrCodeUrl(code) + '" alt="QR Code do ingresso ' + code + '">' +
    '<p class="ticket-code">' + code + "</p>" +
    "<p><strong>" + escapeHTML(getParticipantName(registration.participantId)) + "</strong></p>" +
    '<p class="note">Apresente este QR Code na entrada do evento.</p>';
}

// Check-in digitando (ou lendo com a câmera do celular) o código do ingresso
function handleCheckinByCode(submitEvent) {
  submitEvent.preventDefault();

  const input = document.getElementById("ticketCodeInput");
  const code = input.value.trim().toUpperCase();
  const message = document.getElementById("ticketCodeMessage");

  // Procura a inscrição cujo código é igual ao digitado
  const registration = db.registrations.find(function (item) {
    return ticketCode(item.id) === code;
  });

  if (!registration) {
    message.textContent = "Ingresso " + code + " não encontrado.";
    showToast("Ingresso não encontrado.", "error");
    return;
  }
  if (registration.status !== "Confirmada") {
    message.textContent = "Ingresso com status \"" + registration.status + "\": check-in não permitido.";
    showToast("Check-in não permitido para este ingresso.", "error");
    return;
  }
  if (registration.checkedIn) {
    message.textContent = getParticipantName(registration.participantId) + " já fez check-in.";
    showToast("Este ingresso já foi usado.", "warning");
    return;
  }

  registration.checkedIn = true;
  saveData();
  renderAll();
  input.value = "";
  message.textContent = "Bem-vindo(a), " + getParticipantName(registration.participantId) + "! Presença registrada.";
  showToast("Check-in feito pelo ingresso " + code + ".", "success");
}

// ----- Certificado de participação -----
function showCertificate(registrationId) {
  const registration = findById(db.registrations, registrationId);
  const event = findById(db.events, registration.eventId);

  document.getElementById("certificateContent").innerHTML =
    '<p class="eyebrow">EVENTHUB CORPORATE</p>' +
    "<h2>Certificado de participação</h2>" +
    "<p>Certificamos que</p>" +
    '<p class="certificate-name">' + escapeHTML(getParticipantName(registration.participantId)) + "</p>" +
    "<p>participou do evento <strong>" + escapeHTML(event.name) + "</strong>, realizado " +
      (isMultiDay(event) ? "de " + formatDate(event.date) + " a " + formatDate(event.endDate) : "em " + formatDate(event.date)) +
      ", em " + escapeHTML(event.city) + ".</p>" +
    '<p class="certificate-code">Código de validação: ' + ticketCode(registrationId) + "</p>" +
    '<div class="certificate-sign"><span></span><small>Organização do evento</small></div>';

  openModal("modal-certificate");
}

// Imprime só a janela escolhida (o CSS de impressão esconde o resto).
// Na janela de impressão dá para escolher "Salvar como PDF".
function printModal(modalId) {
  const modal = document.querySelector("#" + modalId + " .modal");
  modal.classList.add("print-area");
  window.print();
  modal.classList.remove("print-area");
}


/* ---------- Divulgação: agenda pública, WhatsApp e e-mail ---------- */

// Endereço da agenda pública e de um evento (para compartilhar)
function agendaLink() {
  return window.location.origin + window.location.pathname + "#agenda";
}

function eventLink(eventId) {
  return window.location.origin + window.location.pathname + "#evento-" + eventId;
}

// Eventos que aparecem na agenda pública: publicados e abertos ao público.
// Os destacados (anúncio) vêm primeiro; depois, por data.
function getPublicEvents() {
  return db.events
    .filter(function (event) {
      return getEventStatus(event) === "Publicado" && !isPrivateEvent(event);
    })
    .sort(function (a, b) {
      if (Boolean(a.featured) !== Boolean(b.featured)) return a.featured ? -1 : 1;
      return a.date.localeCompare(b.date);
    });
}

function showAgenda(highlightId) {
  document.getElementById("loginScreen").classList.add("hidden");
  document.getElementById("appShell").classList.add("hidden");
  document.getElementById("publicAgenda").classList.remove("hidden");
  document.getElementById("inviteCodeMessage").textContent = "";
  renderAgenda(highlightId);
  window.scrollTo(0, 0);
}

// Sai da agenda: volta para o sistema (se logado) ou para o login
function leaveAgenda() {
  document.getElementById("publicAgenda").classList.add("hidden");
  history.replaceState(null, "", window.location.pathname); // tira o #agenda do endereço
  if (localStorage.getItem("eventhub_logged")) {
    showApp();
  } else {
    document.getElementById("loginScreen").classList.remove("hidden");
  }
}

function renderAgenda(highlightId) {
  const events = getPublicEvents();
  const list = document.getElementById("agendaList");

  if (events.length === 0) {
    list.innerHTML = '<div class="panel"><p>Nenhum evento aberto no momento.</p></div>';
    return;
  }

  let cards = "";
  events.forEach(function (event) {
    const freeSpots = event.capacity - countEventRegistrations(event.id);
    const highlight = event.id === highlightId ? " highlight" : "";
    cards +=
      '<article class="agenda-card' + (event.featured ? " featured" : "") + highlight + '" id="card-evento-' + event.id + '">' +
        (event.image ? '<img class="agenda-image" src="' + escapeHTML(event.image) + '" alt="Imagem do evento ' + escapeHTML(event.name) + '">' : "") +
        (event.featured ? '<span class="featured-tag"><i class="bi bi-star-fill"></i> Destaque</span>' : "") +
        '<span class="soft-tag">' + escapeHTML(event.category) + "</span>" +
        "<h3>" + escapeHTML(event.name) + "</h3>" +
        "<p>" + escapeHTML(event.description || "") + "</p>" +
        '<ul class="agenda-info">' +
          '<li><i class="bi bi-calendar3"></i> ' + escapeHTML(eventPeriod(event)) + "</li>" +
          '<li><i class="bi bi-geo-alt"></i> ' + escapeHTML(eventAddress(event)) + ", " + escapeHTML(event.city) + "</li>" +
          '<li><i class="bi bi-ticket-perforated"></i> ' + priceText(event) + "</li>" +
          '<li><i class="bi bi-people"></i> ' + (freeSpots > 0 ? freeSpots + " vagas disponíveis" : "Lotado: inscrições vão para a lista de espera") + "</li>" +
        "</ul>" +
        '<div class="agenda-actions">' +
          '<button class="btn btn-primary btn-join" type="button" data-id="' + event.id + '">Quero participar</button>' +
          '<button class="btn btn-outline btn-share" type="button" data-id="' + event.id + '"><i class="bi bi-whatsapp"></i> Compartilhar</button>' +
        "</div>" +
      "</article>";
  });
  list.innerHTML = cards;

  connectButtons(".btn-join", function (eventId) {
    openPublicRegistration(eventId, null);
  });
  connectButtons(".btn-share", shareOnWhatsApp);

  // Se veio pelo link de um evento, rola até ele
  if (highlightId) {
    const card = document.getElementById("card-evento-" + highlightId);
    if (card) card.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

// Compartilhar no WhatsApp: abre o WhatsApp com um texto pronto e o link do evento
function shareOnWhatsApp(eventId) {
  const event = findById(db.events, eventId);
  const text = "Participe do evento " + event.name + "! " + eventPeriod(event) + ", " +
    eventAddress(event) + " - " + event.city + ". Ingresso: " + priceText(event) +
    ". Inscreva-se: " + eventLink(eventId);
  window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank");
}

// ----- Inscrição feita pelo próprio participante -----
let publicEventId = null;   // evento escolhido
let publicGuestId = null;   // convidado (só em evento privado)

function openPublicRegistration(eventId, guestId) {
  const event = findById(db.events, eventId);
  publicEventId = eventId;
  publicGuestId = guestId;

  document.getElementById("publicRegistrationForm").reset();
  document.getElementById("publicRegistrationTitle").textContent = "Inscrição: " + event.name;
  document.getElementById("publicEventInfo").innerHTML =
    "<p>" + escapeHTML(eventPeriod(event)) + " · " + escapeHTML(event.city) + "</p>" +
    "<p><strong>Ingresso:</strong> " + priceText(event) +
    (isPaidEvent(event) ? " (a inscrição fica pendente até o pagamento)" : " (seu ingresso sai na hora)") + "</p>";

  // Convidado: nome e e-mail já vêm preenchidos
  if (guestId) {
    const guest = findById(db.guests, guestId);
    document.getElementById("pubName").value = guest.name;
    document.getElementById("pubEmail").value = guest.email;
  }

  openModal("modal-public-registration");
}

function handlePublicRegistration(submitEvent) {
  submitEvent.preventDefault();

  const event = findById(db.events, publicEventId);
  const cpfNumbers = onlyNumbers(document.getElementById("pubCpf").value);
  const email = document.getElementById("pubEmail").value.trim().toLowerCase();

  if (cpfNumbers.length !== 11) {
    showToast("Informe um CPF com 11 números.", "error");
    return;
  }
  if (!isValidEmail(email)) {
    showToast("Digite um e-mail válido.", "error");
    return;
  }
  if (!isEventOpen(event.id)) {
    showToast("Este evento não está mais aberto para inscrições.", "error");
    return;
  }

  // A pessoa já existe? (procura pelo CPF). Se não, cria o participante.
  let participant = db.participants.find(function (item) {
    return onlyNumbers(item.cpf) === cpfNumbers;
  });
  if (!participant) {
    participant = {
      id: nextId(db.participants),
      name: document.getElementById("pubName").value.trim(),
      cpf: formatCpf(cpfNumbers),
      email: email,
      phone: document.getElementById("pubPhone").value.trim()
    };
    db.participants.push(participant);
  }

  if (findOpenRegistration(participant.id, event.id)) {
    showToast("Você já está inscrito(a) neste evento.", "error");
    return;
  }

  // Regras: lotado -> lista de espera | gratuito -> confirmada | pago -> pendente
  let status = isPaidEvent(event) ? "Pendente" : "Confirmada";
  if (isEventFull(event.id)) status = "Lista de espera";

  const registration = createRegistration(participant.id, event.id, status);
  registration.source = publicGuestId ? "código de acesso" : "agenda pública";

  if (publicGuestId) {
    findById(db.guests, publicGuestId).status = "Inscrito";
  }

  saveData();
  closeModal("modal-public-registration");
  renderAgenda(null);
  showPublicResult(registration);
}

// Depois de se inscrever: ingresso (gratuito), pagamento (pago) ou fila (lotado)
function showPublicResult(registration) {
  const event = findById(db.events, registration.eventId);
  const content = document.getElementById("publicResultContent");
  const printButton = document.getElementById("publicResultPrint");

  if (registration.status === "Confirmada") {
    content.innerHTML = '<p class="form-message success">Inscrição confirmada!</p>' + ticketHTML(registration.id);
    printButton.classList.remove("hidden");
  } else if (registration.status === "Pendente") {
    content.innerHTML =
      '<p class="eyebrow">AGUARDANDO PAGAMENTO</p>' +
      "<h3>" + escapeHTML(event.name) + "</h3>" +
      "<p>Sua vaga está reservada. Valor: <strong>" + priceText(event) + "</strong>.</p>" +
      (event.paymentLink
        ? '<a class="btn btn-primary" href="' + escapeHTML(event.paymentLink) + '" target="_blank" rel="noopener">Pagar agora</a>'
        : "<p>O organizador vai enviar as instruções de pagamento para o seu e-mail.</p>") +
      '<p class="note">Assim que o pagamento for confirmado pelo organizador, seu ingresso fica disponível.</p>';
    printButton.classList.add("hidden");
  } else {
    const position = getWaitlist(event.id).indexOf(registration) + 1;
    content.innerHTML =
      '<p class="eyebrow">LISTA DE ESPERA</p>' +
      "<h3>" + escapeHTML(event.name) + "</h3>" +
      "<p>O evento está lotado. Você é o " + position + "º da fila e será avisado se abrir uma vaga.</p>";
    printButton.classList.add("hidden");
  }

  openModal("modal-public-result");
}

// ----- Convidados de eventos privados -----
let guestsEventId = null;

// Código do convite: "CNV-" + id do evento (2 dígitos) + id do convidado (3 dígitos)
function inviteCode(guest) {
  return "CNV-" + String(guest.eventId).padStart(2, "0") + String(guest.id).padStart(3, "0");
}

function openGuests(eventId) {
  guestsEventId = eventId;
  document.getElementById("guestsTitle").textContent = "Convidados: " + getEventName(eventId);
  document.getElementById("guestForm").reset();
  renderGuests();
  openModal("modal-guests");
}

function renderGuests() {
  const guests = db.guests.filter(function (guest) {
    return guest.eventId === guestsEventId;
  });

  let rows = "";
  guests.forEach(function (guest) {
    const statusClass = guest.status === "Inscrito" ? "" : (guest.status === "Divulgação enviada" ? "waitlist" : "pending");
    rows +=
      "<tr>" +
        "<td><strong>" + escapeHTML(guest.name) + "</strong><br><small>" + escapeHTML(guest.email) + "</small></td>" +
        "<td>" + inviteCode(guest) + "</td>" +
        '<td><span class="status ' + statusClass + '">' + guest.status + "</span></td>" +
        "<td>" +
          iconButton("btn-preview-invite", "Ver como fica a divulgação", "bi-eye", guest.id) +
          iconButton("btn-send-invite", guest.status === "Convidado" ? "Enviar divulgação" : "Reenviar divulgação", "bi-envelope", guest.id) +
          iconButton("btn-remove-guest", "Remover convidado", "bi-trash", guest.id, true) +
        "</td>" +
      "</tr>";
  });

  if (rows === "") {
    rows = '<tr><td colspan="4">Nenhum convidado ainda. Adicione acima.</td></tr>';
  }
  document.getElementById("guestsBody").innerHTML = rows;

  connectButtons(".btn-preview-invite", previewInvite);
  connectButtons(".btn-send-invite", sendInvite);

  // Explica como a divulgação será enviada
  document.getElementById("emailModeInfo").textContent = isEmailConfigured()
    ? "A divulgação é enviada direto pelo sistema (EmailJS), com o modelo e a imagem do evento."
    : "EmailJS ainda não configurado (js/email-config.js): o envio abre o seu programa de e-mail com a divulgação pronta.";
  connectButtons(".btn-remove-guest", removeGuest);
}

// Monta o link "mailto:" com destinatário, assunto e texto da divulgação
function inviteMailto(guest, event) {
  const subject = "Divulgação: " + event.name;
  const body =
    "Olá, " + guest.name + "!\n\n" +
    "Temos um evento exclusivo para você: " + event.name + ".\n" +
    "Quando: " + eventPeriod(event) + "\n" +
    "Onde: " + eventAddress(event) + ", " + event.city + "\n" +
    "Ingresso: " + priceText(event) + "\n\n" +
    "Para se inscrever, acesse " + agendaLink() + " e use o código: " + inviteCode(guest) + "\n\n" +
    "Até lá!";
  return "mailto:" + guest.email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
}

function addGuest(submitEvent) {
  submitEvent.preventDefault();
  const name = document.getElementById("guestName").value.trim();
  const email = document.getElementById("guestEmail").value.trim().toLowerCase();

  if (!isValidEmail(email)) {
    showToast("Digite um e-mail válido para o convidado.", "error");
    return;
  }
  const repeated = db.guests.some(function (guest) {
    return guest.eventId === guestsEventId && guest.email === email;
  });
  if (repeated) {
    showToast("Este e-mail já está na lista de convidados.", "error");
    return;
  }

  db.guests.push({ id: nextId(db.guests), eventId: guestsEventId, name: name, email: email, status: "Convidado" });
  saveData();
  document.getElementById("guestForm").reset();
  renderGuests();
  showToast("Convidado adicionado. Clique no envelope para enviar a divulgação.", "success");
}

// ----- Modelo da divulgação por e-mail -----

// Endereço de uma imagem do próprio site (ex.: a logo), para usar no e-mail
function siteImage(fileName) {
  return window.location.origin + window.location.pathname + "assets/images/" + fileName;
}

// Dados que preenchem o modelo da divulgação
function inviteParams(guest) {
  const event = findById(db.events, guest.eventId);
  return {
    to_email: guest.email,
    to_name: guest.name,
    event_name: event.name,
    event_period: eventPeriod(event),
    event_address: eventAddress(event) + ", " + event.city,
    event_price: priceText(event),
    event_description: event.description || "",
    event_image: event.image || siteImage("eventhub-logo-colorida.png"),
    invite_code: inviteCode(guest),
    agenda_link: agendaLink()
  };
}

// HTML da divulgação. É o mesmo modelo que foi colado no painel do EmailJS
// (lá, cada valor aparece como {{nome_da_variavel}}).
function inviteHTML(p) {
  return '<div style="max-width:560px;margin:0 auto;font-family:Arial,sans-serif;color:#202136;background:#ffffff;border:1px solid #e6e6ef;border-radius:12px;overflow:hidden">' +
    '<div style="background:#6700cc;padding:18px 24px;color:#ffffff;font-size:13px;font-weight:bold;letter-spacing:2px">DIVULGAÇÃO DE EVENTO</div>' +
    '<img src="' + p.event_image + '" alt="' + p.event_name + '" style="display:block;width:100%;max-height:240px;object-fit:contain;background:#f5f6fa">' +
    '<div style="padding:24px">' +
      '<p style="margin:0 0 6px">Olá, <strong>' + p.to_name + '</strong>!</p>' +
      '<h1 style="margin:0 0 12px;font-size:24px;color:#6700cc">' + p.event_name + '</h1>' +
      '<p style="margin:0 0 16px;color:#6b6d80">' + p.event_description + '</p>' +
      '<p style="margin:4px 0"><strong>Quando:</strong> ' + p.event_period + '</p>' +
      '<p style="margin:4px 0"><strong>Onde:</strong> ' + p.event_address + '</p>' +
      '<p style="margin:4px 0 20px"><strong>Ingresso:</strong> ' + p.event_price + '</p>' +
      '<div style="padding:16px;border:2px dashed #6700cc;border-radius:10px;text-align:center">' +
        '<p style="margin:0;color:#6b6d80;font-size:13px">Seu código de acesso</p>' +
        '<p style="margin:6px 0 0;font-size:26px;font-weight:bold;letter-spacing:3px;color:#6700cc">' + p.invite_code + '</p>' +
      '</div>' +
      '<p style="margin:20px 0;text-align:center"><a href="' + p.agenda_link + '" style="display:inline-block;padding:12px 22px;border-radius:8px;background:#6700cc;color:#ffffff;font-weight:bold;text-decoration:none">Confirmar minha presença</a></p>' +
      '<p style="margin:0;color:#6b6d80;font-size:12px;text-align:center">No site, clique em "Tem um código de acesso?" e digite o código acima.</p>' +
    '</div>' +
  '</div>';
}

function previewInvite(guestId) {
  const p = inviteParams(findById(db.guests, guestId));
  // escapeHTML nos dados digitados, para um nome não virar HTML na tela
  const safe = {
    to_name: escapeHTML(p.to_name),
    event_name: escapeHTML(p.event_name),
    event_period: escapeHTML(p.event_period),
    event_address: escapeHTML(p.event_address),
    event_price: escapeHTML(p.event_price),
    event_description: escapeHTML(p.event_description),
    event_image: escapeHTML(p.event_image),
    invite_code: p.invite_code,
    agenda_link: escapeHTML(p.agenda_link)
  };
  document.getElementById("invitePreview").innerHTML = inviteHTML(safe);
  openModal("modal-invite-preview");
}

// ----- Envio da divulgação -----
// Com EmailJS configurado: envia direto. Sem ele: abre o programa de e-mail (plano B).
function sendInvite(guestId) {
  const guest = findById(db.guests, guestId);

  if (!isEmailConfigured()) {
    window.location.href = inviteMailto(guest, findById(db.events, guest.eventId));
    markInviteSent(guest);
    return;
  }

  showToast("Enviando divulgação para " + guest.email + "...", "warning");
  sendInviteEmail(
    inviteParams(guest),
    function () {
      markInviteSent(guest);
      showToast("Divulgação enviada para " + guest.name + "!", "success");
    },
    function (errorMessage) {
      showToast(errorMessage, "error");
    }
  );
}

// Envia para todos os convidados que ainda não receberam
function sendAllInvites() {
  const pending = db.guests.filter(function (guest) {
    return guest.eventId === guestsEventId && guest.status === "Convidado";
  });

  if (pending.length === 0) {
    showToast("Todos os convidados já receberam a divulgação.", "warning");
    return;
  }
  if (!isEmailConfigured()) {
    showToast("Para enviar vários de uma vez, configure o EmailJS (js/email-config.js).", "error");
    return;
  }

  pending.forEach(function (guest) {
    sendInvite(guest.id);
  });
}

function markInviteSent(guest) {
  if (guest.status === "Convidado") {
    guest.status = "Divulgação enviada";
  }
  saveData();
  renderGuests();
}

function removeGuest(guestId) {
  db.guests = db.guests.filter(function (guest) {
    return guest.id !== guestId;
  });
  saveData();
  renderGuests();
  showToast("Convidado removido.", "error");
}

// Agenda: a pessoa digita o código do convite para se inscrever no evento privado
function handleInviteCode(submitEvent) {
  submitEvent.preventDefault();
  const code = document.getElementById("inviteCodeInput").value.trim().toUpperCase();
  const message = document.getElementById("inviteCodeMessage");

  const guest = db.guests.find(function (item) {
    return inviteCode(item) === code;
  });

  if (!guest) {
    message.textContent = "Código não encontrado. Confira o código.";
    return;
  }
  if (!isEventOpen(guest.eventId)) {
    message.textContent = "Este evento não está aberto para inscrições.";
    return;
  }
  if (guest.status === "Inscrito") {
    message.textContent = "Este código já foi usado.";
    return;
  }

  message.textContent = "";
  document.getElementById("inviteCodeInput").value = "";
  openPublicRegistration(guest.eventId, guest.id);
}

// Abre a agenda quando o endereço tem #agenda ou #evento-ID
function checkAgendaLink() {
  const hash = window.location.hash;
  if (hash === "#agenda") {
    showAgenda(null);
    return true;
  }
  if (hash.startsWith("#evento-")) {
    showAgenda(Number(hash.replace("#evento-", "")));
    return true;
  }
  return false;
}


// Links de demonstração das telas, usados para gerar os wireframes no Figma.
// Ex.: #tela-events abre a tela Eventos com o usuário de demonstração;
// "-escuro" no fim abre no tema escuro (#tela-dashboard-escuro).
// Telas extras: #tela-login, #tela-cadastro, #tela-novo-evento e #tela-tour.
function checkScreenLink() {
  const hash = window.location.hash;
  if (!hash.startsWith("#tela-")) return false;

  let name = hash.replace("#tela-", "");
  const dark = name.endsWith("-escuro");
  name = name.replace("-escuro", "");
  applyTheme(dark);

  // Telas antes do login
  if (name === "login") return true;
  if (name === "cadastro") {
    showAuthView("signup");
    return true;
  }

  // Telas da área logada: entra com o usuário de demonstração
  localStorage.setItem("eventhub_logged", DEMO_EMAIL);
  showApp();
  if (name === "novo-evento") {
    showPage("events");
    openEventForm();
  } else if (name === "tour") {
    // o tour fica em js/tour-notifications.js: espera a página terminar de carregar
    window.addEventListener("load", function () {
      openTour();
    });
  } else if (PAGE_TITLES[name]) {
    showPage(name);
  }
  return true;
}


/* ---------- Anúncios: templates para divulgar o evento ---------- */

// Eventos que podem ser anunciados: publicados ou rascunhos (para preparar antes)
function getAdEvents() {
  return db.events.filter(function (event) {
    return getEventStatus(event) !== "Finalizado";
  });
}

// Prepara a tela: lista os eventos e carrega o anúncio do primeiro
function renderAdsPage() {
  const select = document.getElementById("adEvent");
  const current = Number(select.value);
  fillSelect("adEvent", getAdEvents(), current || null, "Selecione o evento");

  if (!select.value && getAdEvents().length > 0) {
    select.value = getAdEvents()[0].id;
  }
  loadAdForm();
}

// Ao trocar de evento: carrega o anúncio salvo ou um padrão com os dados do evento
function loadAdForm() {
  const event = findById(db.events, document.getElementById("adEvent").value);
  if (!event) {
    document.getElementById("adPreview").innerHTML = "<p>Cadastre um evento para criar o anúncio.</p>";
    return;
  }

  const ad = event.ad || {
    template: "classico",
    headline: "Inscrições abertas!",
    title: event.name,
    text: event.description || "",
    color: "#6700cc",
    showQr: true
  };

  document.querySelector('input[name="adTemplate"][value="' + ad.template + '"]').checked = true;
  document.getElementById("adHeadline").value = ad.headline;
  document.getElementById("adTitle").value = ad.title;
  document.getElementById("adText").value = ad.text;
  document.getElementById("adColor").value = ad.color;
  document.getElementById("adShowQr").checked = ad.showQr;
  updateAdPreview();
}

// Lê o formulário do anúncio
function readAdForm() {
  return {
    template: document.querySelector('input[name="adTemplate"]:checked').value,
    headline: document.getElementById("adHeadline").value.trim(),
    title: document.getElementById("adTitle").value.trim(),
    text: document.getElementById("adText").value.trim(),
    color: document.getElementById("adColor").value,
    showQr: document.getElementById("adShowQr").checked
  };
}

// Redesenha a prévia a cada mudança no formulário
function updateAdPreview() {
  const event = findById(db.events, document.getElementById("adEvent").value);
  if (!event) return;
  document.getElementById("adPreview").innerHTML = adHTML(readAdForm(), event);
}

// Monta o anúncio conforme o modelo escolhido.
// A cor escolhida vira uma variável CSS (--ad-color) usada pelos 3 modelos.
function adHTML(ad, event) {
  const info =
    '<ul class="ad-info">' +
      '<li><i class="bi bi-calendar3"></i> ' + escapeHTML(eventPeriod(event)) + "</li>" +
      '<li><i class="bi bi-geo-alt"></i> ' + escapeHTML(eventAddress(event)) + ", " + escapeHTML(event.city) + "</li>" +
      '<li><i class="bi bi-ticket-perforated"></i> ' + priceText(event) + "</li>" +
    "</ul>";
  const qr = ad.showQr
    ? '<img class="ad-qr" src="' + qrCodeUrl(eventLink(event.id)) + '" alt="QR Code para se inscrever">'
    : "";
  const image = event.image
    ? '<img class="ad-photo" src="' + escapeHTML(event.image) + '" alt="Imagem do evento">'
    : '<div class="ad-photo ad-photo-empty"><i class="bi bi-calendar-event"></i></div>';

  let body = "";
  if (ad.template === "imagem") {
    body = image;
  }
  body +=
    '<div class="ad-body">' +
      '<span class="ad-headline">' + escapeHTML(ad.headline) + "</span>" +
      '<h2 class="ad-title">' + escapeHTML(ad.title) + "</h2>" +
      '<p class="ad-text">' + escapeHTML(ad.text) + "</p>" +
      info +
      '<div class="ad-footer">' +
        '<span class="ad-brand">Inscreva-se no EventHub</span>' +
        qr +
      "</div>" +
    "</div>";

  return '<div class="ad ad-' + ad.template + '" style="--ad-color:' + ad.color + '">' + body + "</div>";
}

function saveAd(submitEvent) {
  submitEvent.preventDefault();
  const event = findById(db.events, document.getElementById("adEvent").value);
  if (!event) return;
  event.ad = readAdForm();
  saveData();
  showToast("Anúncio salvo para \"" + event.name + "\".", "success");
}

// Texto pronto para colar no Instagram, Facebook, LinkedIn...
function copyAdText() {
  const event = findById(db.events, document.getElementById("adEvent").value);
  if (!event) return;
  const ad = readAdForm();
  const text =
    ad.headline + "\n" + ad.title + "\n\n" + ad.text + "\n\n" +
    "Quando: " + eventPeriod(event) + "\n" +
    "Onde: " + eventAddress(event) + ", " + event.city + "\n" +
    "Ingresso: " + priceText(event) + "\n\n" +
    "Inscreva-se: " + eventLink(event.id);

  // Área de transferência do navegador (o mesmo que Ctrl+C)
  navigator.clipboard.writeText(text).then(
    function () {
      showToast("Texto copiado! É só colar na rede social.", "success");
    },
    function () {
      showToast("Não foi possível copiar. Selecione e copie o texto manualmente.", "error");
    }
  );
}

// Imprime só a prévia do anúncio (ou salva em PDF na janela de impressão)
function printAd() {
  const preview = document.getElementById("adPreview");
  preview.classList.add("print-area");
  window.print();
  preview.classList.remove("print-area");
}


/* ---------- 11. Palestrantes ---------- */

function renderSpeakers() {
  const grid = document.getElementById("speakersGrid");

  if (db.speakers.length === 0) {
    grid.innerHTML = '<div class="panel"><p>Nenhum palestrante cadastrado.</p></div>';
    return;
  }

  let cards = "";
  db.speakers.forEach(function (speaker) {
    cards +=
      '<article class="speaker-card">' +
        '<div class="speaker-avatar"><i class="bi bi-person"></i></div>' +
        "<h3>" + escapeHTML(speaker.name) + "</h3>" +
        "<p>" + escapeHTML(speaker.role) + "</p>" +
        '<span class="soft-tag">' + escapeHTML(getEventName(speaker.eventId)) + "</span>" +
        "<p>" + escapeHTML(speaker.bio) + "</p>" +
        '<div class="card-actions">' +
          iconButton("btn-speaker-edit", "Editar", "bi-pencil", speaker.id) +
          iconButton("btn-speaker-delete", "Excluir", "bi-trash", speaker.id, true) +
        "</div>" +
      "</article>";
  });
  grid.innerHTML = cards;

  connectButtons(".btn-speaker-edit", openSpeakerForm);
  connectButtons(".btn-speaker-delete", deleteSpeaker);
}

function openSpeakerForm(speakerId) {
  document.getElementById("speakerForm").reset();
  editingSpeakerId = speakerId || null;

  let selectedEvent = null;

  if (editingSpeakerId) {
    const speaker = findById(db.speakers, editingSpeakerId);
    document.getElementById("speakerFormTitle").textContent = "Editar palestrante";
    document.getElementById("speakerName").value = speaker.name;
    document.getElementById("speakerRole").value = speaker.role;
    document.getElementById("speakerBio").value = speaker.bio;
    selectedEvent = speaker.eventId;
  } else {
    document.getElementById("speakerFormTitle").textContent = "Novo palestrante";
  }

  fillSelect("speakerEvent", db.events, selectedEvent, "Selecione o evento");
  openModal("modal-speaker");
}

function saveSpeaker(submitEvent) {
  submitEvent.preventDefault();

  const speakerData = {
    name: document.getElementById("speakerName").value.trim(),
    role: document.getElementById("speakerRole").value.trim(),
    bio: document.getElementById("speakerBio").value.trim(),
    eventId: Number(document.getElementById("speakerEvent").value)
  };

  if (editingSpeakerId) {
    Object.assign(findById(db.speakers, editingSpeakerId), speakerData);
    showToast("Palestrante atualizado com sucesso.", "success");
  } else {
    speakerData.id = nextId(db.speakers);
    db.speakers.push(speakerData);
    showToast("Palestrante cadastrado com sucesso.", "success");
  }

  saveData();
  closeModal("modal-speaker");
  renderAll();
}

function deleteSpeaker(speakerId) {
  askConfirmation("Excluir palestrante", "Excluir este palestrante?", "Excluir", function () {
    db.speakers = db.speakers.filter(function (speaker) {
      return speaker.id !== speakerId;
    });

    // As atividades dele continuam, mas ficam com palestrante "A definir"
    db.sessions.forEach(function (session) {
      if (session.speakerId === speakerId) session.speakerId = null;
    });

    saveData();
    renderAll();
    showToast("Palestrante excluído.", "error");
  });
}


/* ---------- 12. Programação ---------- */

function renderSchedule() {
  const list = document.getElementById("scheduleList");

  // Ordena por data e depois por horário
  const sessions = db.sessions.slice().sort(function (a, b) {
    return (a.date + a.time).localeCompare(b.date + b.time);
  });

  if (sessions.length === 0) {
    list.innerHTML = "<p>Nenhuma atividade cadastrada.</p>";
    return;
  }

  let html = "";
  sessions.forEach(function (session) {
    html +=
      '<div class="schedule-item">' +
        '<div class="schedule-time">' + escapeHTML(session.time) + "<p>" + formatDate(session.date) + "</p></div>" +
        "<div><strong>" + escapeHTML(session.title) + "</strong>" +
        "<p>" + escapeHTML(getEventName(session.eventId)) + " · " + escapeHTML(getSpeakerName(session.speakerId)) + " · " + escapeHTML(session.room || "Sala a definir") + "</p></div>" +
        '<div class="schedule-actions">' +
          iconButton("btn-session-edit", "Editar", "bi-pencil", session.id) +
          iconButton("btn-session-delete", "Excluir", "bi-trash", session.id, true) +
        "</div>" +
      "</div>";
  });
  list.innerHTML = html;

  connectButtons(".btn-session-edit", openSessionForm);
  connectButtons(".btn-session-delete", deleteSession);
}

function openSessionForm(sessionId) {
  document.getElementById("sessionForm").reset();
  editingSessionId = sessionId || null;

  let selectedEvent = null;
  let selectedSpeaker = null;

  if (editingSessionId) {
    const session = findById(db.sessions, editingSessionId);
    document.getElementById("sessionFormTitle").textContent = "Editar atividade";
    document.getElementById("sessionTitle").value = session.title;
    document.getElementById("sessionDate").value = session.date;
    document.getElementById("sessionTime").value = session.time;
    document.getElementById("sessionRoom").value = session.room;
    selectedEvent = session.eventId;
    selectedSpeaker = session.speakerId;
  } else {
    document.getElementById("sessionFormTitle").textContent = "Nova atividade";
    document.getElementById("sessionDate").value = addDays(7);
  }

  fillSelect("sessionEvent", db.events, selectedEvent, "Selecione o evento");
  fillSelect("sessionSpeaker", db.speakers, selectedSpeaker, "A definir");
  openModal("modal-session");
}

function saveSession(submitEvent) {
  submitEvent.preventDefault();

  const speakerValue = document.getElementById("sessionSpeaker").value;

  const sessionData = {
    title: document.getElementById("sessionTitle").value.trim(),
    date: document.getElementById("sessionDate").value,
    time: document.getElementById("sessionTime").value,
    room: document.getElementById("sessionRoom").value.trim(),
    eventId: Number(document.getElementById("sessionEvent").value),
    speakerId: speakerValue === "" ? null : Number(speakerValue)
  };

  if (editingSessionId) {
    Object.assign(findById(db.sessions, editingSessionId), sessionData);
    showToast("Atividade atualizada com sucesso.", "success");
  } else {
    sessionData.id = nextId(db.sessions);
    db.sessions.push(sessionData);
    showToast("Atividade cadastrada com sucesso.", "success");
  }

  saveData();
  closeModal("modal-session");
  renderAll();
}

function deleteSession(sessionId) {
  askConfirmation("Excluir atividade", "Excluir esta atividade?", "Excluir", function () {
    db.sessions = db.sessions.filter(function (session) {
      return session.id !== sessionId;
    });

    saveData();
    renderAll();
    showToast("Atividade excluída.", "error");
  });
}


/* ---------- 13. Relatórios ---------- */

function renderReports() {
  const active = getActiveRegistrations();

  // Soma da capacidade de todos os eventos
  let totalCapacity = 0;
  db.events.forEach(function (event) {
    totalCapacity += event.capacity;
  });

  const occupancy = totalCapacity > 0 ? Math.round((active.length / totalCapacity) * 100) : 0;
  const checkins = active.filter(function (registration) {
    return registration.checkedIn;
  }).length;
  const published = db.events.filter(function (event) {
    return getEventStatus(event) === "Publicado";
  }).length;

  document.getElementById("occupancyRate").textContent = occupancy + "%";
  document.getElementById("checkinCount").textContent = checkins;
  document.getElementById("publishedCount").textContent = published;
  document.getElementById("reportRevenue").textContent = formatMoney(calculateRevenue(active));

  // Uma linha por evento
  let rows = "";
  db.events.forEach(function (event) {
    const registered = countEventRegistrations(event.id);
    const eventOccupancy = Math.round((registered / event.capacity) * 100);
    rows +=
      "<tr>" +
        "<td><strong>" + escapeHTML(event.name) + "</strong></td>" +
        "<td>" + event.capacity + "</td>" +
        "<td>" + registered + "</td>" +
        "<td>" + eventOccupancy + "%</td>" +
        "<td>" + formatMoney(registered * event.price) + "</td>" +
      "</tr>";
  });

  if (rows === "") {
    rows = '<tr><td colspan="5">Nenhum evento cadastrado.</td></tr>';
  }
  document.getElementById("reportBody").innerHTML = rows;
}


/* ---------- 14. Configurações ---------- */

// Lista de interessados (pedidos feitos na tela "Criar acesso")
function renderLeads() {
  let rows = "";
  loadLeads().forEach(function (lead) {
    rows +=
      "<tr>" +
        "<td>" + formatDate(lead.date) + "</td>" +
        "<td>" + escapeHTML(lead.name) + "</td>" +
        "<td>" + escapeHTML(lead.company) + "</td>" +
        "<td>" + escapeHTML(lead.email) + "</td>" +
        "<td>" + escapeHTML(lead.phone || "—") + "</td>" +
        "<td>" + escapeHTML(lead.eventsPerYear) + "</td>" +
      "</tr>";
  });

  if (rows === "") {
    rows = '<tr><td colspan="6">Nenhum pedido de contato ainda.</td></tr>';
  }
  document.getElementById("leadsBody").innerHTML = rows;
}


/* ---------- Redesenha todas as telas com os dados atuais ---------- */
function renderAll() {
  renderLeads();
  renderAdsPage();
  renderDashboard();
  renderEvents();
  renderParticipants();
  renderRegistrations();
  renderSpeakers();
  renderSchedule();
  renderReports();
  // Notificações (js/tour-notifications.js): atualiza o sininho
  if (typeof renderNotifications === "function") renderNotifications();
}


/* ---------- 15. Início ---------- */

function connectEvents() {
  // Acesso: login, esqueci a senha, criar conta e logout
  document.getElementById("loginForm").addEventListener("submit", handleLogin);
  document.getElementById("togglePassword").addEventListener("click", togglePassword);
  document.getElementById("forgotForm").addEventListener("submit", handleForgot);
  document.getElementById("signupForm").addEventListener("submit", handleSignup);
  document.querySelectorAll('input[name="customerType"]').forEach(function (radio) {
    radio.addEventListener("change", updateSignupType);
  });
  document.querySelectorAll("[data-auth]").forEach(function (button) {
    button.addEventListener("click", function () {
      showAuthView(button.dataset.auth);
    });
  });
  document.getElementById("logoutBtn").addEventListener("click", logout);

  // Tema
  document.getElementById("themeToggle").addEventListener("click", toggleTheme);
  document.getElementById("settingsTheme").addEventListener("change", function (event) {
    applyTheme(event.target.checked);
  });

  // Menu e cards do dashboard: cada elemento com data-page abre a tela correspondente
  document.querySelectorAll("[data-page]").forEach(function (button) {
    button.addEventListener("click", function (event) {
      event.preventDefault(); // os cards são links (<a>): evita pular para o topo
      showPage(button.dataset.page);
    });
  });
  document.getElementById("mobileMenuBtn").addEventListener("click", toggleMobileMenu);

  // Botões "Novo ..." (data-open diz qual formulário abrir)
  const formOpeners = {
    event: openEventForm,
    participant: openParticipantForm,
    registration: openRegistrationForm,
    speaker: openSpeakerForm,
    session: openSessionForm
  };
  document.querySelectorAll("[data-open]").forEach(function (button) {
    button.addEventListener("click", function () {
      formOpeners[button.dataset.open]();
    });
  });

  // Botões "Cancelar" e "X": o atributo data-close diz qual janela fechar
  document.querySelectorAll("[data-close]").forEach(function (button) {
    button.addEventListener("click", function () {
      closeModal(button.dataset.close);
    });
  });

  // Envio dos formulários
  document.getElementById("eventForm").addEventListener("submit", saveEvent);
  document.getElementById("participantForm").addEventListener("submit", saveParticipant);
  document.getElementById("registrationForm").addEventListener("submit", saveRegistration);
  document.getElementById("speakerForm").addEventListener("submit", saveSpeaker);
  document.getElementById("sessionForm").addEventListener("submit", saveSession);

  // Botão "Excluir" da janela de confirmação
  document.getElementById("confirmBtn").addEventListener("click", runConfirmedAction);

  // Eventos: filtro, CEP e clima
  document.getElementById("eventStatusFilter").addEventListener("change", renderEvents);
  document.getElementById("eventDate").addEventListener("change", handleDateChange);
  document.getElementById("eventDate").addEventListener("change", syncEndDate);
  document.getElementById("eventTicketType").addEventListener("change", updatePriceField);
  document.getElementById("saveDraftBtn").addEventListener("click", saveEventDraft);

  // Agenda pública, inscrição do participante e convites
  document.querySelectorAll("[data-agenda]").forEach(function (button) {
    button.addEventListener("click", function () {
      if (button.dataset.agenda === "open") {
        window.location.hash = "agenda";
        showAgenda(null);
      } else {
        leaveAgenda();
      }
    });
  });
  document.getElementById("publicRegistrationForm").addEventListener("submit", handlePublicRegistration);
  document.getElementById("inviteCodeForm").addEventListener("submit", handleInviteCode);
  document.getElementById("guestForm").addEventListener("submit", addGuest);
  document.getElementById("sendAllInvites").addEventListener("click", sendAllInvites);

  // Anúncios: qualquer mudança no formulário atualiza a prévia
  document.getElementById("adEvent").addEventListener("change", loadAdForm);
  document.getElementById("adForm").addEventListener("input", updateAdPreview);
  document.getElementById("adForm").addEventListener("change", updateAdPreview);
  document.getElementById("adForm").addEventListener("submit", saveAd);
  document.getElementById("adPrint").addEventListener("click", printAd);
  document.getElementById("adCopy").addEventListener("click", copyAdText);
  document.getElementById("adWhatsApp").addEventListener("click", function () {
    const eventId = Number(document.getElementById("adEvent").value);
    if (eventId) shareOnWhatsApp(eventId);
  });
  // Se o endereço mudar para #agenda ou #evento-ID com a página aberta
  window.addEventListener("hashchange", checkAgendaLink);
  document.getElementById("checkinCodeForm").addEventListener("submit", handleCheckinByCode);
  document.querySelectorAll("[data-print]").forEach(function (button) {
    button.addEventListener("click", function () {
      printModal(button.dataset.print);
    });
  });
  document.getElementById("eventCep").addEventListener("change", handleCepChange);
  document.getElementById("weatherBtn").addEventListener("click", handleWeatherLookup);

}

function start() {
  connectEvents();

  // Data de hoje no cabeçalho
  document.getElementById("todayLabel").textContent = new Date().toLocaleDateString("pt-BR", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric"
  });

  // Aplica o tema salvo (RF02)
  applyTheme(localStorage.getItem("eventhub_theme") === "dark");


  // Se já estava logado, vai direto para o sistema
  const logged = localStorage.getItem("eventhub_logged");
  if (logged === "true") {
    // versão anterior do sistema guardava só "true": consideramos o administrador
    localStorage.setItem("eventhub_logged", DEMO_EMAIL);
  }
  // Link de demonstração de uma tela (#tela-...), usado nos wireframes
  if (checkScreenLink()) return;

  // Link da agenda pública (#agenda ou #evento-ID) abre a agenda, mesmo sem login
  if (checkAgendaLink()) return;

  if (logged) {
    showApp();
  }
}

start();
