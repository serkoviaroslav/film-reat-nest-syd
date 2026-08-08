import { Body, Controller, Post } from '@nestjs/common';

import { ListResponseDto } from '../dto/list-response.dto';
import { CreateOrderDto, OrderTicketDto } from './dto/order.dto';
import { OrderService } from './order.service';

@Controller('order')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  create(
    @Body() createOrderDto: CreateOrderDto,
  ): Promise<ListResponseDto<OrderTicketDto>> {
    return this.orderService.create(createOrderDto);
  }
}
