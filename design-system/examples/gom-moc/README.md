# Lò Gốm Mộc: chạy thử quy trình trên một khách hàng giả định

Ví dụ đi trọn đường `START-HERE.md` cho một khách mức C (chỉ có logo): brand brief, kế hoạch thị
giác, `brand.css` riêng, landing page dựng trên khung `starter/landing.html`, ba màn app giữ chỗ.
Mục đích là tìm chỗ repo còn vướng, không phải làm mẫu để chép. Mọi tên, giá, lịch là giả định.

| File | Là gì |
|---|---|
| [`BRAND-BRIEF.md`](BRAND-BRIEF.md) | Bước 0, theo `BRAND-BRIEF.template.md` |
| [`brand.css`](brand.css) | Lớp thương hiệu, qua `check-brand.py` không lỗi ở cả sáng và tối |
| [`landing.html`](landing.html) | Landing page đặt lớp |
| [`app.html`](app.html) | Ba màn app: chọn buổi, chọn số người, phiếu giữ chỗ |
| [`review/`](review/) | Ảnh chụp và kết quả `taste-check` dạng JSON (ảnh `app-1280-light.jpg` chụp lại 01/12/2026; JSON là lịch sử) |

## Kế hoạch thị giác (CRAFT.md mục 1)

```text
Ngành và vật gốc:      xưởng gốm Bát Tràng; vật gốc bàn xoay (vòng đồng tâm), vết rạn men
Một câu cảm giác:      chậm, mộc, như một buổi chiều ở xưởng
Chữ:                   một họ Be Vietnam Pro: tiêu đề 600, 40–68 px, line-height 1,06; thân 16–18 / 1,55
Màu theo vai trò:      nền #ecebe7, bề mặt #fbfaf7, chữ #1e2421, thương hiệu #2c5a4e, nhấn #9a4a24 (chỉ cho "còn ít chỗ")
Hình khối:             card và ảnh bo 20 px; nút bo tròn hẳn; nhãn số chỗ viền nét đứt như nhãn dán phôi
Bố cục màn chính:      hero lệch: chữ trái 55%, khối men ngọc có vòng bàn xoay phải 45%
                       ngay dưới: lịch lớp dạng bảng, mỗi dòng có số chỗ, giá, nút giữ chỗ
                       rồi lý do, ba bước một buổi, học phí, lời khách, hỏi đáp, lời mời cuối
Một điểm táo bạo:      khối men ngọc với vòng bàn xoay ở hero
Ba điểm khác starter:  1. chênh cỡ chữ lớn trong một họ chữ  2. hoạ tiết vòng đồng tâm  3. số chỗ thành "nhãn lò"
Đã đối chiếu mục 2:    gốm kéo về "nền kem + đất nung" (mặc định bị cấm) -> đổi sang xám tro + men ngọc,
                       đất nung chỉ còn cho cảnh báo; lợi ích viết thành ba bước có số, không phải 3 card icon
```

## Kết quả soát ban đầu (24/10/2026)

- `check-brand.py`: 0 lỗi.
- `static-check.cjs`: 0 lỗi; liên kết chỉ đường trong app vẫn là placeholder.
- `taste-check.cjs`: landing ở 390 và 1280 px, sáng và tối, cộng `--reflow` 320 px: 0 lỗi, 0 cảnh
  báo. App ở 1280 px sáng và tối: 0 lỗi, 0 cảnh báo.
- axe-core **chưa chạy** trong phiên này (không cài được). CI chạy axe trên starter kit.
- Đã nhìn ảnh từng màn ở cả hai chế độ. Chưa thử trên thiết bị thật, chưa có trình đọc màn hình,
  chưa có người dùng thật.

## Repo còn vướng gì: những chỗ chạy thử tìm ra và đã sửa

| Tìm ra | Sửa ở đâu |
|---|---|
| `.ds-fieldset` ghép với `.ds-card` làm mất padding của card, câu hỏi đè lên mép card | `components.css`: reset bằng `:where()`, legend dạng float |
| Nút tròn (`.app-round`) bị tắt vẫn trông như bật | `starter/app.css`: kiểu `aria-disabled` |
| Cảnh báo "dòng cuối một chữ" bắn ở gần như mọi đoạn tiếng Việt vì âm tiết ngắn | `taste-check.cjs`: chỉ cảnh báo khi dòng cuối thật sự chỉ có một từ |
| Font tiêu đề thiếu ký tự ₫, trình duyệt lấy font khác, giá tiền lệch nét | Thêm ₫ vào chuỗi thử font trong `BRAND-BRIEF.template.md` và danh sách cấm của `CRAFT.md` |
| Trang web starter tràn ngang ở 320 px | `starter/app.css`, và `taste-check --reflow` để bắt lỗi này về sau |

Còn hai chỗ script không bắt được, chỉ thấy khi nhìn ảnh: nút "Giữ chỗ" rơi xuống dưới ngày vì
lưới thiếu một cột, và giá tiền không thẳng hàng giữa các dòng. Đó là lý do bước nhìn ảnh vẫn bắt
buộc.

## Còn thiếu để giao thật

- Dữ liệu, khách và địa điểm trong hai trang là giả định; không thu tiền, không gửi tin nhắn (ghi ở đây, không
  ghi trên màn, theo TASTE).
- Ảnh thật của xưởng thay cho khung giữ chỗ; lời khách thật đã đồng ý.
- Luồng "báo khi có chỗ", trạng thái lỗi thanh toán, trạng thái hết chỗ khi đang giữ.

## Kiểm tra luồng trước commit (26/10/2026)

Phiếu xác nhận lấy số người và tổng tiền từ lựa chọn khi bấm giữ chỗ. Có đường sửa số người;
quay lại giữ lựa chọn form. Tổng tiền là số tiền của bản mô phỏng, không phải bằng chứng đã trả.

Chạy test trình duyệt với cùng Playwright của `taste-check`:

```sh
node --test design-system/tests/gom-moc-flow.test.cjs
```

Test chạy ở 390/1280 px, sáng/tối: giới hạn số người, giảm còn một người và xác nhận đúng tiền,
browser back giữ form, sửa lại hai người và xác nhận lại. Không thay cho kiểm tra backend, SMS
hay thanh toán. Các buổi khác trong danh sách vẫn minh hoạ bố cục; chưa có chọn buổi động.

Lượt kiểm tra 26/10 chạy lại landing và app ở cả hai cỡ và hai chế độ: `taste-check` không lỗi,
không cảnh báo, axe-core đã chạy. Bốn test luồng đều qua. Ảnh mới và JSON được lưu trong gói
bằng chứng trước commit của lượt này; thư mục `review/` vẫn là ảnh và kết quả lịch sử.

## Ví dụ này dùng để làm gì

Đây là ví dụ về **luồng và cách soát lỗi**, không phải chuẩn về vẻ đẹp. Chuẩn gu cho website là
[`foundations/owner-picks.md`](../../../foundations/owner-picks.md); đẹp hay xấu do chủ repo chấm khi xem ảnh.
Ngày 01/12/2026 ví dụ được sửa theo TASTE bản mới: một họ chữ, nút không kèm số lượng, bỏ dòng lý do dưới
nút khoá, bỏ ghi chú bản mẫu trên màn, màn kết quả không có nút Sửa.
