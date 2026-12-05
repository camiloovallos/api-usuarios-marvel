import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { PlatformsService } from './platforms.service';

@Controller('platforms')
@UseGuards(RolesGuard)
export class PlatformsController {
  constructor(private readonly platformsService: PlatformsService) {}

  @Get()
  findAll() {
    return this.platformsService.findAll();
  }

  @Post()
  @Roles('admin')
  create(@Body() body: { key: string; label: string; url: string; color?: string }) {
    return this.platformsService.create(body);
  }

  @Patch(':id')
  @Roles('admin')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { key?: string; label?: string; url?: string; color?: string },
  ) {
    return this.platformsService.update(id, body);
  }

  @Delete(':id')
  @Roles('admin')
  delete(@Param('id', ParseIntPipe) id: number) {
    return this.platformsService.delete(id);
  }
}