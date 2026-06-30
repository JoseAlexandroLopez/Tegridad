import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from "typeorm";

@Entity({ name: "users" })
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", length: 100 })
  nombres: string;

  @Column({ type: "varchar", length: 100 })
  apellidos: string;

  @Column({ type: "varchar", length: 8, unique: true })
  dni: string;

  @Column({ type: "varchar", length: 150, unique: true })
  email: string;

  @Column({ type: "varchar", length: 20, nullable: true })
  telefono: string;

  @Column({ type: "varchar", length: 255 })
  password: string;

  @Column({ type: "enum", enum: ['CLIENTE', 'ADMIN'], default: 'CLIENTE' })
  role: string;

  @Column({ type: "int", default: 0 })
  puntos: number;

  @Column({ type: "boolean", default: true })
  estado: boolean;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;
}