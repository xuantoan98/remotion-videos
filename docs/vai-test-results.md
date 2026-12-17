# Kết quả test tích hợp VAI-1.3

Ngày chạy: 2026-12-17 · Node v24.21.0 · branch `feat/vai-llm-integration` · lệnh `node scripts/test-llm.mjs`

**Kết quả: 43/43 pass với server giả lập, và đã chạy request thật tới VAI-1.3** (mục "Test với API thật" bên dưới).

## Đối chiếu với 7 test được yêu cầu

| # | Test yêu cầu | Trạng thái | Test trong `test-llm.mjs` |
|---|---|---|---|
| 1 | Kết nối API | ✅ API thật | Health check `GET /models` ok (350 ms), `VAI-1.3` có trong danh sách model; mock: thiếu env thì không gửi request, đúng header, khóa không bị ghi log |
| 2 | Viết lời dẫn tiếng Việt | ✅ API thật | Câu trả lời tiếng Việt tự nhiên; beat sheet Reels thật hợp lệ ngay lượt đầu (xem bên dưới) |
| 3 | Storyboard có cấu trúc | ✅ | Beat sheet hợp lệ ngay lượt đầu; lệnh CLI ghi `script/beat-sheet.json`; VAI bịa `sourceId` hoặc recipe lạ thì bị gửi lỗi lại và sửa ở vòng 1 |
| 4 | JSON không hợp lệ | ✅ | Trích JSON từ code fence hoặc văn xuôi; JSON vỡ được sửa ở vòng 1; sau 2 vòng vẫn sai thì báo `invalid_output` (đúng 3 request); body không phải JSON thì báo `invalid_response` |
| 5 | Timeout và fallback | ✅ | Timeout được retry rồi báo lỗi; timeout rồi thành công; 500/429 retry thành công ở lần 3; tối đa 2 retry (giới hạn này áp dụng cả khi config đặt cao hơn); 401/403/400 không retry; VAI sập, 401, thiếu cấu hình hoặc mất mạng thì fallback về Claude; CLI lỗi giữa chừng trả mã 2 và không ghi file |
| 6 | Chuyển provider | ✅ | Repo mặc định: mọi tác vụ là Claude, 0 request; bật và VAI khỏe thì tác vụ nội dung đi VAI; tác vụ Claude-only luôn là Claude; đổi một tác vụ trong config không cần sửa code |
| 7 | Hồi quy audio sync | ✅ | Không file bảo vệ nào khác `master`; chuyển storyboard → beat sheet rồi ngược lại trên 11 job thật vẫn giữ nguyên khoá cache audio (`scriptSha256`) của **190 đoạn audio thuộc 10 job**, cùng `audioPath`/`audioDurationSec`; `validate-storyboard` vẫn pass trên mọi job; narration của VAI được chuẩn hoá NFC |

Các test CLI khác: `--dry-run` điền đủ các chỗ trống trong prompt; `--from-file` có validate; từ chối ghi đè file; đánh dấu mã nguồn lạ trong văn bản phân tích; `visualBrief` cần beat sheet trước.

## Test với API thật (2026-12-17)

Endpoint: `https://viettelai.vn/model-as-a-service/v1/chat/completions`, model `VAI-1.3`, Bearer. Nguồn: trang model VAI 1.3 trên platform.viettelai.vn, tab "Tích hợp". Đầu vào: bản sao tạm của job `vi-sao-chung-ta-so-bi-danh-gia` (brief, research notes, ledger 3 nguồn), đã xoá sau khi test.

| Tác vụ | Kết quả | Thời gian | Token vào / ra | Vòng sửa |
|---|---|---|---|---|
| Câu hỏi ngắn | ok, tự giới thiệu là VAI-1.3 của Viettel AI | 1,1 s | 167 / 177 | – |
| `scriptWriting` (beat sheet Reels) | hợp lệ, 6 cảnh, đúng 4 nhịp, 3 `sourceIds` đều có trong ledger | 5,0 s | 3.135 / 946 | 0 |
| `contentAnalysis` | đủ 6 mục, chỉ dùng dữ kiện trong ledger, 0 mã nguồn lạ | 8,1 s | 2.087 / 1.559 | – |
| `visualBrief` | đủ 6 cảnh, đúng khung mẫu, recipe trong registry | 11,4 s | 1.974 / 1.955 | – |

Tổng khoảng 7.400 token vào và 4.600 token ra. Theo bảng giá trên trang (1.800 credits cho 1 triệu token vào, 3.550 cho 1 triệu token ra), cả lượt test tốn khoảng **30 credits** (tài khoản mới được tặng 60.000).

Nhận xét:
- Văn tiếng Việt tự nhiên, câu ngắn, dễ đọc thành tiếng. Không bịa nguồn. Nói đúng mức của nguồn ("ít chú ý hơn nhiều", không đưa con số).
- Lời dẫn **quá ngắn**: khoảng 33 giây, trong khi Reels cần 45–90 giây (prompt yêu cầu khoảng 264 âm tiết). Hiện validator chỉ cảnh báo nên không kích hoạt vòng sửa. Cần chỉnh prompt hoặc cho thiếu thời lượng kích hoạt một vòng sửa.
- SC03 (định nghĩa khái niệm, có nguồn) được gắn beat `story`. Theo quy tắc Reels, câu này hợp với `explanation` hơn. Validator không bắt lỗi này vì thứ tự nhịp vẫn hợp lệ.
- `completionTokens` gồm cả token suy luận (câu trả lời một dòng vẫn tốn 177 token). Cần chừa `maxOutputTokens` đủ rộng.

### Sửa sau lượt test đầu (2026-12-17)

Validator có thêm **chế độ strict cho output của VAI**. Các lỗi sau giờ kích hoạt vòng sửa, thông báo lỗi viết bằng tiếng Việt:

| Thẻ | Kiểm tra | Hết 2 vòng sửa vẫn còn lỗi |
|---|---|---|
| `[length]` | tổng lời dẫn nằm ngoài khoảng thời lượng của định dạng | giữ beat sheet, báo trong `softIssues` |
| `[beat]` | cảnh story Reels có trích nguồn | giữ beat sheet, báo trong `softIssues` |
| `[tts]` | lời dẫn có ký hiệu `& @ # * _ ~ \|` | giữ beat sheet, báo trong `softIssues` |
| `[fact]` | con số trong lời dẫn không xuất hiện trong các dòng ledger mà cảnh đó trích | **không bao giờ giữ**: trả mã 2, Claude tự làm |

Vòng sửa dừng sớm khi VAI trả về các lỗi y hệt lượt trước. Beat sheet do Claude viết vẫn chạy chế độ thường: các lỗi trên chỉ là cảnh báo.

Ba lần chạy lại beat sheet với API thật:

| Lần | Kết quả | Thời lượng | Vòng sửa | Token vào / ra |
|---|---|---|---|---|
| 1 | còn thiếu 1 âm tiết, VAI lặp lại y hệt 3 lần (lúc đó chưa có cơ chế dừng sớm); **SC05 bịa "10%"**, chưa bị bắt | 45 s | 2 | 13.899 / 3.483 |
| 2 | đủ độ dài, nhịp đúng, nhưng **bịa "khoảng 25%"** và dùng "Watson & Friend"; ra đời kiểm tra `[fact]`, `[tts]` | 48 s | 0 | 3.351 / 1.251 |
| 3 (bản cuối) | lượt 1 thiếu độ dài (36 s) → lượt 2 bịa "10%" → lượt 3 hợp lệ: đủ 4 nhịp, chỉ giữ con số "50%" có trong ledger | 46 s | 2 | 14.023 / 3.668 |

**Kết luận:** VAI viết tiếng Việt tốt và gắn mã nguồn đúng. Tuy vậy, trong 3 lần chạy thì 2 lần VAI **tự thêm số liệu không có trong nguồn**. Đây là kiến thức của model chứ không lấy từ ledger. Kiểm tra `[fact]` bắt được loại lỗi này. Các nhận định bằng lời (không có số) vẫn cần Claude đối chiếu, đúng như quy trình trong `vai-routing.md`.

Khi thử kiểm tra `[fact]` ở chế độ thường trên các job Claude đã làm: job Nokia có 3 cảnh báo (1990, 3, 49), các job Reels không có cảnh báo nào.

Sau khi sửa: 43/43 test pass.

## Chưa làm (Phase 6, cần API hoặc web UI của VAI)

So sánh A/B Claude với VAI trên cùng chủ đề, brief và ledger. Các tiêu chí: chất lượng, độ chính xác sự thật, văn tiếng Việt, tỷ lệ đúng schema, thời gian phản hồi, token và chi phí. Kết quả sẽ ghi vào `docs/vai-ab-results.md`.
