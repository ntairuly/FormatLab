import { FormatProcessorService } from './format-processor';
import { DEFAULT_OPTIONS, ProcessingOptions } from '../models/format.models';

describe('FormatProcessorService', () => {
  let service: FormatProcessorService;

  beforeEach(() => {
    service = new FormatProcessorService();
  });

  const withOptions = (overrides: Partial<ProcessingOptions>): ProcessingOptions => ({
    ...DEFAULT_OPTIONS,
    ...overrides,
  });

  it('applies smart punctuation in creative mode', () => {
    const output = service.process('"Hello" -- world', withOptions({ mode: 'creative', action: 'smart-punctuation' }));

    expect(output).toBe('“Hello” — world');
  });

  it('converts to snake case in dev mode', () => {
    const output = service.process('User Attendance Journal', withOptions({ mode: 'dev', action: 'snake-case' }));

    expect(output).toBe('user_attendance_journal');
  });

  it('deduplicates lines in academic mode', () => {
    const output = service.process('Ref A\nRef B\nRef A', withOptions({ mode: 'academic', action: 'deduplicate-lines' }));

    expect(output).toBe('Ref A\nRef B');
  });

  it('flags max-word violation in metrics', () => {
    const metrics = service.getMetrics('one two three four', 3);

    expect(metrics.exceedsWordLimit).toBeTrue();
  });
});
