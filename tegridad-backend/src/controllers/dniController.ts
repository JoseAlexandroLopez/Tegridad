import { Request, Response } from "express";

interface ApiPeruDniResponse {
  success?: boolean;
  message?: string;
  data?: {
    numero?: string;
    nombre_completo?: string;
    nombres?: string;
    apellido_paterno?: string;
    apellido_materno?: string;
    codigo_verificacion?: string;
  };
}

function normalizeText(value: string | undefined | null): string {
  return String(value || "").trim();
}

function buildFullName(
  nombres?: string,
  apellidoPaterno?: string,
  apellidoMaterno?: string
): string {
  return [nombres, apellidoPaterno, apellidoMaterno]
    .map((item) => normalizeText(item))
    .filter(Boolean)
    .join(" ");
}

export const lookupDni = async (req: Request, res: Response) => {
  try {
    const dni = String(req.params.dni || "").trim();

    if (!/^\d{8}$/.test(dni)) {
      return res.status(400).json({
        success: false,
        message: "El DNI debe tener exactamente 8 dígitos.",
      });
    }

    const apiPeruToken = process.env.APIPERU_TOKEN;

    if (!apiPeruToken) {
      return res.status(500).json({
        success: false,
        message:
          "Falta configurar APIPERU_TOKEN en el archivo .env del backend.",
      });
    }

    const response = await fetch("https://apiperu.dev/api/dni", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiPeruToken}`,
      },
      body: JSON.stringify({ dni }),
    });

    const result = (await response.json()) as ApiPeruDniResponse;

    if (!response.ok) {
      return res.status(response.status).json({
        success: false,
        message:
          result.message || "No se pudo consultar el DNI en ApiPeru.",
        detail: result,
      });
    }

    if (!result.success || !result.data) {
      return res.status(404).json({
        success: false,
        message:
          result.message ||
          "No se encontró información para el DNI consultado.",
        detail: result,
      });
    }

    const nombres = normalizeText(result.data.nombres);
    const apellidoPaterno = normalizeText(result.data.apellido_paterno);
    const apellidoMaterno = normalizeText(result.data.apellido_materno);

    const nombreCompleto =
      normalizeText(result.data.nombre_completo) ||
      buildFullName(nombres, apellidoPaterno, apellidoMaterno);

    return res.json({
      success: true,
      mode: "REAL",
      source: "APIPERU",
      data: {
        dni: normalizeText(result.data.numero) || dni,
        nombres,
        apellido_paterno: apellidoPaterno,
        apellido_materno: apellidoMaterno,
        nombre_completo: nombreCompleto,
        codigo_verificacion:
          normalizeText(result.data.codigo_verificacion) || null,
      },
    });
  } catch (error) {
    console.error("Error en lookupDni:", error);

    return res.status(500).json({
      success: false,
      message: "Error interno al consultar DNI.",
    });
  }
};