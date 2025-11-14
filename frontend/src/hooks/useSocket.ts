/**
 * React Hook for Socket.IO Integration
 */
import { useEffect, useRef } from 'react';
import { socketClient } from '@/lib/socket-client';
import { useAuthStore } from '@/store/auth-store';

interface UseSocketOptions {
  onOrderStatusUpdate?: (data: { orderId: string; status: string }) => void;
  onOrderCreated?: (data: { orderId: string; restaurantId: string }) => void;
  enabled?: boolean;
}

export const useSocket = (options: UseSocketOptions = {}) => {
  const { isAuthenticated } = useAuthStore();
  const { onOrderStatusUpdate, onOrderCreated, enabled = true } = options;
  const callbacksRef = useRef({ onOrderStatusUpdate, onOrderCreated });

  // Update callbacks ref when they change
  useEffect(() => {
    callbacksRef.current = { onOrderStatusUpdate, onOrderCreated };
  }, [onOrderStatusUpdate, onOrderCreated]);

  useEffect(() => {
    if (!enabled || !isAuthenticated) {
      return;
    }

    // Connect to socket
    const socket = socketClient.connect();

    // Set up listeners with ref callbacks to avoid stale closures
    if (callbacksRef.current.onOrderStatusUpdate) {
      // Listen to both event formats for compatibility
      socket.on('order:status:updated', (data) => {
        callbacksRef.current.onOrderStatusUpdate?.(data);
      });
      socket.on('order.status.updated', (data) => {
        callbacksRef.current.onOrderStatusUpdate?.(data);
      });
    }

    if (callbacksRef.current.onOrderCreated) {
      // Listen to both event formats for compatibility
      socket.on('order:new', (data) => {
        callbacksRef.current.onOrderCreated?.(data);
      });
      socket.on('order.created', (data) => {
        callbacksRef.current.onOrderCreated?.(data);
      });
    }

    // Cleanup on unmount
    return () => {
      socket.off('order:status:updated');
      socket.off('order.status.updated');
      socket.off('order:new');
      socket.off('order.created');
    };
  }, [enabled, isAuthenticated]);

  return {
    socket: socketClient.getSocket(),
    isConnected: socketClient.isSocketConnected(),
    disconnect: () => socketClient.disconnect(),
  };
};

