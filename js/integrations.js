/* ==========================================================
   Integrações com APIs externas
   Todas usam $.ajax (jQuery), como no exemplo de DataTables
   + API Ninjas feito em aula.

   Cada função recebe dois "callbacks":
   - onSuccess: função chamada quando a API responde certo
   - onError:   função chamada com uma mensagem de erro
   ========================================================== */


/* ---------- Chaves das APIs ----------
   As chaves ficam no arquivo js/config.js (objeto DEFAULT_API_KEYS).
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


/* ---------- OpenWeatherMap: previsão do tempo (RF08) ----------
   A previsão gratuita cobre só os próximos 5 dias,
   em intervalos de 3 horas. */
function searchWeather(latitude, longitude, eventDate, onSuccess, onError) {
  const apiKey = getApiKey("weather");

  if (!apiKey) {
    onError("Chave da OpenWeatherMap não configurada (arquivo js/config.js).");
    return;
  }

  $.ajax({
    type: "GET",
    dataType: "json",
    url: "https://api.openweathermap.org/data/2.5/forecast",
    data: { lat: latitude, lon: longitude, appid: apiKey, units: "metric", lang: "pt_br" },
    success: function (forecast) {
      // Pega só as previsões do dia do evento.
      // Cada item tem "dt_txt" no formato "2026-12-01 12:00:00".
      const dayItems = forecast.list.filter(function (item) {
        return item.dt_txt.startsWith(eventDate);
      });

      if (dayItems.length === 0) {
        onError("Previsão disponível só para os próximos 5 dias.");
        return;
      }

      // Percorre as previsões do dia para achar a mínima e a máxima
      let min = dayItems[0].main.temp;
      let max = dayItems[0].main.temp;
      dayItems.forEach(function (item) {
        if (item.main.temp < min) min = item.main.temp;
        if (item.main.temp > max) max = item.main.temp;
      });

      // Usa a descrição do horário do meio do dia
      const middleItem = dayItems[Math.floor(dayItems.length / 2)];

      onSuccess({
        description: middleItem.weather[0].description,
        min: Math.round(min),
        max: Math.round(max),
        date: eventDate
      });
    },
    error: function (request) {
      if (request.status === 401) {
        onError("Chave da OpenWeatherMap inválida ou ainda não ativada.");
      } else {
        onError("Não foi possível consultar a previsão do tempo.");
      }
    }
  });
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


/* Mantém só os números de um texto. Ex.: "89010-000" -> "89010000" */
function onlyNumbers(text) {
  return String(text)
    .split("")
    .filter(function (char) {
      return char >= "0" && char <= "9";
    })
    .join("");
}
