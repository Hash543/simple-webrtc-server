# WebRTC Video Chat

基於 WebRTC 的即時視訊聊天應用，支援多人群組通話、螢幕分享與文字聊天。

## 功能特色

- 多人視訊通話（Mesh 拓撲架構）
- 音訊/視訊開關控制
- 螢幕分享
- 即時文字聊天
- 深色主題介面

## 技術架構

| 層級 | 技術 |
|------|------|
| 前端 | Vue.js 3 + Vite |
| 後端 | Node.js + Express |
| 即時通訊 | Socket.IO |
| 視訊串流 | WebRTC |

## 專案結構

```
simple-webrtc-server/
├── server/                     # 後端信令伺服器
│   ├── package.json
│   └── index.js
│
├── client/                     # 前端 Vue.js 應用
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── main.js
│       ├── App.vue
│       ├── components/
│       │   ├── JoinRoom.vue    # 加入房間表單
│       │   ├── VideoRoom.vue   # 視訊房間主頁
│       │   ├── VideoPlayer.vue # 視訊播放器
│       │   ├── ChatPanel.vue   # 聊天面板
│       │   └── ControlBar.vue  # 控制列
│       └── composables/
│           ├── useSocket.js    # Socket.IO 邏輯
│           └── useWebRTC.js    # WebRTC 邏輯
│
└── README.md
```

## 開發環境需求

- Node.js 18+
- npm 9+
- 現代瀏覽器（Chrome、Firefox、Edge、Safari）

## 快速開始

### 1. 安裝依賴

```bash
# 安裝後端依賴
cd server
npm install

# 安裝前端依賴
cd ../client
npm install
```

### 2. 啟動開發伺服器

開啟兩個終端機視窗：

**終端機 1 - 啟動後端**
```bash
cd server
npm start
```
後端運行於 `http://localhost:19081`

**終端機 2 - 啟動前端**
```bash
cd client
npm run dev
```
前端運行於 `http://localhost:19080`

### 3. 測試視訊通話

1. 在瀏覽器開啟 `http://localhost:19080`
2. 輸入使用者名稱和房間 ID
3. 允許攝影機和麥克風權限
4. 開啟另一個瀏覽器分頁，使用不同名稱加入相同房間
5. 視訊連線會自動建立

## 開發指南

### 後端開發

後端使用 Socket.IO 處理信令，主要事件：

| 事件 | 說明 |
|------|------|
| `join-room` | 使用者加入房間 |
| `leave-room` | 使用者離開房間 |
| `offer` | 轉發 WebRTC Offer |
| `answer` | 轉發 WebRTC Answer |
| `ice-candidate` | 轉發 ICE 候選者 |
| `chat-message` | 轉發聊天訊息 |

### 前端開發

前端使用 Vue 3 Composition API，核心邏輯封裝於 composables：

- `useSocket.js` - Socket.IO 連線管理
- `useWebRTC.js` - WebRTC 連線與媒體串流管理

### 新增功能建議

1. 修改 `server/index.js` 新增後端事件
2. 更新 `client/src/composables/` 對應的 composable
3. 在 `client/src/components/` 新增或修改元件

## 常見問題

### 無法取得攝影機/麥克風

- 確認瀏覽器已授予權限
- 檢查是否有其他應用程式佔用裝置
- 使用 HTTPS 或 localhost（WebRTC 安全限制）

### 無法連線到其他使用者

- 確認後端伺服器正在運行
- 檢查瀏覽器控制台是否有錯誤訊息
- 確認雙方在同一個房間 ID

### 跨網路連線問題

目前使用 Google 公開 STUN 伺服器，若需穿越 NAT/防火牆，可能需要設定 TURN 伺服器。

## Docker 部署

### 生產環境網址

| 服務 | 網址 | IP |
|------|------|-----|
| 前端 | https://webrtc.megabit.tw | 172.104.57.245 |
| 後端 | https://webrtc-server.megabit.tw | 172.104.57.245 |

### 開發環境 (docker-compose)

```bash
# 建置並啟動
docker-compose up --build

# 背景執行
docker-compose up -d --build

# 停止
docker-compose down
```

存取 `http://localhost` (前端) 和 `http://localhost:19081` (信令伺服器)

### 生產環境部署

> **SSL**: Cloudflare Flexible SSL
> **Reverse Proxy**: Apache2 (外部管理)

#### 1. 部署 Docker 容器

```bash
./deploy.sh deploy
```

容器 Port：
- 前端：`localhost:19080`
- 後端：`localhost:19081`

#### 2. Apache2 Reverse Proxy 設定

```apache
# /etc/apache2/sites-available/webrtc.megabit.tw.conf
<VirtualHost *:80>
    ServerName webrtc.megabit.tw
    ProxyPreserveHost On
    ProxyPass / http://localhost:19080/
    ProxyPassReverse / http://localhost:19080/
</VirtualHost>

# /etc/apache2/sites-available/webrtc-server.megabit.tw.conf
<VirtualHost *:80>
    ServerName webrtc-server.megabit.tw
    ProxyPreserveHost On
    ProxyPass / http://localhost:19081/
    ProxyPassReverse / http://localhost:19081/

    # WebSocket support
    RewriteEngine On
    RewriteCond %{HTTP:Upgrade} websocket [NC]
    RewriteCond %{HTTP:Connection} upgrade [NC]
    RewriteRule ^/?(.*) ws://localhost:19081/$1 [P,L]
</VirtualHost>
```

啟用設定：
```bash
a2enmod proxy proxy_http proxy_wstunnel rewrite
a2ensite webrtc.megabit.tw webrtc-server.megabit.tw
systemctl reload apache2
```

#### 3. 查看日誌

```bash
./deploy.sh logs
```

### CI/CD 整合

**GitHub Actions 範例** (`.github/workflows/deploy.yml`):
```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Deploy to server
        uses: appleboy/ssh-action@v1.0.0
        with:
          host: 172.104.57.245
          username: ${{ secrets.USERNAME }}
          key: ${{ secrets.SSH_KEY }}
          script: |
            cd /opt/webrtc-server
            git pull origin main
            ./deploy.sh deploy
```

**GitHub Secrets 設定:**
- `USERNAME`: SSH 使用者名稱
- `SSH_KEY`: SSH 私鑰

### Docker 檔案結構

```
simple-webrtc-server/
├── docker-compose.yml          # 開發環境
├── docker-compose.prod.yml     # 生產環境
├── deploy.sh                   # 部署腳本
├── server/
│   ├── Dockerfile
│   └── .dockerignore
└── client/
    ├── Dockerfile
    ├── .env.production         # 生產環境變數
    ├── nginx.conf              # 容器內 Nginx
    └── .dockerignore
```

### 環境變數

| 變數 | 說明 | 預設值 |
|------|------|--------|
| `NODE_ENV` | 執行環境 | `development` |
| `PORT` | 信令伺服器 Port | `3000` |
| `VITE_SERVER_URL` | 信令伺服器網址 | `https://webrtc-server.megabit.tw` |

## 授權

MIT License
