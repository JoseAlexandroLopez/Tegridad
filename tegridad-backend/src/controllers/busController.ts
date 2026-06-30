import { Request, Response } from "express";
import { Not } from "typeorm";
import { AppDataSource } from "../config/db";
import { Bus } from "../entities/Bus";
import { Trip } from "../entities/Trip";

// 1. Registrar bus
export const createBus = async (req: Request, res: Response): Promise<any> => {
  try {
    const busRepository = AppDataSource.getRepository(Bus);

    const { placa, capacidad, tipo } = req.body;

    const placaFinal = String(placa || "").trim().toUpperCase();
    const capacidadFinal = Number(capacidad);
    const tipoFinal = String(tipo || "Estándar").trim();

    const placaRegex = /^[A-Z0-9]{3}-[A-Z0-9]{3}$/;

    if (!placaRegex.test(placaFinal)) {
      return res.status(400).json({
        message: "La placa debe tener el formato correcto. Ejemplo: ABC-123.",
      });
    }

    if (!Number.isFinite(capacidadFinal) || capacidadFinal < 10) {
      return res.status(400).json({
        message: "La capacidad debe ser como mínimo 10 asientos.",
      });
    }

    if (capacidadFinal > 80) {
      return res.status(400).json({
        message: "La capacidad no debe superar los 80 asientos.",
      });
    }

    if (!tipoFinal) {
      return res.status(400).json({
        message: "El tipo de servicio es obligatorio.",
      });
    }

    const existingBus = await busRepository.findOneBy({
      placa: placaFinal,
    });

    if (existingBus) {
      return res.status(400).json({
        message: "Ya existe un bus registrado con esa placa.",
      });
    }

    const newBus = busRepository.create({
      placa: placaFinal,
      capacidad: capacidadFinal,
      tipo: tipoFinal,
      estado: true,
    });

    await busRepository.save(newBus);

    return res.status(201).json({
      message: "Bus registrado correctamente.",
      bus: newBus,
    });
  } catch (error) {
    console.error("Error al registrar bus:", error);

    return res.status(500).json({
      message: "Error interno al registrar el bus.",
    });
  }
};

// 2. Listar buses
export const getBuses = async (req: Request, res: Response): Promise<any> => {
  try {
    const busRepository = AppDataSource.getRepository(Bus);

    const buses = await busRepository.find({
      order: {
        id: "DESC",
      },
    });

    return res.json(buses);
  } catch (error) {
    console.error("Error al obtener buses:", error);

    return res.status(500).json({
      message: "Error interno al obtener la flota de buses.",
    });
  }
};

// 3. Obtener bus por ID
export const getBusById = async (
  req: Request,
  res: Response
): Promise<any> => {
  try {
    const busRepository = AppDataSource.getRepository(Bus);
    const { id } = req.params;

    const busId = Number(id);

    if (!Number.isFinite(busId) || busId <= 0) {
      return res.status(400).json({
        message: "ID de bus inválido.",
      });
    }

    const bus = await busRepository.findOneBy({
      id: busId,
    });

    if (!bus) {
      return res.status(404).json({
        message: "El bus solicitado no existe.",
      });
    }

    return res.json(bus);
  } catch (error) {
    console.error("Error al obtener bus:", error);

    return res.status(500).json({
      message: "Error interno al obtener el bus.",
    });
  }
};

// 4. Actualizar bus
export const updateBus = async (req: Request, res: Response): Promise<any> => {
  try {
    const busRepository = AppDataSource.getRepository(Bus);

    const { id } = req.params;
    const { placa, capacidad, tipo, estado } = req.body;

    const busId = Number(id);

    if (!Number.isFinite(busId) || busId <= 0) {
      return res.status(400).json({
        message: "ID de bus inválido.",
      });
    }

    const bus = await busRepository.findOneBy({
      id: busId,
    });

    if (!bus) {
      return res.status(404).json({
        message: "El bus no existe.",
      });
    }

    if (placa !== undefined) {
      const placaFinal = String(placa || "").trim().toUpperCase();
      const placaRegex = /^[A-Z0-9]{3}-[A-Z0-9]{3}$/;

      if (!placaRegex.test(placaFinal)) {
        return res.status(400).json({
          message: "La placa debe tener el formato correcto. Ejemplo: ABC-123.",
        });
      }

      const duplicateBus = await busRepository.findOne({
        where: {
          placa: placaFinal,
          id: Not(busId),
        },
      });

      if (duplicateBus) {
        return res.status(400).json({
          message: "Ya existe otro bus registrado con esa placa.",
        });
      }

      bus.placa = placaFinal;
    }

    if (capacidad !== undefined) {
      const capacidadFinal = Number(capacidad);

      if (!Number.isFinite(capacidadFinal) || capacidadFinal < 10) {
        return res.status(400).json({
          message: "La capacidad debe ser como mínimo 10 asientos.",
        });
      }

      if (capacidadFinal > 80) {
        return res.status(400).json({
          message: "La capacidad no debe superar los 80 asientos.",
        });
      }

      bus.capacidad = capacidadFinal;
    }

    if (tipo !== undefined) {
      const tipoFinal = String(tipo || "").trim();

      if (!tipoFinal) {
        return res.status(400).json({
          message: "El tipo de servicio es obligatorio.",
        });
      }

      bus.tipo = tipoFinal;
    }

    if (estado !== undefined) {
      bus.estado = Boolean(estado);
    }

    await busRepository.save(bus);

    return res.json({
      message: "Bus actualizado correctamente.",
      bus,
    });
  } catch (error) {
    console.error("Error al actualizar bus:", error);

    return res.status(500).json({
      message: "Error interno al actualizar el bus.",
    });
  }
};

// 5. Eliminar bus
export const deleteBus = async (req: Request, res: Response): Promise<any> => {
  try {
    const busRepository = AppDataSource.getRepository(Bus);
    const tripRepository = AppDataSource.getRepository(Trip);

    const { id } = req.params;

    const busId = Number(id);

    if (!Number.isFinite(busId) || busId <= 0) {
      return res.status(400).json({
        message: "ID de bus inválido.",
      });
    }

    const bus = await busRepository.findOneBy({
      id: busId,
    });

    if (!bus) {
      return res.status(404).json({
        message: "El bus no existe.",
      });
    }

    const relatedTrips = await tripRepository.count({
      where: {
        bus: {
          id: busId,
        },
      },
    });

    if (relatedTrips > 0) {
      return res.status(400).json({
        message:
          "No se puede eliminar este bus porque tiene viajes asociados. Puedes desactivarlo en su lugar.",
      });
    }

    await busRepository.remove(bus);

    return res.json({
      message: "Bus eliminado correctamente.",
    });
  } catch (error) {
    console.error("Error al eliminar bus:", error);

    return res.status(500).json({
      message: "Error interno al eliminar el bus.",
    });
  }
};