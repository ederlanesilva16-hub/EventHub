/* ==========================================================
   EventHub - Tour de primeiro acesso e Notificações
   Arquivo separado do app.js. Usa funções do app.js
   (db, showPage, findById, openModal, closeModal...).
   Carregado depois do app.js no index.html.
   ========================================================== */


/* ---------- Tour de primeiro acesso ---------- */

// Passos do tour: cada um explica uma etapa e leva para a tela dela
const TOUR_STEPS = [
  { icon: "bi-stars", title: "Bem-vindo ao EventHub!", text: "Em poucos passos você vai conhecer o caminho de um evento: do planejamento ao certificado.", page: "dashboard" },
  { icon: "bi-calendar-plus", title: "1. Planeje o evento", text: "Em Eventos, cadastre data, local (com CEP, mapa e clima), capacidade, ingresso e se o evento é aberto ou privado. Salve como rascunho ou publique.", page: "events" },
  { icon: "bi-mic", title: "2. Monte o conteúdo", text: "Cadastre os palestrantes e organize as atividades na Programação.", page: "speakers" },
  { icon: "bi-megaphone", title: "3. Divulgue", text: "Em Anúncios, monte a peça do evento e divulgue por WhatsApp, redes sociais ou e-mail. Evento privado: envie o código de acesso aos convidados.", page: "ads" },
  { icon: "bi-ticket-perforated", title: "4. Receba inscrições", text: "Acompanhe confirmações, pagamentos pendentes e a lista de espera. No dia, faça o check-in pelo código do ingresso.", page: "registrations" },
  { icon: "bi-bar-chart", title: "5. Acompanhe os resultados", text: "Veja presença e arrecadação nos Relatórios e emita os certificados. As notificações (sininho) avisam o que precisa de atenção.", page: "reports" }
];

let tourStep = 0;

// Lista de e-mails que já viram o tour (guardada no localStorage)
function getTourDoneList() {
  return JSON.parse(localStorage.getItem("eventhub_tour_done") || "[]");
}

// Chamado pelo showApp(): abre o tour só no primeiro acesso de cada usuário
function startTourIfFirstAccess() {
  const email = localStorage.getItem("eventhub_logged");
  if (!getTourDoneList().includes(email)) {
    openTour();
  }
}

function openTour() {
  tourStep = 0;
  renderTourStep();
  openModal("modal-tour");
}

function renderTourStep() {
  const step = TOUR_STEPS[tourStep];
  document.getElementById("tourIcon").innerHTML = '<i class="bi ' + step.icon + '"></i>';
  document.getElementById("tourTitle").textContent = step.title;
  document.getElementById("tourText").textContent = step.text;

  // Bolinhas que mostram em qual passo a pessoa está
  let dots = "";
  TOUR_STEPS.forEach(function (item, index) {
    dots += '<span class="tour-dot' + (index === tourStep ? " active" : "") + '"></span>';
  });
  document.getElementById("tourDots").innerHTML = dots;

  document.getElementById("tourBack").disabled = tourStep === 0;
  document.getElementById("tourNext").textContent = tourStep === TOUR_STEPS.length - 1 ? "Concluir" : "Próximo";

  // Mostra a tela correspondente ao passo, por trás da janela
  showPage(step.page);
}

function nextTourStep() {
  if (tourStep === TOUR_STEPS.length - 1) {
    finishTour();
    return;
  }
  tourStep++;
  renderTourStep();
}

function previousTourStep() {
  if (tourStep > 0) {
    tourStep--;
    renderTourStep();
  }
}

// Ao concluir ou pular, marca que este usuário já viu o tour
function finishTour() {
  const email = localStorage.getItem("eventhub_logged");
  const done = getTourDoneList();
  if (!done.includes(email)) {
    done.push(email);
    localStorage.setItem("eventhub_tour_done", JSON.stringify(done));
  }
  closeModal("modal-tour");
  showPage("dashboard");
}


/* ---------- Notificações ---------- */
// As notificações são calculadas a partir dos dados do sistema
// (nada é inventado): pagamentos pendentes, eventos quase lotados,
// lista de espera, eventos chegando e rascunhos.

function getReadNotifications() {
  return JSON.parse(localStorage.getItem("eventhub_notifications_read") || "[]");
}

function buildNotifications() {
  const list = [];

  // Inscrições aguardando confirmação de pagamento
  const pending = db.registrations.filter(isAwaitingPayment);
  if (pending.length > 0) {
    list.push({ id: "pending-" + pending.length, icon: "bi-cash-coin", title: pending.length + " pagamento(s) para confirmar", text: "Inscrições de eventos pagos aguardando confirmação.", page: "registrations" });
  }

  const today = addDays(0);
  db.events.forEach(function (event) {
    if (getEventStatus(event) !== "Publicado") return;

    // Evento lotado ou com 80% ou mais das vagas ocupadas
    const percent = Math.round((countEventRegistrations(event.id) / event.capacity) * 100);
    if (percent >= 80) {
      list.push({ id: "full-" + event.id + "-" + percent, icon: "bi-people", title: percent >= 100 ? "Evento lotado" : "Evento quase lotado", text: event.name + " está com " + percent + "% das vagas ocupadas.", page: "events" });
    }

    // Pessoas na lista de espera
    const waiting = getWaitlist(event.id).length;
    if (waiting > 0) {
      list.push({ id: "wait-" + event.id + "-" + waiting, icon: "bi-hourglass-split", title: waiting + " na lista de espera", text: event.name + " tem pessoas aguardando vaga.", page: "registrations" });
    }

    // Evento começando nos próximos 3 dias
    if (event.date >= today && event.date <= addDays(3)) {
      list.push({ id: "soon-" + event.id + "-" + event.date, icon: "bi-alarm", title: "Evento chegando", text: event.name + " começa em " + formatDate(event.date) + ".", page: "events" });
    }
  });

  // Rascunhos ainda não publicados
  const drafts = db.events.filter(function (event) {
    return event.status === "Rascunho";
  }).length;
  if (drafts > 0) {
    list.push({ id: "drafts-" + drafts, icon: "bi-pencil-square", title: drafts + " rascunho(s) sem publicar", text: "Eventos em rascunho não aceitam inscrições.", page: "events" });
  }

  return list;
}

function renderNotifications() {
  const list = buildNotifications();
  const read = getReadNotifications();
  const unread = list.filter(function (item) {
    return !read.includes(item.id);
  }).length;

  // Número vermelho no sininho (some quando não há novidades)
  const badge = document.getElementById("notificationBadge");
  badge.textContent = unread;
  badge.classList.toggle("hidden", unread === 0);

  if (list.length === 0) {
    document.getElementById("notificationList").innerHTML = '<p class="note">Nenhuma notificação por enquanto.</p>';
    return;
  }

  let html = "";
  list.forEach(function (item) {
    html +=
      '<button class="notification-item' + (read.includes(item.id) ? "" : " unread") + '" type="button" data-id="' + item.id + '" data-go="' + item.page + '">' +
        '<i class="bi ' + item.icon + '"></i>' +
        "<span><strong>" + escapeHTML(item.title) + "</strong><small>" + escapeHTML(item.text) + "</small></span>" +
      "</button>";
  });
  document.getElementById("notificationList").innerHTML = html;

  // Clicar numa notificação: marca como lida e abre a tela dela
  document.querySelectorAll(".notification-item").forEach(function (button) {
    button.addEventListener("click", function () {
      markNotificationRead(button.dataset.id);
      toggleNotifications();
      showPage(button.dataset.go);
    });
  });
}

function markNotificationRead(id) {
  const read = getReadNotifications();
  if (!read.includes(id)) {
    read.push(id);
    localStorage.setItem("eventhub_notifications_read", JSON.stringify(read));
  }
  renderNotifications();
}

function markAllNotificationsRead() {
  const ids = buildNotifications().map(function (item) {
    return item.id;
  });
  localStorage.setItem("eventhub_notifications_read", JSON.stringify(getReadNotifications().concat(ids)));
  renderNotifications();
  showToast("Todas as notificações foram marcadas como lidas.", "success");
}

function toggleNotifications() {
  document.getElementById("notificationPanel").classList.toggle("hidden");
}


/* ---------- Liga os botões ---------- */

document.getElementById("tourNext").addEventListener("click", nextTourStep);
document.getElementById("tourBack").addEventListener("click", previousTourStep);
document.getElementById("tourSkip").addEventListener("click", finishTour);
document.getElementById("tourClose").addEventListener("click", finishTour);
document.getElementById("tourOpen").addEventListener("click", openTour);
document.getElementById("notificationBtn").addEventListener("click", toggleNotifications);
document.getElementById("markAllRead").addEventListener("click", markAllNotificationsRead);

// O app.js já desenhou a tela antes deste arquivo carregar: atualiza o sininho agora
renderNotifications();
