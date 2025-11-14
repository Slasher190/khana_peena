import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { ProcessPaymentDto } from './dto/process-payment.dto';
import { OrderStatus, PaymentStatus } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { OrderCreatedEvent } from '../common/events/order-created.event';
import { PaymentCompletedEvent } from '../common/events/payment-completed.event';
import { OrderStatusUpdatedEvent } from '../common/events/order-status-updated.event';
import { AuditService } from '../common/audit/audit.service';

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly eventEmitter: EventEmitter2,
    private readonly auditService: AuditService,
  ) {}

  async createOrder(customerId: string, createOrderDto: CreateOrderDto) {
    const { restaurantId, items, deliveryAddress, notes } = createOrderDto;

    // Verify restaurant exists and is approved and online
    const restaurant = await this.prisma.restaurant.findUnique({
      where: { id: restaurantId },
      include: {
        menuItems: {
          where: {
            isAvailable: true,
          },
        },
      },
    });

    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    if (restaurant.status !== 'APPROVED') {
      throw new BadRequestException('Restaurant is not approved');
    }

    if (!restaurant.isOnline) {
      throw new BadRequestException('Restaurant is currently offline');
    }

    // Validate menu items and calculate total
    let totalAmount = 0;
    const orderItems: Array<{
      menuItemId: string;
      quantity: number;
      price: number;
    }> = [];

    for (const item of items) {
      const menuItem = restaurant.menuItems.find(
        (mi) => mi.id === item.menuItemId,
      );

      if (!menuItem) {
        throw new NotFoundException(
          `Menu item ${item.menuItemId} not found or not available`,
        );
      }

      const itemTotal = Number(menuItem.price) * item.quantity;
      totalAmount += itemTotal;

      orderItems.push({
        menuItemId: item.menuItemId,
        quantity: item.quantity,
        price: Number(menuItem.price),
      });
    }

    if (orderItems.length === 0) {
      throw new BadRequestException('Order must contain at least one item');
    }

    // Create order
    const order = await this.prisma.order.create({
      data: {
        customerId,
        restaurantId,
        totalAmount,
        deliveryAddress,
        notes,
        status: OrderStatus.PLACED,
        paymentStatus: PaymentStatus.PENDING,
        items: {
          create: orderItems,
        },
      },
      include: {
        restaurant: {
          select: {
            id: true,
            name: true,
            address: true,
            contactNumber: true,
          },
        },
        customer: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        items: {
          include: {
            menuItem: {
              select: {
                id: true,
                name: true,
                price: true,
                imageUrl: true,
              },
            },
          },
        },
      },
    });

    // Emit domain event
    this.eventEmitter.emit(
      'OrderCreated',
      new OrderCreatedEvent(order, {
        customerId,
        restaurantId,
      }),
    );

    // Log to audit trail
    await this.auditService.logCreate(
      'ORDER',
      order.id,
      order,
      customerId,
      undefined,
      { restaurantId },
    );

    this.logger.log(`Order created: ${order.id} by customer: ${customerId}`);

    return order;
  }

  async processPayment(processPaymentDto: ProcessPaymentDto) {
    const { orderId, paymentMethod, transactionId } = processPaymentDto;

    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.paymentStatus === PaymentStatus.COMPLETED) {
      throw new BadRequestException('Order is already paid');
    }

    // In a real implementation, verify payment with payment gateway
    // For now, we'll simulate payment verification
    const paymentVerified = await this.verifyPayment(transactionId);

    if (!paymentVerified) {
      await this.prisma.order.update({
        where: { id: orderId },
        data: {
          paymentStatus: PaymentStatus.FAILED,
        },
      });
      throw new BadRequestException('Payment verification failed');
    }

    // Update order payment status
    const updatedOrder = await this.prisma.order.update({
      where: { id: orderId },
      data: {
        paymentStatus: PaymentStatus.COMPLETED,
        paymentMethod,
        paymentTransactionId: transactionId,
      },
      include: {
        restaurant: {
          select: {
            id: true,
            name: true,
          },
        },
        customer: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        items: {
          include: {
            menuItem: {
              select: {
                id: true,
                name: true,
                price: true,
              },
            },
          },
        },
      },
    });

    // Emit domain event
    this.eventEmitter.emit(
      'PaymentCompleted',
      new PaymentCompletedEvent(order.id, order.paymentStatus, {
        customerId: order.customerId,
        restaurantId: order.restaurantId,
        totalAmount: order.totalAmount,
        transactionId,
      }),
    );

    // Log to audit trail
    await this.auditService.logUpdate(
      'ORDER',
      order.id,
      { paymentStatus: 'PENDING' },
      { paymentStatus: order.paymentStatus },
      order.customerId,
      undefined,
      { restaurantId: order.restaurantId, transactionId },
    );

    this.logger.log(
      `Payment completed for order: ${order.id}, status: ${order.paymentStatus}`,
    );

    return updatedOrder;
  }

  private async verifyPayment(transactionId: string): Promise<boolean> {
    // TODO: Integrate with actual payment gateway (UPI)
    // For now, simulate verification
    // In production, this would call the payment gateway API
    return transactionId.length > 0;
  }

  async getCustomerOrders(customerId: string, status?: OrderStatus) {
    const where: { customerId: string; status?: OrderStatus } = {
      customerId,
    };

    if (status) {
      where.status = status;
    }

    return this.prisma.order.findMany({
      where,
      include: {
        restaurant: {
          select: {
            id: true,
            name: true,
            imageUrl: true,
            address: true,
            contactNumber: true,
          },
        },
        items: {
          include: {
            menuItem: {
              select: {
                id: true,
                name: true,
                price: true,
                imageUrl: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async getOrderById(orderId: string, customerId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        restaurant: {
          select: {
            id: true,
            name: true,
            imageUrl: true,
            address: true,
            contactNumber: true,
            rating: true,
          },
        },
        customer: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        items: {
          include: {
            menuItem: {
              select: {
                id: true,
                name: true,
                price: true,
                imageUrl: true,
                description: true,
              },
            },
          },
        },
      },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.customerId !== customerId) {
      throw new ForbiddenException('Not authorized to view this order');
    }

    return order;
  }

  async cancelOrder(orderId: string, customerId: string) {
    const order = await this.getOrderById(orderId, customerId);

    if (
      order.status === OrderStatus.COMPLETED ||
      order.status === OrderStatus.CANCELLED
    ) {
      throw new BadRequestException('Order cannot be cancelled');
    }

    if (order.status !== OrderStatus.PLACED) {
      throw new BadRequestException(
        'Order cannot be cancelled after it has been accepted',
      );
    }

    const updatedOrder = await this.prisma.order.update({
      where: { id: orderId },
      data: {
        status: OrderStatus.CANCELLED,
      },
      include: {
        restaurant: {
          select: {
            id: true,
            name: true,
          },
        },
        customer: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        items: {
          include: {
            menuItem: {
              select: {
                id: true,
                name: true,
                price: true,
              },
            },
          },
        },
      },
    });

    // Emit domain event
    this.eventEmitter.emit(
      'OrderStatusUpdated',
      new OrderStatusUpdatedEvent(
        orderId,
        OrderStatus.CANCELLED,
        order.restaurantId,
        customerId,
        { previousStatus: order.status },
      ),
    );

    // Log to audit trail
    await this.auditService.logUpdate(
      'ORDER',
      orderId,
      { status: order.status },
      { status: OrderStatus.CANCELLED },
      customerId,
      undefined,
      { restaurantId: order.restaurantId },
    );

    this.logger.log(
      `Order cancelled: ${orderId} by customer: ${customerId}`,
    );

    return updatedOrder;
  }
}

