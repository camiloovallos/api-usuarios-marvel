import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Platform } from './entities/platform.entity';

@Injectable()
export class PlatformsService {
  constructor(
    @InjectRepository(Platform)
    private readonly platformRepo: Repository<Platform>,
  ) {}

  async findAll() {
    return await this.platformRepo.find({ order: { label: 'ASC' } });
  }

  async create(data: { key: string; label: string; url: string; color?: string }) {
    if (!data.key || !data.key.trim()) {
      throw new BadRequestException('La clave (key) es obligatoria.');
    }
    if (!data.label || !data.label.trim()) {
      throw new BadRequestException('El nombre (label) es obligatorio.');
    }
    if (!data.url || !data.url.trim()) {
      throw new BadRequestException('La URL es obligatoria.');
    }

    const key = data.key.trim().toLowerCase();
    const existe = await this.platformRepo.findOne({ where: { key } });
    if (existe) {
      throw new BadRequestException('Ya existe una plataforma con esa clave.');
    }

    const platform = this.platformRepo.create({
      key,
      label: data.label.trim(),
      url: data.url.trim(),
      color: data.color || '#888888',
    });
    return await this.platformRepo.save(platform);
  }

  async update(id: number, data: Partial<{ key: string; label: string; url: string; color: string }>) {
    const platform = await this.platformRepo.findOne({ where: { id } });
    if (!platform) throw new NotFoundException('Plataforma no encontrada.');

    if (data.key !== undefined) {
      const key = data.key.trim().toLowerCase();
      const existe = await this.platformRepo.findOne({ where: { key } });
      if (existe && existe.id !== id) {
        throw new BadRequestException('Ya existe otra plataforma con esa clave.');
      }
      platform.key = key;
    }
    if (data.label !== undefined) platform.label = data.label.trim();
    if (data.url !== undefined) platform.url = data.url.trim();
    if (data.color !== undefined) platform.color = data.color;

    return await this.platformRepo.save(platform);
  }

  async delete(id: number) {
    const platform = await this.platformRepo.findOne({ where: { id } });
    if (!platform) throw new NotFoundException('Plataforma no encontrada.');

    // Verificar si hay películas usando esta plataforma
    const movieRepo = this.platformRepo.manager.getRepository('movies');
    const moviesUsing = await movieRepo
      .createQueryBuilder('movie')
      .where("movie.platforms LIKE :key", { key: `%${platform.key}%` })
      .getCount();

    if (moviesUsing > 0) {
      throw new BadRequestException(
        `No se puede eliminar: hay ${moviesUsing} película(s) usando esta plataforma. Primero desmárcalas.`,
      );
    }

    await this.platformRepo.remove(platform);
    return { mensaje: 'Plataforma eliminada con éxito.' };
  }
}