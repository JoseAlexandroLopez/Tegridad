import { Request, Response } from "express";
import { In } from "typeorm";

import { AppDataSource } from "../config/db";
import { Ticket } from "../entities/Ticket";
import { Trip } from "../entities/Trip";
import { User } from "../entities/User";
import { Bus } from "../entities/Bus";

const roundMoney = (amount: number) => {
  return Math.round(Number(amount || 0) * 100) / 100;
};

const getCouponDiscount = (couponCode: string, basePrice: number) => {
  const code = String(couponCode || "").trim().toUpperCase();

  if (code === "CUSCO20") {
    return roundMoney(basePrice * 0.2);
  }

  if (code === "BIENVENIDA15") {
    return Math.min(15, basePrice);
  }

  if (code === "VIPPREMIUM") {
    return roundMoney(basePrice * 0.1);
  }

  return 0;
};

const calculatePointsDiscount = (
  pointsToUse: number,
  availablePoints: number,
  basePrice: number,
  remainingDiscountLimit: number
) => {
  const validPoints = Math.max(0, Math.floor(Number(pointsToUse || 0)));
  const usablePoints = Math.min(validPoints, availablePoints);

  const pointsByHundreds = Math.floor(usablePoints / 100) * 100;

  // Regla: 100 puntos = S/ 10
  const rawDiscount = (pointsByHundreds / 100) * 10;

  // Máximo descuento por puntos: 50% del precio base
  const maxPointsDiscount = basePrice * 0.5;

  const maxAllowedDiscount = Math.min(
    rawDiscount,
    maxPointsDiscount,
    remainingDiscountLimit
  );

  // El descuento por puntos debe ser múltiplo de S/ 10
  const discount = Math.floor(maxAllowedDiscount / 10) * 10;

  const realPointsUsed = Math.floor(discount / 10) * 100;

  return {
    discount: roundMoney(discount),
    pointsUsed: realPointsUsed,
  };
};

// 1. Registrar / comprar / reservar pasaje
export const createTicket = async (req: Request, res: Response): Promise<any> => {
  try {
    const ticketRepository = AppDataSource.getRepository(Ticket);
    const tripRepository = AppDataSource.getRepository(Trip);
    const userRepository = AppDataSource.getRepository(User);

    const {
      user_id,
      pasajero_id,
      trip_id,
      viaje_id,
      numero_asiento,
      pasajero_nombre,
      pasajero_dni,
      pasajero_telefono,
      pasajero_email,
      metodo_pago,
      codigo_pago,
      payment_code,
      estado,
      coupon_code,
      puntos_usados,
      emitido_por_id,
    } = req.body;

    const userIdFinal = Number(user_id || pasajero_id);
    const tripIdFinal = Number(trip_id || viaje_id);
    const seatNumber = Number(numero_asiento);

    if (!Number.isFinite(userIdFinal) || userIdFinal <= 0) {
      return res.status(400).json({
        message: "Debe indicarse un usuario válido para emitir el pasaje.",
      });
    }

    if (!Number.isFinite(tripIdFinal) || tripIdFinal <= 0) {
      return res.status(400).json({
        message: "Debe indicarse un viaje válido.",
      });
    }

    if (!Number.isFinite(seatNumber) || seatNumber <= 0) {
      return res.status(400).json({
        message: "Debe seleccionarse un número de asiento válido.",
      });
    }

    const tripExists = await tripRepository.findOne({
      where: { id: tripIdFinal },
      relations: ["bus"],
    });

    if (!tripExists) {
      return res.status(404).json({
        message: "El viaje seleccionado no existe.",
      });
    }

    if (!tripExists.estado) {
      return res.status(400).json({
        message: "No se puede emitir pasaje para un viaje cancelado o inactivo.",
      });
    }

    if (!tripExists.bus) {
      return res.status(400).json({
        message: "El viaje no tiene un bus asignado.",
      });
    }

    if (seatNumber > tripExists.bus.capacidad) {
      return res.status(400).json({
        message: `Número de asiento inválido. Este bus solo tiene capacidad hasta el asiento ${tripExists.bus.capacidad}.`,
      });
    }

    const seatOccupied = await ticketRepository.findOne({
      where: {
        trip: { id: tripIdFinal },
        numero_asiento: seatNumber,
        estado: In(["PAGADO", "RESERVADO"]),
      },
    });

    if (seatOccupied) {
      return res.status(400).json({
        message: `El asiento ${seatNumber} ya se encuentra ocupado o reservado para este viaje.`,
      });
    }

    const userExists = await userRepository.findOneBy({
      id: userIdFinal,
    });

    if (!userExists) {
      return res.status(404).json({
        message: "El usuario asociado al pasaje no existe.",
      });
    }

    const issuerId = Number(emitido_por_id || userIdFinal);

    const issuerUser = await userRepository.findOneBy({
      id: issuerId,
    });

    const estadoRecibido = String(estado || "").trim().toUpperCase();
    const metodoPagoRecibido = String(metodo_pago || "").trim().toLowerCase();

    let estadoFinal: "PAGADO" | "RESERVADO" = "PAGADO";

    if (estadoRecibido === "RESERVADO" || estadoRecibido === "PAGADO") {
      estadoFinal = estadoRecibido as "PAGADO" | "RESERVADO";
    } else if (metodoPagoRecibido === "efectivo") {
      estadoFinal = "RESERVADO";
    }

    const basePrice = Number(tripExists.precio_base || 0);

    if (!Number.isFinite(basePrice) || basePrice <= 0) {
      return res.status(400).json({
        message: "El viaje no tiene un precio base válido.",
      });
    }

    const userRole = String(userExists.role || "").trim().toUpperCase();

    const canUseTegriPoints =
      userRole === "CLIENTE" && estadoFinal === "PAGADO";

    const currentPoints = Number(userExists.puntos || 0);

    const couponDiscount = getCouponDiscount(coupon_code, basePrice);

    // Límite máximo total de descuento: 80% del precio base
    const maxTotalDiscount = basePrice * 0.8;

    const remainingDiscountLimit = Math.max(
      maxTotalDiscount - couponDiscount,
      0
    );

    const pointsResult = canUseTegriPoints
      ? calculatePointsDiscount(
          Number(puntos_usados || 0),
          currentPoints,
          basePrice,
          remainingDiscountLimit
        )
      : {
          discount: 0,
          pointsUsed: 0,
        };

    const totalDiscount = Math.min(
      couponDiscount + pointsResult.discount,
      maxTotalDiscount
    );

    const finalPrice = Math.max(roundMoney(basePrice - totalDiscount), 1);

    const passengerName =
      pasajero_nombre ||
      `${userExists.nombres} ${userExists.apellidos}`.trim();

    const passengerDni = pasajero_dni || userExists.dni;

    const codigoPagoFinal =
      codigo_pago ||
      payment_code ||
      (estadoFinal === "PAGADO"
        ? `SIM-${Date.now().toString().slice(-6)}`
        : "RESERVA-EFECTIVO");

    let puntosGanados = 0;

    if (canUseTegriPoints) {
      puntosGanados = Math.floor(finalPrice);
    }

    const newTicket = ticketRepository.create({
      user: userExists,
      trip: tripExists,
      numero_asiento: seatNumber,

      estado: estadoFinal,

      precio_base: basePrice,
      precio_pagado: finalPrice,

      descuento_cupon: couponDiscount,
      descuento_puntos: pointsResult.discount,
      descuento_total: roundMoney(totalDiscount),

      coupon_code: coupon_code ? String(coupon_code).toUpperCase() : null,

      puntos_usados: pointsResult.pointsUsed,
      puntos_ganados: puntosGanados,

      metodo_pago: metodoPagoRecibido || null,
      codigo_pago: codigoPagoFinal,

      pasajero_nombre: passengerName,
      pasajero_dni: passengerDni,
      pasajero_telefono: pasajero_telefono || null,
      pasajero_email: pasajero_email || null,

      emitido_por: issuerUser || null,
    });

    await ticketRepository.save(newTicket);

    if (canUseTegriPoints) {
      userExists.puntos =
        Number(userExists.puntos || 0) - pointsResult.pointsUsed + puntosGanados;

      if (userExists.puntos < 0) {
        userExists.puntos = 0;
      }

      await userRepository.save(userExists);
    }

    const ticketWithRelations = await ticketRepository.findOne({
      where: { id: newTicket.id },
      relations: ["user", "trip", "trip.bus", "emitido_por"],
    });

    return res.status(201).json({
      message:
        estadoFinal === "PAGADO"
          ? "Pasaje emitido con éxito."
          : "Pasaje reservado con éxito.",
      ticket: ticketWithRelations,
      user: {
        id: userExists.id,
        nombres: userExists.nombres,
        apellidos: userExists.apellidos,
        dni: userExists.dni,
        telefono: userExists.telefono,
        email: userExists.email,
        role: userExists.role,
        puntos: userExists.puntos,
        estado: userExists.estado,
      },
      resumen_pago: {
        precio_base: basePrice,
        descuento_cupon: couponDiscount,
        descuento_puntos: pointsResult.discount,
        descuento_total: roundMoney(totalDiscount),
        puntos_usados: pointsResult.pointsUsed,
        puntos_ganados: puntosGanados,
        precio_final: finalPrice,
        coupon_code: coupon_code ? String(coupon_code).toUpperCase() : null,
        metodo_pago: metodoPagoRecibido || null,
        codigo_pago: codigoPagoFinal,
      },
    });
  } catch (error) {
    console.error("Error al crear pasaje:", error);

    return res.status(500).json({
      message: "Error interno al procesar la venta del pasaje.",
    });
  }
};

// 2. Obtener historial general de pasajes
export const getTickets = async (req: Request, res: Response): Promise<any> => {
  try {
    const ticketRepository = AppDataSource.getRepository(Ticket);

    const tickets = await ticketRepository.find({
      relations: ["user", "trip", "trip.bus", "emitido_por"],
      order: { createdAt: "DESC" },
    });

    return res.json(tickets);
  } catch (error) {
    console.error("Error al obtener pasajes:", error);

    return res.status(500).json({
      message: "Error interno del servidor.",
    });
  }
};

// 3. Obtener pasajes por usuario
export const getTicketsByUser = async (
  req: Request,
  res: Response
): Promise<any> => {
  try {
    const ticketRepository = AppDataSource.getRepository(Ticket);
    const { userId } = req.params;

    const userIdNumber = Number(userId);

    if (!Number.isFinite(userIdNumber) || userIdNumber <= 0) {
      return res.status(400).json({
        message: "ID de usuario inválido.",
      });
    }

    const tickets = await ticketRepository.find({
      where: {
        user: { id: userIdNumber },
      },
      relations: ["user", "trip", "trip.bus", "emitido_por"],
      order: { createdAt: "DESC" },
    });

    return res.json(tickets);
  } catch (error) {
    console.error("Error al obtener pasajes del usuario:", error);

    return res.status(500).json({
      message: "Error interno al cargar los pasajes del usuario.",
    });
  }
};

// 4. Obtener pasaje por ID
export const getTicketById = async (
  req: Request,
  res: Response
): Promise<any> => {
  try {
    const ticketRepository = AppDataSource.getRepository(Ticket);
    const { id } = req.params;

    const ticketId = Number(id);

    if (!Number.isFinite(ticketId) || ticketId <= 0) {
      return res.status(400).json({
        message: "ID de pasaje inválido.",
      });
    }

    const ticket = await ticketRepository.findOne({
      where: { id: ticketId },
      relations: ["user", "trip", "trip.bus", "emitido_por"],
    });

    if (!ticket) {
      return res.status(404).json({
        message: "El pasaje solicitado no existe.",
      });
    }

    return res.json(ticket);
  } catch (error) {
    console.error("Error al obtener pasaje:", error);

    return res.status(500).json({
      message: "Error interno al obtener el pasaje.",
    });
  }
};

// 5. Obtener asientos ocupados de un viaje
export const getTicketsByTrip = async (
  req: Request,
  res: Response
): Promise<any> => {
  try {
    const ticketRepository = AppDataSource.getRepository(Ticket);
    const { id } = req.params;

    const tripId = Number(id);

    if (!Number.isFinite(tripId) || tripId <= 0) {
      return res.status(400).json({
        message: "ID de viaje inválido.",
      });
    }

    const occupiedTickets = await ticketRepository.find({
      where: {
        trip: { id: tripId },
        estado: In(["PAGADO", "RESERVADO"]),
      },
      select: ["id", "numero_asiento", "estado"],
      order: {
        numero_asiento: "ASC",
      },
    });

    return res.json(occupiedTickets);
  } catch (error) {
    console.error("Error al obtener asientos ocupados:", error);

    return res.status(500).json({
      message: "Error interno al cargar los asientos.",
    });
  }
};

// 6. Estadísticas dashboard administrador
export const getDashboardStats = async (
  req: Request,
  res: Response
): Promise<any> => {
  try {
    const ticketRepository = AppDataSource.getRepository(Ticket);
    const busRepository = AppDataSource.getRepository(Bus);
    const tripRepository = AppDataSource.getRepository(Trip);
    const userRepository = AppDataSource.getRepository(User);

    const allTickets = await ticketRepository.find({
      relations: ["user", "trip", "trip.bus", "emitido_por"],
      order: {
        createdAt: "DESC",
      },
    });

    const paidTickets = allTickets.filter(
      (ticket) => String(ticket.estado).toUpperCase() === "PAGADO"
    );

    const reservedTickets = allTickets.filter(
      (ticket) => String(ticket.estado).toUpperCase() === "RESERVADO"
    );

    const canceledTickets = allTickets.filter(
      (ticket) => String(ticket.estado).toUpperCase() === "CANCELADO"
    );

    const totalRecaudado = paidTickets.reduce((sum, ticket) => {
      return sum + Number(ticket.precio_pagado || 0);
    }, 0);

    const totalPrecioBase = paidTickets.reduce((sum, ticket) => {
      return sum + Number(ticket.precio_base || 0);
    }, 0);

    const totalDescuentos = paidTickets.reduce((sum, ticket) => {
      return sum + Number(ticket.descuento_total || 0);
    }, 0);

    const totalDescuentoCupon = paidTickets.reduce((sum, ticket) => {
      return sum + Number(ticket.descuento_cupon || 0);
    }, 0);

    const totalDescuentoPuntos = paidTickets.reduce((sum, ticket) => {
      return sum + Number(ticket.descuento_puntos || 0);
    }, 0);

    const puntosUsados = paidTickets.reduce((sum, ticket) => {
      return sum + Number(ticket.puntos_usados || 0);
    }, 0);

    const puntosGanados = paidTickets.reduce((sum, ticket) => {
      return sum + Number(ticket.puntos_ganados || 0);
    }, 0);

    const today = new Date();

    const ticketsHoy = paidTickets.filter((ticket) => {
      const createdAt = new Date(ticket.createdAt);

      return (
        createdAt.getFullYear() === today.getFullYear() &&
        createdAt.getMonth() === today.getMonth() &&
        createdAt.getDate() === today.getDate()
      );
    });

    const recaudacionHoy = ticketsHoy.reduce((sum, ticket) => {
      return sum + Number(ticket.precio_pagado || 0);
    }, 0);

    const recaudacionPorMetodo = paidTickets.reduce(
      (acc, ticket) => {
        const metodo = String(ticket.metodo_pago || "sin_registro")
          .trim()
          .toLowerCase();

        if (!acc[metodo]) {
          acc[metodo] = 0;
        }

        acc[metodo] += Number(ticket.precio_pagado || 0);

        return acc;
      },
      {} as Record<string, number>
    );

    const totalBuses = await busRepository.count();
    const totalViajes = await tripRepository.count();
    const totalUsuarios = await userRepository.count();

    return res.json({
      totalRecaudado: Number(totalRecaudado.toFixed(2)),
      recaudacionHoy: Number(recaudacionHoy.toFixed(2)),
      totalPrecioBase: Number(totalPrecioBase.toFixed(2)),
      totalDescuentos: Number(totalDescuentos.toFixed(2)),
      totalDescuentoCupon: Number(totalDescuentoCupon.toFixed(2)),
      totalDescuentoPuntos: Number(totalDescuentoPuntos.toFixed(2)),

      totalPasajes: paidTickets.length,
      totalReservas: reservedTickets.length,
      totalCancelados: canceledTickets.length,
      totalTickets: allTickets.length,

      puntosUsados,
      puntosGanados,

      totalBuses,
      totalViajes,
      totalUsuarios,

      recaudacionPorMetodo,
    });
  } catch (error) {
    console.error("Error al obtener estadísticas del dashboard:", error);

    return res.status(500).json({
      message: "Error interno al cargar estadísticas.",
    });
  }
};

// 7. Cancelar pasaje
export const cancelTicket = async (
  req: Request,
  res: Response
): Promise<any> => {
  try {
    const ticketRepository = AppDataSource.getRepository(Ticket);
    const { id } = req.params;

    const ticketId = Number(id);

    if (!Number.isFinite(ticketId) || ticketId <= 0) {
      return res.status(400).json({
        message: "ID de pasaje inválido.",
      });
    }

    const ticket = await ticketRepository.findOne({
      where: {
        id: ticketId,
      },
      relations: ["user", "trip", "trip.bus", "emitido_por"],
    });

    if (!ticket) {
      return res.status(404).json({
        message: "El pasaje no existe.",
      });
    }

    if (ticket.estado === "CANCELADO") {
      return res.status(400).json({
        message: "Este pasaje ya se encuentra cancelado.",
      });
    }

    ticket.estado = "CANCELADO";

    await ticketRepository.save(ticket);

    return res.json({
      message: "Pasaje anulado con éxito. El asiento ha sido liberado.",
      ticket,
    });
  } catch (error) {
    console.error("Error al cancelar pasaje:", error);

    return res.status(500).json({
      message: "Error interno al anular el pasaje.",
    });
  }
};

// 8. Confirmar pago de reserva en efectivo
export const confirmTicketPayment = async (
  req: Request,
  res: Response
): Promise<any> => {
  try {
    const ticketRepository = AppDataSource.getRepository(Ticket);
    const userRepository = AppDataSource.getRepository(User);

    const { id } = req.params;

    const ticketId = Number(id);

    if (!Number.isFinite(ticketId) || ticketId <= 0) {
      return res.status(400).json({
        message: "ID de ticket inválido.",
      });
    }

    const ticket = await ticketRepository.findOne({
      where: {
        id: ticketId,
      },
      relations: ["user", "trip", "trip.bus", "emitido_por"],
    });

    if (!ticket) {
      return res.status(404).json({
        message: "El ticket no existe.",
      });
    }

    if (ticket.estado === "CANCELADO") {
      return res.status(400).json({
        message: "No se puede confirmar el pago de un ticket cancelado.",
      });
    }

    if (ticket.estado === "PAGADO") {
      return res.status(400).json({
        message: "Este ticket ya se encuentra pagado.",
      });
    }

    ticket.estado = "PAGADO";
    ticket.metodo_pago = ticket.metodo_pago || "efectivo";
    ticket.codigo_pago =
      ticket.codigo_pago || `CONF-EFE-${Date.now().toString().slice(-6)}`;

    let puntosGanados = 0;

    if (ticket.user) {
      const user = await userRepository.findOneBy({
        id: ticket.user.id,
      });

      if (user) {
        const userRole = String(user.role || "").trim().toUpperCase();

        if (userRole === "CLIENTE") {
          puntosGanados = Math.floor(Number(ticket.precio_pagado || 0));

          ticket.puntos_ganados =
            Number(ticket.puntos_ganados || 0) + puntosGanados;

          user.puntos = Number(user.puntos || 0) + puntosGanados;

          await userRepository.save(user);
        }
      }
    }

    await ticketRepository.save(ticket);

    const updatedTicket = await ticketRepository.findOne({
      where: {
        id: ticket.id,
      },
      relations: ["user", "trip", "trip.bus", "emitido_por"],
    });

    return res.json({
      message: "Pago confirmado correctamente.",
      ticket: updatedTicket,
      puntos_ganados: puntosGanados,
    });
  } catch (error) {
    console.error("Error al confirmar pago:", error);

    return res.status(500).json({
      message: "Error interno al confirmar el pago.",
    });
  }
};