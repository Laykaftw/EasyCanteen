# EasyCanteen

Modern Expo (SDK 54) canteen pre-ordering app with role-based access control. Features comprehensive user management with automatic role assignment, real-time data synchronization, and professional UI/UX.

## Features
- **Role-Based System**: Student, Chef, and Admin portals with dedicated interfaces
- **Automatic Role Management**: Database trigger automatically creates user records with proper roles
- **Builder Pattern**: Structured preorder creation with validation and business rules
- **Real-Time Updates**: Pull-to-refresh on all screens with live data
- **Repository Pattern**: Clean data layer with Supabase implementations
- **Professional UI**: Modern card-based design with theme system

## Tech Stack
- Expo SDK 54 / React Native 0.81.5
- TypeScript 5.9.2
- React Navigation (native-stack 6.9.25)
- Supabase JS v2.45.2 (auth + PostgreSQL)
- AsyncStorage for secure session persistence

## Role System

### Three Role Types
**Student:**
- Browse published daily menus
- Create and track preorders
- View order history and status

**Chef:**
- Create and manage daily menus
- Add/edit menu items
- Publish menus for student access

**Admin:**
- View system statistics (users, chefs, orders)
- Manage all users
- Create chef accounts
- Approve/reject/fulfill preorders

### Role Database Structure
```sql
users (
  id uuid primary key references auth.users(id),
  email text not null unique,
  role text not null check (role in ('student', 'chef', 'admin')),
  createdAt timestamptz,
  lastSignIn timestamptz
)
```

**Automatic Sync**: When users sign up, a database trigger automatically creates a record in the `users` table with the appropriate role. No manual intervention needed for students and chefs.

## Architecture
- **Presentation**: Role-based screens under `src/screens/{student|chef|admin}`
- **Domain**: Entities and Builder Pattern under `src/domain`
- **Data**: Repository interfaces + Supabase implementations in `src/repositories`
- **Services**: Authentication and session management in `src/services`
- **Database**: Supabase PostgreSQL with RLS policies per role
- **Theme System**: Centralized design tokens in `src/utils/theme.ts`

## Builder Pattern (Preorders)
Implements the classic Builder Pattern for constructing complex preorder objects:

- **Product**: `PreOrder` - Final preorder entity
- **Abstract Builder**: `PreOrderBuilder` - Defines construction interface
- **Concrete Builder**: `ConcretePreOrderBuilder` 
  - Validates quantities (>0)
  - Prevents duplicate items
  - Validates pickup times
  - Ensures non-empty orders
- **Director**: `PreOrderDirector`
  - Enforces cutoff times
  - Orchestrates build process
  - Applies business rules

Usage in [PreOrderScreen.tsx](src/screens/student/PreOrderScreen.tsx)

## Database Schema

### Core Tables
- `users` - Role-based user directory with auth sync
- `menus` - Daily menus created by chefs
- `menu_items` - Items belonging to menus
- `preorders` - Student orders with status tracking

### Row Level Security
All tables use RLS policies based on user roles from the `users` table:
- Students: Read own data only
- Chefs: Manage own menus
- Admins: Full access

See [supabase_schema.sql](supabase_schema.sql) for complete schema and [ROLE_SETUP.md](ROLE_SETUP.md) for role configuration.

## Folder Structure
```
src/
  domain/           # Business entities and Builder Pattern
  repositories/     # Data access interfaces and implementations
  screens/
    admin/          # DashboardScreen, PreordersScreen, ManageUsersScreen
    auth/           # LoginScreen, SignupScreen, AuthGateScreen
    chef/           # CreateMenuScreen
    student/        # DailyMenuScreen, PreOrderScreen
  services/         # AuthService, AuthContext
  supabase/         # Supabase client configuration
  types/            # Shared TypeScript types
  utils/            # Theme system, time utilities
App.tsx             # Root with AuthProvider and navigation
```

## Setup
1) Prereqs: Node 20+, `npm i -g expo-cli` (optional), Supabase project
2) Install deps: `npm install`
3) Configure Supabase keys in `app.json` under `expo.extra` (do not commit secrets) or use `.env` with `app.config.js`
4) Create Supabase tables and policies: apply `supabase_schema.sql` in the Supabase SQL editor
5) Start dev server: `npm start` (then press `i` for iOS simulator, `a` for Android, or scan QR with Expo Go)

## Environment
- `expo.extra.supabaseUrl` – your Supabase project URL
- `expo.extra.supabaseAnonKey` – anon public API key

## Running
- `npm start` – Expo dev server
- `npm run lint` – lint TypeScript sources

## Testing Roles (demo)
- Student flow: open Student portal → select menu item(s) → submit preorder (validates cutoff, quantity)
- Chef flow: open Chef portal → add items → publish menu
- Admin flow: open Admin portal → view dashboard metrics (stubbed until wired to repositories)

## Security Notes
- Keep Supabase keys out of VCS; prefer `.env` + `app.config.js`
- RLS policies in `supabase_schema.sql` enforce role-based access using `auth.jwt()` claims

## Documentation
- Quick start guide: [Start_guide.md](Start_guide.md)
- Database schema: [supabase_schema.sql](supabase_schema.sql)
