import { ArgumentMetadata, Injectable, PipeTransform } from '@nestjs/common';

@Injectable()
export class ParseMongoIdPipe implements PipeTransform<string> {
  transform(value: any, metadata: ArgumentMetadata) {
    const result = typeof value === 'string' ? value : '';
    console.log({ value: result, metadata });
    return result;
  }
}
