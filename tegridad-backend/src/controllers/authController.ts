import { Request, Response } from "express";
import { AppDataSource } from "../config/db";
import { User } from "../entities/User";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export const register = async (req: Request, res: Response): Promise<any> => {
  try {
    const userRepository = AppDataSource.getRepository(User);

    const {
      nombres,
      apellidos,
      dni,
      email,
      telefono,
      password,
      adminCode,
    } = req.body;

    if (!nombres || !apellidos || !dni || !email || !password) {
      return res.status(400).json({
        message: "Todos los campos obligatorios deben ser completados.",
      });
    }

    if (!/^\d{8}$/.test(String(dni))) {
      return res.status(400).json({
        message: "El DNI debe tener exactamente 8 dígitos.",
      });
    }

    if (telefono && !/^\d{9}$/.test(String(telefono))) {
      return res.status(400).json({
        message: "El teléfono debe tener exactamente 9 dígitos.",
      });
    }

    if (String(password).length < 6) {
      return res.status(400).json({
        message: "La contraseña debe tener mínimo 6 caracteres.",
      });
    }

    const emailFinal = String(email).trim().toLowerCase();

    const existingEmail = await userRepository.findOneBy({
      email: emailFinal,
    });

    if (existingEmail) {
      return res.status(400).json({
        message: "El correo electrónico ya está registrado.",
      });
    }

    const existingDni = await userRepository.findOneBy({
      dni: String(dni).trim(),
    });

    if (existingDni) {
      return res.status(400).json({
        message: "El DNI ya está registrado.",
      });
    }

    const isCorporateEmail = emailFinal.endsWith("@tegridad.com");
    const adminRegisterCode = process.env.ADMIN_REGISTER_CODE || "";
    const receivedAdminCode = String(adminCode || "").trim();

    let role: "CLIENTE" | "ADMIN" = "CLIENTE";

    if (isCorporateEmail && receivedAdminCode) {
      if (receivedAdminCode !== adminRegisterCode) {
        return res.status(403).json({
          message: "Código de administrador incorrecto.",
        });
      }

      role = "ADMIN";
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = userRepository.create({
      nombres: String(nombres).trim(),
      apellidos: String(apellidos).trim(),
      dni: String(dni).trim(),
      email: emailFinal,
      telefono: telefono ? String(telefono).trim() : null,
      password: hashedPassword,
      role,
      puntos: role === "CLIENTE" ? 150 : 0,
      estado: true,
    });

    await userRepository.save(newUser);

    return res.status(201).json({
      message:
        role === "ADMIN"
          ? "Administrador registrado con éxito."
          : "Usuario registrado con éxito.",
    });
  } catch (error) {
    console.error("Error en el registro:", error);

    return res.status(500).json({
      message: "Error interno del servidor.",
    });
  }
};

export const login = async (req: Request, res: Response): Promise<any> => {
  try {
    const userRepository = AppDataSource.getRepository(User);

    const { email, password } = req.body;

    const emailFinal = String(email || "").trim().toLowerCase();

    const user = await userRepository.findOneBy({
      email: emailFinal,
    });

    if (!user) {
      return res.status(400).json({
        message: "Credenciales incorrectas.",
      });
    }

    if (!user.estado) {
      return res.status(403).json({
        message: "La cuenta se encuentra desactivada.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Credenciales incorrectas.",
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        role: user.role,
      },
      process.env.JWT_SECRET || "SECRETO_TEGRIDAD",
      {
        expiresIn: "24h",
      }
    );

    return res.json({
      token,
      user: {
        id: user.id,
        nombres: user.nombres,
        apellidos: user.apellidos,
        dni: user.dni,
        telefono: user.telefono,
        email: user.email,
        role: user.role,
        puntos: user.puntos,
        estado: user.estado,
      },
    });
  } catch (error) {
    console.error("Error en el login:", error);

    return res.status(500).json({
      message: "Error interno del servidor.",
    });
  }
};