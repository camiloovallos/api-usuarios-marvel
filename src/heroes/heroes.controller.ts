import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { HeroesService } from './heroes.service';

@Controller('heroes')
@UseGuards(RolesGuard)
export class HeroesController {
  constructor(private readonly heroesService: HeroesService) {}

  @Get()
  findAll() {
    return this.heroesService.findAllHeroes();
  }

  @Get(':id/movies')
  findMovies(@Param('id', ParseIntPipe) id: number) {
    return this.heroesService.findMoviesByHero(id);
  }

  @Post()
  @Roles('admin')
  createHero(@Body() body: { name: string; role?: string; image?: string; bio?: string }) {
    return this.heroesService.createHero(body);
  }

  @Patch(':id')
  @Roles('admin')
  updateHero(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { name?: string; role?: string; image?: string; bio?: string },
  ) {
    return this.heroesService.updateHero(id, body);
  }
}