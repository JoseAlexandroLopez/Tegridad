import React, { useEffect, useMemo, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  Popup,
  useMap,
} from "react-leaflet";
import L from "leaflet";

import API from "../../services/api";

const defaultIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

function FitBounds({ path }) {
  const map = useMap();

  useEffect(() => {
    if (!path || path.length < 2) return;

    const bounds = L.latLngBounds(path);

    map.fitBounds(bounds, {
      padding: [40, 40],
    });
  }, [map, path]);

  return null;
}

export default function MapSection() {
  const [routeData, setRouteData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const fetchRoute = async () => {
      try {
        setLoading(true);
        setErrorMsg("");

        const response = await API.get("/maps/cusco-lima");
        setRouteData(response.data);
      } catch (error) {
        console.error("Error al cargar la ruta Cusco - Lima:", error);

        const message =
          error.response?.data?.message ||
          "No se pudo cargar la ruta Cusco - Lima.";

        setErrorMsg(message);
      } finally {
        setLoading(false);
      }
    };

    fetchRoute();
  }, []);

  const path = useMemo(() => {
    if (!Array.isArray(routeData?.path)) return [];

    return routeData.path.map((point) => [point.lat, point.lng]);
  }, [routeData]);

  const originPosition = routeData?.origin
    ? [routeData.origin.lat, routeData.origin.lng]
    : [-13.53195, -71.96746];

  const destinationPosition = routeData?.destination
    ? [routeData.destination.lat, routeData.destination.lng]
    : [-12.04637, -77.04279];

  return (
    <div className="lg:col-span-7 relative">
      <div className="bg-gray-100 dark:bg-zinc-800 rounded-[2rem] overflow-hidden border-[6px] border-white dark:border-zinc-800 shadow-xl h-[600px] relative">
        <div className="absolute top-6 left-6 bg-white/95 dark:bg-zinc-900/90 backdrop-blur-sm px-4 py-3 rounded-xl shadow-lg z-[1000] flex items-center gap-3 border border-gray-100 dark:border-zinc-700">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
          </span>

          <div>
            <span className="text-sm font-black text-gray-800 dark:text-zinc-100 block leading-none">
              Ruta Activa
            </span>

            <span className="text-[10px] text-gray-500 dark:text-zinc-400 font-bold uppercase tracking-wider">
              OpenStreetMap + OSRM
            </span>
          </div>
        </div>

        <div className="absolute top-6 right-6 bg-white/95 dark:bg-zinc-900/90 backdrop-blur-sm px-4 py-3 rounded-xl shadow-lg z-[1000] border border-gray-100 dark:border-zinc-700 hidden sm:block">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-[10px] font-black uppercase tracking-wider text-gray-400 dark:text-zinc-500">
                Distancia
              </p>
              <p className="text-sm font-black text-gray-900 dark:text-white">
                {routeData?.distanceKm ? `${routeData.distanceKm} km` : "--"}
              </p>
            </div>

            <div>
              <p className="text-[10px] font-black uppercase tracking-wider text-gray-400 dark:text-zinc-500">
                Duración
              </p>
              <p className="text-sm font-black text-gray-900 dark:text-white">
                {routeData?.durationText || "--"}
              </p>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="h-full w-full flex items-center justify-center bg-gray-100 dark:bg-zinc-900">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-gray-200 dark:border-zinc-800 border-t-[#ff5a00] rounded-full animate-spin mx-auto"></div>

              <p className="mt-4 text-sm font-black text-gray-500 dark:text-zinc-400">
                Cargando ruta Cusco - Lima...
              </p>
            </div>
          </div>
        ) : errorMsg ? (
          <div className="h-full w-full flex items-center justify-center bg-gray-100 dark:bg-zinc-900 px-6">
            <div className="max-w-md text-center bg-white dark:bg-zinc-950 rounded-3xl p-8 border border-gray-100 dark:border-zinc-800 shadow-lg">
              <p className="text-4xl mb-4">⚠️</p>

              <h3 className="text-xl font-black text-gray-900 dark:text-white">
                No se pudo cargar el mapa
              </h3>

              <p className="mt-3 text-sm font-medium text-gray-500 dark:text-zinc-400">
                {errorMsg}
              </p>

              <p className="mt-4 text-xs font-bold text-gray-400 dark:text-zinc-500">
                Verifica que el backend esté activo y que exista la ruta
                /api/maps/cusco-lima.
              </p>
            </div>
          </div>
        ) : (
          <MapContainer
            center={[-12.9, -74.5]}
            zoom={6}
            scrollWheelZoom={false}
            className="h-full w-full z-0"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <Marker position={originPosition} icon={defaultIcon}>
              <Popup>
                <strong>Cusco</strong>
                <br />
                Punto de salida
              </Popup>
            </Marker>

            <Marker position={destinationPosition} icon={defaultIcon}>
              <Popup>
                <strong>Lima</strong>
                <br />
                Punto de llegada
              </Popup>
            </Marker>

            {path.length > 1 && (
              <>
                <Polyline
                  positions={path}
                  pathOptions={{
                    color: "#ff5a00",
                    weight: 5,
                    opacity: 0.9,
                  }}
                />

                <FitBounds path={path} />
              </>
            )}
          </MapContainer>
        )}

        <div className="absolute bottom-6 left-6 right-6 bg-white/95 dark:bg-zinc-900/90 backdrop-blur-sm rounded-2xl shadow-lg z-[1000] border border-gray-100 dark:border-zinc-700 p-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <p className="text-sm font-black text-gray-900 dark:text-white">
                Cusco → Lima
              </p>

              <p className="text-xs text-gray-500 dark:text-zinc-400 font-medium mt-1">
                Ruta calculada con OSRM y visualizada con OpenStreetMap.
              </p>
            </div>

            <span className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400 text-[10px] font-black uppercase tracking-wider">
              Sin Google API Key
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}