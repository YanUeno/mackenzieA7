import { Injectable, Optional } from '@nestjs/common';
import { randomUUID } from 'node:crypto';

import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Pratica } from './pratica.schema';
import { CreatePraticaDto } from './dto/create-pratica.dto';
import { ListarPraticaQueryDto } from './dto/listar-pratica-query.dto';

type AgrupamentoPraticas = {
  _id: string;
  total: number;
};

type PraticaQuery = {
  nomeUsuario?: string;
  tipo?: string;
  data?: {
    $gte: string;
    $lte: string;
  };
};

type PraticaMemoria = CreatePraticaDto & {
  id: string;
};

@Injectable()
export class PraticaService {
  private readonly praticasMemoria: PraticaMemoria[] = [];

  constructor(
    @Optional()
    @InjectModel(Pratica.name)
    private readonly praticaModel?: Model<Pratica>,
  ) {}

  async criar(dto: CreatePraticaDto) {
    if (!this.praticaModel) {
      const criada: PraticaMemoria = {
        id: randomUUID(),
        ...dto,
      };
      this.praticasMemoria.push(criada);
      return criada;
    }

    return this.praticaModel.create(dto);
  }

  async listar(filtros: ListarPraticaQueryDto) {
    if (!this.praticaModel) {
      return this.praticasMemoria.filter((pratica) => {
        if (
          filtros.nomeUsuario &&
          pratica.nomeUsuario !== filtros.nomeUsuario
        ) {
          return false;
        }

        if (filtros.tipo && pratica.tipo !== filtros.tipo) {
          return false;
        }

        if (filtros.dataInicial && filtros.dataFinal) {
          const dataPratica = new Date(pratica.data).getTime();
          const dataInicial = new Date(filtros.dataInicial).getTime();
          const dataFinal = new Date(filtros.dataFinal).getTime();

          if (dataPratica < dataInicial || dataPratica > dataFinal) {
            return false;
          }
        }

        return true;
      });
    }

    const query: PraticaQuery = {};

    if (filtros.nomeUsuario) {
      query.nomeUsuario = filtros.nomeUsuario;
    }

    if (filtros.tipo) {
      query.tipo = filtros.tipo;
    }

    if (filtros.dataInicial && filtros.dataFinal) {
      query.data = {
        $gte: filtros.dataInicial,
        $lte: filtros.dataFinal,
      };
    }

    return this.praticaModel.find(query).exec();
  }

  async estatisticas() {
    if (!this.praticaModel) {
      const praticasPorTipoMap = new Map<string, number>();
      const praticasPorUsuarioMap = new Map<string, number>();

      for (const pratica of this.praticasMemoria) {
        praticasPorTipoMap.set(
          pratica.tipo,
          (praticasPorTipoMap.get(pratica.tipo) ?? 0) + 1,
        );
        praticasPorUsuarioMap.set(
          pratica.nomeUsuario,
          (praticasPorUsuarioMap.get(pratica.nomeUsuario) ?? 0) + 1,
        );
      }

      const praticasPorTipo: AgrupamentoPraticas[] = Array.from(
        praticasPorTipoMap.entries(),
      ).map(([tipo, total]) => ({
        _id: tipo,
        total,
      }));

      const usuarios = Array.from(praticasPorUsuarioMap.entries())
        .map(([nomeUsuario, total]) => ({
          _id: nomeUsuario,
          total,
        }))
        .sort((a, b) => b.total - a.total);

      return {
        totalPraticas: this.praticasMemoria.length,
        praticasPorTipo,
        usuarioMaisAtivo: usuarios[0] ?? null,
      };
    }

    const total = await this.praticaModel.countDocuments().exec();

    const tipos = await this.praticaModel
      .aggregate<AgrupamentoPraticas>([
        {
          $group: {
            _id: '$tipo',
            total: { $sum: 1 },
          },
        },
      ])
      .exec();

    const usuarios = await this.praticaModel
      .aggregate<AgrupamentoPraticas>([
        {
          $group: {
            _id: '$nomeUsuario',
            total: { $sum: 1 },
          },
        },
        {
          $sort: {
            total: -1,
          },
        },
        {
          $limit: 1,
        },
      ])
      .exec();

    return {
      totalPraticas: total,
      praticasPorTipo: tipos,
      usuarioMaisAtivo: usuarios[0] ?? null,
    };
  }
}
