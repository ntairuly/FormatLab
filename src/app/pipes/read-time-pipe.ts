import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'readTime',
})
export class ReadTimePipe implements PipeTransform {
  transform(words: number): string {
    if (!words || words <= 0) {
      return '0 min';
    }

    const minutes = Math.max(1, Math.ceil(words / 200));
    return `${minutes} min`;
  }
}
