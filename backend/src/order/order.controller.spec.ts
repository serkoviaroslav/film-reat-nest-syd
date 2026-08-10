import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';

import { CreateOrderDto } from './dto/order.dto';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';

describe('OrderController', () => {
  const createOrderDto = {
    email: 'user@example.com',
    phone: '+79000000000',
    tickets: [
      {
        film: '0e33c7f6-27a7-4aa0-8e61-65d7e5effecf',
        session: '7d5b0e40-8c2f-4d3e-9d0a-b8f4e0f01f45',
        daytime: '2026-08-08T10:00:00.000Z',
        row: 1,
        seat: 1,
        price: 350,
      },
    ],
  } as CreateOrderDto;

  const ticket = {
    id: 'c8a1f0d2-3b44-4f1e-9a77-2c3d4e5f6a7b',
    film: '0e33c7f6-27a7-4aa0-8e61-65d7e5effecf',
    session: '7d5b0e40-8c2f-4d3e-9d0a-b8f4e0f01f45',
    daytime: '2026-08-08T10:00:00.000Z',
    row: 1,
    seat: 1,
    price: 350,
  };

  let controller: OrderController;
  let orderService: jest.Mocked<Pick<OrderService, 'create'>>;

  beforeEach(async () => {
    orderService = {
      create: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [OrderController],
      providers: [{ provide: OrderService, useValue: orderService }],
    }).compile();

    controller = module.get<OrderController>(OrderController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('контроллер создан', () => {
    expect(controller).toBeDefined();
  });

  describe('POST /order', () => {
    it('возвращает забронированные билеты, полученные от сервиса', async () => {
      orderService.create.mockResolvedValue({ total: 1, items: [ticket] });

      await expect(controller.create(createOrderDto)).resolves.toEqual({
        total: 1,
        items: [ticket],
      });
    });

    it('передаёт сервису тело запроса без изменений', async () => {
      orderService.create.mockResolvedValue({ total: 1, items: [ticket] });

      await controller.create(createOrderDto);

      expect(orderService.create).toHaveBeenCalledTimes(1);
      expect(orderService.create).toHaveBeenCalledWith(createOrderDto);
    });

    it('пробрасывает ошибку сервиса, если места уже забронированы', async () => {
      orderService.create.mockRejectedValue(
        new BadRequestException('Места уже забронированы'),
      );

      await expect(controller.create(createOrderDto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('пробрасывает ошибку сервиса, если сеанс не найден', async () => {
      orderService.create.mockRejectedValue(
        new NotFoundException('Сеанс не найден'),
      );

      await expect(controller.create(createOrderDto)).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
