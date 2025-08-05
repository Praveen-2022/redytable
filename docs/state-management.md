# State Management Setup

This project uses a hybrid approach with **Zustand** for client state and **TanStack Query** for server state management.

## Architecture Overview

### Zustand Stores (Client State)

#### 1. Auth Store (`lib/stores/auth-store.ts`)

- **Purpose**: User authentication state
- **Features**:
  - User login/logout
  - Registration
  - Persistent authentication state
  - Error handling

```typescript
import { useAuthStore } from "@/lib/stores";

const { user, isAuthenticated, login, logout } = useAuthStore();
```

#### 2. UI Store (`lib/stores/ui-store.ts`)

- **Purpose**: UI state management
- **Features**:
  - Sidebar state
  - Modal management
  - Theme preferences
  - Loading states
  - Notifications

```typescript
import { useUIStore } from "@/lib/stores";

const { sidebarOpen, toggleSidebar, openModal, addNotification } = useUIStore();
```

#### 3. Form Store (`lib/stores/form-store.ts`)

- **Purpose**: Form data persistence
- **Features**:
  - Registration form data
  - Menu items data
  - Profile form data
  - Validation errors

```typescript
import { useFormStore } from "@/lib/stores";

const { registrationData, updateRegistrationData, menuItems } = useFormStore();
```

### TanStack Query (Server State)

#### Query Client Configuration (`lib/query-client.ts`)

- **Stale Time**: 5 minutes
- **Cache Time**: 10 minutes
- **Retry Logic**: Smart retry with 4xx error handling
- **Focus Refetch**: Disabled
- **Reconnect Refetch**: Enabled

#### Custom Hooks (`hooks/use-api.ts`)

- **Generic API hooks** for common patterns
- **Specific hooks** for your app's endpoints
- **Automatic cache invalidation**
- **Error handling**

```typescript
import {
  useMenuItems,
  useRevenueData,
  useCreateMenuItem,
} from "@/hooks/use-api";

const { data: menuItems, isLoading } = useMenuItems();
const createMutation = useCreateMenuItem();
```

## Usage Examples

### Authentication

```typescript
import { useAuthStore } from "@/lib/stores";

function LoginComponent() {
  const { login, isLoading, error } = useAuthStore();

  const handleLogin = async (credentials) => {
    await login(credentials);
  };
}
```

### API Data Fetching

```typescript
import { useMenuItems } from "@/hooks/use-api";

function MenuPage() {
  const { data: menuItems, isLoading, error } = useMenuItems();

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return <div>{/* Render menu items */}</div>;
}
```

### Form State Management

```typescript
import { useFormStore } from "@/lib/stores";

function RegistrationForm() {
  const { registrationData, updateRegistrationData } = useFormStore();

  const handleInputChange = (field, value) => {
    updateRegistrationData({ [field]: value });
  };
}
```

### UI State Management

```typescript
import { useUIStore } from "@/lib/stores";

function Sidebar() {
  const { sidebarOpen, toggleSidebar } = useUIStore();

  return (
    <div className={sidebarOpen ? "open" : "closed"}>
      <button onClick={toggleSidebar}>Toggle</button>
    </div>
  );
}
```

## Best Practices

### 1. Store Organization

- Keep stores focused on specific domains
- Use TypeScript interfaces for type safety
- Implement proper error handling

### 2. Query Patterns

- Use descriptive query keys
- Implement proper loading and error states
- Set appropriate stale times for different data types

### 3. Performance

- Use `persist` middleware only for necessary data
- Implement proper cache invalidation
- Avoid storing large objects in Zustand

### 4. Error Handling

- Implement global error boundaries
- Use consistent error patterns
- Provide user-friendly error messages

## Environment Variables

Add to your `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

## Development Tools

- **React Query Devtools**: Available in development mode
- **Zustand Devtools**: Can be added for debugging
- **Browser DevTools**: For localStorage inspection

## Migration Guide

When migrating from other state management solutions:

1. **Replace Redux**: Use Zustand for global state, TanStack Query for API state
2. **Replace Context**: Use Zustand for shared state
3. **Replace SWR**: Use TanStack Query (similar API)

## Troubleshooting

### Common Issues

1. **Hydration Mismatch**: Ensure Zustand stores handle SSR properly
2. **Cache Invalidation**: Use proper query keys and invalidation patterns
3. **Memory Leaks**: Clean up subscriptions and cache properly

### Debug Tips

1. Use React Query Devtools for API debugging
2. Check localStorage for persisted Zustand state
3. Monitor network requests in browser DevTools
