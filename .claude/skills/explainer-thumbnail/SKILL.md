---
name: explainer-thumbnail
description: Tạo thumbnail rõ ràng, gây tò mò cao cho một video explainer đã có. Dùng bản sắc premium editorial cutout và vẽ tay (hand-drawn) của dự án.
argument-hint: "<job-slug> [youtube|shorts|social]"
---

# Explainer Thumbnail

Tạo artwork thumbnail cho một video job đã có. Giữ quy trình ngắn gọn và hoàn thành trong một lượt chạy.

## Đầu vào

`$ARGUMENTS` = slug/đường dẫn của một job đã có và nền tảng (platform) tùy chọn.

Ví dụ:
- `/explainer-thumbnail vi-sao-gia-vang-tang`
- `/explainer-thumbnail thue-my-anh-huong-viet-nam youtube`
- `/explainer-thumbnail vi-sao-gia-vang-tang shorts`

Nếu không có nền tảng, dùng `youtube` (video dài 16:9). Không được hỏi những chi tiết có thể đọc được từ job.

## Chỉ đọc những gì cần thiết

Đọc:
1. `CLAUDE.md`
2. `config/thumbnail-profile.json`
3. `docs/style-bible.md`
4. `references/thumbnail-research.md` và `references/thumbnail-design-rules.md` của skill này
5. `01-brief.md` của job được chọn, tiêu đề cuối cùng nếu có, `script/voiceover.txt`, `storyboard/video.json`, và `research/source-ledger.csv` nếu có.

Không được đọc toàn bộ dự án hoặc tạo lại video.

## Quy trình một lượt

1. Xác định job. Nếu slug hơi khác, tìm thư mục job khớp gần nhất. Nếu không có job nào đã hoàn thành/dùng được, hãy dừng lại và nêu chính xác đầu vào nào đang thiếu.
2. Xác định lời hứa mạnh nhất duy nhất của video: sự thật gây bất ngờ, xung đột, hệ quả, quy mô, hoặc câu hỏi chưa có lời giải. Không được đưa ra nhận định mà video không hỗ trợ.
3. Tạo ba concept thực sự khác nhau, không phải các biến thể màu nhỏ:
   - **A — Subject / Stakes (Đối tượng / Hệ lụy):** đối tượng thật dễ nhận diện hoặc vật thể chính + hệ quả.
   - **B — Scale / Contrast (Quy mô / Tương phản):** một con số ấn tượng, chênh lệch kích thước, trước/sau hoặc các lực đối lập.
   - **C — Map / Evidence / Metaphor (Bản đồ / Bằng chứng / Ẩn dụ):** bản đồ, vật thể, ẩn dụ hình ảnh hoặc bằng chứng giải thích vấn đề chỉ trong một cái nhìn.
4. Với mỗi concept, xác định: ý tưởng một câu, đối tượng hero, tối đa hai yếu tố phụ trợ, chữ overlay 2–5 từ (hoặc không có chữ), bảng màu, bố cục, yêu cầu về nguồn thực tế và lý do nó phù hợp với video.
5. Chọn concept mạnh nhất cho thumbnail chính. Giữ hai concept còn lại làm phương án thay thế khi có provider ảnh khả dụng.
6. Tạo artwork. Ưu tiên ảnh tư liệu thật, đã được xác nhận quyền sử dụng cho người/sự kiện/địa điểm có thật; dùng minh họa editorial được tạo ra cho khái niệm trừu tượng; dùng SVG/vector tự tạo cho bản đồ, mũi tên và sơ đồ đơn giản. Tuyệt đối không làm giả ảnh tư liệu, logo, trích dẫn, số liệu, lá cờ hoặc bằng chứng.
7. Không được yêu cầu mô hình tạo ảnh render chữ quan trọng. Tạo/lấy artwork hình ảnh trước, sau đó thêm typography thành một layer riêng có thể chỉnh sửa bằng SVG/HTML hoặc công cụ đồ họa. Kiểm tra dấu tiếng Việt thủ công.
8. Dùng bản sắc hình ảnh của dự án, nhưng đơn giản hóa cho kích thước thumbnail: một điểm nhấn, silhouette rõ ràng, tương phản sáng tối mạnh, nét vẽ tay tiết chế và không dùng bố cục slide/card.
9. Xuất kích thước theo nền tảng từ `config/thumbnail-profile.json`. Tạo một bản preview cỡ nhỏ và kiểm tra độ dễ đọc ở kích thước di động.
10. Lưu các file và một báo cáo review ngắn. Không được khẳng định một ảnh đã được tạo nếu provider ảnh không khả dụng. Trong trường hợp đó, lưu concept/asset brief và các prompt chính xác, đồng thời đánh dấu rõ ràng việc render ảnh đang bị chặn.

## Đầu ra

Lưu trong `jobs/<slug>/thumbnail/`:
- `thumbnail-brief.md` — lời hứa và các ràng buộc thiết kế.
- `concepts.md` — các concept A/B/C và hướng được chọn.
- `thumbnail-a.png`, `thumbnail-b.png`, `thumbnail-c.png` — khi render được tất cả các biến thể.
- `thumbnail-final.png` — bản master được chọn, khi đã render.
- `thumbnail-final.jpg` — bản nén để tải lên, khi đã render.
- `thumbnail-preview-small.jpg` — bản preview cỡ nhỏ để kiểm tra độ dễ đọc.
- `thumbnail-review.md` — QA về tính thực tế, bố cục và kỹ thuật.
- `thumbnail-metadata.json` — nền tảng, kích thước, chữ, nguồn/provider và đường dẫn đầu ra.

Nếu chỉ render được một hoặc hai biến thể, chỉ xuất những file thật đó và giải thích lý do. Tuyệt đối không tạo ảnh rỗng hoặc ảnh giữ chỗ rồi gắn nhãn là bản cuối.

## Quy tắc cứng

- Thumbnail và tiêu đề video phải bổ trợ cho nhau; không được lặp lại toàn bộ tiêu đề.
- Một ý tưởng hình ảnh chính. Thường là một đối tượng hero và không quá hai yếu tố phụ trợ.
- Mục tiêu chữ overlay: 2–5 từ ngắn. Không có chữ cũng chấp nhận được khi hình ảnh truyền đạt rõ ràng.
- Không được dùng biểu cảm ngạc nhiên/sợ hãi giả tạo, trước/sau gây hiểu lầm, số liệu bịa đặt hoặc khuôn mặt bị đặt ngoài ngữ cảnh.
- Không được dùng nhãn quá nhỏ, đoạn văn, nhiều card, biểu đồ dày đặc hoặc lưới icon chung chung.
- Không được sao chép chính xác thumbnail của creator khác. Học nguyên tắc hình ảnh và tạo một bố cục nguyên bản.
- Tôn trọng sự phân tách giữa ảnh tư liệu/minh họa của dự án và ghi lại thông tin nguồn/cách sử dụng.
- Báo cáo những gì thực sự đã được tạo. Một tài liệu concept không phải là một thumbnail đã render.

## Báo cáo cuối cùng

Giữ câu trả lời cuối cùng ngắn gọn: concept được chọn, các biến thể có sẵn, đường dẫn file thực tế, kích thước theo nền tảng và mọi trở ngại. Không được khẳng định về hiệu quả hoặc dự đoán khả năng viral.
