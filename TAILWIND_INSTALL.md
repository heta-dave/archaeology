# Tailwind CSS Installation Guide

## Important: PowerShell Execution Policy

You encountered a PowerShell execution policy error when trying to run npm. To fix this:

### Option 1: Run PowerShell as Administrator and enable scripts
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### Option 2: Use Command Prompt instead
Open Command Prompt (cmd.exe) and run the commands there instead of PowerShell.

## Install Tailwind CSS

Once you've resolved the PowerShell issue, run:

```bash
npm install -D tailwindcss postcss autoprefixer
```

## Verify Installation

After installation, the lint warnings in your IDE should disappear. The dark theme is already configured and ready to use!

## Start Development Server

```bash
npm run dev
```

Visit `http://localhost:3000` to see the dark theme in action!

## What's Been Configured

✅ **Tailwind Config** (`tailwind.config.ts`) - Custom dark theme colors
✅ **PostCSS Config** (`postcss.config.js`) - Tailwind processing
✅ **Global Styles** (`src/app/globals.css`) - Dark theme variables and component classes
✅ **Google Fonts** - Playfair Display (headings), Inter (body), JetBrains Mono (code)

## Pages Updated with Dark Theme

✅ Login page
✅ Register page  
✅ Seller upload page
✅ Seller dashboard (already had Tailwind classes)

## Next Steps

The remaining dashboard pages (expert, insurer) will be updated automatically once Tailwind is installed, as they already use Tailwind utility classes that will now be styled with the dark theme.
