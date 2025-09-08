# APK Download Karne Ka Complete Guide

## Step 1: Expo Account Setup
```bash
npx expo login
```
- Agar account nahi hai to expo.dev pe jakar banayein
- Username aur password dale

## Step 2: Project Initialize karein
```bash
npx eas init
```
- Ye aapka unique project ID create karega
- app.json mein automatically add ho jayega

## Step 3: APK Build Start karein
**Testing ke liye (fast build):**
```bash
yarn run build:preview
```

**Ya final version ke liye:**
```bash
yarn run build:android
```

## Step 4: Build Process Monitor karein
- Terminal mein build URL show hoga
- Example: `https://expo.dev/accounts/username/projects/silent-alarm-app/builds/xxxxx`
- Ye link browser mein khol ke build status dekh sakte hain

## Step 5: APK Download karein

### Method 1: Terminal se direct link
- Build complete hone par terminal mein download link ayega
- Direct click karke download kar sakte hain

### Method 2: EAS Dashboard se
1. Browser mein jaye: `https://expo.dev/`
2. Login karein same account se
3. "Projects" section mein "silent-alarm-app" select karein
4. "Builds" tab mein jayein
5. Latest build pe click karein
6. "Download" button pe click karein

### Method 3: QR Code se
- Build page pe QR code hoga
- Mobile se scan karke direct download kar sakte hain

## Build Status Check karna:
- **"in queue"** = wait kar raha hai
- **"in progress"** = build ho raha hai (10-15 min)
- **"finished"** = ready hai, download kar sakte hain
- **"errored"** = koi problem hai, logs check karein

## APK Install karna:
1. Android phone mein "Unknown Sources" allow karein
2. Settings > Security > Unknown Sources (ON)
3. APK file download karke install karein
4. App ready hai use karne ke liye!

## Troubleshooting:
- Agar build fail ho jaye to terminal mein error logs check karein
- Internet connection stable hona chahiye
- Expo account properly login hona chahiye
