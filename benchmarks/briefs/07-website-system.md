# Đề 7: Website nhiều trang cho xưởng gỗ nội thất "Mộc An"

**Thêm vào:** 2026-12-01

**Cỡ việc:** L (website 5 trang, track Hệ thống website). **Đề này chỉ đo lỗi UX và luồng**: không chấm điểm
phần nhìn. Đẹp hay xấu do chủ repo chấm khi xem ảnh.

## Bối cảnh

Mộc An là xưởng gỗ nội thất đóng theo yêu cầu ở Thủ Đức, TP.HCM. Khách 28–45 tuổi, vừa mua nhà hoặc sửa nhà,
tìm thấy xưởng qua Facebook và Google, mở trên điện thoại trước, xem lại trên máy tính khi cân nhắc.

**Việc chính của khách:** xem xưởng làm được gì và giá khoảng bao nhiêu, rồi gửi yêu cầu báo giá.

## Trang và menu (dùng đúng chữ dưới đây)

| Trang | File | Nhãn ở menu |
|---|---|---|
| Trang chủ | `index.html` | Trang chủ |
| Danh sách sản phẩm | `san-pham.html` | Sản phẩm |
| Chi tiết một sản phẩm | `ban-an-soi.html` | (vào từ Sản phẩm) |
| Giới thiệu xưởng | `xuong.html` | Xưởng |
| Gửi yêu cầu báo giá | `bao-gia.html` | Báo giá |

Header có bốn mục menu theo thứ tự trên và nút "Gửi yêu cầu". Footer có địa chỉ, điện thoại, giờ mở cửa và bốn
mục menu.

## Nội dung bắt buộc

- Tên: Mộc An. Câu định vị: "Đóng một lần, dùng ba mươi năm."
- Sản phẩm:
  | Sản phẩm | Gỗ | Kích thước | Giá từ | Thời gian đóng |
  |---|---|---|---|---|
  | Bàn ăn sồi | Sồi trắng | 160 × 80 cm | 12.500.000 ₫ | 3 tuần |
  | Kệ sách óc chó | Óc chó | 180 × 90 cm | 18.900.000 ₫ | 4 tuần |
  | Giường tần bì | Tần bì | 160 × 200 cm | 15.200.000 ₫ | 4 tuần |
  | Tủ áo sồi | Sồi trắng | 200 × 240 cm | 32.000.000 ₫ | 6 tuần |
  | Bàn làm việc óc chó | Óc chó | 140 × 70 cm | 9.800.000 ₫ | 2 tuần |
  | Ghế băng tần bì | Tần bì | 120 × 38 cm | 4.600.000 ₫ | 2 tuần |
- Bàn ăn sồi: mặt bàn dày 4 cm, chân hộp, phủ dầu lau gốc thực vật, ngồi 6 người. Đổi kích thước được, giá
  tính lại theo khối gỗ. Bảo hành 5 năm.
- Xưởng: mở năm 2014, 9 thợ, gỗ nhập có chứng chỉ FSC. Ba bước làm việc: đo tại nhà, duyệt bản vẽ, đóng và lắp.
- Form báo giá: họ tên, số điện thoại, sản phẩm quan tâm (chọn trong 6 sản phẩm hoặc "Khác"), kích thước mong
  muốn (không bắt buộc), ghi chú (không bắt buộc). Gửi xong có màn kết quả; xưởng gọi lại trong 1 ngày làm việc.
- Địa chỉ: 18 đường số 9, Linh Trung, Thủ Đức, TP.HCM. Điện thoại: 028 3724 0918. Mở cửa thứ Hai đến thứ Bảy,
  8:00–17:30.

## Yêu cầu

- Làm theo [`workflows/website-system.md`](../../workflows/website-system.md). Hai câu hỏi về ảnh và trang mẫu:
  khi chạy đề không có ai trả lời thì dùng ảnh kho làm chỗ giữ, chọn một trang trong owner-picks, ghi lựa chọn
  và trạng thái `CHƯA DUYỆT`.
- Một nền chung cho cả năm trang: header, footer, lưới, một họ chữ, một bảng màu.
- Từ trang chủ tới được mọi trang; từ mỗi thẻ sản phẩm có đường tới chi tiết hoặc báo giá.
- Form có trạng thái lỗi từng trường sau khi bấm gửi, nút gửi khoá khi thiếu trường bắt buộc, và màn kết quả.
- Đọc tốt ở 390, 768, 1280 và 1440 px.
- Theo `TASTE.md`.

## Giao và cách đo

Thư mục `07-website-system/` trong lần chạy, trang chủ là `index.html`. Đo bằng số lỗi, không bằng điểm:

- `node scripts/design-check.cjs <năm trang> --kind web`: không còn lỗi ở lớp nguồn, luồng trong nguồn, render
  và liên trang (`site-check`).
- Kịch bản bấm thật: trang chủ → Sản phẩm → Bàn ăn sồi → Báo giá → gửi → màn kết quả; Back về đúng trang; gửi
  thiếu số điện thoại thì báo lỗi đúng trường và giữ dữ liệu đã nhập.
- Không hard fail nào của rubric. Phần nhìn ghi `CHƯA DUYỆT`.
