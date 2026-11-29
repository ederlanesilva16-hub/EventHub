/* ==========================================================
   Integrações com APIs externas
   Todas usam $.ajax (jQuery), como no exemplo de DataTables
   + API Ninjas feito em aula.

   Cada função recebe dois "callbacks":
   - onSuccess: função chamada quando a API responde certo
   - onError:   função chamada com uma mensagem de erro
   ========================================================== */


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
  const apiKey = localStorage.getItem("eventhub_ninjas_key");

  if (!apiKey) {
    onError("Cadastre a chave da API Ninjas em Configurações.");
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
      onError("Erro na API Ninjas. Verifique a chave em Configurações.");
    }
  });
}


/* ---------- OpenWeatherMap: previsão do tempo (RF08) ----------
   A previsão gratuita cobre só os próximos 5 dias,
   em intervalos de 3 horas. */
function searchWeather(latitude, longitude, eventDate, onSuccess, onError) {
  const apiKey = localStorage.getItem("eventhub_weather_key");

  if (!apiKey) {
    onError("Cadastre a chave da OpenWeatherMap em Configurações.");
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


/* Mantém só os números de um texto. Ex.: "89010-000" -> "89010000" */
function onlyNumbers(text) {
  return String(text)
    .split("")
    .filter(function (char) {
      return char >= "0" && char <= "9";
    })
    .join("");
}
