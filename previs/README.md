# 紅館機位與燈光預演

臺北體育館 1 樓綜合球館（紅館）的 3D 預演網頁，給短片《樂天，女孩》劇組排機位和打光用。
在瀏覽器裡擺攝影機、燈具和人物，看鏡頭畫面、測光、看假色；手機和電腦都能開。

## 怎麼開

直接開這個網址（GitHub Pages，手機電腦都可以）：

**https://leejast5899-wq.github.io/cheer-girl-deck/previs/**

成品放在 repo 的 `docs/previs/`，跟製作簡報共用同一個 Pages 站。要在自己電腦上跑：

```sh
cd docs/previs
python3 -m http.server 8000
# 瀏覽器開 http://localhost:8000
```

three.js 從 cdnjs 載入，所以要有網路。這個網址是單人版：多人一起改、存到雲端的功能要在 Claude 的 artifact 裡才有，這裡改的東西只留在你自己的瀏覽器。

## 資料夾

| 路徑 | 內容 |
|---|---|
| `../docs/previs/` | 成品：`index.html`、`js/`、`data/`（場館幾何、光影貼圖、人物） |
| `src/` | 網頁原始碼，檔名前的數字是載入順序 |
| `set/` | 場館建模和算光：`set.mjs` 是整個場館的幾何，`out.mjs` 負責烘焙和輸出 |
| `tests/` | 用 Playwright 跑的觸控和畫面檢查、影片對照工具 |
| `docs/比對筆記.md` | 模型跟勘景影片逐段比對的紀錄，包含已修和未修的差異 |

`src/` 主要檔案：

- `60-engine.js`：繪圖（烘焙光影、即時燈具陰影、累積取樣）
- `80-app.js`、`85-ctl.js`：畫面操作、鍵盤
- `86-plan.js`：平面圖
- `87-actor.js`：人物拖曳和姿勢
- `88-phone.js`：手機版面、搖桿、飛行
- `90-ui.js`：分頁和面板

## 改場館之後要重算光

```sh
cd set
NR=200 IT=4 DEN=0.6 node out.mjs bake   # 約 10 分鐘
cd .. && sh wr.sh 0.6                    # 輸出並打包（腳本寫的是 app/data，成品現在放在 docs/previs）
```

之後把 `src/99-boot.js` 裡的 `tot` 改成 `venue-bin.json` 的位元組數，再跑 `sh mk.sh`。
`mk.sh`、`wr.sh` 和測試腳本裡的路徑是當初工作環境的絕對路徑（`/home/claude/gym`），換地方要自己改。
人物模型的產生腳本沒有放進來，只有輸出檔 `docs/previs/data/cast-bin.json`。

## 座標

球場中心是原點，單位公尺，y 朝上。+X 是捲門那端（西），−X 是控制室那端（東）；−Z 是紅色看台（南），+Z 是黃色看台（北）。

## 資料來源和準確度

- 場館尺寸用勘景影片裡的籃球場標線反推，再跟臺北市政府體育局公開的 1 樓平面圖核對：場內牆到牆 44.1 × 34.5 公尺。
- `docs/previs/data/plan1f.png` 是把體育局公開的「臺北館平面圖-1.pdf」描成線稿，給平面圖的「官方圖」疊圖用。
- 座椅逐張數過，共 852 張。
- 一樓走道北側三間房、二樓環廊橫樑高度、紅色看台上方女廁標示的位置是估的，還沒現場量。
- 顏色是對著手機影片調的，只能接近。
- 還沒修的差異列在 `docs/比對筆記.md` 最後。

畫面是預演用的模擬，實際曝光以現場測光為準。

## 授權

這個資料夾放在 cheer-girl-deck 底下，程式碼跟著 repo 根目錄的授權。
`docs/previs/data/plan1f.png`（以及 `src/plan1f.png`）是照政府公開文件描的線稿，不屬於本 repo 的授權範圍，使用前請自行確認。
