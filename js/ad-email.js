/* ==========================================================
   EventHub - Envio do anúncio por e-mail (envio em massa)
   Fica num arquivo separado para não misturar com o app.js.
   Usa funções do app.js (db, findById, showToast, openModal...)
   e o EmailJS configurado em js/email-config.js.
   Carregado depois do app.js no index.html.
   ========================================================== */

// O anúncio usa um segundo modelo no EmailJS (adTemplateId)
function isAdEmailConfigured() {
  return isEmailConfigured() && Boolean(EMAILJS_CONFIG.adTemplateId);
}

// Envia um e-mail com o modelo do anúncio (mesma API REST da divulgação)
function sendAdEmail(templateParams, onSuccess, onError) {
  $.ajax({
    type: "POST",
    url: "https://api.emailjs.com/api/v1.0/email/send",
    contentType: "application/json",
    data: JSON.stringify({
      service_id: EMAILJS_CONFIG.serviceId,
      template_id: EMAILJS_CONFIG.adTemplateId,
      user_id: EMAILJS_CONFIG.publicKey,
      template_params: templateParams
    }),
    success: function () {
      onSuccess();
    },
    error: function () {
      onError();
    }
  });
}

// Limite por envio: o plano gratuito do EmailJS tem 200 e-mails por mês
const MAX_BULK_EMAILS = 50;

let adEmailSending = false; // evita clicar em "Enviar" duas vezes

function openAdEmail() {
  const event = findById(db.events, document.getElementById("adEvent").value);
  if (!event) {
    showToast("Selecione um evento para enviar o anúncio.", "error");
    return;
  }
  document.getElementById("adEmailForm").reset();
  document.getElementById("adEmailTitle").textContent = "Enviar anúncio: " + event.name;
  document.getElementById("adEmailInfo").textContent = isAdEmailConfigured()
    ? "O anúncio é enviado direto pelo sistema (EmailJS), até " + MAX_BULK_EMAILS + " e-mails por vez."
    : "EmailJS do anúncio não configurado (adTemplateId em js/email-config.js): o envio abre o seu programa de e-mail, com a lista em cópia oculta.";
  updateAdEmailCount();
  openModal("modal-ad-email");
}

// Junta os e-mails da caixa de texto (e dos participantes, se marcado),
// tira os repetidos e separa os inválidos
function collectAdEmails() {
  const typed = document.getElementById("adEmailList").value.split(/[\s,;]+/);
  if (document.getElementById("adEmailParticipants").checked) {
    db.participants.forEach(function (participant) {
      typed.push(participant.email);
    });
  }

  const valid = [];
  const invalid = [];
  typed.forEach(function (item) {
    const email = item.trim().toLowerCase();
    if (email === "") return;
    if (!isValidEmail(email)) {
      invalid.push(email);
    } else if (!valid.includes(email)) {
      valid.push(email);
    }
  });
  return { valid: valid, invalid: invalid };
}

function updateAdEmailCount() {
  const emails = collectAdEmails();
  let text = emails.valid.length + " e-mail(s) válido(s) na lista.";
  if (emails.invalid.length > 0) {
    text += " Ignorados por estarem inválidos: " + emails.invalid.join(", ");
  }
  if (emails.valid.length > MAX_BULK_EMAILS) {
    text += " Atenção: o limite é de " + MAX_BULK_EMAILS + " por envio.";
  }
  document.getElementById("adEmailCount").textContent = text;
}

// Importa um arquivo .csv ou .txt: o FileReader lê o arquivo no navegador
// e os e-mails encontrados vão para a caixa de texto
function importAdEmails() {
  const file = document.getElementById("adEmailFile").files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function () {
    const found = reader.result.match(/[^\s,;"'<>]+@[^\s,;"'<>]+/g) || [];
    if (found.length === 0) {
      showToast("Nenhum e-mail encontrado no arquivo.", "error");
      return;
    }
    const box = document.getElementById("adEmailList");
    box.value = (box.value.trim() === "" ? "" : box.value.trim() + "\n") + found.join("\n");
    updateAdEmailCount();
    showToast(found.length + " e-mail(s) importado(s) do arquivo.", "success");
  };
  reader.onerror = function () {
    showToast("Não foi possível ler o arquivo.", "error");
  };
  reader.readAsText(file);
}

// Dados que preenchem o modelo do anúncio no EmailJS
function adEmailParams(email, ad, event) {
  return {
    to_email: email,
    ad_color: ad.color,
    ad_headline: ad.headline,
    ad_title: ad.title,
    ad_text: ad.text,
    event_image: event.image || siteImage("eventhub-logo-colorida.png"),
    event_period: eventPeriod(event),
    event_address: eventAddress(event) + ", " + event.city,
    event_price: priceText(event),
    event_link: eventLink(event.id),
    qr_image: qrCodeUrl(eventLink(event.id))
  };
}

// HTML do anúncio por e-mail. É o mesmo modelo colado no EmailJS.
// E-mail não entende variáveis CSS, por isso a cor vai direto em cada estilo.
function adEmailHTML(p) {
  return '<div style="max-width:560px;margin:0 auto;font-family:Arial,sans-serif;color:#202136;background:#ffffff;border:1px solid #e6e6ef;border-radius:12px;overflow:hidden">' +
    '<div style="background:' + p.ad_color + ';padding:18px 24px;color:#ffffff;font-size:13px;font-weight:bold;letter-spacing:2px;text-transform:uppercase">' + p.ad_headline + '</div>' +
    '<img src="' + p.event_image + '" alt="' + p.ad_title + '" style="display:block;width:100%;max-height:240px;object-fit:contain;background:#f5f6fa">' +
    '<div style="padding:24px">' +
      '<h1 style="margin:0 0 12px;font-size:24px;color:' + p.ad_color + '">' + p.ad_title + '</h1>' +
      '<p style="margin:0 0 16px;color:#6b6d80">' + p.ad_text + '</p>' +
      '<p style="margin:4px 0"><strong>Quando:</strong> ' + p.event_period + '</p>' +
      '<p style="margin:4px 0"><strong>Onde:</strong> ' + p.event_address + '</p>' +
      '<p style="margin:4px 0 20px"><strong>Ingresso:</strong> ' + p.event_price + '</p>' +
      '<p style="margin:20px 0;text-align:center"><a href="' + p.event_link + '" style="display:inline-block;padding:12px 22px;border-radius:8px;background:' + p.ad_color + ';color:#ffffff;font-weight:bold;text-decoration:none">Quero me inscrever</a></p>' +
      '<p style="margin:0;text-align:center"><img src="' + p.qr_image + '" alt="QR Code para se inscrever" width="140" height="140"></p>' +
      '<p style="margin:8px 0 0;color:#6b6d80;font-size:12px;text-align:center">Aponte a câmera do celular para o QR Code ou clique no botão.</p>' +
    '</div>' +
  '</div>';
}

// Plano B: abre o programa de e-mail com a lista em cópia oculta (Cco)
function adEmailMailto(emails, ad, event) {
  const body =
    ad.headline + "\n" + ad.title + "\n\n" + ad.text + "\n\n" +
    "Quando: " + eventPeriod(event) + "\n" +
    "Onde: " + eventAddress(event) + ", " + event.city + "\n" +
    "Ingresso: " + priceText(event) + "\n\n" +
    "Inscreva-se: " + eventLink(event.id);
  return "mailto:?bcc=" + emails.join(",") +
    "&subject=" + encodeURIComponent(ad.headline + " " + ad.title) +
    "&body=" + encodeURIComponent(body);
}

function sendAdEmails(submitEvent) {
  submitEvent.preventDefault();
  if (adEmailSending) return;

  const event = findById(db.events, document.getElementById("adEvent").value);
  const ad = readAdForm();
  const emails = collectAdEmails().valid;

  if (emails.length === 0) {
    showToast("Adicione pelo menos um e-mail válido.", "error");
    return;
  }
  if (emails.length > MAX_BULK_EMAILS) {
    showToast("Limite de " + MAX_BULK_EMAILS + " e-mails por envio. Divida a lista.", "error");
    return;
  }

  if (!isAdEmailConfigured()) {
    window.location.href = adEmailMailto(emails, ad, event);
    closeModal("modal-ad-email");
    return;
  }

  // Envia um por vez, com 1 segundo de intervalo (limite do EmailJS)
  adEmailSending = true;
  document.getElementById("adEmailSend").disabled = true;
  let index = 0;
  let sent = 0;
  let failed = 0;

  function sendNext() {
    if (index >= emails.length) {
      adEmailSending = false;
      document.getElementById("adEmailSend").disabled = false;
      closeModal("modal-ad-email");
      showToast("Anúncio enviado para " + sent + " e-mail(s)." + (failed > 0 ? " Falharam: " + failed + "." : ""), failed > 0 ? "warning" : "success");
      return;
    }
    const email = emails[index];
    index++;
    document.getElementById("adEmailCount").textContent = "Enviando " + index + " de " + emails.length + "...";
    sendAdEmail(
      adEmailParams(email, ad, event),
      function () {
        sent++;
        setTimeout(sendNext, 1000);
      },
      function () {
        failed++;
        setTimeout(sendNext, 1000);
      }
    );
  }
  sendNext();
}

// Liga os botões e campos da janela de envio
document.getElementById("adEmail").addEventListener("click", openAdEmail);
document.getElementById("adEmailForm").addEventListener("submit", sendAdEmails);
document.getElementById("adEmailList").addEventListener("input", updateAdEmailCount);
document.getElementById("adEmailParticipants").addEventListener("change", updateAdEmailCount);
document.getElementById("adEmailFile").addEventListener("change", importAdEmails);
