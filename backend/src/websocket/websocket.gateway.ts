import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { UseGuards } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { JwtPayload } from '../common/types/user.types';
import { UserRole } from '../common/decorators/roles.decorator';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  userRole?: string;
}

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3001',
    credentials: true,
  },
  namespace: '/orders',
})
export class OrdersGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private connectedUsers: Map<string, string> = new Map(); // userId -> socketId

  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async handleConnection(client: AuthenticatedSocket) {
    try {
      const token = this.extractTokenFromSocket(client);
      if (!token) {
        client.disconnect();
        return;
      }

      const payload = this.jwtService.verify<JwtPayload>(token, {
        secret: this.configService.get<string>('JWT_SECRET'),
      });

      client.userId = payload.sub;
      client.userRole = payload.role;
      this.connectedUsers.set(payload.sub, client.id);

      // Join user-specific room
      client.join(`user:${payload.sub}`);
      
      // If restaurant owner, join restaurant room
      if (payload.role === UserRole.RESTAURANT) {
        client.join(`restaurant:${payload.sub}`);
      }

      console.log(`Client connected: ${client.id}, User: ${payload.sub}`);
    } catch (error) {
      console.error('WebSocket authentication error:', error);
      client.disconnect();
    }
  }

  handleDisconnect(client: AuthenticatedSocket) {
    if (client.userId) {
      this.connectedUsers.delete(client.userId);
      console.log(`Client disconnected: ${client.id}, User: ${client.userId}`);
    }
  }

  private extractTokenFromSocket(client: Socket): string | null {
    // Try to get token from handshake auth
    const token = client.handshake.auth?.token || client.handshake.headers?.authorization?.replace('Bearer ', '');
    return token || null;
  }

  // Emit order status update to customer
  notifyOrderStatusUpdate(orderId: string, customerId: string, status: string) {
    this.server.to(`user:${customerId}`).emit('order:status:updated', {
      orderId,
      status,
      timestamp: new Date().toISOString(),
    });
  }

  // Emit new order notification to restaurant
  notifyNewOrder(restaurantId: string, order: unknown) {
    this.server.to(`restaurant:${restaurantId}`).emit('order:new', {
      order,
      timestamp: new Date().toISOString(),
    });
  }

  // Emit payment status update
  notifyPaymentUpdate(orderId: string, customerId: string, paymentStatus: string) {
    this.server.to(`user:${customerId}`).emit('payment:status:updated', {
      orderId,
      paymentStatus,
      timestamp: new Date().toISOString(),
    });
  }

  @SubscribeMessage('order:track')
  handleOrderTrack(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { orderId: string },
  ) {
    // Join order-specific room for tracking
    client.join(`order:${data.orderId}`);
    return {
      event: 'order:tracking:started',
      data: { orderId: data.orderId },
    };
  }

  @SubscribeMessage('ping')
  handlePing(@ConnectedSocket() client: AuthenticatedSocket) {
    return {
      event: 'pong',
      data: { timestamp: new Date().toISOString() },
    };
  }
}

