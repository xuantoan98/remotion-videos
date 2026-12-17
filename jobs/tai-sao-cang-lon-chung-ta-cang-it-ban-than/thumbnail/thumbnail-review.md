# Thumbnail review

**Tính thực tế**
- Không có số liệu, trích dẫn, logo hay ảnh tư liệu.
- Nhân vật là Open Peeps (CC0) không định danh.
- Câu hỏi "Gọi ai bây giờ?" là tình huống của chính video, không phải nhận định cần nguồn.
- Biểu cảm lo lắng khớp với hook, không cường điệu thành sợ hãi.

**Bố cục**
- Một hero (người và điện thoại), chữ 4 từ, một gạch chân vẽ tay.
- Toàn bộ chữ và hình nằm trong khung vuông ở giữa (y 840–3000), vì trình tải lên của Facebook cắt ảnh bìa gần như vuông. Bản đầu đặt chữ quá cao nên bị cắt và bị nhãn "Ảnh bìa" che; bản này đã sửa.
- Bản `thumbnail-preview-small.jpg` (180×320) vẫn đọc rõ chữ và khuôn mặt.

**Kỹ thuật**
- PNG 2160×3840. JPG chất lượng 90, khoảng 0,5 MB.
- Chữ là layer HTML riêng; dấu tiếng Việt đã kiểm bằng mắt.
- Render bằng headless Chrome từ `build/build-thumbnails.mjs`.

**Cần kiểm trước khi đăng**
- Thông số ảnh bìa Reel và cách Facebook cắt ảnh có thể thay đổi; xem lại trong trình đăng.
- Ảnh bìa này chưa được thử trên Facebook thật.
