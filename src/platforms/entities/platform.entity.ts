import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'platforms', schema: 'marvel_schema' })
export class Platform {
  @PrimaryGeneratedColumn({ name: 'platform_id' })
  id: number;

  @Column({ type: 'varchar', length: 50, unique: true })
  key: string;

  @Column({ type: 'varchar', length: 100 })
  label: string;

  @Column({ type: 'varchar', length: 255 })
  url: string;

  @Column({ type: 'varchar', length: 20, nullable: true, default: '#888888' })
  color: string;

  @Column({ name: 'created_at', type: 'timestamp', nullable: true, default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;
}