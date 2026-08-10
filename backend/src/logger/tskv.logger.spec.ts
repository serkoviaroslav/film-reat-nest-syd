import { TskvLogger } from './tskv.logger';

describe('TskvLogger', () => {
  const FIXED_DATE = new Date('2026-08-08T12:00:00.000Z');

  let logger: TskvLogger;

  /** Разбирает TSKV-запись обратно в объект для удобства проверок. */
  const parse = (record: string): Record<string, string> =>
    Object.fromEntries(
      record.split('\t').map((field) => {
        const separator = field.indexOf('=');

        return [field.slice(0, separator), field.slice(separator + 1)];
      }),
    );

  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(FIXED_DATE);
    logger = new TskvLogger();
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  describe('formatMessage', () => {
    it('разделяет поля записи символом табуляции', () => {
      const result = logger.formatMessage('log', 'Приложение запущено');

      expect(result.split('\t')).toHaveLength(3);
    });

    it('записывает каждое поле в виде пары ключ=значение', () => {
      const result = logger.formatMessage('log', 'Сообщение');

      result.split('\t').forEach((field) => {
        expect(field).toMatch(/^[a-zA-Z]+=.*$/);
      });
    });

    it('записывает уровень и сообщение в соответствующие поля', () => {
      const result = parse(logger.formatMessage('warn', 'Мало памяти'));

      expect(result.level).toBe('warn');
      expect(result.message).toBe('Мало памяти');
    });

    it('добавляет время события в формате ISO', () => {
      const result = parse(logger.formatMessage('log', 'Сообщение'));

      expect(result.time).toBe(FIXED_DATE.toISOString());
    });

    it('не добавляет поле optionalParams, если дополнительных параметров нет', () => {
      const result = logger.formatMessage('log', 'Сообщение');

      expect(result).not.toContain('optionalParams=');
    });

    it('объединяет дополнительные параметры в одно поле', () => {
      const result = parse(
        logger.formatMessage('log', 'Сообщение', 'FilmsService', 42),
      );

      expect(result.optionalParams).toBe('FilmsService 42');
    });

    it('не завершает запись символом переноса строки', () => {
      const result = logger.formatMessage('log', 'Сообщение');

      expect(result.endsWith('\n')).toBe(false);
    });

    it('экранирует табуляцию в значении, чтобы не сломать разбор полей', () => {
      const result = logger.formatMessage('log', 'колонка\tколонка');

      expect(result.split('\t')).toHaveLength(3);
      expect(parse(result).message).toBe('колонка\\tколонка');
    });

    it('экранирует перенос строки в значении, чтобы запись осталась однострочной', () => {
      const result = logger.formatMessage('log', 'строка\nстрока');

      expect(result).not.toContain('\n');
      expect(parse(result).message).toBe('строка\\nстрока');
    });

    it('экранирует знак равенства в значении', () => {
      const result = parse(logger.formatMessage('log', 'a=b'));

      expect(result.message).toBe('a\\=b');
    });

    it('приводит объект в значении к строке JSON', () => {
      const result = parse(logger.formatMessage('log', { filmId: 42 }));

      expect(result.message).toBe('{"filmId":42}');
    });
  });

  describe('методы логирования', () => {
    it('метод log пишет в console.log запись с уровнем log', () => {
      const spy = jest.spyOn(console, 'log').mockImplementation();

      logger.log('Сообщение');

      expect(spy).toHaveBeenCalledTimes(1);
      expect(parse(spy.mock.calls[0][0]).level).toBe('log');
    });

    it('метод error пишет в console.error запись с уровнем error', () => {
      const spy = jest.spyOn(console, 'error').mockImplementation();

      logger.error('Ошибка');

      expect(spy).toHaveBeenCalledTimes(1);
      expect(parse(spy.mock.calls[0][0]).level).toBe('error');
    });

    it('метод warn пишет в console.warn запись с уровнем warn', () => {
      const spy = jest.spyOn(console, 'warn').mockImplementation();

      logger.warn('Предупреждение');

      expect(spy).toHaveBeenCalledTimes(1);
      expect(parse(spy.mock.calls[0][0]).level).toBe('warn');
    });

    it('метод debug пишет в console.debug запись с уровнем debug', () => {
      const spy = jest.spyOn(console, 'debug').mockImplementation();

      logger.debug('Отладка');

      expect(spy).toHaveBeenCalledTimes(1);
      expect(parse(spy.mock.calls[0][0]).level).toBe('debug');
    });

    it('метод verbose пишет в console.log запись с уровнем verbose', () => {
      const spy = jest.spyOn(console, 'log').mockImplementation();

      logger.verbose('Подробности');

      expect(spy).toHaveBeenCalledTimes(1);
      expect(parse(spy.mock.calls[0][0]).level).toBe('verbose');
    });

    it('метод fatal пишет в console.error запись с уровнем fatal', () => {
      const spy = jest.spyOn(console, 'error').mockImplementation();

      logger.fatal('Критическая ошибка');

      expect(spy).toHaveBeenCalledTimes(1);
      expect(parse(spy.mock.calls[0][0]).level).toBe('fatal');
    });

    it('передаёт в лог дополнительные параметры вызова', () => {
      const spy = jest.spyOn(console, 'log').mockImplementation();

      logger.log('Сообщение', 'FilmsController');

      expect(parse(spy.mock.calls[0][0]).optionalParams).toBe(
        'FilmsController',
      );
    });
  });
});
