import { Injectable } from '@nestjs/common';
import { PokemonResponse } from '../common/interfaces/pokemon-response.interface';
import { PokemonService } from '../pokemon/pokemon.service';
import { HttpAdapter } from '../common/interfaces/http-adapter.interface';

@Injectable()
export class SeedService {
  constructor(
    private readonly pokemonService: PokemonService,
    private readonly httpAdapter: HttpAdapter,
  ) {}

  async seedData() {
    const data = await this.httpAdapter.get<PokemonResponse>(
      'https://pokeapi.co/api/v2/pokemon?limit=100',
    );

    const pokemonData = data.results.map(({ name, url }) => ({
      name,
      number: +(url.split('/').at(-2) ?? 0),
    }));

    const pokemons = await this.pokemonService.createMany(pokemonData);

    return pokemons;
  }
}
