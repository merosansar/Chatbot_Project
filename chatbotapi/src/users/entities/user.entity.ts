import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('users')
export class User {
  @ApiProperty({ example: 'a3f1e8c2-4b9d-4e2a-8f1a-2c3d4e5f6a7b' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ example: 'jane.doe@example.com' })
  @Column({ unique: true })
  email: string;

  @ApiProperty({ example: 'Jane' })
  @Column()
  firstName: string;

  @ApiProperty({ example: 'Doe' })
  @Column()
  lastName: string;

  // Excluded from API docs intentionally — never returned in responses
  @Column({ select: false })
  password: string;

  @ApiProperty({ example: true })
  @Column({ default: true })
  isActive: boolean;

  @ApiProperty({ example: 'user', enum: ['user', 'admin'] })
  @Column({ default: 'user' })
  role: string;

  @ApiProperty()
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty()
  @UpdateDateColumn()
  updatedAt: Date;
}
