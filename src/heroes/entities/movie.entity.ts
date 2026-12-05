import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Hero } from './hero.entity';

@Entity({ name: 'movies', schema: 'marvel_schema' })
export class Movie {
  @PrimaryGeneratedColumn({ name: 'movie_id' })
  id: number;

  @Column({ name: 'hero_id', type: 'int' })
  heroId: number;

  @ManyToOne(() => Hero, (hero) => hero.movies, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'hero_id' })
  hero: Hero;

  @Column({ type: 'varchar', length: 200 })
  title: string;

  @Column({ type: 'varchar', length: 10, nullable: true })
  year: string | null;

  @Column({ type: 'text', nullable: true })
  poster: string | null;

  @Column({ name: 'video_url', type: 'text', nullable: true })
  videoUrl: string | null;

  @Column({ name: 'stream_url', type: 'text', nullable: true })
  streamUrl: string | null;

  @Column({ type: 'varchar', length: 150, nullable: true })
  platforms: string | null;

  @Column({ name: 'created_at', type: 'timestamp', nullable: true, default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;
}