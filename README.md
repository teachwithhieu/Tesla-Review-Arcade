# Tesla Review Arcade — ICT + Technology, Semester 1 (G6–G10)

Game ôn tập tại nhà, gộp câu hỏi của **ICT** và **Technology** theo từng khối. Mỗi khối một chủ đề riêng:

| Khối | Game | Số câu | Cơ chế |
|---|---|---|---|
| G6 | Treasure Island Quest | 62 | Tàu cướp biển chạy tới đảo kho báu, đúng = vàng, sai = bão |
| G7 | Galaxy Mission | 61 | Tên lửa nạp nhiên liệu bay tới hành tinh, sai = thiên thạch |
| G8 | Dungeon Quest | 62 | Hiệp sĩ đánh quái (thanh máu), 3 tim mỗi trận |
| G9 | Cyber Defender | 60 | Giải mã từng khối server, virus teo dần |
| G10 | Startup Tycoon | 70 | Mỗi câu đúng xây một toà nhà, đếm người dùng |

**Nhạc nền riêng từng chủ đề** (tạo bằng Web Audio ngay trong trình duyệt, không cần file nhạc, chạy cả khi offline): G6 điệu sea shanty cướp biển, G7 nhạc không gian vang vọng, G8 hành khúc hầm ngục, G9 synthwave/chiptune, G10 pop sôi động. Nhạc bắt đầu sau lần bấm đầu tiên (quy định của trình duyệt), chặng Boss chơi nhanh hơn; nút 🎵 bật/tắt nhạc, nút 🔊 bật/tắt hiệu ứng — lựa chọn được ghi nhớ.

Mỗi game có: bản đồ 7–8 chặng (xen kẽ ICT/Technology, trắc nghiệm, Đúng/Sai, chặng Boss từ câu tự luận), giải thích "Why?" sau mỗi câu, chuỗi combo, quyền trợ giúp 50/50, sao 1–3 mỗi chặng, **Fix Mistakes** (ôn lại câu đã sai), **Quick Mix** (15 câu ngẫu nhiên) và **Answer Book** (toàn bộ câu hỏi + đáp án + giải thích, có ô tìm kiếm).

## Đăng lên GitHub Pages

1. Tạo repository mới trên GitHub (ví dụ `review-arcade`), để **Public**.
2. Upload toàn bộ nội dung thư mục này (giữ nguyên cấu trúc: `index.html`, `g6/` … `g10/`, `_source/`).
3. Vào **Settings → Pages** → *Build and deployment* → Source: **Deploy from a branch** → Branch: `main`, thư mục `/ (root)` → **Save**.
4. Sau 1–2 phút, trang có địa chỉ `https://<tên-tài-khoản>.github.io/review-arcade/`.
5. Link riêng từng khối: `…/review-arcade/g6/`, `…/g7/`, `…/g8/`, `…/g9/`, `…/g10/`.

Thư mục `_source/` không được GitHub Pages xuất bản (thư mục bắt đầu bằng `_` bị bỏ qua) — **đừng** thêm file `.nojekyll`, nếu không `_source/` sẽ bị công khai.

Có thể mở thử trực tiếp: nháy đúp `g6/index.html` — chạy được không cần mạng (chỉ font chữ đẹp cần Internet).

## Sửa câu hỏi

- Câu hỏi nằm trong `_source/questions/g6.json` … `g10.json` (mỗi câu: `body` = đề, `opts` = các lựa chọn, `ans` = vị trí đáp án đúng tính từ 0, `exp` = giải thích).
- Sau khi sửa, chạy: `python3 _source/build.py` (cần Python 3, không cần cài thêm gì) → các file HTML được tạo lại.
- Giao diện/chủ đề: `_source/src/` (`engine.js`, `engine.css`, `theme-g6.js` …). Nhạc của mỗi khối là mục `music:` trong `theme-gN.js` (nốt nhạc viết dạng chữ, ví dụ `D4 - - F4`; `-` = ngân, `.` = nghỉ). Nếu đổi hình minh hoạ trang chủ: `node _source/make_heroes.js` rồi chạy lại `build.py`.

## Ghi chú

- Tiến độ (sao, điểm, câu sai) lưu trong trình duyệt của từng học sinh (localStorage) — không có tài khoản, không gửi dữ liệu đi đâu.
- Toàn bộ đề và đáp án nằm trong mã nguồn trang; ai có link đều xem được.
- Câu tự luận được chuyển thành câu "Boss" trắc nghiệm dựa trên hướng dẫn chấm; giải thích ghi rõ các ý được chấm điểm để học sinh biết cần viết gì khi thi.
