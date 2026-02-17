# Preservation Asset System - Local Setup Guide

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Initialize database
npx prisma db push

# 3. Start development server
npm run dev
```

The application will be available at **http://localhost:3000**

## Database Seeding

### Option 1: Via Browser (Recommended)
1. Start the dev server: `npm run dev`
2. Visit: **http://localhost:3000/api/seed**
3. You should see: `{"success":true,"message":"Database seeded successfully!"}`

### Option 2: Manual SQL Insert
If the API route fails, you can manually insert test data:

```bash
# Open SQLite database
npx prisma studio
```

Then manually create users with these credentials:
- **Seller**: `seller@example.com` / `password123`
- **Expert**: `expert@example.com` / `password123`
- **Insurer**: `insurer@example.com` / `password123`
- **Bidder**: `bidder@example.com` / `password123`

## Test Credentials

After seeding, log in with:

| Role | Email | Password |
|------|-------|----------|
| Seller/Owner | seller@example.com | password123 |
| Expert | expert@example.com | password123 |
| Insurer | insurer@example.com | password123 |
| Bidder | bidder@example.com | password123 |

## Application Flow

1. **Upload Artifact** (as Seller)
   - Navigate to Dashboard → Upload
   
2. **Expert Review** (as Expert)
   - Login as expert@example.com
   - Go to Dashboard → Review pending artifacts
   - Certify the artifact

3. **Insurance** (as Insurer)
   - Login as insurer@example.com
   - Go to Dashboard → Underwrite
   - Issue policy for certified artifact

4. **Auction** (as Seller)
   - Login as seller@example.com
   - Start auction for certified + insured artifact

5. **Bidding** (as Bidder)
   - Login as bidder@example.com
   - Browse auctions and place bids

## Environment Variables

The `.env` file contains:
```
DATABASE_URL="file:./dev.db"
AUTH_SECRET="secret"
NEXTAUTH_URL="http://localhost:3000"
```

## Database Management

```bash
# View/edit database in browser
npx prisma studio

# Reset database (WARNING: deletes all data)
npx prisma migrate reset

# Create new migration
npx prisma migrate dev --name your_migration_name
```

## Troubleshooting

### Port 3000 already in use
```bash
# Kill process on port 3000 (Windows)
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Database locked
```bash
# Stop dev server and restart
# Delete prisma/dev.db and run: npx prisma db push
```

### Seed route returns 500
- Check server console for errors
- Try manual seeding via Prisma Studio
- Verify all migrations are applied: `npx prisma migrate status`

## Architecture Notes

- **Framework**: Next.js 16 (App Router)
- **Database**: SQLite (via Prisma ORM)
- **Authentication**: NextAuth.js v5
- **Styling**: Tailwind CSS
- **Port**: 3000 (unified frontend + backend)

## Key Features Implemented

✅ Role-based authentication (Seller, Expert, Insurer)
✅ Artifact upload and management
✅ Expert certification workflow
✅ Insurance underwriting and renewals
✅ Auction system with bidding
✅ Valuation tracking
✅ Provenance history
✅ Artifact storytelling (narrative generation)
✅ Email notifications (mock service)
✅ History timeline for artifacts

## Next Steps

1. Access http://localhost:3000
2. Seed the database (see options above)
3. Login with test credentials
4. Explore the workflows!
