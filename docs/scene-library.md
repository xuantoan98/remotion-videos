# Scene Library — Content Template Editorial + Visual Recipe

`config/template-registry.json` là nguồn dữ liệu chuẩn (source of truth). Hệ thống chủ ý tách biệt **scene giải thích điều gì** với **scene được bố cục và tạo animation bằng hình ảnh như thế nào**.

## 1. Content template

Một content template gắn nhãn mục đích biên tập. Nó không render một bố cục slide cố định.

| Template ID | Dùng cho | Cách xử lý hình ảnh điển hình |
|---|---|---|
| `hook` | Cú sốc từ sự thật mạnh nhất (0–5 s), lật niềm tin phổ biến, manh mối cụ thể, lời hứa; tổng ≤ 30 s, là cảnh đầu tiên | Hero visual xuất hiện ngay trong giây đầu với counter/pop-in/draw-on; bố cục lật niềm tin sẽ được lặp lại ở phần kết |
| `chapter` | Giới thiệu một phần mới của câu chuyện | Một biểu tượng/đối tượng được vẽ hoặc hiện ra; nhãn chương xuất hiện dưới dạng chú thích ngắn |
| `photo-callout` | Giải thích một người, tổ chức, đồ vật hoặc sự kiện | Ảnh cutout cùng vòng tròn, mũi tên vẽ tay và một hoặc hai ghi chú |
| `timeline` | Trình tự thời gian | Một đường được vẽ; các layer ngày tháng và sự kiện xuất hiện theo thứ tự |
| `stat` | Một con số đã được xác minh | Số đếm tăng dần, gạch chân/vòng tròn được vẽ, sau đó là đơn vị và bối cảnh nguồn |
| `comparison` | Hai trường hợp, giai đoạn hoặc kết quả | Các chủ thể hình ảnh độc lập lần lượt xuất hiện; một đường phân cách hoặc các dấu vẽ tay kết nối chúng |
| `cause-effect` | Một cơ chế hoặc chuỗi nhân quả | Các đối tượng và nút được dựng theo thứ tự và nối với nhau bằng mũi tên được vẽ |
| `quote` | Một phát ngôn ngắn có nguồn | Cụm từ viết tay ngắn hoặc hiện chữ dần dần, kèm ảnh chân dung/tài liệu cutout nếu hữu ích |
| `recap` | Tổng hợp các ý quan trọng | Ba hoặc bốn biểu tượng/đối tượng hình ảnh lần lượt hiện ra, mỗi cái có một nhãn ngắn |
| `outro` | Trả lời câu hỏi ở hook, ẩn dụ cuối, câu hỏi cho người xem, chào kết kênh; là cảnh cuối, dài 5–10 s | Lặp lại bố cục hình của hook rồi sửa nó; một ẩn dụ hình ảnh cuối cùng; lời chào kết kênh tiết chế |

## 2. Visual recipe

Một recipe định hướng việc chọn layer và trình tự. Nó không phải là một JSX component mới và không cho phép tự tạo ra style mới.

| Visual recipe | Người xem thấy gì | Action cốt lõi |
|---|---|---|
| `whiteboard-draw` | Sơ đồ, biểu tượng hoặc khái niệm được vẽ trên canvas editorial sạch | `draw-on`, `handwrite`, `pop-in` |
| `handwrite` | Chú thích ngắn hiện ra như được viết tay | `handwrite`, `draw-on` |
| `cutout-reveal` | Ảnh/minh họa cutout nền trong suốt xuất hiện mà không có card | `pop-in`, `slide-in`, `draw-on` |
| `collage-build` | Nhiều asset độc lập dựng nên một collage hình ảnh | `pop-in`, `slide-in`, `draw-on`, `handwrite` |
| `timeline-draw` | Đường timeline, sau đó hiện dần ngày tháng/sự kiện | `draw-on`, `handwrite`, `pop-in` |
| `map-draw` | Bản đồ, lộ trình và vùng được làm nổi bật dựng dần dần | `draw-on`, `wipe-reveal`, `pop-in` |
| `process-build` | Một cơ chế được lắp ghép bằng đối tượng, mũi tên và ghi chú | `draw-on`, `pop-in`, `handwrite` |
| `comparison-build` | Hai chủ thể xuất hiện và được đối chiếu qua các dấu hình ảnh | `slide-in`, `draw-on`, `handwrite`, `pop-in` |
| `animated-stat` | Một con số đã xác minh đếm tăng dần và được nhấn mạnh bằng nét vẽ | `counter`, `draw-on`, `handwrite`, `pop-in` |
| `character-action` | Một nhân vật/đối tượng cutout thực hiện một chuyển động biểu cảm đơn giản | `pop-in`, `float`, `pulse`, `slide-in` |

## 3. Loại layer

- `image`: cutout PNG/WebP nền trong suốt hoặc SVG cục bộ. Có thời gian, cách căn khớp (fit) và action xuất hiện riêng.
- `text`: chữ ngắn dùng một `styleToken` đã đăng ký và một palette token. `handwrite` chỉ dành cho style token chữ viết tay.
- `path`: đường gấp khúc dạng SVG được mô tả bằng các điểm cục bộ. `draw-on` hiện dần nét vẽ và di chuyển bàn tay cầm bút chì dọc theo nó.
- `shape`: hình tròn, elip, hình chữ nhật hoặc đường thẳng có thể tái sử dụng. Dùng `draw-on` cho các dấu chú thích, không dùng cho các khung trang trí bao quanh mọi nội dung.

Mỗi layer khai báo `x`, `y`, `width`, `height`, `startSec`, `durationSec`, `zIndex` và một action đã được phê duyệt. Tọa độ dùng canvas cố định 1920×1080. Thời gian của layer tính tương đối từ lúc bắt đầu scene của nó.

## 4. Quy tắc bố cục

1. Dùng khoảng 3–8 layer có mục đích cho một scene điển hình; tuyệt đối không vượt quá 25.
2. Xếp so le các layer theo lời thuyết minh. Không được để mọi layer bắt đầu tại 0.
3. Ưu tiên cutout nền trong suốt không có viền, card hoặc tấm nền.
4. Vẽ các mối quan hệ bằng path: mũi tên, lộ trình, timeline, vòng tròn và gạch chân.
5. Giữ chữ trên màn hình ngắn gọn; voiceover giải thích chi tiết.
6. Với scene dài hơn năm giây, hướng tới ít nhất hai layer chuyển động được định thời độc lập.
7. Chỉ fade-in thì không phải là chuyển động editorial có ý nghĩa. Mọi scene phải có ít nhất một action có ý nghĩa như draw-on, handwrite, pop-in, slide-in, scale-in, wipe-reveal, float, pulse hoặc counter.
8. Giữ visual recipe nhất quán với mục đích, nhưng thay đổi asset và cách sắp xếp không gian để kể câu chuyện. Không được lặp đi lặp lại cùng một bố cục slide.
