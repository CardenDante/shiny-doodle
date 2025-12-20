# Windows Build Fix - Turbopack Symlink Error

## Problem
Next.js 16 uses Turbopack by default, which requires symlink permissions on Windows. You're getting this error:

```
Error: create symlink to ../../../node_modules/@libsql/client
Caused by: A required privilege is not held by the client. (os error 1314)
```

## Solution (Choose ONE)

### ✅ Option 1: Enable Developer Mode (Recommended - No Admin Required)

1. Open **Windows Settings**
2. Go to **Privacy & Security** → **For developers**
3. Turn **ON** "Developer Mode"
4. Restart your terminal
5. Run `npm run build` again

This allows creating symlinks without admin privileges.

---

### Option 2: Run PowerShell as Administrator

1. Close your current PowerShell
2. Right-click **PowerShell** → **Run as Administrator**
3. Navigate to your project:
   ```powershell
   cd C:\Users\hp\Documents\chachatech-work\shiny-doodle
   ```
4. Run:
   ```powershell
   npm run build
   ```

---

### Option 3: Use Regular Dev Mode (No Build)

For development, you don't need to build. Just run:

```bash
npm run dev
```

This works fine without symlink permissions. Building is only needed for production deployment.

---

### Option 4: Deploy to Vercel/Netlify

These platforms handle the build for you in their environment (Linux), so no Windows symlink issues.

1. Push code to GitHub
2. Connect to Vercel/Netlify
3. Set environment variables
4. Deploy

---

## Which Option Should You Choose?

- **For local development**: Use **Option 3** (`npm run dev`)
- **For testing production build**: Use **Option 1** (Enable Developer Mode)
- **For actual deployment**: Use **Option 4** (Deploy to Vercel)

---

## After Fixing

Once you've enabled Developer Mode or are running as admin:

```bash
# Clean build
rm -rf .next

# Build
npm run build

# Test production build locally
npm start
```

---

## Alternative: Downgrade to Next.js 15

If you can't enable Developer Mode and need to build locally:

```bash
npm install next@15 react@18 react-dom@18 --save
npm run build
```

This uses webpack instead of Turbopack (no symlink issues).

---

## For Deployment

**You don't need to build locally for deployment!**

Most platforms (Vercel, Netlify, Railway) build in their own environment where this isn't an issue.

---

## Quick Test

After enabling Developer Mode, test if symlinks work:

```powershell
cd C:\Users\hp\Documents\chachatech-work\shiny-doodle
New-Item -ItemType SymbolicLink -Path "test-link" -Target "package.json"
```

If this works without error, you're good to go!

Delete the test:
```powershell
Remove-Item test-link
```
