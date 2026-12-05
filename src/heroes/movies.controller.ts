import { Body, Controller, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { HeroesService } from './heroes.service';

type MovieBody = {
  heroId?: number;
  title?: string;
  year?: string;
  poster?: string;
  videoUrl?: string;
  streamUrl?: string;
  platforms?: string;
};

@Controller('movies')
@UseGuards(RolesGuard)
export class MoviesController {
  constructor(private readonly heroesService: HeroesService) {}

  @Post()
  @Roles('admin')
  createMovie(@Body() body: MovieBody) {
    return this.heroesService.createMovie(body as MovieBody & { heroId: number; title: string });
  }

  @Patch(':id')
  @Roles('admin')
  updateMovie(@Param('id', ParseIntPipe) id: number, @Body() body: MovieBody) {
    return this.heroesService.updateMovie(id, body);
  }
}