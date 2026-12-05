import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review } from './entities/review.entity';
import { Movie } from '../heroes/entities/movie.entity';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private readonly reviewRepo: Repository<Review>,
    @InjectRepository(Movie)
    private readonly movieRepo: Repository<Movie>,
  ) {}

  // Crear reseña (el userId viene del token, no del body: así nadie reseña "como otro")
  async createReview(userId: number, data: { movieId: number; comment: string; rating: number }) {
    if (!data.movieId) throw new BadRequestException('Debes indicar la película.');

    const movie = await this.movieRepo.findOne({ where: { id: data.movieId } });
    if (!movie) throw new NotFoundException('La película no existe.');

    if (!data.comment || !data.comment.trim()) {
      throw new BadRequestException('El comentario no puede estar vacío.');
    }

    const rating = Number(data.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new BadRequestException('La calificación debe ser un número entre 1 y 5.');
    }

    const previa = await this.reviewRepo.findOne({ where: { userId, movieId: data.movieId } });
    if (previa) {
      throw new BadRequestException('Ya dejaste una reseña para esta película.');
    }

    const review = this.reviewRepo.create({
      userId,
      movieId: data.movieId,
      comment: data.comment.trim(),
      rating,
    });
    return await this.reviewRepo.save(review);
  }

  // Listar reseñas de una película (público)
  async findReviewsByMovie(movieId: number) {
    const reviews = await this.reviewRepo.find({
      where: { movieId },
      relations: { usuario: true },
      order: { createdAt: 'DESC' },
    });

    return reviews.map((r) => ({
      id: r.id,
      rating: r.rating,
      comment: r.comment,
      createdAt: r.createdAt,
      userName: r.usuario ? r.usuario.nombre : 'Usuario',
    }));
  }
}