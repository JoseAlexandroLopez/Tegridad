import { Request, Response } from "express";

const CUSCO = {
  name: "Cusco",
  lat: -13.53195,
  lng: -71.96746,
};

const LIMA = {
  name: "Lima",
  lat: -12.04637,
  lng: -77.04279,
};

type OSRMCoordinate = [number, number];

interface OSRMRoute {
  distance: number;
  duration: number;
  geometry?: {
    coordinates?: OSRMCoordinate[];
  };
}

interface OSRMResponse {
  code?: string;
  message?: string;
  routes?: OSRMRoute[];
}

function secondsToText(secondsValue: number): string {
  if (!secondsValue || Number.isNaN(secondsValue)) {
    return "No disponible";
  }

  const hours = Math.floor(secondsValue / 3600);
  const minutes = Math.round((secondsValue % 3600) / 60);

  if (hours <= 0) {
    return `${minutes} min`;
  }

  return `${hours} h ${minutes} min`;
}

export const getCuscoLimaRoute = async (req: Request, res: Response) => {
  try {
    const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${CUSCO.lng},${CUSCO.lat};${LIMA.lng},${LIMA.lat}?overview=full&geometries=geojson`;

    const response = await fetch(osrmUrl);

    const data = (await response.json()) as OSRMResponse;

    if (!response.ok || data.code !== "Ok") {
      return res.status(502).json({
        message: "No se pudo consultar la ruta en OSRM.",
        detail: data,
      });
    }

    const route = data.routes?.[0];

    if (!route) {
      return res.status(404).json({
        message: "No se encontró una ruta Cusco - Lima.",
      });
    }

    const coordinates = route.geometry?.coordinates || [];

    const path = coordinates.map((coord) => ({
      lat: coord[1],
      lng: coord[0],
    }));

    return res.json({
      origin: CUSCO,
      destination: LIMA,
      distanceMeters: route.distance,
      distanceKm: Number((route.distance / 1000).toFixed(2)),
      durationSeconds: route.duration,
      durationText: secondsToText(route.duration),
      path,
      source: "OPENSTREETMAP_OSRM",
    });
  } catch (error) {
    console.error("Error en getCuscoLimaRoute:", error);

    return res.status(500).json({
      message: "Error interno al calcular la ruta Cusco - Lima.",
    });
  }
};