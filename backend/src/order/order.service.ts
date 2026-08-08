import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';

import { ListResponseDto } from '../dto/list-response.dto';
import { FilmWithScheduleDto } from '../films/dto/films.dto';
import { FilmsRepository } from '../repository/films.repository';
import { CreateOrderDto, OrderTicketDto } from './dto/order.dto';

interface Booking {
  filmId: string;
  sessionId: string;
  places: string[];
}

@Injectable()
export class OrderService {
  constructor(private readonly filmsRepository: FilmsRepository) {}

  async create(
    createOrderDto: CreateOrderDto,
  ): Promise<ListResponseDto<OrderTicketDto>> {
    const tickets = createOrderDto.tickets ?? [];

    if (tickets.length === 0) {
      throw new BadRequestException('Список билетов пуст');
    }

    const films = new Map<string, FilmWithScheduleDto>();
    const bookings = new Map<string, Booking>();
    const items: OrderTicketDto[] = [];

    for (const ticket of tickets) {
      let film = films.get(ticket.film);

      if (!film) {
        film = await this.filmsRepository.findById(ticket.film);

        if (!film) {
          throw new NotFoundException(`Фильм с id ${ticket.film} не найден`);
        }

        films.set(ticket.film, film);
      }

      const session = film.schedule.find((item) => item.id === ticket.session);

      if (!session) {
        throw new NotFoundException(`Сеанс с id ${ticket.session} не найден`);
      }

      const place = `${ticket.row}:${ticket.seat}`;
      const key = `${film.id}:${session.id}`;
      const booking = bookings.get(key) ?? {
        filmId: film.id,
        sessionId: session.id,
        places: [],
      };

      // Одно и то же место дважды в пределах одного заказа.
      // Занятость в базе здесь не проверяем: это сделает takeSeats атомарно.
      if (booking.places.includes(place)) {
        throw new BadRequestException(`Место ${place} указано в заказе дважды`);
      }

      booking.places.push(place);
      bookings.set(key, booking);

      items.push({
        id: randomUUID(),
        film: film.id,
        session: session.id,
        daytime: session.daytime,
        row: ticket.row,
        seat: ticket.seat,
        price: session.price,
      });
    }

    await this.applyBookings([...bookings.values()]);

    return { total: items.length, items };
  }

  /**
   * Занимает места по сеансам. Каждый сеанс обновляется атомарно.
   * Если очередной сеанс занять не удалось, уже занятые места освобождаются,
   * чтобы заказ не остался проведённым наполовину.
   */
  private async applyBookings(bookings: Booking[]): Promise<void> {
    const applied: Booking[] = [];

    for (const booking of bookings) {
      const taken = await this.filmsRepository.takeSeats(
        booking.filmId,
        booking.sessionId,
        booking.places,
      );

      if (!taken) {
        await this.rollback(applied);

        throw new BadRequestException(
          `Места ${booking.places.join(', ')} уже забронированы`,
        );
      }

      applied.push(booking);
    }
  }

  private async rollback(applied: Booking[]): Promise<void> {
    for (const booking of applied) {
      await this.filmsRepository.releaseSeats(
        booking.filmId,
        booking.sessionId,
        booking.places,
      );
    }
  }
}
