import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from "typeorm";

@Entity({ name: "buses" })
export class Bus {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", length: 50, unique: true })
  placa: string;

  @Column({ type: "int" })
  capacidad: number; // Ej: 50 asientos

  @Column({ type: "varchar", length: 50 })
  tipo: string; // Ej: "Cama", "Semi-cama", "VIP"

  @Column({ type: "boolean", default: true })
  estado: boolean; // true = Activo, false = En mantenimiento

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;
}