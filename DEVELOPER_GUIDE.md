# Developer Guide: Adding New Features

This guide provides step-by-step instructions for implementing new features in the Khana Peena Food Delivery System.

## Table of Contents

1. [Project Structure](#project-structure)
2. [Adding a New Feature - Overview](#adding-a-new-feature---overview)
3. [Step-by-Step Implementation](#step-by-step-implementation)
4. [Component Organization](#component-organization)
5. [API Integration](#api-integration)
6. [State Management](#state-management)
7. [Routing & Navigation](#routing--navigation)
8. [Authentication & Authorization](#authentication--authorization)
9. [Real-time Updates](#real-time-updates)
10. [Event-Driven Architecture](#event-driven-architecture)
11. [Command Pattern (CQRS)](#command-pattern-cqrs)
12. [Logging & Log Maintenance](#logging--log-maintenance)
13. [Testing](#testing)
14. [Best Practices](#best-practices)
15. [Common Patterns](#common-patterns)

---

## Project Structure

```
khana_peena/
├── backend/                    # NestJS Backend
│   ├── src/
│   │   ├── modules/           # Feature modules (CQRS pattern)
│   │   │   ├── {feature}/
│   │   │   │   ├── commands/  # Command handlers
│   │   │   │   ├── queries/   # Query handlers
│   │   │   │   ├── dto/       # Data Transfer Objects
│   │   │   │   ├── services/  # Business logic
│   │   │   │   └── {feature}.controller.ts
│   │   ├── common/            # Shared utilities
│   │   │   ├── commands/      # CQRS infrastructure
│   │   │   ├── events/        # Domain events
│   │   │   ├── guards/        # Auth guards
│   │   │   ├── decorators/    # Custom decorators
│   │   │   └── filters/       # Exception filters
│   │   ├── gateway/           # WebSocket gateway
│   │   └── prisma/            # Database service
│   └── prisma/                # Database schema & migrations
│
└── frontend/                   # Next.js Frontend
    ├── src/
    │   ├── app/               # Next.js App Router
    │   │   ├── (customer)/   # Customer routes
    │   │   ├── (restaurant)/ # Restaurant routes
    │   │   ├── (admin)/      # Admin routes
    │   │   └── api/          # API routes
    │   ├── components/
    │   │   ├── atoms/        # Basic UI components
    │   │   │   ├── buttons/
    │   │   │   ├── cards/
    │   │   │   ├── inputs/
    │   │   │   └── indicators/
    │   │   ├── molecules/    # Composite components
    │   │   │   ├── cards/
    │   │   │   ├── forms/
    │   │   │   └── navigation/
    │   │   └── organisms/    # Complex components
    │   │       ├── cards/
    │   │       ├── forms/
    │   │       └── sections/
    │   ├── hooks/            # Custom React hooks
    │   ├── lib/              # Utilities & API client
    │   ├── services/         # API service layer
    │   ├── store/            # Zustand state management
    │   └── types/            # TypeScript types
```

---

## Adding a New Feature - Overview

When adding a new feature, follow this workflow:

1. **Backend First**: Define API endpoints, DTOs, and business logic
2. **Database Schema**: Update Prisma schema if needed
3. **CQRS Pattern**: Create commands/queries for the feature
4. **Event-Driven**: Define domain events if needed
5. **Frontend Components**: Create UI components following Atomic Design
6. **Integration**: Connect frontend to backend APIs
7. **Real-time Updates**: Add WebSocket events if needed
8. **Testing**: Write tests for critical paths

---

## Step-by-Step Implementation

### Example: Adding a "Notifications" Feature

#### Step 1: Backend - Database Schema

**File**: `backend/prisma/schema.prisma`

```prisma
model Notification {
  id        String            @id @default(cuid())
  userId    String
  title     String
  message   String
  type      NotificationType
  read      Boolean           @default(false)
  createdAt DateTime          @default(now())
  updatedAt DateTime          @updatedAt
  user      User              @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([read])
}

enum NotificationType {
  INFO
  SUCCESS
  WARNING
  ERROR
}
```

**Run migration**:
```bash
cd backend
npx prisma migrate dev --name add_notifications
```

#### Step 2: Backend - Create Module Structure

**File**: `backend/src/modules/notifications/dto/create-notification.dto.ts`

```typescript
import { IsString, IsEnum, IsOptional } from 'class-validator';

export enum NotificationType {
  INFO = 'INFO',
  SUCCESS = 'SUCCESS',
  WARNING = 'WARNING',
  ERROR = 'ERROR',
}

export class CreateNotificationDto {
  @IsString()
  userId!: string;

  @IsString()
  title!: string;

  @IsString()
  message!: string;

  @IsEnum(NotificationType)
  type!: NotificationType;
}
```

**File**: `backend/src/modules/notifications/notifications.controller.ts`

```typescript
import { Controller, Get, Post, Body, Patch, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { CurrentUser } from '@/common/decorators/current-user.decorator';
import type { AuthenticatedUser } from '@/common/types/user.types';
import { NotificationsService } from './notifications.service';
import { CreateNotificationDto } from './dto/create-notification.dto';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  async getNotifications(@CurrentUser() user: AuthenticatedUser) {
    return this.notificationsService.getUserNotifications(user.id);
  }

  @Patch(':id/read')
  async markAsRead(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.notificationsService.markAsRead(id, user.id);
  }

  @Post()
  async createNotification(@Body() dto: CreateNotificationDto) {
    return this.notificationsService.create(dto);
  }
}
```

**File**: `backend/src/modules/notifications/notifications.service.ts`

```typescript
import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { NotificationCreatedEvent } from '@/common/events/notification-created.event';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async getUserNotifications(userId: string) {
    return this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async markAsRead(id: string, userId: string) {
    const notification = await this.prisma.notification.update({
      where: { id, userId },
      data: { read: true },
    });

    // Emit event for real-time update
    this.eventEmitter.emit('notification.updated', notification);
    return notification;
  }

  async create(dto: CreateNotificationDto) {
    this.logger.log(`Creating notification for user: ${dto.userId}`);
    
    const notification = await this.prisma.notification.create({
      data: dto,
    });

    // Emit domain event
    this.eventEmitter.emit(
      'NotificationCreated',
      new NotificationCreatedEvent(
        notification.id,
        notification.userId,
        notification.title,
        notification.message,
        notification.type,
      ),
    );

    this.logger.log(`Notification created: ${notification.id}`);
    return notification;
  }
}
```

**File**: `backend/src/modules/notifications/notifications.module.ts`

```typescript
import { Module } from '@nestjs/common';
import { NotificationsController } from './notifications.controller';
import { NotificationsService } from './notifications.service';
import { PrismaModule } from '@/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [NotificationsController],
  providers: [NotificationsService],
  exports: [NotificationsService],
})
export class NotificationsModule {}
```

**Register module** in `backend/src/app.module.ts`:

```typescript
import { NotificationsModule } from './modules/notifications/notifications.module';

@Module({
  imports: [
    // ... other modules
    NotificationsModule,
  ],
})
```

#### Step 3: Backend - Add Real-time Events

**File**: `backend/src/common/events/notification-created.event.ts`

```typescript
export class NotificationCreatedEvent {
  readonly eventType = 'NotificationCreated';
  readonly timestamp = new Date();

  constructor(
    public readonly notificationId: string,
    public readonly userId: string,
    public readonly title: string,
    public readonly message: string,
    public readonly type: string,
    public readonly metadata?: Record<string, unknown>,
  ) {}
}
```

**File**: `backend/src/modules/events/handlers/notification.handler.ts`

```typescript
import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { OrdersGateway } from '@/websocket/websocket.gateway';
import { NotificationCreatedEvent } from '@/common/events/notification-created.event';

@Injectable()
export class NotificationEventHandler {
  private readonly logger = new Logger(NotificationEventHandler.name);

  constructor(private gateway: OrdersGateway) {}

  @OnEvent('NotificationCreated')
  handleNotificationCreated(event: NotificationCreatedEvent) {
    this.logger.log(`Notification created: ${event.notificationId}`);
    
    try {
      this.gateway.server
        .to(`user:${event.userId}`)
        .emit('notification:new', {
          id: event.notificationId,
          title: event.title,
          message: event.message,
          type: event.type,
          timestamp: event.timestamp,
        });
    } catch (error) {
      this.logger.error(`Error handling NotificationCreated: ${error.message}`, error.stack);
    }
  }
}
```

#### Step 4: Frontend - Create API Types

**File**: `frontend/src/types/notifications.ts`

```typescript
export enum NotificationType {
  INFO = 'INFO',
  SUCCESS = 'SUCCESS',
  WARNING = 'WARNING',
  ERROR = 'ERROR',
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  createdAt: string;
  updatedAt: string;
}
```

#### Step 5: Frontend - Create Components (Atomic Design)

**Atom: Notification Badge**

**File**: `frontend/src/components/atoms/indicators/NotificationBadge.tsx`

```typescript
'use client';

import { cn } from '@/lib/utils';

interface NotificationBadgeProps {
  count: number;
  className?: string;
}

export function NotificationBadge({ count, className }: NotificationBadgeProps) {
  if (count === 0) return null;

  return (
    <span
      className={cn(
        'absolute -top-1 -right-1 flex items-center justify-center min-w-[18px] h-[18px] px-1.5 text-xs font-bold text-white bg-red-600 rounded-full',
        className,
      )}
    >
      {count > 99 ? '99+' : count}
    </span>
  );
}
```

**Molecule: Notification Item**

**File**: `frontend/src/components/molecules/cards/NotificationCard.tsx`

```typescript
'use client';

import { Notification, NotificationType } from '@/types/notifications';
import { cn } from '@/lib/utils';
import { CheckCircle2, AlertCircle, AlertTriangle, Info } from 'lucide-react';

interface NotificationCardProps {
  notification: Notification;
  onMarkAsRead: (id: string) => void;
}

const iconMap = {
  [NotificationType.INFO]: Info,
  [NotificationType.SUCCESS]: CheckCircle2,
  [NotificationType.WARNING]: AlertTriangle,
  [NotificationType.ERROR]: AlertCircle,
};

const colorMap = {
  [NotificationType.INFO]: 'bg-blue-100 text-blue-700',
  [NotificationType.SUCCESS]: 'bg-green-100 text-green-700',
  [NotificationType.WARNING]: 'bg-yellow-100 text-yellow-700',
  [NotificationType.ERROR]: 'bg-red-100 text-red-700',
};

export function NotificationCard({ notification, onMarkAsRead }: NotificationCardProps) {
  const Icon = iconMap[notification.type];
  const colorClass = colorMap[notification.type];

  return (
    <div
      className={cn(
        'p-4 rounded-xl border-2 transition-all cursor-pointer',
        notification.read
          ? 'bg-gray-50 border-gray-200'
          : 'bg-white border-blue-200 shadow-md',
      )}
      onClick={() => !notification.read && onMarkAsRead(notification.id)}
    >
      <div className="flex items-start gap-3">
        <div className={cn('p-2 rounded-lg', colorClass)}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <h4 className="font-semibold text-gray-900">{notification.title}</h4>
          <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
          <p className="text-xs text-gray-400 mt-2">
            {new Date(notification.createdAt).toLocaleString()}
          </p>
        </div>
        {!notification.read && (
          <div className="w-2 h-2 bg-blue-600 rounded-full mt-2" />
        )}
      </div>
    </div>
  );
}
```

**Organism: Notification List**

**File**: `frontend/src/components/organisms/cards/NotificationList.tsx`

```typescript
'use client';

import { useState, useEffect } from 'react';
import { NotificationCard } from '@/components/molecules/cards/NotificationCard';
import { Notification } from '@/types/notifications';
import { apiService } from '@/services';
import { useSocket } from '@/hooks/useSocket';
import { Bell } from 'lucide-react';

export function NotificationList() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const { subscribe, currentUserId } = useSocket();

  useEffect(() => {
    fetchNotifications();
  }, []);

  useEffect(() => {
    if (!currentUserId) return;

    const unsubscribe = subscribe('notification:new', (data: Notification) => {
      setNotifications((prev) => [data, ...prev]);
    });

    return unsubscribe;
  }, [subscribe, currentUserId]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const data = await apiService.get('/notifications');
      setNotifications(data);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id: string) => {
    try {
      await apiService.patch(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
      );
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (notifications.length === 0) {
    return (
      <div className="text-center py-20">
        <Bell className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500 text-lg">No notifications</p>
        <p className="text-gray-400 text-sm mt-1">You're all caught up!</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {notifications.map((notification) => (
        <NotificationCard
          key={notification.id}
          notification={notification}
          onMarkAsRead={handleMarkAsRead}
        />
      ))}
    </div>
  );
}
```

#### Step 6: Frontend - Create Page

**File**: `frontend/src/app/notifications/page.tsx`

```typescript
'use client';

import { NotificationList } from '@/components/organisms/cards/NotificationList';
import { useAuthStore } from '@/store/auth-store';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function NotificationsPage() {
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login');
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated) return null;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Notifications</h1>
      <NotificationList />
    </div>
  );
}
```

---

## Component Organization

### Atomic Design Principles

1. **Atoms**: Basic building blocks (buttons, inputs, badges)
   - Location: `components/atoms/{category}/`
   - Examples: `Button`, `Input`, `Card`

2. **Molecules**: Simple combinations of atoms
   - Location: `components/molecules/{category}/`
   - Examples: `RestaurantCard`, `MenuItemCard`, `NotificationCard`

3. **Organisms**: Complex UI components
   - Location: `components/organisms/{category}/`
   - Examples: `Header`, `NotificationList`, `OrderSummary`

### Component Structure Template

```typescript
'use client';

import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

export interface ComponentNameProps {
  title: string;
  className?: string;
}

export function ComponentName({ title, className }: ComponentNameProps) {
  const [state, setState] = useState();

  useEffect(() => {
    // Side effects
  }, []);

  const handleAction = () => {
    // Handler logic
  };

  return (
    <div className={cn('base-classes', className)}>
      {/* Component content */}
    </div>
  );
}
```

---

## API Integration

### API Client Usage

**File**: `frontend/src/lib/api-client.ts`

The project uses a centralized API client with interceptors for authentication and error handling.

### Making API Calls

Use the centralized `ApiService`:

```typescript
import { apiService } from '@/services';

// GET request
const data = await apiService.get('/notifications');

// POST request
const result = await apiService.post('/notifications', {
  title: 'New notification',
  message: 'This is a test',
  type: 'INFO',
});

// PATCH request
await apiService.patch(`/notifications/${id}/read`);

// DELETE request
await apiService.delete(`/notifications/${id}`);
```

---

## State Management

### Local State (useState)

```typescript
const [notifications, setNotifications] = useState<Notification[]>([]);
const [loading, setLoading] = useState(false);
```

### Global State (Zustand)

For app-wide state, use Zustand stores:

```typescript
// store/notifications-store.ts
import { create } from 'zustand';

interface NotificationStore {
  unreadCount: number;
  setUnreadCount: (count: number) => void;
}

export const useNotificationStore = create<NotificationStore>((set) => ({
  unreadCount: 0,
  setUnreadCount: (count) => set({ unreadCount: count }),
}));
```

---

## Routing & Navigation

### App Router Structure

```
app/
├── (customer)/        # Customer routes
│   ├── restaurants/
│   ├── cart/
│   ├── checkout/
│   └── orders/
├── (restaurant)/     # Restaurant routes
│   ├── dashboard/
│   ├── menu/
│   └── orders/
└── (admin)/          # Admin routes
    └── dashboard/
```

### Creating a New Route

1. Create page file: `app/(customer)/feature/page.tsx`
2. Add navigation link in layout if needed
3. Use route guards if needed:

```typescript
import { useAuthStore } from '@/store/auth-store';
import { useRouter } from 'next/navigation';

export default function FeaturePage() {
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/login');
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated) return null;

  return <div>Page content</div>;
}
```

---

## Authentication & Authorization

### Protecting Routes

```typescript
import { useAuthStore } from '@/store/auth-store';

export default function ProtectedPage() {
  const { isAuthenticated } = useAuthStore();
  // Redirect logic
}
```

### Role-Based Access

```typescript
import { useAuthStore } from '@/store/auth-store';

export default function AdminPage() {
  const { user } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (user?.role !== 'ADMIN') {
      router.push('/dashboard');
    }
  }, [user, router]);

  if (user?.role !== 'ADMIN') return null;

  return <div>Admin content</div>;
}
```

---

## Real-time Updates

### WebSocket Integration

**File**: `frontend/src/hooks/useSocket.ts`

The project includes a custom `useSocket` hook for WebSocket connections.

### Using Real-time Updates

```typescript
import { useSocket } from '@/hooks/useSocket';

const { subscribe, currentUserId } = useSocket();

useEffect(() => {
  if (!currentUserId) return;

  const unsubscribe = subscribe('notification:new', (data) => {
    setNotifications((prev) => [data, ...prev]);
  });

  return unsubscribe;
}, [subscribe, currentUserId]);
```

---

## Event-Driven Architecture

The system uses NestJS EventEmitter for in-memory events and WebSocket for real-time updates.

### Architecture Overview

```
Domain Service → EventEmitter → Event Handlers
├─→ NotificationHandler (sync)
├─→ WebSocketHandler (sync)
└─→ AuditLogHandler (sync)
```

### Step 1: Define Domain Events

**File**: `backend/src/common/events/notification-created.event.ts`

```typescript
export class NotificationCreatedEvent {
  readonly eventType = 'NotificationCreated';
  readonly timestamp = new Date();

  constructor(
    public readonly notificationId: string,
    public readonly userId: string,
    public readonly title: string,
    public readonly message: string,
    public readonly type: string,
    public readonly metadata?: Record<string, unknown>,
  ) {}
}
```

### Step 2: Emit Events from Services

```typescript
this.eventEmitter.emit(
  'NotificationCreated',
  new NotificationCreatedEvent(...),
);
```

### Step 3: Create Event Handlers

```typescript
@Injectable()
export class NotificationEventHandler {
  @OnEvent('NotificationCreated')
  async handleNotificationCreated(event: NotificationCreatedEvent) {
    // Handler logic
  }
}
```

### Event Handler Best Practices

1. **Never throw errors** - Event handlers should not break the main flow
2. **Use try-catch** - Always wrap handler logic in try-catch
3. **Log errors** - Log errors but continue execution
4. **Idempotent operations** - Make handlers idempotent when possible

---

## Command Pattern (CQRS)

The system uses CQRS pattern to separate read and write operations.

### Architecture Overview

```
Controller → CommandBus/QueryBus → Handler → Service → Database
```

### Commands vs Queries

- **Commands**: Write operations (Create, Update, Delete)
- **Queries**: Read operations (Get, List, Search)

### Example: Create a Command

**File**: `backend/src/modules/notifications/commands/create-notification.command.ts`

```typescript
import { ICommand } from '@/common/commands/command.interface';
import { CreateNotificationDto } from '../dto/create-notification.dto';

export class CreateNotificationCommand implements ICommand {
  readonly commandType = 'CreateNotification';

  constructor(
    public readonly dto: CreateNotificationDto,
    public readonly userId: string,
  ) {}
}
```

### Example: Create a Query

**File**: `backend/src/modules/notifications/queries/get-notifications.query.ts`

```typescript
import { IQuery } from '@/common/queries/query.interface';

export class GetNotificationsQuery implements IQuery {
  readonly queryType = 'GetNotifications';

  constructor(
    public readonly userId: string,
    public readonly limit?: number,
    public readonly offset?: number,
  ) {}
}
```

---

## Logging & Log Maintenance

### Using Logger in Services

```typescript
import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  async create(dto: CreateNotificationDto) {
    this.logger.debug(`Creating notification for user: ${dto.userId}`);
    this.logger.log(`Notification creation started`);

    try {
      const notification = await this.prisma.notification.create({
        data: dto,
      });
      this.logger.log(`Notification created successfully: ${notification.id}`);
      return notification;
    } catch (error) {
      this.logger.error(
        `Failed to create notification: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }
}
```

### Log Levels

- **DEBUG**: Detailed information for debugging
- **LOG**: General informational messages
- **WARN**: Warning messages
- **ERROR**: Error messages
- **VERBOSE**: Very detailed information

### Structured Logging

```typescript
this.logger.log({
  message: 'Notification created',
  notificationId: notification.id,
  userId: dto.userId,
  type: dto.type,
  timestamp: new Date().toISOString(),
});
```

---

## Testing

### Component Testing

```typescript
import { render, screen } from '@testing-library/react';
import { NotificationCard } from './NotificationCard';

describe('NotificationCard', () => {
  it('renders notification correctly', () => {
    const notification = {
      id: '1',
      title: 'Test',
      message: 'Test message',
      type: 'INFO',
      read: false,
    };

    render(<NotificationCard notification={notification} onMarkAsRead={jest.fn()} />);
    expect(screen.getByText('Test')).toBeInTheDocument();
  });
});
```

### API Testing

Use Postman or similar tools to test backend endpoints before frontend integration.

---

## Best Practices

### 1. Code Organization

- Keep components small and focused
- Use TypeScript for type safety
- Follow Atomic Design principles
- Group related files together

### 2. Performance

- Use dynamic imports for large components
- Implement lazy loading for routes
- Optimize images with Next.js Image component
- Use React.memo for expensive components

### 3. Error Handling

```typescript
try {
  const response = await apiService.get('/notifications');
  setNotifications(response.data);
} catch (error: any) {
  const errorMessage = error.response?.data?.message || 'An error occurred';
  // Show error toast
  console.error('Error:', errorMessage);
}
```

### 4. Loading States

Always show loading indicators:

```typescript
if (loading) {
  return (
    <div className="flex justify-center items-center py-20">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
    </div>
  );
}
```

### 5. Empty States

Provide helpful empty states:

```typescript
if (notifications.length === 0) {
  return (
    <div className="text-center py-20">
      <Bell className="h-16 w-16 text-gray-400 mx-auto mb-4" />
      <p className="text-gray-500 text-lg">No notifications</p>
    </div>
  );
}
```

### 6. Type Safety

Always define types:

```typescript
interface Notification {
  id: string;
  title: string;
  // ... other fields
}

const notifications: Notification[] = [];
```

---

## Common Patterns

### 1. Form Handling

```typescript
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  message: z.string().min(1, 'Message is required'),
});

const form = useForm({
  resolver: zodResolver(schema),
});

const onSubmit = async (data: z.infer<typeof schema>) => {
  try {
    await apiService.post('/notifications', data);
    // Show success message
  } catch (error) {
    // Handle error
  }
};
```

### 2. Data Fetching Pattern

```typescript
useEffect(() => {
  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await apiService.get('/notifications');
      setNotifications(response.data);
    } catch (error) {
      // Handle error
    } finally {
      setLoading(false);
    }
  };

  fetchData();
}, []);
```

### 3. Optimistic Updates

```typescript
const handleMarkAsRead = async (id: string) => {
  // Optimistic update
  setNotifications((prev) =>
    prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
  );

  try {
    await apiService.patch(`/notifications/${id}/read`);
  } catch (error) {
    // Revert on error
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: false } : n)),
    );
  }
};
```

---

## Checklist for New Features

### Backend

- [ ] Database schema updated (if needed)
- [ ] Prisma migration created and applied
- [ ] DTOs created with validation decorators
- [ ] Service created with business logic
- [ ] Controller created with endpoints
- [ ] Command/Query created (CQRS pattern)
- [ ] Command/Query handler created
- [ ] Domain events defined
- [ ] Event handlers created (if needed)
- [ ] Structured logging added
- [ ] API endpoints tested
- [ ] Error handling implemented
- [ ] Module registered in app.module.ts

### Frontend

- [ ] Types defined in types/ directory
- [ ] Components created following Atomic Design
  - [ ] Atoms (if needed)
  - [ ] Molecules
  - [ ] Organisms
- [ ] Page created with proper routing
- [ ] Navigation updated (if needed)
- [ ] API integration completed
- [ ] Real-time updates added (if needed)
- [ ] Error handling implemented
- [ ] Loading states added
- [ ] Empty states handled
- [ ] TypeScript types complete
- [ ] Code follows project conventions

### Documentation & Testing

- [ ] Documentation updated
- [ ] Code reviewed
- [ ] Manual testing completed

---

## Getting Help

- Check existing similar features for reference
- Review component examples in `components/` directory
- Check backend module examples in `backend/src/`
- Review API client usage in existing pages

---

## Additional Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [NestJS Documentation](https://docs.nestjs.com)
- [Prisma Documentation](https://www.prisma.io/docs)
- [React Hook Form](https://react-hook-form.com)
- [Zod Validation](https://zod.dev)

---

**Last Updated**: 2024

