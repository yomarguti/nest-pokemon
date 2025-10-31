import { Module } from '@nestjs/common';
import { SeedService } from './seed.service';
import { SeedController } from './seed.controller';
import { PokemonModule } from '../pokemon/pokemon.module';
import { CommonModule } from '../common/common.module';

@Module({
  providers: [SeedService],
  controllers: [SeedController],
  imports: [PokemonModule, CommonModule],
})
export class SeedModule {}
