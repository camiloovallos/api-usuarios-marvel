import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Hero } from './entities/hero.entity';
import { Movie } from './entities/movie.entity';

@Injectable()
export class HeroesService {
  constructor(
    @InjectRepository(Hero)
    private readonly heroRepo: Repository<Hero>,
    @InjectRepository(Movie)
    private readonly movieRepo: Repository<Movie>,
  ) {}

  async findAllHeroes() {
    return await this.heroRepo.find({
      relations: { movies: true },
      order: { id: 'ASC', movies: { id: 'ASC' } },
    });
  }

  async findMoviesByHero(heroId: number) {
    return await this.movieRepo.find({ where: { heroId }, order: { id: 'ASC' } });
  }

  async createHero(data: { name: string; role?: string; image?: string; bio?: string }) {
    if (!data.name || !data.name.trim()) {
      throw new BadRequestException('El nombre del héroe es obligatorio.');
    }
    const nombre = data.name.trim();
    const existe = await this.heroRepo.findOne({ where: { name: nombre } });
    if (existe) {
      throw new BadRequestException('Ya existe un héroe con ese nombre.');
    }
    const hero = this.heroRepo.create({
      name: nombre,
      role: data.role || null,
      image: data.image || null,
      bio: data.bio || null,
    });
    return await this.heroRepo.save(hero);
  }

  async updateHero(id: number, data: Partial<{ name: string; role: string; image: string; bio: string }>) {
    const hero = await this.heroRepo.findOne({ where: { id } });
    if (!hero) throw new NotFoundException('Héroe no encontrado.');

    if (data.name !== undefined) hero.name = data.name.trim();
    if (data.role !== undefined) hero.role = data.role;
    if (data.image !== undefined) hero.image = data.image;
    if (data.bio !== undefined) hero.bio = data.bio;

    return await this.heroRepo.save(hero);
  }

  async createMovie(data: {
    heroId: number;
    title: string;
    year?: string;
    poster?: string;
    videoUrl?: string;
    streamUrl?: string;
    platforms?: string;
  }) {
    if (!data.heroId) throw new BadRequestException('Debes indicar el héroe (heroId).');
    const hero = await this.heroRepo.findOne({ where: { id: data.heroId } });
    if (!hero) throw new NotFoundException('El héroe seleccionado no existe.');
    if (!data.title || !data.title.trim()) {
      throw new BadRequestException('El título de la película es obligatorio.');
    }
    const movie = this.movieRepo.create({
      heroId: data.heroId,
      title: data.title.trim(),
      year: data.year || null,
      poster: data.poster || null,
      videoUrl: data.videoUrl || null,
      streamUrl: data.streamUrl || null,
      platforms: data.platforms || null,
    });
    return await this.movieRepo.save(movie);
  }

  async updateMovie(
    id: number,
    data: Partial<{ heroId: number; title: string; year: string; poster: string; videoUrl: string; streamUrl: string; platforms: string }>,
  ) {
    const movie = await this.movieRepo.findOne({ where: { id } });
    if (!movie) throw new NotFoundException('Película no encontrada.');

    if (data.heroId !== undefined) movie.heroId = data.heroId;
    if (data.title !== undefined) movie.title = data.title.trim();
    if (data.year !== undefined) movie.year = data.year;
    if (data.poster !== undefined) movie.poster = data.poster;
    if (data.videoUrl !== undefined) movie.videoUrl = data.videoUrl;
    if (data.streamUrl !== undefined) movie.streamUrl = data.streamUrl;
    if (data.platforms !== undefined) movie.platforms = data.platforms;

    return await this.movieRepo.save(movie);
  }
}