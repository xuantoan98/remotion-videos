# Hệ thống Explainer Editorial cố định — Core Engine + Job theo chủ đề

## 1. Mô hình vận hành

Đây là một hệ thống sản xuất video explainer có thể tái sử dụng, không phải một tập hợp các bộ slide làm một lần. Mỗi chủ đề cung cấp dữ kiện, asset và các layer hình ảnh có định thời mới; mọi video đều dùng chung định hướng nghệ thuật Premium Editorial Cutout + Hand-drawn và cùng một renderer.

```text
ONE-TIME BUILD                          REPEAT FOR EVERY TOPIC
┌──────────────────────────────┐        ┌──────────────────────────────┐
│ Editorial Explainer Engine   │        │ Topic                        │
│ - palette + type tokens      │        │   ↓                          │
│ - cutout/layer renderer      │        │ research + voiceover script  │
│ - draw-on + handwrite        │        │   ↓                          │
│ - hand/pencil animation      │        │ content template + recipe   │
│ - motion + camera presets    │        │   ↓                          │
│ - validation                │        │ timed layer storyboard       │
└──────────────┬───────────────┘        │   ↓                          │
               └──────────────────────►│ assets + audio                │
                                        │   ↓                          │
                                        │ same renderer → final MP4    │
                                        └──────────────────────────────┘
```

**Bất biến:** chủ đề mới chỉ thay đổi dữ liệu câu chuyện, file asset, vị trí layer và thời gian. Chúng không thay đổi nhận diện hình ảnh của kênh, code component, phần triển khai action hay composition ID.

## 2. Hai lớp của storyboard

### Content template — nội dung đang được giải thích

Registry giữ mười mục đích biên tập (editorial intent): `hook`, `chapter`, `photo-callout`, `timeline`, `stat`, `comparison`, `cause-effect`, `quote`, `recap`, `outro`.

Các ID này là metadata. Chúng không tạo ra bố cục slide tĩnh cố định.

### Visual recipe — cách thể hiện ý tưởng

Các recipe đã đăng ký là `whiteboard-draw`, `handwrite`, `cutout-reveal`, `collage-build`, `timeline-draw`, `map-draw`, `process-build`, `comparison-build`, `animated-stat` và `character-action`.

Recipe định hướng việc sử dụng các loại layer/action đã được phê duyệt. Nó không cho phép JSX hay style tùy chỉnh.

## 3. Core Engine

`engine/src/` chứa bản triển khai Remotion chuẩn (canonical). Nó bao gồm layer renderer, bàn tay vẽ, vẽ dần đường SVG (path), hiện dần chữ viết tay, hiệu ứng xuất hiện của cutout, các component shape/text/image và các preset camera tinh tế.

`src/` trong dự án Remotion là bản sao runtime (runtime mirror). Chỉ đồng bộ nó từ `engine/src/` khi áp dụng một bản phát hành engine đã được phê duyệt. Không được chỉnh sửa bản sao này một cách độc lập.

## 4. Hợp đồng layer (layer contract)

Một scene là một canvas editorial sạch kích thước 1920×1080 cùng một tập hợp có thứ tự các layer độc lập. Mỗi layer có:

- định danh và loại: `id`, `kind`;
- hình học trên canvas cố định: `x`, `y`, `width`, `height`;
- timeline tương đối: `startSec`, `durationSec`;
- độ sâu: `zIndex` (tùy chọn);
- một action từ registry;
- dữ liệu riêng theo loại như đường dẫn ảnh, chữ ngắn, điểm vector hoặc loại shape.

Các loại được phép: `image`, `text`, `path`, `shape`.

Các action được phép: `hold`, `draw-on`, `handwrite`, `pop-in`, `slide-in`, `scale-in`, `fade-in`, `wipe-reveal`, `float`, `pulse`, `counter` (bị giới hạn theo loại layer).

Layer renderer kiểm soát easing, con trỏ bàn tay, hiệu ứng hiện nét vẽ và style font. Không được chỉ định CSS tùy chỉnh hay màu tùy ý trong storyboard.

## 5. Những gì được thay đổi theo từng video

Được phép:
- tiêu đề, lời thuyết minh, nhãn ngắn trên màn hình, số liệu, ngày tháng và nguồn đã được xác minh;
- content template và visual recipe đã đăng ký;
- ảnh/minh họa cục bộ đã được phê duyệt và các điểm của SVG path;
- vị trí, kích thước, thứ tự xếp chồng và thời điểm bắt đầu/thời lượng của layer;
- một preset camera đã được phê duyệt.

Không được phép:
- nền chung, bảng màu của kênh, typography hoặc các font token cố định;
- JSX, CSS, font, mã màu hex thô hoặc code animation tùy chỉnh cho scene;
- recipe/action chưa đăng ký hoặc component render riêng cho chủ đề;
- URL từ xa làm asset khi render;
- lưới card tĩnh thay thế cho kể chuyện bằng hình ảnh.

## 6. Quy tắc asset

- Chỉ dùng asset cục bộ khi render.
- Lưu asset nguồn của mỗi job trong `jobs/<slug>/assets/` và sao chép các file render đã được phê duyệt sang `public/jobs/<slug>/assets/`.
- Ưu tiên cutout PNG/WebP nền trong suốt, sạch cho các chủ thể tư liệu (documentary) và các minh họa editorial đã được phê duyệt.
- Dùng các SVG path gốc, nhất quán cho sơ đồ, mũi tên, chú thích và bản đồ khi khả thi.
- Ghi lại URL nguồn, tác giả, giấy phép, ghi công (attribution) và trạng thái sử dụng trong asset manifest.
- Gắn nhãn trung thực cho minh họa được tạo bằng AI; tuyệt đối không ngụy tạo bằng chứng tư liệu.
- Không được đưa chữ quan trọng, nhãn dữ liệu hoặc trích dẫn vào thẳng ảnh raster được tạo; hãy render chúng dưới dạng text layer.

## 7. Quy tắc chuyển động và nhịp độ

- Mỗi scene phải có ít nhất một action chuyển động có ý nghĩa; chỉ hold/fade sẽ bị từ chối.
- Với scene dài hơn năm giây, hướng tới ít nhất hai layer animation được định thời độc lập.
- Đưa vào một action hình ảnh có ý nghĩa khoảng mỗi 2–4 giây khi lời thuyết minh cho phép.
- Dùng draw-on cho vector path và chú thích; dùng handwrite cho nhãn viết tay ngắn.
- Dùng hiệu ứng pop/slide của cutout để giới thiệu chủ thể; tránh đặt nó trong một card mặc định.
- Chuyển động camera phải tinh tế và không bao giờ thay thế animation ở cấp đối tượng.

## 8. Quản trị thay đổi engine

Một thay đổi đối với `engine/` là thay đổi ở cấp kênh. Nó phải tái sử dụng được cho nhiều chủ đề trong tương lai, kèm lý do và một bản preview chuyển động ngắn, và phải được người dùng phê duyệt rõ ràng. Claude không được triển khai thay đổi engine trong quá trình sản xuất chủ đề thông thường.

## 9. Ranh giới TTS

Adapter/source TTS VieNeu hiện có nằm ngoài Core Engine hình ảnh. Bản cập nhật visual-art này không sửa đổi nó. Đồng bộ âm thanh hiện dùng một đoạn WAV đã đo cho mỗi scene; thời lượng của mỗi scene được quyết định bởi thời lượng thực tế của đoạn đó.
