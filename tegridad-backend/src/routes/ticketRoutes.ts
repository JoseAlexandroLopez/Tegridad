import { Router } from "express";

import {
  createTicket,
  getTickets,
  getTicketsByUser,
  getTicketById,
  getDashboardStats,
  cancelTicket,
  getTicketsByTrip,
  confirmTicketPayment,
} from "../controllers/ticketController";

import { verifyToken, isAdmin } from "../middlewares/authMiddleware";

const router = Router();

router.get("/stats", verifyToken, isAdmin, getDashboardStats);

router.get("/", verifyToken, isAdmin, getTickets);

router.get("/user/:userId", verifyToken, getTicketsByUser);

router.get("/trip/:id", verifyToken, getTicketsByTrip);

router.get("/:id", verifyToken, getTicketById);

router.post("/", verifyToken, createTicket);

router.patch("/:id/cancel", verifyToken, isAdmin, cancelTicket);

router.patch("/:id/confirm-payment", verifyToken, isAdmin, confirmTicketPayment);

export default router;