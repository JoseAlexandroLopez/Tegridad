import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import API from "../services/api";
import Navbar from "../components/Navbar";

import HeroSection from "../components/home/HeroSection";
import TripsSection from "../components/home/TripsSection";
import PromotionsSection from "../components/home/PromotionsSection";
import RoutesSection from "../components/home/RoutesSection";
import ServicesSection from "../components/home/ServicesSection";
import SeatMapPreview from "../components/home/SeatMapPreview";
import AuthRequiredModal from "../components/home/AuthRequiredModal";
import WeatherSection from "../components/home/WeatherSection";

const PROMOTIONS = [
  {
    id: "CUSCO20",
    code: "CUSCO20",
    title: "Ruta del Sol",
    discount: "20% DSCTO",
    desc: "Exclusivo para viajes saliendo desde Cusco. Válido todo el mes.",
  },
  {
    id: "BIENVENIDA15",
    code: "BIENVENIDA15",
    title: "Primer Viaje",
    discount: "S/. 15 OFF",
    desc: "Descuento directo en tu primera compra en la web.",
  },
  {
    id: "VIPPREMIUM",
    code: "VIPPREMIUM",
    title: "Socio Frecuente",
    discount: "10% DSCTO",
    desc: "Aplica en buses tipo VIP con asientos de 160°.",
  },
];

export default function Home() {
  const navigate = useNavigate();

  const [todaysTrips, setTodaysTrips] = useState([]);
  const [user, setUser] = useState(null);

  const [selectedMapTrip, setSelectedMapTrip] = useState(null);
  const [occupiedSeats, setOccupiedSeats] = useState([]);
  const [loadingMap, setLoadingMap] = useState(false);

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [selectedTripId, setSelectedTripId] = useState(null);

  const [activeCoupon, setActiveCoupon] = useState(null);

  useEffect(() => {
    document.documentElement.style.scrollBehavior = "smooth";

    const storedUser = JSON.parse(localStorage.getItem("user") || "null");
    setUser(storedUser);

    const storedCoupon = sessionStorage.getItem("activeCoupon");
    if (storedCoupon) setActiveCoupon(storedCoupon);

    return () => {
      document.documentElement.style.scrollBehavior = "auto";
    };
  }, []);

  useEffect(() => {
    const sectionId = sessionStorage.getItem("scrollToSection");

    if (!sectionId) return;

    const timer = setTimeout(() => {
      const section = document.getElementById(sectionId);

      if (section) {
        section.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }

      sessionStorage.removeItem("scrollToSection");
    }, 400);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const fetchTrips = async () => {
      try {
        const response = await API.get("/trips");
        const allTrips = Array.isArray(response.data) ? response.data : [];

        const todayStr = new Date().toISOString().split("T")[0];

        const activeTrips = allTrips.filter((trip) => trip.estado !== false);

        let filtered = activeTrips.filter((trip) => {
          const tripDate = String(trip.fecha_salida || "").split("T")[0];
          return tripDate === todayStr;
        });

        if (filtered.length === 0) {
          filtered = activeTrips;
        }

        setTodaysTrips(filtered);
      } catch (err) {
        console.error("Error al cargar viajes:", err);
        setTodaysTrips([]);
      }
    };

    fetchTrips();
  }, []);

  const handleViewSeats = async (trip) => {
    setSelectedMapTrip(trip);
    setLoadingMap(true);

    setTimeout(() => {
      document
        .getElementById("mapa-asientos")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);

    try {
      const res = await API.get(`/tickets/trip/${trip.id}`);

      const ocupados = Array.isArray(res.data)
        ? res.data.map((ticket) => Number(ticket.numero_asiento))
        : [];

      setOccupiedSeats(ocupados);
    } catch (err) {
      console.error("Error al consultar asientos:", err);
      setOccupiedSeats([]);
    } finally {
      setLoadingMap(false);
    }
  };

  const handleBuyTrip = (tripId) => {
    if (user) {
      navigate(`/tickets?tripId=${tripId}`, {
        state: {
          preSelectedTripId: tripId,
          appliedCoupon: activeCoupon,
        },
      });
      return;
    }

    setSelectedTripId(tripId);
    setShowAuthModal(true);
  };

  const handleApplyCoupon = (code) => {
    if (!user) {
      setSelectedTripId(null);
      setShowAuthModal(true);
      return;
    }

    setActiveCoupon(code);
    sessionStorage.setItem("activeCoupon", code);
    alert(`🎉 Cupón ${code} activado. Se aplicará en tu próxima compra.`);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-zinc-950 font-sans antialiased text-gray-800 dark:text-zinc-200 transition-colors duration-300">
      <Navbar />

      <HeroSection />

      <TripsSection
        trips={todaysTrips}
        onViewSeats={handleViewSeats}
        onBuyTrip={handleBuyTrip}
      />

      <PromotionsSection
        promotions={PROMOTIONS}
        user={user}
        activeCoupon={activeCoupon}
        onApplyCoupon={handleApplyCoupon}
        onLogin={() => navigate("/login")}
      />

      <RoutesSection />
      <WeatherSection />

      <SeatMapPreview
        trip={selectedMapTrip}
        occupiedSeats={occupiedSeats}
        loading={loadingMap}
        onClose={() => setSelectedMapTrip(null)}
        onBuyTrip={handleBuyTrip}
      />

      <ServicesSection />

      <AuthRequiredModal
        show={showAuthModal}
        selectedTripId={selectedTripId}
        onClose={() => setShowAuthModal(false)}
      />
    </div>
  );
}