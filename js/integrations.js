/* ==========================================================
   Integrações com APIs externas
   Todas usam $.ajax (jQuery), como no exemplo de DataTables
   + API Ninjas feito em aula.

   Cada função recebe dois "callbacks":
   - onSuccess: função chamada quando a API responde certo
   - onError:   função chamada com uma mensagem de erro
   ========================================================== */


/* ---------- Chaves das APIs ----------
   A chave da API Ninjas fica no arquivo js/config.js (objeto DEFAULT_API_KEYS).
   As outras APIs (BrasilAPI, Open-Meteo, QR Server e OpenStreetMap) são abertas.
   Não há campo na tela: quem usa o sistema não precisa configurar nada. */
function getApiKey(apiName) {
  return DEFAULT_API_KEYS[apiName];
}


/* ---------- BrasilAPI: busca o endereço pelo CEP (RF06) ----------
   API pública e gratuita, não precisa de chave. */
function searchCep(cep, onSuccess, onError) {
  const cleanCep = onlyNumbers(cep);

  if (cleanCep.length !== 8) {
    onError("O CEP precisa ter 8 números.");
    return;
  }

  $.ajax({
    type: "GET",
    dataType: "json",
    url: "https://brasilapi.com.br/api/cep/v2/" + cleanCep,
    success: function (address) {
      onSuccess(address);
    },
    error: function () {
      onError("CEP não encontrado. Confira os números.");
    }
  });
}


/* ---------- API Ninjas: localização da cidade (RF07) ----------
   Precisa de chave, enviada no cabeçalho "X-Api-Key". */
function searchCityLocation(city, onSuccess, onError) {
  const apiKey = getApiKey("ninjas");

  if (!apiKey) {
    onError("Chave da API Ninjas não configurada (arquivo js/config.js).");
    return;
  }

  // "Blumenau, SC" vira só "Blumenau"
  const cityName = city.split(",")[0].trim();

  $.ajax({
    type: "GET",
    dataType: "json",
    url: "https://api.api-ninjas.com/v1/geocoding",
    data: { city: cityName, country: "Brazil" },
    headers: { "X-Api-Key": apiKey },
    success: function (places) {
      if (places.length === 0) {
        onError("A API Ninjas não encontrou essa cidade.");
        return;
      }
      onSuccess(places[0]); // usamos o primeiro resultado
    },
    error: function () {
      onError("Erro na API Ninjas. Verifique a chave no arquivo js/config.js.");
    }
  });
}


/* ---------- Open-Meteo: previsão do tempo (RF08) ----------
   API pública e gratuita, não precisa de chave.
   Devolve a previsão diária dos próximos 16 dias:
   daily.time            -> ["2026-12-01", "2026-12-02", ...]
   daily.temperature_2m_min / _max -> temperaturas de cada dia
   daily.weather_code    -> código do tipo de tempo de cada dia */
function searchWeather(latitude, longitude, eventDate, onSuccess, onError) {
  $.ajax({
    type: "GET",
    dataType: "json",
    url: "https://api.open-meteo.com/v1/forecast",
    data: {
      latitude: latitude,
      longitude: longitude,
      daily: "temperature_2m_min,temperature_2m_max,weather_code",
      timezone: "America/Sao_Paulo",
      forecast_days: 16
    },
    success: function (forecast) {
      // Descobre em qual posição da lista está o dia do evento
      const index = forecast.daily.time.indexOf(eventDate);

      if (index === -1) {
        onError("Previsão disponível só para os próximos 16 dias.");
        return;
      }

      onSuccess({
        description: describeWeather(forecast.daily.weather_code[index]),
        min: Math.round(forecast.daily.temperature_2m_min[index]),
        max: Math.round(forecast.daily.temperature_2m_max[index]),
        date: eventDate
      });
    },
    error: function () {
      onError("Não foi possível consultar a previsão do tempo.");
    }
  });
}

// Transforma o código do tempo (padrão internacional WMO) em texto
function describeWeather(code) {
  if (code === 0) return "céu limpo";
  if (code <= 2) return "parcialmente nublado";
  if (code === 3) return "nublado";
  if (code <= 48) return "neblina";
  if (code <= 57) return "garoa";
  if (code <= 67) return "chuva";
  if (code <= 77) return "neve";
  if (code <= 82) return "pancadas de chuva";
  return "tempestade com trovoadas";
}


/* ---------- BrasilAPI: feriados nacionais do ano ----------
   Guardamos a resposta de cada ano para não consultar a API toda hora. */
const holidaysByYear = {};

function searchHolidays(year, onSuccess, onError) {
  if (holidaysByYear[year]) {
    onSuccess(holidaysByYear[year]);
    return;
  }

  $.ajax({
    type: "GET",
    dataType: "json",
    url: "https://brasilapi.com.br/api/feriados/v1/" + year,
    success: function (holidays) {
      holidaysByYear[year] = holidays; // ex.: [{ date: "2026-12-25", name: "Natal" }, ...]
      onSuccess(holidays);
    },
    error: function () {
      onError("Não foi possível consultar os feriados.");
    }
  });
}


/* ---------- QR Server: gera a imagem do QR Code ----------
   Não usa $.ajax: a própria URL já devolve uma imagem PNG,
   então basta colocá-la no src de um <img>. */
function qrCodeUrl(text) {
  return "https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=" + encodeURIComponent(text);
}


/* ---------- OpenStreetMap: mapa do local ----------
   O mapa é uma página do OpenStreetMap mostrada num <iframe>.
   "bbox" é a área visível (um quadradinho em volta do ponto)
   e "marker" é o alfinete no local do evento. */
function mapUrl(latitude, longitude) {
  const delta = 0.01;
  // toFixed(4) arredonda para 4 casas decimais (precisão de uns 10 metros)
  const bbox = [
    (longitude - delta).toFixed(4),
    (latitude - delta).toFixed(4),
    (longitude + delta).toFixed(4),
    (latitude + delta).toFixed(4)
  ].join(",");
  return "https://www.openstreetmap.org/export/embed.html?bbox=" + bbox +
    "&layer=mapnik&marker=" + latitude + "," + longitude;
}


/* ---------- EmailJS: envia a divulgação sem abrir o programa de e-mail ----------
   O EmailJS recebe os dados (destinatário, nome do evento, código...)
   e encaixa no modelo de e-mail cadastrado no painel dele.
   Usa a API REST com $.ajax, como as outras integrações. */
function isEmailConfigured() {
  return EMAILJS_CONFIG.serviceId !== "" &&
    EMAILJS_CONFIG.templateId !== "" &&
    EMAILJS_CONFIG.publicKey !== "";
}

function sendInviteEmail(templateParams, onSuccess, onError) {
  $.ajax({
    type: "POST",
    url: "https://api.emailjs.com/api/v1.0/email/send",
    contentType: "application/json", // o EmailJS recebe os dados em JSON
    data: JSON.stringify({
      service_id: EMAILJS_CONFIG.serviceId,
      template_id: EMAILJS_CONFIG.templateId,
      user_id: EMAILJS_CONFIG.publicKey,
      template_params: templateParams
    }),
    success: function () {
      onSuccess();
    },
    error: function (request) {
      onError("Não foi possível enviar a divulgação (" + (request.responseText || "erro " + request.status) + ").");
    }
  });
}


/* Mantém só os números de um texto. Ex.: "89010-000" -> "89010000" */
function onlyNumbers(text) {
  return String(text)
    .split("")
    .filter(function (char) {
      return char >= "0" && char <= "9";
    })
    .join("");
}
