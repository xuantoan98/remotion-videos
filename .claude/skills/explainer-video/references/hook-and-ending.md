# Hook và phần kết — quy tắc bắt buộc

> Áp dụng cho định dạng `youtube-long`. Reels (`facebook-reels`) dùng `facebook-reels.md`.

Hai phần quyết định người xem có ở lại và có nhớ video hay không. Viết chúng **trước** các chương giữa, sau khi đã có source ledger, và điền vào `01-brief.md` (mục "Hook & phần kết") trước khi dựng storyboard.

## 1. Chuẩn bị từ nghiên cứu

Trước khi viết, chọn từ source ledger:
- **Câu hỏi trọng tâm** — một câu hỏi mà cả video trả lời (ví dụ: "Vì sao hãng điện thoại lớn nhất thế giới phải bán mình chỉ 6 năm sau đỉnh cao?").
- **Lời giải thích phổ biến (nếu có)** — điều đa số người xem đang tin, để video lật lại.
- **Sự thật mạnh nhất** — con số/tương phản/hệ quả gây bất ngờ nhất đã xác minh (ghi source ID). Đây là chất liệu cho 5 giây đầu; **không được giấu nó tới giữa hoặc cuối video**.
- **Câu trả lời ngắn** — một câu trả lời câu hỏi trọng tâm, dùng lại ở phần kết.

## 2. Hook — tối đa 30 giây, 2–4 cảnh `hook`

| Nhịp | Thời điểm | Nội dung | Ví dụ (Nokia) |
|---|---|---|---|
| Cú sốc | 0–5 s | Sự thật mạnh nhất dưới dạng **tương phản, hệ quả hoặc nghịch lý** — không mở bằng một con số trung tính hay bối cảnh lịch sử | "Năm 2000 đáng hơn 300 tỉ euro… 13 năm sau mảng điện thoại bán 5,44 tỉ — chưa bằng 2%." |
| Lật niềm tin | ~5–12 s | Nêu lời giải thích phổ biến, gợi rằng nó chưa đủ | "Nhiều người nghĩ iPhone đã giết Nokia." |
| Bí ẩn cụ thể | ~12–20 s | Hé lộ **một manh mối thật** (có nguồn) của câu trả lời, không nói chung chung "phức tạp hơn nhiều" | "76 người trong cuộc kể về một nỗi sợ khiến tin xấu không lên tới lãnh đạo." |
| Lời hứa | ≤ 30 s | Người xem sẽ hiểu được gì (2–3 điều, khớp với các chương) | "Bạn sẽ thấy Nokia thắng ra sao, iPhone đổi luật chơi thế nào, và căn bệnh bên trong." |

Không được:
- Mở bằng "Năm X, …" kèm một số liệu không có xung đột.
- Kéo hook quá 30 giây hoặc vào chương 1 mà chưa có lời hứa.
- Dùng câu hỏi tu từ rỗng ("Bạn có bao giờ tự hỏi…?") thay cho sự thật cụ thể.
- Lặp nguyên con số hook ở một cảnh sau mà không thêm ý mới.
- Câu cú sốc phải đúng nguồn; nếu so sánh hai con số khác loại (ví dụ vốn hóa cả công ty với giá bán một mảng), nói rõ điều đó.

Hình ảnh hook: hero visual xuất hiện trong 1 giây đầu, chuyển động ngay (counter, pop-in, draw-on); cảnh lật niềm tin dùng một bố cục **sẽ được lặp lại ở phần kết**.

## 3. Phần kết — 20–40 giây, cảnh cuối là `outro` dài 5–10 giây

Sau các cảnh `recap` (bài học/tóm tắt), phần kết gồm đủ 4 nhịp:

| Nhịp | Template | Nội dung |
|---|---|---|
| Trả lời | `recap` hoặc `outro` | Quay lại **đúng câu hỏi/niềm tin ở hook** và trả lời bằng câu trả lời ngắn. Lặp lại bố cục hình của cảnh lật niềm tin rồi sửa nó (gạch đi, viết tay câu đúng). |
| Ẩn dụ cuối | `outro` | Một hình ảnh đúc kết cả câu chuyện (dùng lại asset đã có). Không đưa sự thật mới. |
| Liên hệ người xem | `outro` | Một câu hỏi để người xem tự áp dụng/bình luận, liên quan trực tiếp tới bài học. |
| Chào kết kênh | `outro` (cảnh cuối) | Lời chào ngắn, tiết chế: mời theo dõi kênh. Không hứa nội dung chưa có, không dùng tên kênh nếu brief chưa có. |

Không được:
- Kết bằng một câu đúc kết 2–4 giây rồi cắt.
- Để câu hỏi ở hook không được nhắc lại.
- Thêm số liệu/nguồn mới trong phần kết.

## 4. Tự kiểm trước khi chạy TTS

- [ ] 5 giây đầu có tương phản/hệ quả/nghịch lý dựa trên sự thật mạnh nhất (có source ID).
- [ ] Hook ≤ 30 giây và có lời hứa.
- [ ] Phần kết trả lời đúng câu hỏi ở hook và lặp lại hình ảnh của hook.
- [ ] Có câu hỏi cho người xem và lời chào kết kênh.
- [ ] Cảnh `outro` cuối dài 5–10 giây.
- [ ] `node scripts/validate-storyboard.mjs` không còn lỗi/cảnh báo về hook/outro.
