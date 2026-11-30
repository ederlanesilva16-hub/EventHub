/* ==========================================================
   EventHub - Tour de primeiro acesso e Notificações
   Arquivo separado do app.js. Usa funções do app.js
   (db, showPage, findById, openModal, closeModal...).
   Carregado depois do app.js no index.html.
   ========================================================== */


/* ---------- Tour de primeiro acesso: a jornada do sistema ---------- */

// Etapas da jornada de um evento: cada uma leva para a tela dela
const TOUR_STEPS = [
  { number: "01", icon: "bi-calendar-plus", tag: "Comece aqui", title: "Planeje o evento", text: "Cadastre data, local, capacidade, privacidade e informações de ingresso.", page: "events" },
  { number: "02", icon: "bi-mic", tag: "Conteúdo", title: "Monte o conteúdo", text: "Adicione palestrantes e organize cada atividade na programação.", page: "speakers" },
  { number: "03", icon: "bi-megaphone", tag: "Alcance", title: "Divulgue para o público", text: "Crie anúncios, compartilhe a agenda e envie a divulgação por e-mail.", page: "ads" },
  { number: "04", icon: "bi-ticket-perforated", tag: "Conversão", title: "Receba inscrições", text: "Acompanhe confirmações, pagamentos e a ocupação em tempo real.", page: "registrations" },
  { number: "05", icon: "bi-people", tag: "Relacionamento", title: "Acompanhe participantes", text: "Gerencie contatos, convidados, ingressos e presença.", page: "participants" },
  { number: "06", icon: "bi-bar-chart", tag: "Resultados", title: "Analise os resultados", text: "Veja presença, arrecadação e certificados nos relatórios.", page: "reports" }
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

// Desenha a jornada inteira e destaca a etapa atual
function renderTourStep() {
  let cards = "";
  TOUR_STEPS.forEach(function (step, index) {
    cards +=
      '<article class="journey-card' + (index === tourStep ? " active" : "") + '">' +
        '<div class="journey-top">' +
          '<span class="journey-icon"><i class="bi ' + step.icon + '"></i></span>' +
          '<span class="journey-number">' + step.number + "</span>" +
        "</div>" +
        '<span class="journey-tag">' + step.tag + "</span>" +
        "<h3>" + step.title + "</h3>" +
        "<p>" + step.text + "</p>" +
        '<button class="link-btn journey-go" type="button" data-step="' + index + '">Abrir ' + PAGE_TITLES[step.page] + ' <i class="bi bi-arrow-right"></i></button>' +
      "</article>";
  });
  document.getElementById("journeyList").innerHTML = cards;

  // "Abrir ...": fecha o tour e vai direto para a tela da etapa
  document.querySelectorAll(".journey-go").forEach(function (button) {
    button.addEventListener("click", function () {
      finishTour();
      showPage(TOUR_STEPS[Number(button.dataset.step)].page);
    });
  });

  document.getElementById("tourBack").disabled = tourStep === 0;
  document.getElementById("tourNext").textContent = tourStep === TOUR_STEPS.length - 1 ? "Concluir" : "Próxima etapa";

  // Mostra a tela da etapa atual por trás da janela
  showPage(TOUR_STEPS[tourStep].page);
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
