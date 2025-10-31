import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { PokemonService } from './pokemon.service';
import { CreatePokemonDto } from './dto/create-pokemon.dto';
import { UpdatePokemonDto } from './dto/update-pokemon.dto';
import { ParseMongoIdPipe } from '../common/pipes/parse-mongo-id/parse-mongo-id.pipe';
import { PaginationDto } from '../common/dto/pagination.dto';

@Controller('pokemon')
export class PokemonController {
  constructor(private readonly pokemonService: PokemonService) {}

  @Post()
  create(@Body() createPokemonDto: CreatePokemonDto) {
    return this.pokemonService.create(createPokemonDto);
  }

  @Get()
  findAll(@Query() query: PaginationDto) {
    const { limit = 10, offset = 0 } = query;
    return this.pokemonService.findAll({ limit, offset });
  }

  @Get(':query')
  findOne(@Param('query') query: string) {
    return this.pokemonService.findOne(query);
  }

  @Patch(':query')
  update(
    @Param('query') query: string,
    @Body() updatePokemonDto: UpdatePokemonDto,
  ) {
    return this.pokemonService.update(query, updatePokemonDto);
  }

  @Delete(':query')
  remove(@Param('query', ParseMongoIdPipe) query: string) {
    return this.pokemonService.remove(query);
  }
}
