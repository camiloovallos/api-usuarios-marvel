import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Hero } from './entities/hero.entity';
import { Movie } from './entities/movie.entity';
import { HeroesController } from './heroes.controller';
import { MoviesController } from './movies.controller';
import { HeroesService } from './heroes.service';

@Module({
  imports: [TypeOrmModule.forFeature([Hero, Movie])],
  controllers: [HeroesController, MoviesController],
  providers: [HeroesService],
  exports: [HeroesService],
})
export class HeroesModule {}