import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreatePokemonDto } from './dto/create-pokemon.dto';
import { UpdatePokemonDto } from './dto/update-pokemon.dto';
import { Error, isValidObjectId, Model, Types } from 'mongoose';
import { Pokemon, PokemonDocument } from './entities/pokemon.entity';
import { InjectModel } from '@nestjs/mongoose';
import { MongoServerError } from 'mongodb';
import { PaginationDto } from '../common/dto/pagination.dto';

@Injectable()
export class PokemonService {
  constructor(
    @InjectModel(Pokemon.name)
    private readonly pokemonModel: Model<PokemonDocument>,
  ) {}

  async create(createPokemonDto: CreatePokemonDto) {
    try {
      const createdPokemon = new this.pokemonModel(createPokemonDto);
      return await createdPokemon.save();
    } catch (error) {
      if (error instanceof MongoServerError && error.code === 11000) {
        throw new BadRequestException(
          `Pokemon with number ${createPokemonDto.number} already exists.`,
        );
      }

      throw new InternalServerErrorException(
        'An error occurred while creating the Pokemon.',
      );
    }
  }

  private getQueryFilter(
    query: string,
  ): Partial<Pick<PokemonDocument, 'number' | 'name' | '_id'>> {
    return {
      ...(!isNaN(+query)
        ? { number: +query }
        : isValidObjectId(query)
          ? { _id: new Types.ObjectId(query) }
          : { name: query.toLowerCase() }),
    };
  }

  findAll(query: PaginationDto) {
    return this.pokemonModel
      .find()
      .limit(query.limit)
      .skip(query.offset)
      .exec();
  }

  async findOne(query: string): Promise<PokemonDocument> {
    const pokemon = await this.pokemonModel.findOne(this.getQueryFilter(query));
    if (!pokemon) {
      throw new NotFoundException(`Pokemon with query "${query}" not found.`);
    }
    return pokemon;
  }

  async update(
    query: string,
    updatePokemonDto: UpdatePokemonDto,
  ): Promise<PokemonDocument> {
    try {
      const pokemon = await this.findOne(query);
      pokemon.set(updatePokemonDto);
      return await pokemon.save();
    } catch (error) {
      if (error instanceof MongoServerError && error.code === 11000) {
        throw new BadRequestException(
          `Pokemon with number or name already exists.`,
        );
      }

      throw new InternalServerErrorException(
        'An error occurred while updating the Pokemon.',
      );
    }
  }

  async remove(query: string) {
    const { deletedCount } = await this.pokemonModel.deleteOne(
      this.getQueryFilter(query),
    );
    if (deletedCount === 0) {
      throw new NotFoundException(`Pokemon with query "${query}" not found.`);
    }
    return;
  }

  async createMany(pokemons: CreatePokemonDto[]) {
    try {
      const BATCH_SIZE = 50;
      const CONCURRENCY = 5;
      const createdPokemons: PokemonDocument[] = [];

      for (let i = 0; i < pokemons.length; i += BATCH_SIZE * CONCURRENCY) {
        const batchPromises: Promise<PokemonDocument[]>[] = [];

        for (let j = 0; j < CONCURRENCY; j++) {
          const start = i + j * BATCH_SIZE;
          const end = start + BATCH_SIZE;
          const batch = pokemons.slice(start, end);

          if (batch.length > 0) {
            batchPromises.push(this.pokemonModel.insertMany(batch));
          }
        }

        const results = await Promise.all(batchPromises);
        createdPokemons.push(...results.flat());
      }

      return createdPokemons;
    } catch (error) {
      if (error instanceof MongoServerError && error.code === 11000) {
        throw new BadRequestException(`One or more Pokemons already exist.`);
      }

      throw new InternalServerErrorException(
        'An error occurred while creating the Pokemons.',
      );
    }
  }
}
