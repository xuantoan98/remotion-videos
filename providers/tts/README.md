# Tích hợp TTS Provider

Kit này được kết nối với **ứng dụng web cục bộ VieNeu-TTS-v2** đi kèm thông qua HTTP API hiện có của nó. Mã nguồn gốc của ứng dụng được lưu trong `providers/vieneu/app/` và không bị quy trình video sửa đổi.

## Vì sao dùng HTTP API cục bộ?

- Phần triển khai TTS được tách biệt khỏi Remotion và Node.js.
- Giao diện VieNeu hiện có vẫn dùng được để kiểm thử thủ công.
- Ứng dụng đã cung cấp sẵn `GET /api/health`, `GET /api/voices` và `POST /api/synthesize`.
- Video kit chỉ gửi narration/cấu hình và tải về file WAV kết quả.
- Các dependency SDK/model Python vẫn nằm trong `.venv` riêng của ứng dụng TTS.

## Thiết lập lần đầu

Từ thư mục gốc của dự án:

```bash
bash scripts/install-vieneu-tts.sh
```

Khởi động dịch vụ cục bộ trong một terminal riêng:

```bash
bash scripts/start-vieneu-tts.sh
```

Dịch vụ mặc định bind vào `127.0.0.1:8787`. Hãy giữ nó ở cục bộ; không được để lộ máy chủ phát triển không có xác thực này ra Internet công cộng.

## Cấu hình

Chỉnh sửa `config/tts.json`:

- `mode`: `standard`, `turbo` hoặc `remote`.
- `emotion`: `natural` hoặc `storytelling`.
- `voiceId`: để trống để dùng giọng mặc định của VieNeu, hoặc đặt một ID được trả về bởi `node scripts/list-vieneu-voices.mjs`.
- `apiBase` và `modelName`: chỉ dùng trong chế độ `remote`.
- `clone.referenceAudio` và `clone.referenceText`: đầu vào tùy chọn cho nhân bản giọng zero-shot. Đặt đường dẫn file audio (tương đối theo dự án hoặc tuyệt đối) và bản transcript tương ứng.
- `timeoutMs`: thời gian chờ tối đa cho một yêu cầu tổng hợp giọng nói.

Ứng dụng cục bộ đi kèm không yêu cầu API key. Chế độ remote có thể yêu cầu máy chủ VieNeu được host riêng đang chạy.

## Tạo audio đồng bộ cho một job video

Storyboard là nguồn chuẩn (source of truth). Mỗi `scenes[].narration` phải chứa chính xác văn bản được đọc cho scene đó. Giữ mỗi scene ở một nhịp ý nghĩa ngắn (thông thường một hoặc hai câu, khoảng 5–15 giây).

Khi dịch vụ VieNeu cục bộ đã chạy, thực thi:

```bash
node scripts/generate-voiceover.mjs <slug>
```

Script gửi một yêu cầu tổng hợp cho mỗi scene và lưu các đoạn WAV vào `jobs/<slug>/audio/scenes/SC01.wav`, `SC02.wav`, v.v. Nó đo thời lượng thực tế của từng file WAV, lưu `audioPath` và `audioDurationSec` vào từng scene của storyboard, và ghi `audio/scene-audio-manifest.json`. Nó cũng xuất chính xác văn bản đã được tổng hợp ra `script/voiceover-segmented.txt` mà không ghi đè kịch bản gốc. Các đoạn đã hoàn tất sẽ được tái sử dụng khi chạy lại nếu narration và cài đặt TTS không thay đổi. Vì vậy, một lần chạy thất bại có thể tiếp tục mà không phải tạo lại các scene đã hoàn tất. Dùng `--force` để tạo lại tất cả các đoạn.

Sau đó render:

```bash
node scripts/render-video.mjs <slug>
```

Remotion dùng thời lượng WAV đo được của từng scene làm timeline cho scene đó. Các giá trị start/duration của layer hình ảnh được co giãn theo tỷ lệ từ thời lượng scene đã lên kế hoạch sang thời lượng narration đo được, giúp ngăn sai lệch thời gian tích lũy qua các scene. Một khoảng trống ngắn 0.1 giây được chèn giữa các đoạn.

Các track dài toàn bộ kiểu cũ `audio/voiceover.wav` hoặc `.mp3` vẫn được hỗ trợ để tương thích ngược, nhưng ranh giới scene vẫn chỉ là ước lượng và có thể bị lệch. Hãy tạo lại dưới dạng các đoạn theo từng scene để có output đồng bộ.

## Preset giọng

```bash
node scripts/list-vieneu-voices.mjs
```

Lệnh này truy vấn endpoint `/api/voices` hiện có của ứng dụng. Nó không tự bịa ra hoặc hardcode các voice ID.

## Ranh giới tích hợp

Ứng dụng Python VieNeu đi kèm và HTTP API được giữ nguyên. Adapter Node.js giờ gửi một yêu cầu cho mỗi scene. Remotion engine đặt mỗi file WAV được tạo vào đúng sequence của scene tương ứng.
