import { DevLogger } from './dev.logger';
import { JsonLogger } from './json.logger';
import { createLogger } from './logger.factory';
import { TskvLogger } from './tskv.logger';

describe('createLogger', () => {
  it('создаёт JsonLogger для значения json', () => {
    expect(createLogger('json')).toBeInstanceOf(JsonLogger);
  });

  it('создаёт TskvLogger для значения tskv', () => {
    expect(createLogger('tskv')).toBeInstanceOf(TskvLogger);
  });

  it('создаёт DevLogger для значения dev', () => {
    expect(createLogger('dev')).toBeInstanceOf(DevLogger);
  });

  it('создаёт DevLogger, если переменная окружения не задана', () => {
    expect(createLogger()).toBeInstanceOf(DevLogger);
  });

  it('создаёт DevLogger, если указан неизвестный тип логгера', () => {
    expect(createLogger('unknown')).toBeInstanceOf(DevLogger);
  });
});
