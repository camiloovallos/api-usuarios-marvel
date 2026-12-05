import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsuariosModule } from './usuarios/usuarios.module';
import { HeroesModule } from './heroes/heroes.module';
import { ReviewsModule } from './reviews/reviews.module';
import { PlatformsModule } from './platforms/platforms.module';

@Module({
  imports: [
    UsuariosModule,
    HeroesModule,
    ReviewsModule,
    PlatformsModule,
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET || 'marvelverse_secret_2026',
      signOptions: { expiresIn: '2h' },
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL,
      autoLoadEntities: true,
      synchronize: false,
      ssl: { rejectUnauthorized: false },
      extra: { ssl: { rejectUnauthorized: false } },
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}