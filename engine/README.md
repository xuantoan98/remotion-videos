# Whiteboard Remotion Engine

`engine/src/` là mã nguồn Remotion chuẩn (canonical), có thể tái sử dụng. Nó render một scene dưới dạng các layer hình ảnh được định thời gian độc lập, thay vì một khối nội dung duy nhất kiểu slide.

## Những gì engine hỗ trợ

- layer `image` cho cutout nền trong suốt và các asset SVG/PNG/WebP cục bộ;
- layer `text` dùng các token style/palette cố định;
- layer `path` với hiệu ứng hiện dần nét SVG và bàn tay cầm bút chì di chuyển;
- layer `shape` cho hình tròn, elip, hình chữ nhật và đường thẳng vẽ tay;
- các action `handwrite`, `draw-on`, `pop-in`, `slide-in`, `scale-in`, `fade-in`, `wipe-reveal`, `float`, `pulse` và `counter`;
- các preset camera nhẹ nhàng ở cấp scene.

## Hợp đồng của engine

- Composition ID: `ExplainerVideo`
- Dữ liệu job: `jobs/<slug>/storyboard/video.json`
- Đồng bộ audio: một đoạn WAV đã đo cho mỗi scene (`audioPath` + `audioDurationSec`); đường dẫn full-track kiểu cũ (legacy) vẫn được hỗ trợ
- Asset: `public/jobs/<slug>/assets/...`
- Kích thước composition: 1920×1080, 30 fps
- Các component renderer không được nằm trong thư mục job của chủ đề.

## Đồng bộ runtime

`engine/src/` là nguồn chuẩn (source of truth). Sau khi cài đặt hoặc cập nhật kit, hãy chạy:

```bash
node scripts/sync-engine.mjs
node scripts/sync-engine.mjs --apply
```

Lệnh đầu tiên xem trước các file sẽ được sao chép. Lệnh thứ hai áp dụng việc đồng bộ vào thư mục `src/` của dự án Remotion và trước đó lưu các file bị thay thế vào `.engine-backup/`.

Đây là bản triển khai khởi đầu. Hãy xác nhận phiên bản Remotion đã cài đặt và render storyboard mẫu trước khi sản xuất một video đầy đủ thời lượng.

## Định thời gian audio

Khi một scene có `audioPath` và `audioDurationSec`, Remotion dùng thời lượng WAV đo được làm timeline của scene, chèn một khoảng trống ngắn trước scene tiếp theo, và co giãn thời gian các layer của scene đó theo tỷ lệ từ `durationSec` đã lên kế hoạch. Cùng một hàm hỗ trợ tính frame được dùng cho metadata của composition và cho việc render để tránh lệch frame tích lũy.
