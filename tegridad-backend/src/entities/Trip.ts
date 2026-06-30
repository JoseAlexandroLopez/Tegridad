import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from "typeorm";
import { Bus } from "./Bus";

@Entity({ name: "trips" })
export class Trip {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", length: 100 })
  origen: string; // Ej: "Cusco"

  @Column({ type: "varchar", length: 100 })
  destino: string; // Ej: "Lima"

  @Column({ type: "date" })
  fecha_salida: Date;

  @Column({ type: "time" })
  hora_salida: string;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  precio_base: number;

  // ¡Aquí conectamos el viaje con un bus específico!
  @ManyToOne(() => Bus)
  @JoinColumn({ name: "bus_id" })
  bus: Bus;

  @Column({ type: "boolean", default: true })
  estado: boolean;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;
}