# Lò Men Lam: một brief, hai hướng có dấu ấn riêng

Cùng một brief (trang chủ xưởng gốm dạy lớp cuối tuần), cùng nội dung, cùng bộ ảnh, cùng một họ chữ và
một màu nhấn. Bản dựng đầu tiên lấy khung `starter/editorial.html`, thay chữ và ảnh: qua `CHECKER_PASS`
nhưng chủ repo xem ảnh và chấm **"xấu, chả có gì đặc sắc"** (17/12/2026). Hai trang dưới đây là bản dựng
lại từ trang trắng, mỗi trang đặt cược vào một ý tưởng của nghề gốm. Chủ repo chọn giữ cả hai làm mẫu về
**cách làm**; phần nhìn của từng trang vẫn `CHƯA DUYỆT` chi tiết.

| Trang | Ý tưởng của ngành | Nước cược về bố cục |
|---|---|---|
| [`ban-xoay.html`](ban-xoay.html) | Bàn xoay: mọi thứ tròn và quay | Ảnh hero cắt tròn nằm trong vòng chữ quay theo cuộn; nút đặt chỗ là một chiếc đĩa; ảnh lớp học là đĩa nhỏ cuối mỗi dòng; cả một section tô màu nhấn với số 6, 2, 14 cỡ lớn |
| [`men-lam.html`](men-lam.html) | Men lam: nhúng cả chiếc bát vào men | Cả trang nền lam, chữ kem; tiêu đề tới 176 px trồi lên mép ảnh tràn ngang; thẻ lớp học xếp lệch; khối kem bo lớn nổi trên nền lam |

Ảnh chụp ở [`review/`](review/) (1440 và 390 px). Mở file HTML để xem chuyển động; người bật giảm chuyển động
thấy bản tĩnh đầy đủ.

## Vì sao bản đầu nhạt, và hai bản này làm khác ở đâu

| Bản dựng trên khung | Hai bản này |
|---|---|
| Ý tưởng ngành chỉ nằm ở chữ và ảnh; che tên đi thì hoán đổi được với ngành khác | Ý tưởng ngành quyết định **hình khối và bố cục** của màn đầu: vòng tròn quay, hoặc cả trang một màu men |
| Cỡ chữ lớn nhất vừa phải, mọi section cùng nhịp | Một bước nhảy cỡ rõ: tiêu đề chiếm gần hết chiều ngang, số liệu 128 px cạnh chữ 16 px |
| Màu nhấn chỉ ở nút | Màu nhấn chiếm cả một mảng lớn (một section, hoặc cả trang), vẫn chỉ một màu |
| Lưới thẻ đều nhau | Mỗi section một cách dàn khác: dòng lớn có số thứ tự, thẻ lệch, khối bo lớn |
| Hai "hướng" chỉ khác màu và ảnh hero | Hai hướng khác **cấu trúc**: đặt cạnh nhau không ai nghĩ cùng một khung |

Ba phép thử dùng cho hai trang này nằm ở [`starter/SIGNATURE.md`](../../starter/SIGNATURE.md) mục website.

## Kết quả soát (17/12/2026)

- `node scripts/design-check.cjs <trang> --kind web`: cả hai trang `CHECKER_PASS`. Nguồn 0 lỗi; luồng
  trong nguồn 0 lỗi; render 390, 768, 1280, 1440 px 0 lỗi (`ban-xoay` 14 cảnh báo, `men-lam` 4 cảnh báo); bấm thử menu, Back, giảm chuyển động đều qua.
- `check-brand`: `UNKNOWN`. Hai trang đặt màu trong CSS riêng, không có `brand.css`.
- axe-core chưa chạy trong phiên này. Chưa thử trên thiết bị thật, chưa có trình đọc màn hình.
- Chế độ tối: CSS của hai trang chỉ khai báo một bảng màu, chưa có bản tối.

## Còn thiếu để giao thật

- Tên xưởng, địa chỉ, số điện thoại, lớp và giá đều là giả định. Nút "Gọi đặt chỗ" mở cuộc gọi tới số giả
  định; chưa có trang lớp học và form đặt chỗ, nên các dòng lớp học không bấm được.
- Ảnh là ảnh kho CC BY 2.0 lấy bằng `scripts/find-photos.cjs` (nguồn và tác giả ở
  [`img/CREDITS.md`](img/CREDITS.md)), cạnh dài nhất 1024 px nên ảnh hero tràn ngang của `men-lam` bị mềm ở
  1440 px. Giao thật cần ảnh của xưởng hoặc ảnh phân giải cao hơn.
