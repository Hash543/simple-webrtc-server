# WebRTC Mobile App

基於 Vue.js + Capacitor 的跨平台視訊通話 App，支援 iOS 和 Android。

## 技術架構

- **框架**: Vue.js 3 + Vite
- **跨平台**: Capacitor 5
- **即時通訊**: Socket.IO + WebRTC

## 功能

- 視訊通話
- 前後鏡頭切換
- 靜音/關閉視訊
- 文字聊天

## 開發環境需求

- Node.js 18+
- npm 9+
- iOS: macOS + Xcode 15+
- Android: Android Studio + JDK 17

## 快速開始

### 1. 安裝依賴

```bash
cd mobileApp
npm install
```

### 2. 開發模式（瀏覽器）

```bash
npm run dev
```

存取 `http://localhost:5174`

### 3. 建置 iOS App

```bash
# 建置 Web 資源
npm run build

# 新增 iOS 平台（首次）
npm run cap:add:ios

# 同步並開啟 Xcode
npm run cap:sync
npm run cap:open:ios
```

在 Xcode 中：
1. 選擇目標裝置或模擬器
2. 點擊 Run (⌘R)

### 4. 建置 Android App

```bash
# 建置 Web 資源
npm run build

# 新增 Android 平台（首次）
npm run cap:add:android

# 同步並開啟 Android Studio
npm run cap:sync
npm run cap:open:android
```

在 Android Studio 中：
1. 等待 Gradle 同步完成
2. 選擇裝置或模擬器
3. 點擊 Run (Shift+F10)

## 專案結構

```
mobileApp/
├── src/
│   ├── main.js              # App 入口
│   ├── App.vue              # 根元件
│   ├── components/
│   │   ├── JoinRoom.vue     # 加入房間
│   │   └── VideoRoom.vue    # 視訊房間
│   └── composables/
│       ├── useSocket.js     # Socket.IO
│       └── useWebRTC.js     # WebRTC
├── capacitor.config.json    # Capacitor 設定
├── package.json
└── vite.config.js
```

## 權限設定

### iOS (ios/App/App/Info.plist)

Capacitor 會自動加入，如需手動新增：

```xml
<key>NSCameraUsageDescription</key>
<string>需要相機權限進行視訊通話</string>
<key>NSMicrophoneUsageDescription</key>
<string>需要麥克風權限進行語音通話</string>
```

### Android (android/app/src/main/AndroidManifest.xml)

Capacitor 會自動加入，如需手動新增：

```xml
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />
```

## 常用指令

| 指令 | 說明 |
|------|------|
| `npm run dev` | 開發模式 |
| `npm run build` | 建置 |
| `npm run build:mobile` | 建置並同步到原生專案 |
| `npm run cap:sync` | 同步到原生專案 |
| `npm run cap:open:ios` | 開啟 Xcode |
| `npm run cap:open:android` | 開啟 Android Studio |

## 發布

### iOS (App Store)

1. 在 Xcode 設定 Signing & Capabilities
2. Product → Archive
3. 上傳至 App Store Connect

### Android (Google Play)

1. 在 Android Studio 產生簽名 APK/AAB
2. Build → Generate Signed Bundle/APK
3. 上傳至 Google Play Console
