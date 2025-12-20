# 🚀 Quick Start Guide

Get your Animal Feed Production Admin System running in 5 minutes!

---

## Step 1: Install Dependencies

```bash
npm install
```

This installs:
- Next.js 16
- Tailwind CSS 4
- Drizzle ORM
- shadcn/ui components
- All required dependencies

---

## Step 2: Configure Environment

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` and add your values:

```env
# Turso Database (already provided)
TURSO_DATABASE_URL="libsql://afpm-db-cardendante.aws-ap-northeast-1.turso.io"

# Get your token from Turso dashboard
TURSO_AUTH_TOKEN="paste-your-token-here"

# Set your admin credentials
ADMIN_EMAIL="admin@example.com"
ADMIN_PASSWORD="your-secure-password"
```

**⚠️ IMPORTANT:** Replace `TURSO_AUTH_TOKEN` with your actual token!

---

## Step 3: Setup Database

### Generate Migrations
```bash
npm run db:generate
```

This creates migration files from your schema.

### Apply Migrations
```bash
npm run db:migrate
```

This creates all tables in your Turso database.

### Seed Sample Data
```bash
npm run db:seed
```

This adds:
- ✅ 4 employees (Juan, Maria, Pedro, Ana)
- ✅ Raw materials (Corn, Soybean, Fish Meal, Vitamins, Limestone)
- ✅ Finished goods (Broiler Feed, Layer Pellets, Hog Feed)
- ✅ Packaging items (Feed Bags)
- ✅ 1 production formula with ingredients
- ✅ 3 customers
- ✅ Initial inventory stock

---

## Step 4: Start Development Server

```bash
npm run dev
```

**Output:**
```
▲ Next.js 16.0.0
- Local:        http://localhost:3000
- Turbopack:    enabled

✓ Ready in 2.3s
```

---

## Step 5: Login

1. Open http://localhost:3000 in your browser
2. You'll be redirected to `/login`
3. Enter the credentials from your `.env` file:
   - Email: `admin@example.com` (or what you set)
   - Password: `your-secure-password` (or what you set)
4. Click **Sign In**

**You're in!** 🎉

---

## 🎯 What to Try Next

### Explore the Dashboard
- View today's attendance count
- Check production batches
- See low stock alerts

### Test Employee Management
1. Go to **Employees** in sidebar
2. Click **Add Employee**
3. Fill in name and role
4. Save and see it in the list

### Record Attendance
1. Go to **Attendance**
2. Select today's date
3. Click **Mark Attendance**
4. Choose an employee
5. Set status (present/late/absent)
6. Add clock in/out times
7. Save

### Check Inventory
1. Go to **Inventory**
2. **Items tab**: See all raw materials & finished goods
3. **Movements tab**: View all stock transactions
4. **Stock Overview**: See current stock levels with low stock alerts

### Create a Production Batch
1. Go to **Production**
2. **Formulas tab**: See the "Broiler Starter Mix" formula
3. **Batches tab**: Click **Create Batch**
4. Select the formula
5. Set date and shift
6. Click **Create Batch**
7. Find your batch in the list
8. Click **Complete** button
9. Enter actual quantity produced
10. **Watch the magic:** Stock automatically updates!
    - Raw materials decrease
    - Finished goods increase
    - Check Inventory → Movements to see the transactions

### Process a Sales Order
1. Go to **Sales**
2. **Customers tab**: See the sample customers
3. **Orders tab**: Click **Create Order**
4. Select a customer
5. Add order lines (select item, quantity, price)
6. Click **Create Order**
7. Find your order in the list
8. Click **Deliver** button
9. **Watch the magic:** Stock automatically decreases!

---

## 🛠 Useful Commands

```bash
# Development
npm run dev          # Start dev server (Turbopack)
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run linter

# Database
npm run db:generate  # Generate new migrations
npm run db:migrate   # Apply migrations
npm run db:seed      # Seed sample data
```

---

## 🎨 Features to Explore

### ✅ All Pages Working
- [x] Dashboard with real-time stats
- [x] Employees CRUD
- [x] Attendance tracking
- [x] Inventory management (3 tabs)
- [x] Production formulas & batches
- [x] Sales orders & customers

### ✅ Automatic Features
- [x] Stock updates when completing production batches
- [x] Stock updates when delivering sales orders
- [x] Low stock alerts on dashboard
- [x] Real-time stock calculation
- [x] Transaction-based data integrity

---

## 📱 Mobile Friendly

The system is fully responsive. Try it on your phone!

---

## 🔒 Security

- Session-based authentication
- Protected routes (can't access without login)
- Environment variables for secrets
- httpOnly cookies

---

## 🐛 Troubleshooting

### Can't login?
- Check `.env` credentials match what you're typing
- Clear browser cookies
- Restart dev server

### Database errors?
- Verify `TURSO_AUTH_TOKEN` is correct
- Run `npm run db:migrate` again
- Check Turso dashboard for database status

### Tailwind not working?
- Restart dev server
- Clear `.next` folder: `rm -rf .next`
- Run `npm run dev` again

### Port already in use?
```bash
# Use different port
npm run dev -- -p 3001
```

---

## 🎓 Learn More

- [Full Documentation](README.md)
- [Implementation Details](IMPLEMENTATION_COMPLETE.md)
- [Next.js 16 Docs](https://nextjs.org/docs)
- [Tailwind CSS 4](https://tailwindcss.com/docs)
- [Drizzle ORM](https://orm.drizzle.team)

---

## ✅ You're All Set!

Your Animal Feed Production Admin System is now running!

**Next steps:**
1. ✅ Explore all the pages
2. ✅ Test creating employees, attendance, inventory
3. ✅ Try the production batch workflow
4. ✅ Test sales orders
5. ✅ Customize for your needs
6. ✅ Deploy to production

**Enjoy your new system!** 🚀
