import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'readTime',
})
export class ReadTimePipe implements PipeTransform {
  transform(wordCount: number): string {
    if (!wordCount || wordCount <= 0) {
      return '0 min';
    }

    const minutes = Math.max(1, Math.ceil(wordCount / 200));
    return `${minutes} min`;
  }
}
