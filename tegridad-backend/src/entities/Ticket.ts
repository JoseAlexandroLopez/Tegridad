import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";
import { User } from "./User";
import { Trip } from "./Trip";

export type TicketStatus = "RESERVADO" | "PAGADO" | "CANCELADO";

@Entity()
export class Ticket {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, {
    nullable: false,
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "user_id" })
  user: User;

  @ManyToOne(() => Trip, {
    nullable: false,
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "trip_id" })
  trip: Trip;

  @Column({ type: "int" })
  numero_asiento: number;

  @Column({
    type: "enum",
    enum: ["RESERVADO", "PAGADO", "CANCELADO"],
    default: "RESERVADO",
  })
  estado: TicketStatus;

  @Column({
    type: "decimal",
    precision: 10,
    scale: 2,
    default: 0,
  })
  precio_base: number;

  @Column({
    type: "decimal",
    precision: 10,
    scale: 2,
    default: 0,
  })
  precio_pagado: number;

  @Column({
    type: "decimal",
    precision: 10,
    scale: 2,
    default: 0,
  })
  descuento_cupon: number;

  @Column({
    type: "decimal",
    precision: 10,
    scale: 2,
    default: 0,
  })
  descuento_puntos: number;

  @Column({
    type: "decimal",
    precision: 10,
    scale: 2,
    default: 0,
  })
  descuento_total: number;

  @Column({
    type: "varchar",
    length: 50,
    nullable: true,
  })
  coupon_code: string | null;

  @Column({
    type: "int",
    default: 0,
  })
  puntos_usados: number;

  @Column({
    type: "int",
    default: 0,
  })
  puntos_ganados: number;

  @Column({
    type: "varchar",
    length: 30,
    nullable: true,
  })
  metodo_pago: string | null;

  @Column({
    type: "varchar",
    length: 80,
    nullable: true,
  })
  codigo_pago: string | null;

  @Column({
    type: "varchar",
    length: 150,
    nullable: true,
  })
  pasajero_nombre: string | null;

  @Column({
    type: "varchar",
    length: 8,
    nullable: true,
  })
  pasajero_dni: string | null;

  @Column({
    type: "varchar",
    length: 9,
    nullable: true,
  })
  pasajero_telefono: string | null;

  @Column({
    type: "varchar",
    length: 120,
    nullable: true,
  })
  pasajero_email: string | null;

  @ManyToOne(() => User, {
    nullable: true,
    onDelete: "SET NULL",
  })
  @JoinColumn({ name: "emitido_por_id" })
  emitido_por: User | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}