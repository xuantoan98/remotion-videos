# Nhật ký thay đổi

## Chưa phát hành — Nhạc nền CC0

- Engine: thêm `project.music` và `Music.tsx`. Nhạc phát lặp suốt video, fade in và fade out, tự hạ dưới giọng đọc theo đúng khung thời gian giọng của từng cảnh rồi lên lại ở khoảng nghỉ. Job cũ không có `music` nên render như trước.
- Thêm `public/music/library.json`, là sổ đăng ký track kèm nguồn và giấy phép. `validate-storyboard` chỉ chấp nhận track CC0 hoặc public domain đã đăng ký và có ghi đủ nguồn.
- Thêm `scripts/set-music.mjs` để gắn track vào job. Nhạc nền là tùy chọn, mặc định tắt; chỉ gắn khi người dùng cho phép trong prompt. Track dùng cho Reels là "A cup of tea" của TAD (CC0, OpenGameArt), cấu hình tại `channel-profile → music.default_track_by_format`.
- Thư viện có 3 track CC0 của TAD: A cup of tea, Cat caffe, Florist.
- Thêm tài liệu `docs/music-library.md`. Skill `explainer-video`, `facebook-reels.md` và CLAUDE.md cập nhật theo.

## Chưa phát hành — Định dạng Facebook Reels

- Thêm định dạng `facebook-reels` theo `docs/facebook-reels-content-rule.md`:
  - khung 1080×1920 (9:16), 45–90 giây, phụ đề bắt buộc;
  - bốn nhịp hook → story → explanation → takeaway;
  - ba series nội dung.
  Thông số nằm ở `config/channel-profile.json → formats`. Mặc định vẫn là `youtube-long`.
- Engine:
  - `project.width`/`height` nhận 1920×1080 hoặc 1080×1920;
  - thêm `project.format`, `project.captions` và `scene.beat`;
  - thêm `Captions.tsx`, tạo phụ đề tự động từ `scene.narration` (tách theo dấu câu, tối đa 8 từ, cân bằng hai dòng, thời gian ước lượng theo số từ);
  - trên khung dọc, chữ nhỏ được phóng to để đọc được trên điện thoại.
  Video 16:9 cũ render không đổi.
- `create-job.mjs --format facebook-reels`: tạo storyboard dọc và mục brief Reels.
- `scripts/list-topics.mjs`: liệt kê series, hook và thông điệp của các job đã làm để tránh trùng chủ đề.
- `validate-storyboard.mjs` kiểm tra theo định dạng:
  - Reels: kích thước, phụ đề, thứ tự nhịp, hook ≤ 2,5 s, tổng 45–90 s, vùng an toàn UI, nguồn ở phần giải thích;
  - kiểm tra hook/phần kết dài vẫn áp dụng cho `youtube-long`.
- Skill `explainer-video`, CLAUDE.md và schema storyboard cập nhật theo.

## Chưa phát hành — Vẽ tay miễn phí + font tiếng Việt đóng gói sẵn

- Engine: áp font chính **Noto Sans** (variable, OFL) làm font gốc của composition. Trước đây engine không khai báo font chính nên chữ rơi về font mặc định có chân trên máy không có Arial.
- Engine: thay font viết tay Kalam (thiếu 51/58 ký tự tiếng Việt có dấu) bằng **Sriracha** (SIL OFL 1.1), đóng gói tại `public/fonts/` và nạp qua `engine/src/fonts.ts` với `delayRender`, nên render không phụ thuộc font cài trên máy. `handwritten` dùng weight 400 để tránh in đậm giả.
- Quy trình kịch bản: thêm `.claude/skills/explainer-video/references/hook-and-ending.md` (hook ≤ 30 s mở bằng sự thật mạnh nhất + lời hứa; phần kết trả lời câu hỏi ở hook, câu hỏi cho người xem, chào kết kênh). Skill `explainer-video`, CLAUDE.md, scene library, quality gates và brief mẫu cập nhật theo.
- `validate-storyboard.mjs` (video ≥ 5 cảnh): lỗi nếu cảnh đầu không phải `hook` hoặc cảnh cuối không phải `outro`; cảnh báo khi hook > 30 s, cảnh đầu mở bằng năm mà không có xung đột, outro cuối ngắn hơn khuyến nghị, phần kết < 15 s, thiếu câu hỏi cho người xem, thiếu lời chào kết kênh, hoặc phần kết trích nguồn mới.
- Thêm `scripts/roughen-svg.mjs` (svg2roughjs/Rough.js): biến SVG minh họa thành nét vẽ tay + gạch bóng kiểu bút dạ.
- Thêm `scripts/make-peep.mjs` (@dicebear/open-peeps, artwork CC0): nhân vật vẽ tay cho người không định danh, màu áo theo palette của kênh.
- Skill `explainer-visual-art`/`explainer-thumbnail`, style bible và hướng dẫn manifest cập nhật theo bộ công cụ vẽ tay; dự án không dùng API tạo ảnh trả phí.

## v0.5.1 — Sản xuất một lượt được đơn giản hóa

- Rút gọn đầu vào của người dùng thành chủ đề + phong cách hình ảnh tùy chọn.
- Thay đổi `explainer-video` để chạy nghiên cứu, kịch bản, asset hình ảnh, kiểm tra (validation) và render trong một lượt.
- Loại bỏ yêu cầu phải có prompt riêng từ người dùng cho các bước plan/produce/review của Visual Art.
- Thay đổi cổng kiểm tra asset mặc định: file bị thiếu/không an toàn và asset bị cấm rõ ràng sẽ bị chặn; metadata chưa đầy đủ và review đang chờ chỉ là cảnh báo đối với preview.
- Thêm kiểm định asset nghiêm ngặt tùy chọn (`validate-assets --strict` / `render-video --strict-assets`).
- Đặt render hình ảnh không tiếng làm mặc định khi không có file voiceover; TTS không thay đổi.
- Bắt buộc: tuyệt đối không thêm đường dẫn ảnh vào storyboard trước khi file thực tế tồn tại.
- Rút gọn hướng dẫn thử nghiệm (pilot) còn ba scene và ba lệnh.

## v0.5.0

- Thêm skill sản xuất Visual Art, prompt playbook, cổng kiểm tra asset manifest và bài thử nghiệm hình ảnh (visual pilot test).
- Tích hợp việc lập kế hoạch, sản xuất và review hình ảnh với skill video.


## v0.5.2 — Skill Explainer Thumbnail

- Thêm skill tùy chọn `explainer-thumbnail` để tạo hình ảnh xuất bản video.
- Thêm các benchmark nghiên cứu từ các kênh explainer về kinh tế, địa chính trị và tài liệu.
- Thêm ba hướng concept, quy tắc thiết kế thumbnail, template brief/review và profile xuất theo nền tảng.
- Thêm hướng dẫn dự án tùy chọn; render video thông thường không tự động tạo thumbnail.
- TTS và Remotion Core Engine giữ nguyên.

## 0.5.3 — Lời dẫn đồng bộ theo scene

- Thay đổi cách điều phối VieNeu từ một yêu cầu voiceover dài toàn bộ thành một đoạn WAV cho mỗi scene của storyboard.
- Lưu `audioDurationSec` và `audioPath` đo được trên từng scene.
- Remotion tính thời lượng scene từ đoạn audio đã đo, chèn một khoảng nghỉ ngắn 0.1 giây giữa các scene, và co giãn thời gian của layer theo thời lượng thực tế của đoạn.
- Thêm khả năng tạo tiếp (resumable) bằng hash của narration/config và một scene-audio manifest.
- Giữ hỗ trợ voiceover một track kiểu cũ (legacy) kèm cảnh báo lệch (drift) rõ ràng.
- Giữ nguyên mã nguồn Python VieNeu và skill thumbnail.
