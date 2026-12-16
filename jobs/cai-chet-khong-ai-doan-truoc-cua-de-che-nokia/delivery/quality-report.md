# Quality Report

- **Output:** `delivery/final.mp4` — 1920×1080, 30 fps, 342,2 giây (~5,7 phút), 53 cảnh.
- **Audio:** giọng VieNeu đồng bộ theo từng cảnh (53 file WAV, giọng mặc định vì `voiceId` trong config/tts.json đang để trống).
- **Validation:** storyboard hợp lệ; asset check đạt (23 SVG gốc tồn tại). Còn 1 cảnh báo nhỏ: SC32 dùng recipe `handwrite` nhưng không có action handwrite.
- **Visual:** toàn bộ hình là minh họa SVG gốc vẽ cho job; không có ảnh tư liệu thật. Đã soát 10 khung hình preview và sửa lỗi số năm, mũi tên chồng hình, chữ giá lệch thẻ.
- **Nguồn:** 16 nguồn trong `research/source-ledger.csv`. Không dùng câu trích "chúng tôi không làm gì sai…" vì chưa xác minh được nguồn gốc.
