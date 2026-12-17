# Quy tắc thiết kế Thumbnail

## Công thức cốt lõi

**Một lời hứa + một hero visual + một điểm căng thẳng/tương phản + chữ tối thiểu.**

Thumbnail là một bố cục ảnh bìa, không phải ảnh chụp màn hình từ video và cũng không phải một infographic thu nhỏ.

## Bố cục

- Chọn một đối tượng hero: người, sản phẩm, địa điểm, vật thể, bản đồ hoặc ẩn dụ hình ảnh.
- Thêm không quá hai yếu tố phụ trợ, trừ khi câu chuyện thật sự đòi hỏi một phép so sánh.
- Tạo sự tách biệt giữa tiền cảnh/hậu cảnh và một silhouette sạch sẽ.
- Chừa khoảng trống cho chữ; tránh đặt chữ đè lên khuôn mặt rối mắt hoặc bằng chứng quan trọng.
- Dùng bố cục bất đối xứng khi nó tăng cảm giác chuyển động/thu hút sự chú ý, nhưng vẫn giữ thứ bậc rõ ràng.
- Thiết kế ở kích thước đầy đủ, sau đó kiểm tra ở tỉ lệ 10–15% / chiều rộng khoảng 320px.

## Chữ

- Nhắm tới 2–5 từ bằng tiếng Việt hoặc tiếng Anh; càng ít thường càng mạnh.
- Chữ nên bổ sung một hook, không lặp lại tiêu đề video.
- Ưu tiên một nhận định, câu hỏi hoặc sự tương phản ngắn.
- Tuyệt đối không render chữ tiếng Việt cuối cùng bên trong một prompt tạo ảnh. Thêm typography sau đó bằng text/SVG có thể chỉnh sửa.
- Kiểm tra dấu tiếng Việt, ngắt dòng, độ tương phản và độ dễ đọc trên di động.

## Lựa chọn đối tượng

- Chỉ dùng một người thật dễ nhận diện khi điều đó đúng sự thật và liên quan đến câu chuyện.
- Không được bịa ra một người dẫn/persona của kênh. Nếu chưa có người dẫn chương trình chính thức, dùng một nhà lãnh đạo, người lao động, sản phẩm, vật thể hoặc bản đồ liên quan.
- Dùng biểu cảm khuôn mặt chân thực; không phóng đại cảm xúc một cách giả tạo.
- Ưu tiên một vật thể/ẩn dụ vật lý cho các chủ đề trừu tượng.

## Phong cách hình ảnh

- Duy trì bản sắc Premium Editorial Cutout + Hand-drawn của dự án.
- Thumbnail có thể kịch tính và đơn giản hơn các cảnh trong video, nhưng vẫn phải mang cảm giác thuộc cùng một kênh.
- Giữ một màu nhấn chủ đạo cộng với bảng màu đã thiết lập.
- Chỉ dùng viền cutout, đổ bóng tiết chế, mũi tên/vòng tròn/gạch chân vẽ tay khi mỗi yếu tố giúp giải thích ý tưởng.
- Tuyệt đối không dùng lưới icon chung chung, nhiều card, biểu đồ nhỏ xíu, nhãn dày đặc hoặc trang trí tùy tiện.

## Công cụ vẽ tay miễn phí

- Asset SVG của job đưa vào thumbnail đều qua `scripts/roughen-svg.mjs` (bản `-rough`).
- Mảng màu nền/hình khối: `roughjs` generator (tô đặc + gạch bóng mờ). Mũi tên, gạch chân, vòng khoanh: `perfect-freehand` (nét có đậm nhạt, đầu nét thon).
- Người không định danh: `scripts/make-peep.mjs` (Open Peeps, CC0).
- Ví dụ build hoàn chỉnh: `jobs/cai-chet-khong-ai-doan-truoc-cua-de-che-nokia/thumbnail/build/build-thumbnails.mjs`.
- Chi tiết: `.claude/skills/explainer-visual-art/references/hand-drawn-toolkit.md`.

## Ba hướng concept

A. **Subject / Stakes (Đối tượng / Hệ lụy):** người hoặc vật thể hero + hệ quả có thể nhìn thấy.
B. **Scale / Contrast (Quy mô / Tương phản):** con số, chênh lệch kích thước, trước/sau hoặc hai lực đối lập.
C. **Map / Evidence / Metaphor (Bản đồ / Bằng chứng / Ẩn dụ):** bản đồ, tuyến đường, một bằng chứng hoặc một ẩn dụ rõ ràng.

Ba hướng này phải khác nhau ở ý tưởng trung tâm, không chỉ đơn thuần ở màu sắc hoặc chữ.

## Xuất file kỹ thuật

- YouTube video dài: 3840 × 2160, 16:9, PNG/JPG.
- Ảnh bìa YouTube Shorts: 2160 × 3840, 9:16 khi được yêu cầu.
- Với bất kỳ nền tảng mạng xã hội nào khác, hãy kiểm tra thông số tải lên/hiển thị hiện hành trước khi xuất bản cuối. Không được giả định một khung cắt dùng được ở mọi nơi.
- Giữ các đối tượng và chữ quan trọng tránh xa mép ảnh và các lớp giao diện phủ lên.

## A/B testing

Nếu kênh/video đủ điều kiện, hãy chuẩn bị tối đa ba phương án thay thế khác nhau một cách có ý nghĩa. Tính năng Test & Compare gốc của YouTube chọn theo tỉ lệ thời gian xem (watch-time share), không chỉ theo CTR. Tính năng này hỗ trợ tối đa ba biến thể thumbnail/tiêu đề cho video dài đủ điều kiện; Shorts không đủ điều kiện dùng tính năng A/B test này (hãy kiểm tra điều kiện hiện hành của YouTube trước khi dựa vào nó).
