# skribblio-game.github.io

Site tĩnh, tải thẳng lên GitHub Pages là chạy.

## Cách đưa lên GitHub
1. Tạo repo tên **skribblio-game.github.io** (tài khoản/organization `skribblio-game`).
2. Tải **toàn bộ nội dung trong thư mục này** (không phải thư mục cha) lên nhánh `main`, ở thư mục gốc repo.
   Giữ nguyên file `.nojekyll`.
3. Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)` → Save.
4. Chờ 1–2 phút rồi mở https://skribblio-game.github.io/

## Iframe game con
Đã điền đủ 24 iframe (nguồn nhúng: miniplay.com, gamepix.com, games.ofree.io — cùng nguồn skribblgame.io đang dùng).
Muốn đổi: mở `ten-game/index.html`, tìm `data-src="..."` và thay link.

## Cấu trúc
- `index.html` – trang chủ (game Skribbl IO)
- `<slug>/index.html` – 23 trang game con
- `drawing-games/`, `guessing-games/`, `io-games/` – trang danh mục
- `assets/css/style.css` – giao diện (màu ở `:root`)
- `assets/js/main.js` – tìm kiếm, yêu thích, đánh giá, theater, fullscreen, phân trang
- `assets/js/games.js` – danh sách game cho ô tìm kiếm
- `assets/img/` – logo, favicon, banner chia sẻ 1200×630
- `assets/thumbs/` – ảnh game 400×400 (webp)
- `sitemap.xml`, `robots.txt`, `404.html`, `site.webmanifest`
