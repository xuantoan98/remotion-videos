# Định dạng `facebook-reels` — kênh tâm lý & hành vi

Áp dụng khi người dùng muốn video cho kênh Facebook, Reels, video dọc 9:16 hoặc kênh tâm lý/hành vi. Nguồn gốc: `docs/facebook-reels-content-rule.md` (đọc file này trước khi làm video Reels). Thông số máy đọc được ở `config/channel-profile.json → formats.facebook-reels`. Mặc định của dự án vẫn là `youtube-long`. Với Reels, file này **thay** `hook-and-ending.md`.

## 1. Chọn chủ đề — trước khi tạo job

- Chủ đề phải thuộc đúng **một** series trong ba series sau:
  - `tam-ly-hanh-vi`: tâm lý, cảm xúc và hành vi con người (≈50% số video).
  - `cong-viec-tien-bac-thoi-quen`: công việc, tiền bạc và thói quen (≈30%).
  - `hien-tuong-xa-hoi`: hiện tượng xã hội thú vị (≈20%).
- Nếu chủ đề nằm ngoài ba nhóm này, đề xuất một góc nhìn thuộc kênh. Không tự mở rộng concept.
- Đối tượng: người Việt 20–35 tuổi, chủ yếu là người đi làm. Ví dụ phải gần gũi với họ: văn phòng, lương, sếp, deadline, mạng xã hội, gia đình, bạn bè.
- Chạy `node scripts/list-topics.mjs --format facebook-reels`. Không lặp lại chủ đề, góc khai thác hay thông điệp chính của video đã làm. Khi trùng, đổi góc nhìn hoặc đổi chủ đề.
- Tạo job: `node scripts/create-job.mjs "<topic>" --format facebook-reels`. Job được tạo với khung 1080×1920 và `captions: true`.
- Điền mục "Facebook Reels" trong `01-brief.md` trước khi viết kịch bản: series, hook, nội dung cốt lõi, thông điệp, kiểm tra không trùng.

## 2. Kịch bản — 45–90 giây, bốn nhịp bắt buộc

Tốc độ đọc của VieNeu khoảng 260 âm tiết/phút, nên 45–90 giây tương đương khoảng **190–390 âm tiết**. Viết khoảng 250–330 âm tiết để còn khoảng nghỉ giữa các cảnh.

| Nhịp (`scene.beat`) | Thời lượng | Nội dung | `template` gợi ý |
|---|---|---|---|
| `hook` | 0–2 giây, **1 cảnh** | Một câu hỏi hoặc tình huống gây tò mò, tối đa khoảng 10 âm tiết. Hình vẽ bắt đầu ngay từ giây 0. | `hook` |
| `story` | 10–25 giây | Một tình huống đời thường mà người xem nhận ra chính mình ("Bạn…"). Không dẫn số liệu. | `chapter`, `photo-callout` |
| `explanation` | 20–45 giây | Giải thích cơ chế bằng hình vẽ, kèm dẫn chứng đã kiểm chứng (nghiên cứu, khái niệm tâm lý có nguồn). | `cause-effect`, `comparison`, `stat`, `quote` |
| `takeaway` | 8–16 giây | Một góc nhìn hoặc thông điệp đáng nhớ, rồi **câu hỏi mở + lời mời bình luận** ở cảnh cuối (xem "Câu kết" bên dưới). Không xin like. Không đưa dữ kiện mới. | `recap`, `outro` |

- Mỗi cảnh có `beat`. Thứ tự luôn là hook → story → explanation → takeaway, mỗi nhịp có thể gồm nhiều cảnh trừ hook.
- Khoa học, tâm lý và tài chính: mọi nhận định phải có nguồn trong `research/source-ledger.csv`. Không tự tạo số liệu, nghiên cứu hay kết luận. Khi chỉ có bằng chứng yếu, nói rõ mức độ chắc chắn ("một số nghiên cứu cho thấy…").
- Mỗi cảnh là một ý, khoảng 3–10 giây. Video thường có 6–12 cảnh.

### Câu kết — câu hỏi mở + lời mời bình luận (bắt buộc)

Cảnh cuối không dừng ở câu hỏi. Sau câu hỏi luôn có một lời mời để người xem trải lòng ở phần bình luận:

> "Bạn thường so sánh mình với ai? Hãy để lại bình luận phía dưới nhé!"

- **Câu hỏi:** một câu, gọi "bạn", hỏi về trải nghiệm riêng liên quan trực tiếp tới chủ đề. Người xem phải trả lời được bằng một chuyện của chính họ, không chỉ "có/không". Giọng tò mò, không phán xét.
- **Lời mời:** một câu ngắn (khoảng 6–12 âm tiết), giọng gần gũi, có tiếng đệm như "nhé", nói rõ là để lại bình luận. Đổi cách nói giữa các video cho khỏi máy móc, ví dụ "Kể mình nghe ở phần bình luận nhé!", "Chia sẻ câu chuyện của bạn ở bên dưới nhé!".
- **Không** xin like/share/theo dõi, không ép hay câu tương tác ("comment 1 nếu…"), không đòi kể chuyện quá riêng tư.
- **Cả tiếng lẫn hình:** lời mời nằm trong `scene.narration`, đồng thời hiện trên màn hình đúng lúc được đọc: câu hỏi, chữ mời ngắn (ví dụ "Bình luận nhé!") và một hình gợi ý như bong bóng bình luận hoặc mũi tên chỉ xuống. Giữ trong vùng an toàn, trên dải phụ đề.

## 3. Bố cục khung dọc 1080×1920

- Toạ độ layer tính theo khung 1080×1920.
- Vùng an toàn (validator cảnh báo khi chữ lấn vào):
  - Trên cùng `< 220px`: thanh tên trang và nút của Facebook.
  - Dải phụ đề `1360–1560px` và vùng dưới cùng `> 1560px`: phụ đề, caption bài đăng, thanh tương tác.
  - Mép phải `> 960px` ở nửa dưới: cột nút like, bình luận, chia sẻ.
- Hero visual đặt ở khoảng y 300–1300, ngang khoảng 90–990. Bố cục xếp theo chiều dọc: chữ chính ở trên, hình ở giữa, không chia hai cột chật.
- Engine tự phóng to chữ trên khung dọc: `handwritten` ×1.6, `body`/`label` ×1.4, `subhead` ×1.3, `headline` ×1.2. Chừa hộp chữ đủ rộng và cao cho kích thước đó.
- Phụ đề do engine tạo tự động từ `scene.narration` khi `project.captions` là `true`. Không vẽ phụ đề bằng text layer.
  - Thời điểm của từng đoạn phụ đề được ước lượng theo số từ, vì TTS không trả mốc thời gian từng từ.
  - Viết narration có dấu phẩy và dấu chấm ở chỗ ngắt tự nhiên để phụ đề tách đúng cụm.
- Giữ cùng bản sắc với kênh: nền trắng, nét vẽ tay (`roughen-svg`), nhân vật Open Peeps (`make-peep`), palette và font của dự án. Mọi Reel phải trông như cùng một kênh.

## 4. Nhạc nền

- **Tùy chọn, mặc định tắt.** Chỉ thêm khi người dùng cho phép nhạc nền trong prompt. Khi đó dùng track của kênh cho Reels (`config/channel-profile.json → music.default_track_by_format.facebook-reels`) bằng `node scripts/set-music.mjs <slug>` sau khi đã có giọng đọc, hoặc track người dùng chỉ định. Engine tự hạ nhạc dưới giọng đọc.
- Chỉ dùng track CC0/public domain đã đăng ký trong `public/music/library.json`; không thêm nhạc từ thư viện của Facebook vào file render (nếu muốn dùng nhạc Meta, ghép trong app khi đăng và bỏ `project.music`).

## 5. Kiểm tra và phát hành

`validate-storyboard.mjs` với `project.format = facebook-reels`:

- **Lỗi** khi:
  - khung hình khác 1080×1920;
  - thiếu `captions: true`;
  - một cảnh thiếu `beat`;
  - thiếu một trong bốn nhịp, hoặc các nhịp sai thứ tự;
  - cảnh đầu không phải `hook`, hoặc cảnh cuối không phải `takeaway`.
- **Cảnh báo** khi:
  - hook dài hơn khoảng 2,5 giây, hoặc hình đầu tiên xuất hiện muộn;
  - tổng thời lượng nằm ngoài 45–90 giây;
  - chữ nằm trong vùng UI;
  - phần takeaway trích nguồn;
  - phần explanation không có nguồn.

Sửa hết cảnh báo về cấu trúc và thời lượng trước khi tạo giọng đọc. Sau đó chạy giọng đọc và render như luồng thường. Báo cáo cho người dùng gồm: series, hook và thông điệp, để họ ghi vào lịch đăng (4 video mỗi tuần).
