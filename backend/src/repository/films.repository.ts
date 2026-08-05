import { FilmDto, FilmWithScheduleDto } from '../films/dto/films.dto';

/**
 * Абстракция хранилища фильмов.
 * Используется как токен для внедрения зависимости,
 * поэтому сервисы не знают о конкретной реализации (MongoDB, память и т.д.).
 */
export abstract class FilmsRepository {
  abstract findAll(): Promise<FilmDto[]>;

  abstract findById(id: string): Promise<FilmWithScheduleDto | null>;

  abstract takeSeats(
    filmId: string,
    sessionId: string,
    seats: string[],
  ): Promise<boolean>;
}
