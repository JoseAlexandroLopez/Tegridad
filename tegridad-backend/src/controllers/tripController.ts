import { Request, Response } from "express";
import { AppDataSource } from "../config/db";
import { Trip } from "../entities/Trip";
import { Bus } from "../entities/Bus";

const normalizeTripDateTime = (fechaInput: any, horaInput: any) => {
  let fecha_salida = String(fechaInput || "").trim();
  let hora_salida = String(horaInput || "").trim();

  // Soporta formato: 2026-06-30T15:30
  if (fecha_salida.includes("T")) {
    const [fecha, hora] = fecha_salida.split("T");
    fecha_salida = fecha;

    if (!hora_salida && hora) {
      hora_salida = hora.slice(0, 5);
    }
  }

  // Soporta formato: 2026-06-30 15:30
  if (fecha_salida.includes(" ")) {
    const [fecha, hora] = fecha_salida.split(" ");
    fecha_salida = fecha;

    if (!hora_salida && hora) {
      hora_salida = hora.slice(0, 5);
    }
  }

  // Si llega 15:30, lo convierte a 15:30:00
  if (/^\d{2}:\d{2}$/.test(hora_salida)) {
    hora_salida = `${hora_salida}:00`;
  }

  return {
    fecha_salida,
    hora_salida,
  };
};

// 1. Programar un nuevo viaje
export const createTrip = async (req: Request, res: Response): Promise<any> => {
  try {
    const tripRepository = AppDataSource.getRepository(Trip);
    const busRepository = AppDataSource.getRepository(Bus);

    const {
      origen,
      destino,
      fecha_salida,
      hora_salida,
      fecha,
      hora,
      precio_base,
      bus_id,
      busId,
    } = req.body;

    const origenFinal = String(origen || "").trim();
    const destinoFinal = String(destino || "").trim();
    const precioFinal = Number(precio_base);
    const busIdFinal = Number(bus_id || busId);

    const dateTime = normalizeTripDateTime(
      fecha_salida || fecha,
      hora_salida || hora
    );

    if (!origenFinal) {
      return res.status(400).json({
        message: "El origen del viaje es obligatorio.",
      });
    }

    if (!destinoFinal) {
      return res.status(400).json({
        message: "El destino del viaje es obligatorio.",
      });
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateTime.fecha_salida)) {
      return res.status(400).json({
        message: "La fecha de salida debe tener el formato YYYY-MM-DD.",
      });
    }

    if (!/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(dateTime.hora_salida)) {
      return res.status(400).json({
        message: "La hora de salida debe tener el formato HH:mm.",
      });
    }

    if (!Number.isFinite(precioFinal) || precioFinal <= 0) {
      return res.status(400).json({
        message: "El precio base debe ser un número mayor a 0.",
      });
    }

    if (!Number.isFinite(busIdFinal) || busIdFinal <= 0) {
      return res.status(400).json({
        message: "Debe asignarse un bus válido al viaje.",
      });
    }

    const busExists = await busRepository.findOneBy({
      id: busIdFinal,
    });

    if (!busExists) {
      return res.status(404).json({
        message: "El bus asignado no existe en la base de datos.",
      });
    }

    if (busExists.estado === false) {
      return res.status(400).json({
        message: "No se puede asignar un bus inactivo a un viaje.",
      });
    }

    const newTrip = tripRepository.create({
      origen: origenFinal,
      destino: destinoFinal,
      fecha_salida: dateTime.fecha_salida as any,
      hora_salida: dateTime.hora_salida,
      precio_base: precioFinal,
      bus: busExists,
      estado: true,
    });

    await tripRepository.save(newTrip);

    return res.status(201).json({
      message: "Viaje programado con éxito.",
      trip: newTrip,
    });
  } catch (error) {
    console.error("Error al crear viaje:", error);

    return res.status(500).json({
      message: "Error interno al programar el viaje.",
    });
  }
};

// 2. Obtener la lista completa de viajes
export const getTrips = async (req: Request, res: Response): Promise<any> => {
  try {
    const tripRepository = AppDataSource.getRepository(Trip);

    const trips = await tripRepository.find({
      relations: ["bus"],
      order: {
        fecha_salida: "ASC",
        hora_salida: "ASC",
      },
    });

    return res.json(trips);
  } catch (error) {
    console.error("Error al obtener viajes:", error);

    return res.status(500).json({
      message: "Error interno del servidor.",
    });
  }
};

// 3. Obtener un viaje por ID
export const getTripById = async (
  req: Request,
  res: Response
): Promise<any> => {
  try {
    const tripRepository = AppDataSource.getRepository(Trip);
    const { id } = req.params;

    const tripId = Number(id);

    if (!Number.isFinite(tripId) || tripId <= 0) {
      return res.status(400).json({
        message: "ID de viaje inválido.",
      });
    }

    const trip = await tripRepository.findOne({
      where: {
        id: tripId,
      },
      relations: ["bus"],
    });

    if (!trip) {
      return res.status(404).json({
        message: "El viaje solicitado no existe.",
      });
    }

    return res.json(trip);
  } catch (error) {
    console.error("Error al obtener viaje por ID:", error);

    return res.status(500).json({
      message: "Error interno al obtener el viaje.",
    });
  }
};

// 4. Cancelar viaje
export const cancelTrip = async (
  req: Request,
  res: Response
): Promise<any> => {
  try {
    const tripRepository = AppDataSource.getRepository(Trip);
    const { id } = req.params;

    const trip = await tripRepository.findOneBy({
      id: Number(id),
    });

    if (!trip) {
      return res.status(404).json({
        message: "El viaje no existe.",
      });
    }

    trip.estado = false;

    await tripRepository.save(trip);

    return res.json({
      message: "Viaje cancelado correctamente.",
      trip,
    });
  } catch (error) {
    console.error("Error al cancelar viaje:", error);

    return res.status(500).json({
      message: "Error interno al cancelar el viaje.",
    });
  }
};