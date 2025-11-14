/**
 * Socket.IO Client for Real-time Updates
 */
import { io, Socket } from 'socket.io-client';

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:4000';

class SocketClient {
  private socket: Socket | null = null;
  private isConnected = false;

  connect(): Socket {
    if (this.socket?.connected) {
      return this.socket;
    }

    this.socket = io(SOCKET_URL, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
    });

    this.socket.on('connect', () => {
      console.log('Socket connected:', this.socket?.id);
      this.isConnected = true;
    });

    this.socket.on('disconnect', () => {
      console.log('Socket disconnected');
      this.isConnected = false;
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
    });

    return this.socket;
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }

  getSocket(): Socket | null {
    return this.socket;
  }

  isSocketConnected(): boolean {
    return this.isConnected && this.socket?.connected === true;
  }

  // Order status update listener
  onOrderStatusUpdate(callback: (data: { orderId: string; status: string }) => void): void {
    if (this.socket) {
      this.socket.on('order.status.updated', callback);
    }
  }

  // Order created listener
  onOrderCreated(callback: (data: { orderId: string; restaurantId: string }) => void): void {
    if (this.socket) {
      this.socket.on('order.created', callback);
    }
  }

  // Remove listeners
  offOrderStatusUpdate(callback?: (data: unknown) => void): void {
    if (this.socket) {
      this.socket.off('order.status.updated', callback);
    }
  }

  offOrderCreated(callback?: (data: unknown) => void): void {
    if (this.socket) {
      this.socket.off('order.created', callback);
    }
  }
}

export const socketClient = new SocketClient();

