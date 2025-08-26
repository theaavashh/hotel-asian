# Backend Scripts

This folder contains utility scripts for the backend server.

## Admin Creation Script

### `createAdmin.ts`

A script to create admin users in the database with proper validation and error handling.

#### Features

- ✅ Creates admin users with hashed passwords
- ✅ Checks for existing users to prevent duplicates
- ✅ Creates complete user profile with related data
- ✅ Supports both ADMIN and SUPER_ADMIN roles
- ✅ Includes profile, addresses, preferences, and notification settings
- ✅ CLI interface for easy usage

#### Usage

##### 1. Create Default Admin
```bash
npm run create-admin
```
This creates a default admin with:
- Email: `admin@hotel.com`
- Password: `admin123`
- Name: `Admin User`
- Role: `ADMIN`

##### 2. Create Custom Admin
```bash
npm run create-admin <email> <password> <firstName> <lastName> [role]
```

**Examples:**
```bash
# Create admin user
npm run create-admin admin@hotel.com admin123 Admin User

# Create super admin user
npm run create-admin super@hotel.com super123 Super Admin SUPER_ADMIN
```

#### What Gets Created

When you create an admin user, the script automatically creates:

1. **User Record**
   - Email, password (hashed), name, role
   - Active status and email verification

2. **Profile**
   - Basic profile information (can be updated later)

3. **Address**
   - Default address (can be updated later)

4. **Preferences**
   - Language, currency, timezone
   - Notification preferences

5. **Notification Settings**
   - Email, SMS, push notification preferences
   - Specific notification types

#### Prerequisites

Before running the script, ensure:

1. **Database is running** and accessible
2. **Prisma is set up** with proper DATABASE_URL
3. **Environment variables** are loaded
4. **Database schema** is migrated/pushed

#### Error Handling

The script includes comprehensive error handling:

- ✅ Checks for existing users
- ✅ Validates input data
- ✅ Handles database connection issues
- ✅ Provides clear error messages
- ✅ Graceful cleanup on errors

#### Security Features

- 🔐 Passwords are hashed using bcrypt (12 salt rounds)
- 🔒 Role-based access control
- ✅ Input validation and sanitization
- 🚫 Prevents duplicate admin creation

#### Example Output

```
🚀 Creating default admin user...
🔐 Creating admin user...
✅ Admin user created successfully!
📧 Email: admin@hotel.com
👤 Name: Admin User
🔑 Role: ADMIN
🆔 User ID: 1
```

#### Troubleshooting

**Common Issues:**

1. **Database Connection Error**
   - Check DATABASE_URL in .env
   - Ensure database is running
   - Verify Prisma schema is up to date

2. **User Already Exists**
   - Script will inform you if admin already exists
   - Use different email or update existing user

3. **Permission Errors**
   - Ensure database user has CREATE permissions
   - Check database connection credentials

#### Development

To modify the script:

1. Edit `scripts/createAdmin.ts`
2. Add new fields to `AdminData` interface
3. Update the `createAdmin` function
4. Test with `npm run create-admin`

#### Related Commands

- `npm run db:generate` - Generate Prisma client
- `npm run db:push` - Push schema to database
- `npm run db:migrate` - Run database migrations
- `npm run db:studio` - Open Prisma Studio
