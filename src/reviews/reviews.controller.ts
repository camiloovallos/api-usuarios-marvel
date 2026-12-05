import { Body, Controller, Get, Param, ParseIntPipe, Post, Req, UseGuards } from '@nestjs/common';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { ReviewsService } from './reviews.service';

@Controller('reviews')
@UseGuards(RolesGuard)
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  // Solo usuarios logueados (rol user o admin)
  @Post()
  @Roles('user', 'admin')
  create(@Req() req: any, @Body() body: { movieId: number; comment: string; rating: number }) {
    const userId = req.user.sub; // id que vino firmado en el token
    return this.reviewsService.createReview(userId, body);
  }

  // Lectura pública de reseñas por película
  @Get('movie/:movieId')
  findByMovie(@Param('movieId', ParseIntPipe) movieId: number) {
    return this.reviewsService.findReviewsByMovie(movieId);
  }
}