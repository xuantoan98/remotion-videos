# Quality Report

- **Output:** `delivery/final.mp4` — 1920×1080, 30 fps, 342,2 giây (~5,7 phút), 53 cảnh.
- **Audio:** giọng VieNeu đồng bộ theo từng cảnh (53 file WAV, giọng mặc định vì `voiceId` trong config/tts.json đang để trống).
- **Validation:** storyboard hợp lệ; asset check đạt (23 SVG gốc tồn tại). Còn 1 cảnh báo nhỏ: SC32 dùng recipe `handwrite` nhưng không có action handwrite.
- **Visual:** toàn bộ hình là minh họa SVG gốc vẽ cho job; không có ảnh tư liệu thật. Đã soát 10 khung hình preview và sửa lỗi số năm, mũi tên chồng hình, chữ giá lệch thẻ.
- **Nguồn:** 16 nguồn trong `research/source-ledger.csv`. Không dùng câu trích "chúng tôi không làm gì sai…" vì chưa xác minh được nguồn gốc.

## Cập nhật 2026-12-17 — asset vẽ tay + giọng đọc mới

- Asset: 21 minh họa chuyển sang bản `-rough.svg` (scripts/roughen-svg.mjs); cờ Phần Lan giữ nguyên. Người không định danh ở SC28–SC33 thay bằng nhân vật Open Peeps (CC0) với biểu cảm theo lời dẫn. SC34 (Stephen Elop, người thật) dùng ghế CEO trống thay vì vẽ nhân vật. Mapping: `storyboard/hand-drawn-assets.mjs`.
- Giọng đọc: tạo lại 53 đoạn bằng VieNeu (file WAV cũ không còn). Tổng giọng 335,3 s; timeline 341,1 s. Engine tự co giãn thời gian layer theo audio từng cảnh.
- Render: `delivery/final.mp4` — H.264 1920×1080 30 fps + AAC, 341,1 s, 28,2 MB, audio scene-synced. Đã kiểm tra: có tiếng suốt video (RMS mỗi 30 s đều > 0), xem frame ở 0:03, 1:35, 2:30, 3:20, 5:30.

## Cập nhật 2026-12-17 — font tiếng Việt đóng gói sẵn

- Engine nay nạp font từ `public/fonts/`: **Noto Sans** (font chính) và **Sriracha** (viết tay), cả hai SIL OFL 1.1 và đủ tiếng Việt. Trước đó chữ thường rơi về font có chân và Kalam thiếu 51/58 ký tự có dấu.
- Noto Sans rộng hơn font cũ: đã sửa bố cục SC18 ("iPhone ra mắt"), SC37 ("Windows Phone") bị xuống dòng và cắt chữ; SC02, SC43 dịch giá "5,44 tỉ €" khỏi lỗ xỏ dây của thẻ giá. Sửa cả trong `storyboard/build-storyboard.mjs`.
- Render lại: `delivery/final.mp4`, 341,1 s, 28,5 MB, H.264 1920×1080 + AAC. Đã soát khung hình cuối của cả 53 cảnh; có tiếng suốt video.

## Cập nhật 2026-12-17 — hook và phần kết mới

- Hook (SC01–SC04, 25,7 s): mở bằng tương phản 300 tỉ € → 5,44 tỉ € (< 2%) [N04, N14]; lật niềm tin "iPhone giết Nokia?"; manh mối 76 người trong cuộc và nỗi sợ [N09]; lời hứa 3 điều. Bỏ mở đầu "40% năm 2007" (trùng SC20).
- Phần kết (SC52–SC54, 21,3 s): trả lời câu hỏi ở hook bằng chính bố cục SC02 (gạch "iPhone giết Nokia?", viết "sự im lặng bên trong"); ẩn dụ lột xác + "vài năm là đủ để sụp đổ"; câu hỏi cho người xem + mời bình luận và theo dõi kênh. Cảnh cuối 7,4 s.
- Tạo lại giọng 7 cảnh (47 cảnh dùng lại audio). Render: `delivery/final.mp4`, 354,1 s, 29,2 MB, H.264 + AAC; có tiếng suốt video; đã soát khung hình 7 cảnh mới. Storyboard validate không còn cảnh báo hook/phần kết.
