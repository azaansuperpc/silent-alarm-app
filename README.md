# Silent Alarm App - APK Build Instructions

## APK banane ke liye steps:

### 1. Expo Account banayein aur login karein
```bash
npx expo login
```

### 2. EAS Project setup karein
```bash
npx eas init
```
Ye aapka project ID create karega

### 3. APK build karne ke liye (choose one):

**Preview APK (testing ke liye):**
```bash
yarn run build:preview
```

**Production APK (final version ke liye):**
```bash
yarn run build:android
```

### 4. Build complete hone ka wait karein
- Build process 10-15 minutes le sakta hai
- Aapko build status terminal mein dikhai degi
- Build complete hone par download link milega

### 5. APK download karein
- EAS dashboard se: https://expo.dev/
- Ya terminal mein jo link milega, wahan se

## Features jo APK mein honge:
✅ Silent mode mein bhi alarm bajega
✅ Background mein alarms work karenge
✅ Beautiful UI with gradient design
✅ Multiple alarms set kar sakte hain
✅ Vibration aur sound dono
✅ Persistent storage - alarms save rahenge

## Important Notes:
- APK kisi bhi Android device mein install hoga
- Silent mode bypass karne ke liye proper permissions included hain
- Background notifications properly configured hain
