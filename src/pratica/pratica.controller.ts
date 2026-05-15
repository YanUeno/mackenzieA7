import { Body, Controller, Get, Post, Query } from '@nestjs/common';

import { PraticaService } from './pratica.service';
import { CreatePraticaDto } from './dto/create-pratica.dto';
import { ListarPraticaQueryDto } from './dto/listar-pratica-query.dto';

@Controller()
export class PraticaController {
  constructor(private readonly praticaService: PraticaService) {}

  @Post('pratica')
  criar(@Body() dto: CreatePraticaDto) {
    return this.praticaService.criar(dto);
  }

  @Get('historico')
  listar(@Query() query: ListarPraticaQueryDto) {
    return this.praticaService.listar(query);
  }

  @Get('estatisticas')
  estatisticas() {
    return this.praticaService.estatisticas();
  }
}
