import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema()
export class Pokemon {
  @Prop({ unique: true, index: true })
  name: string;

  @Prop({ unique: true, index: true })
  number: number;
}

export type PokemonDocument = HydratedDocument<Pokemon>;
export const PokemonSchema = SchemaFactory.createForClass(Pokemon);
