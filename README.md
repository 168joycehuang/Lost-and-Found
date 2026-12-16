# 松果在哪裡 PineFinder

中央大學智慧失物招領平台，協助拾獲者刊登物品，並讓失主依描述尋找可能符合的遺失物。

## 網頁功能

- **拾獲通報**：上傳物品照片、填寫標題與地點，並確認 AI 提供的物品類別、顏色及特徵。
- **進階檢索**：以文字描述搜尋，並可選擇地點、日期範圍及物品類別縮小結果。
- **搜尋結果**：檢視符合條件的物品與詳細資料。
- **領取流程**：確認物品資訊後標記為已領取，避免重複領取。
- **我的上傳**：在原使用的瀏覽器檢視、編輯或刪除自己建立的通報。
- **地點與類別選單**：使用校園地點分類與固定物品類別，讓通報資料格式一致。
- **松果小知識**：首頁隨機顯示一則松果知識，點擊任意處即可關閉。

## 系統架構

```text
瀏覽器
  ├─ 靜態前端（HTML、CSS、JavaScript）
  ├─ Supabase（資料儲存、照片管理及搜尋）
  └─ Supabase Edge Functions（AI 分析與文字語意處理）
       └─ Azure AI 服務
```

- [`frontend/index.html`](frontend/index.html)：主要介面、畫面呈現與互動流程。
- [`frontend/config.js`](frontend/config.js)：前端連線設定。此檔會隨網站公開提供，僅放置適合公開的前端設定；請勿在此存放密碼或伺服器端憑證。
- [`scripts/generate_pinecone_fact.py`](scripts/generate_pinecone_fact.py)：部署時隨機產生首頁顯示的松果小知識資料。
- [`frontend/assets/`](frontend/assets)：網站使用的圖片與圖示資源。
- [`supabase/functions/`](supabase/functions)：伺服器端 AI 與資料處理功能。
- [`supabase/migrations/`](supabase/migrations)：資料結構與功能的版本更新紀錄。
- [`.github/workflows/pages.yml`](.github/workflows/pages.yml)：GitHub Pages 自動部署流程。

## 本機預覽

在專案根目錄執行：

```bash
python3 -m http.server 8000 --directory frontend
```

然後在瀏覽器開啟 <http://localhost:8000>。此方式只提供靜態網頁預覽；需要使用 Supabase 服務的功能，仍須先由專案管理者完成環境設定。

也可以使用 VS Code 的 Live Server 擴充套件開啟 `frontend/index.html`。

## 部署

網站使用 GitHub Pages 發佈。專案的部署工作流程會在 `main` 分支更新時，自動發佈 `frontend/` 目錄；GitHub Pages 亦可從 Actions 手動執行部署。

每次部署時，GitHub Actions 會執行 Python 腳本，從知識清單隨機挑選一則寫入首頁資料檔；該版本的訪客會看到同一則，下一次部署會重新抽選。此功能不連接 Supabase，也不影響 AI 辨識。

Supabase 與 AI 服務須由專案管理者在各自的管理平台完成設定及部署。資料庫結構更新請依版本順序套用 [`supabase/migrations/`](supabase/migrations/) 中尚未執行的更新；全新環境則依專案管理者提供的初始化流程設定。

## 使用與隱私提醒

- 這是校園失物招領展示專案，不應用來存放敏感個人資料。請避免上傳包含證件、聯絡資訊或其他個資的照片與內容。
- 使用者上傳的照片及通報資訊會交由網站連接的服務處理。請在使用前確認適用的隱私與資料管理規範。
- 「我的上傳」管理資料會保存在建立通報時使用的瀏覽器中；清除瀏覽資料或更換裝置可能導致無法管理既有通報。
- AI 提供的類別與特徵可能不完全正確，送出通報前請自行確認。
- 正式部署前，請由維護者檢查資料存取、服務使用限制、隱私告知及校方相關規範。
