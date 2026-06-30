import { Request, Response } from "express";

const OPEN_METEO_URL = "https://api.open-meteo.com/v1/forecast";

const LOCATIONS = [
  {
    id: "cusco",
    name: "Cusco",
    lat: -13.53195,
    lng: -71.96746,
  },
  {
    id: "lima",
    name: "Lima",
    lat: -12.04637,
    lng: -77.04279,
  },
];

interface OpenMeteoCurrent {
  temperature_2m?: number;
  relative_humidity_2m?: number;
  apparent_temperature?: number;
  precipitation?: number;
  rain?: number;
  weather_code?: number;
  wind_speed_10m?: number;
}

interface OpenMeteoDaily {
  time?: string[];
  temperature_2m_max?: number[];
  temperature_2m_min?: number[];
  precipitation_probability_max?: number[];
}

interface OpenMeteoResponse {
  current?: OpenMeteoCurrent;
  daily?: OpenMeteoDaily;
  current_units?: Record<string, string>;
  daily_units?: Record<string, string>;
}

function getWeatherDescription(code?: number): string {
  const weatherCodes: Record<number, string> = {
    0: "Cielo despejado",
    1: "Mayormente despejado",
    2: "Parcialmente nublado",
    3: "Nublado",
    45: "Neblina",
    48: "Neblina con escarcha",
    51: "Llovizna ligera",
    53: "Llovizna moderada",
    55: "Llovizna intensa",
    61: "Lluvia ligera",
    63: "Lluvia moderada",
    65: "Lluvia intensa",
    80: "Chubascos ligeros",
    81: "Chubascos moderados",
    82: "Chubascos fuertes",
    95: "Tormenta",
  };

  if (code === undefined || code === null) return "No disponible";

  return weatherCodes[code] || "Condición variable";
}

function getWeatherIcon(code?: number): string {
  if (code === undefined || code === null) return "🌡️";

  if ([0, 1].includes(code)) return "☀️";
  if ([2, 3].includes(code)) return "⛅";
  if ([45, 48].includes(code)) return "🌫️";
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return "🌧️";
  if ([95].includes(code)) return "⛈️";

  return "🌤️";
}

function getTravelRecommendation(current?: OpenMeteoCurrent): string {
  const temp = current?.temperature_2m ?? 0;
  const rain = current?.rain ?? 0;
  const precipitation = current?.precipitation ?? 0;
  const wind = current?.wind_speed_10m ?? 0;

  if (rain > 0 || precipitation > 0) {
    return "Posible lluvia. Se recomienda llevar casaca impermeable y llegar temprano al terminal.";
  }

  if (temp <= 10) {
    return "Clima frío. Se recomienda llevar abrigo para el embarque y el trayecto.";
  }

  if (wind >= 35) {
    return "Viento moderado a fuerte. Se recomienda prever posibles variaciones durante el viaje.";
  }

  return "Condiciones favorables para viajar.";
}

async function fetchWeatherByLocation(location: (typeof LOCATIONS)[number]) {
  const params = new URLSearchParams({
    latitude: String(location.lat),
    longitude: String(location.lng),
    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,weather_code,wind_speed_10m",
    daily:
      "temperature_2m_max,temperature_2m_min,precipitation_probability_max",
    forecast_days: "3",
    timezone: "America/Lima",
  });

  const url = `${OPEN_METEO_URL}?${params.toString()}`;

  const response = await fetch(url);
  const data = (await response.json()) as OpenMeteoResponse;

  if (!response.ok) {
    throw new Error(`No se pudo obtener el clima para ${location.name}`);
  }

  const current = data.current || {};

  return {
    id: location.id,
    name: location.name,
    lat: location.lat,
    lng: location.lng,
    current: {
      temperature: current.temperature_2m ?? null,
      humidity: current.relative_humidity_2m ?? null,
      apparentTemperature: current.apparent_temperature ?? null,
      precipitation: current.precipitation ?? null,
      rain: current.rain ?? null,
      weatherCode: current.weather_code ?? null,
      windSpeed: current.wind_speed_10m ?? null,
      description: getWeatherDescription(current.weather_code),
      icon: getWeatherIcon(current.weather_code),
      recommendation: getTravelRecommendation(current),
    },
    daily: {
      dates: data.daily?.time || [],
      maxTemperature: data.daily?.temperature_2m_max || [],
      minTemperature: data.daily?.temperature_2m_min || [],
      precipitationProbability:
        data.daily?.precipitation_probability_max || [],
    },
    units: {
      temperature: "°C",
      wind: "km/h",
      humidity: "%",
      precipitation: "mm",
    },
  };
}

export const getCuscoLimaWeather = async (req: Request, res: Response) => {
  try {
    const results = await Promise.all(
      LOCATIONS.map((location) => fetchWeatherByLocation(location))
    );

    return res.json({
      route: "Cusco - Lima",
      source: "OPEN_METEO",
      updatedAt: new Date().toISOString(),
      locations: results,
    });
  } catch (error) {
    console.error("Error en getCuscoLimaWeather:", error);

    return res.status(500).json({
      message: "No se pudo obtener la información climática.",
    });
  }
};