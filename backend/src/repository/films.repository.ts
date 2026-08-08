import { FilmDto, FilmWithScheduleDto } from '../films/dto/films.dto';

/**
 * Абстракция хранилища фильмов.
 * Используется как токен для внедрения зависимости,
 * поэтому сервисы не знают о конкретной реализации (MongoDB, память и т.д.).
 */
export abstract class FilmsRepository {
  abstract findAll(): Promise<FilmDto[]>;

  abstract findById(id: string): Promise<FilmWithScheduleDto | null>;

  /**
   * Атомарно занимает места на сеансе.
   * Возвращает false, если хотя бы одно из мест уже занято.
   */
  abstract takeSeats(
    filmId: string,
    sessionId: string,
    seats: string[],
  ): Promise<boolean>;

  /**
   * Освобождает места. Нужно, чтобы откатить уже занятые места,
   * если следующий сеанс в том же заказе занять не удалось.
   */
  abstract releaseSeats(
    filmId: string,
    sessionId: string,
    seats: string[],
  ): Promise<void>;
}
