import { Injectable, Logger } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { LoggerService, LogType, LogLevel } from '../logger/logger.service';

export enum NotificationType {
  ORDER_PLACED = 'ORDER_PLACED',
  ORDER_ACCEPTED = 'ORDER_ACCEPTED',
  ORDER_PREPARING = 'ORDER_PREPARING',
  ORDER_READY = 'ORDER_READY',
  ORDER_COMPLETED = 'ORDER_COMPLETED',
  ORDER_CANCELLED = 'ORDER_CANCELLED',
  PAYMENT_COMPLETED = 'PAYMENT_COMPLETED',
  PAYMENT_FAILED = 'PAYMENT_FAILED',
  RESTAURANT_APPROVED = 'RESTAURANT_APPROVED',
  RESTAURANT_REJECTED = 'RESTAURANT_REJECTED',
  DELIVERY_STARTED = 'DELIVERY_STARTED',
  DELIVERY_ARRIVED = 'DELIVERY_ARRIVED',
  COMPLAINT_RESOLVED = 'COMPLAINT_RESOLVED',
  SYSTEM_ALERT = 'SYSTEM_ALERT',
}

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  userId: string;
  userRole: string;
  relatedEntityType?: string;
  relatedEntityId?: string;
  metadata?: Record<string, unknown>;
  read: boolean;
  createdAt: Date;
}

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    private readonly eventEmitter: EventEmitter2,
    private readonly loggerService: LoggerService,
  ) {}

  /**
   * Send notification to user
   */
  async sendNotification(
    type: NotificationType,
    userId: string,
    userRole: string,
    title: string,
    message: string,
    relatedEntityType?: string,
    relatedEntityId?: string,
    metadata?: Record<string, unknown>,
  ): Promise<void> {
    const notification: Notification = {
      id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      title,
      message,
      userId,
      userRole,
      relatedEntityType,
      relatedEntityId,
      metadata,
      read: false,
      createdAt: new Date(),
    };

    // Emit WebSocket event for real-time notification
    this.eventEmitter.emit('notification.created', notification);

    // Log notification
    await this.loggerService.log(
      LogLevel.INFO,
      LogType.NOTIFICATION,
      `Notification sent: ${type}`,
      {
        ...metadata,
        notificationId: notification.id,
        title,
        message,
        entityType: relatedEntityType,
        entityId: relatedEntityId,
      },
      userId,
      userRole,
    );

    this.logger.log(`Notification sent to user ${userId}: ${title}`);
  }

  /**
   * Send order-related notifications
   */
  async notifyOrderPlaced(orderId: string, restaurantId: string, customerId: string): Promise<void> {
    // Notify restaurant
    await this.sendNotification(
      NotificationType.ORDER_PLACED,
      restaurantId,
      'RESTAURANT',
      'New Order Received',
      `You have received a new order #${orderId.slice(0, 8).toUpperCase()}`,
      'Order',
      orderId,
      { orderId, restaurantId, customerId },
    );

    // Notify customer
    await this.sendNotification(
      NotificationType.ORDER_PLACED,
      customerId,
      'CUSTOMER',
      'Order Placed Successfully',
      `Your order #${orderId.slice(0, 8).toUpperCase()} has been placed and is being processed`,
      'Order',
      orderId,
      { orderId, restaurantId },
    );
  }

  async notifyOrderStatusUpdate(
    orderId: string,
    status: string,
    restaurantId: string,
    customerId: string,
  ): Promise<void> {
    const statusMessages: Record<string, { title: string; message: string; type: NotificationType }> = {
      ACCEPTED: {
        title: 'Order Accepted',
        message: `Your order #${orderId.slice(0, 8).toUpperCase()} has been accepted by the restaurant`,
        type: NotificationType.ORDER_ACCEPTED,
      },
      PREPARING: {
        title: 'Order Being Prepared',
        message: `Your order #${orderId.slice(0, 8).toUpperCase()} is being prepared`,
        type: NotificationType.ORDER_PREPARING,
      },
      READY: {
        title: 'Order Ready',
        message: `Your order #${orderId.slice(0, 8).toUpperCase()} is ready for pickup/delivery`,
        type: NotificationType.ORDER_READY,
      },
      COMPLETED: {
        title: 'Order Completed',
        message: `Your order #${orderId.slice(0, 8).toUpperCase()} has been completed`,
        type: NotificationType.ORDER_COMPLETED,
      },
      CANCELLED: {
        title: 'Order Cancelled',
        message: `Your order #${orderId.slice(0, 8).toUpperCase()} has been cancelled`,
        type: NotificationType.ORDER_CANCELLED,
      },
    };

    const statusInfo = statusMessages[status];
    if (statusInfo) {
      // Notify customer
      await this.sendNotification(
        statusInfo.type,
        customerId,
        'CUSTOMER',
        statusInfo.title,
        statusInfo.message,
        'Order',
        orderId,
        { orderId, status, restaurantId },
      );

      // Notify restaurant
      await this.sendNotification(
        statusInfo.type,
        restaurantId,
        'RESTAURANT',
        `Order ${status}`,
        `Order #${orderId.slice(0, 8).toUpperCase()} status updated to ${status}`,
        'Order',
        orderId,
        { orderId, status, customerId },
      );
    }
  }

  async notifyPaymentCompleted(
    orderId: string,
    customerId: string,
    amount: number,
  ): Promise<void> {
    await this.sendNotification(
      NotificationType.PAYMENT_COMPLETED,
      customerId,
      'CUSTOMER',
      'Payment Successful',
      `Payment of ₹${amount.toFixed(2)} for order #${orderId.slice(0, 8).toUpperCase()} completed successfully`,
      'Order',
      orderId,
      { orderId, amount },
    );
  }

  async notifyRestaurantApproval(
    restaurantId: string,
    ownerId: string,
    approved: boolean,
    reason?: string,
  ): Promise<void> {
    await this.sendNotification(
      approved ? NotificationType.RESTAURANT_APPROVED : NotificationType.RESTAURANT_REJECTED,
      ownerId,
      'RESTAURANT',
      approved ? 'Restaurant Approved' : 'Restaurant Rejected',
      approved
        ? 'Your restaurant has been approved and is now live!'
        : `Your restaurant application was rejected. ${reason || ''}`,
      'Restaurant',
      restaurantId,
      { restaurantId, approved, reason },
    );
  }

  async notifyDeliveryUpdate(
    orderId: string,
    customerId: string,
    status: 'STARTED' | 'ARRIVED',
  ): Promise<void> {
    const type = status === 'STARTED' ? NotificationType.DELIVERY_STARTED : NotificationType.DELIVERY_ARRIVED;
    const title = status === 'STARTED' ? 'Delivery Started' : 'Delivery Arrived';
    const message =
      status === 'STARTED'
        ? `Your order #${orderId.slice(0, 8).toUpperCase()} is out for delivery`
        : `Your order #${orderId.slice(0, 8).toUpperCase()} has arrived!`;

    await this.sendNotification(type, customerId, 'CUSTOMER', title, message, 'Order', orderId, {
      orderId,
      status,
    });
  }
}

