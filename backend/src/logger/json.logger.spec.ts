import { JsonLogger } from './json.logger';

describe('JsonLogger', () => {
  const FIXED_DATE = new Date('2026-08-08T12:00:00.000Z');

  let logger: JsonLogger;

  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(FIXED_DATE);
    logger = new JsonLogger();
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  describe('formatMessage', () => {
    it('возвращает строку с корректным JSON', () => {
      const result = logger.formatMessage('log', 'Приложение запущено');

      expect(() => JSON.parse(result)).not.toThrow();
    });

    it('записывает уровень и сообщение в соответствующие поля', () => {
      const result = JSON.parse(logger.formatMessage('warn', 'Мало памяти'));

      expect(result.level).toBe('warn');
      expect(result.message).toBe('Мало памяти');
    });

    it('добавляет время события в формате ISO', () => {
      const result = JSON.parse(logger.formatMessage('log', 'Сообщение'));

      expect(result.time).toBe(FIXED_DATE.toISOString());
    });

    it('складывает дополнительные параметры в массив optionalParams', () => {
      const result = JSON.parse(
        logger.formatMessage('log', 'Сообщение', 'FilmsService', 42),
      );

      expect(result.optionalParams).toEqual(['FilmsService', 42]);
    });

    it('возвращает пустой массив optionalParams, если параметров нет', () => {
      const result = JSON.parse(logger.formatMessage('log', 'Сообщение'));

      expect(result.optionalParams).toEqual([]);
    });

    it('сохраняет структуру объекта, переданного в качестве сообщения', () => {
      const result = JSON.parse(
        logger.formatMessage('log', { filmId: 42, places: ['1:1'] }),
      );

      expect(result.message).toEqual({ filmId: 42, places: ['1:1'] });
    });
  });

  describe('методы логирования', () => {
    it('метод log пишет в console.log сообщение с уровнем log', () => {
      const spy = jest.spyOn(console, 'log').mockImplementation();

      logger.log('Сообщение');

      expect(spy).toHaveBeenCalledTimes(1);
      expect(JSON.parse(spy.mock.calls[0][0]).level).toBe('log');
    });

    it('метод error пишет в console.error сообщение с уровнем error', () => {
      const spy = jest.spyOn(console, 'error').mockImplementation();

      logger.error('Ошибка');

      expect(spy).toHaveBeenCalledTimes(1);
      expect(JSON.parse(spy.mock.calls[0][0]).level).toBe('error');
    });

    it('метод warn пишет в console.warn сообщение с уровнем warn', () => {
      const spy = jest.spyOn(console, 'warn').mockImplementation();

      logger.warn('Предупреждение');

      expect(spy).toHaveBeenCalledTimes(1);
      expect(JSON.parse(spy.mock.calls[0][0]).level).toBe('warn');
    });

    it('метод debug пишет в console.debug сообщение с уровнем debug', () => {
      const spy = jest.spyOn(console, 'debug').mockImplementation();

      logger.debug('Отладка');

      expect(spy).toHaveBeenCalledTimes(1);
      expect(JSON.parse(spy.mock.calls[0][0]).level).toBe('debug');
    });

    it('метод verbose пишет в console.log сообщение с уровнем verbose', () => {
      const spy = jest.spyOn(console, 'log').mockImplementation();

      logger.verbose('Подробности');

      expect(spy).toHaveBeenCalledTimes(1);
      expect(JSON.parse(spy.mock.calls[0][0]).level).toBe('verbose');
    });

    it('метод fatal пишет в console.error сообщение с уровнем fatal', () => {
      const spy = jest.spyOn(console, 'error').mockImplementation();

      logger.fatal('Критическая ошибка');

      expect(spy).toHaveBeenCalledTimes(1);
      expect(JSON.parse(spy.mock.calls[0][0]).level).toBe('fatal');
    });

    it('передаёт в лог дополнительные параметры вызова', () => {
      const spy = jest.spyOn(console, 'log').mockImplementation();

      logger.log('Сообщение', 'FilmsController');

      expect(JSON.parse(spy.mock.calls[0][0]).optionalParams).toEqual([
        'FilmsController',
      ]);
    });
  });
});
