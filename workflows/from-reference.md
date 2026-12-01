# Thiết kế theo mẫu (link hoặc ảnh)

Mở khi chủ repo đưa một giao diện thấy đẹp và muốn làm theo. Phần nhìn theo mẫu; [TASTE.md](../TASTE.md)
(chuẩn chất lượng) vẫn áp đủ. Cỡ việc và các bước còn lại theo [WORKFLOWS.md](../WORKFLOWS.md),
[landing-fast](landing-fast.md) hoặc [website-system](website-system.md).

## 1. Hỏi một lượt

1. Làm theo mẫu tới mức nào: **sát mẫu** (bố cục, màu, chữ, kiểu thẻ gần như giữ nguyên) hay **lấy tinh thần**
   (giữ cảm giác, đổi bố cục theo nội dung)?
2. Nội dung của dự án (tên, sản phẩm, chữ) là gì, hay dùng dữ liệu mẫu?
3. Có ảnh và hình minh hoạ riêng không? Hình minh hoạ, ảnh, logo của trang mẫu không được chép.

## 2. Rút đặc điểm từ mẫu

Ghi vào `DESIGN-NOTES.md`, mỗi dòng kèm nguồn: **đo** (lấy từ CSS hay điểm ảnh) hay **đoán** (nhìn bằng mắt).

| Đặc điểm | Có link | Chỉ có ảnh |
|---|---|---|
| Màu | Đọc CSS của trang | Lấy từ điểm ảnh: `python3 scripts/ref-palette.py <ảnh>` |
| Font | Đọc CSS (`font-family`, độ đậm) | Đoán theo dáng chữ, ghi "đoán"; chọn font có bộ chữ tiếng Việt gần nhất |
| Bố cục, lưới | Đo trên trang ở 1440 và 390 px | Đo trên ảnh theo tỉ lệ chiều rộng |
| Bo góc, viền, bóng | Đọc CSS | Ước theo ảnh |
| Chuyển động, hover | Xem trên trang | Không có: làm tối giản, liệt kê trong bàn giao |
| Bản điện thoại | Xem trên trang ở 390 px | Không có: xếp chồng theo thứ tự đọc, liệt kê trong bàn giao |

Font từ Google Fonts hoặc tự host có bộ chữ tiếng Việt; font trả phí của trang mẫu thì chọn font thay thế gần
nhất và ghi rõ.

## 3. Đối chiếu mẫu với chuẩn chất lượng

Mẫu đẹp vẫn có thể sai chuẩn: `href="#"`, chữ trắng trên ảnh sáng, nút 32 px, chữ 10 px, "Learn More" lặp lại
mọi thẻ. Liệt kê chỗ mẫu phạm [TASTE.md](../TASTE.md) và cách sửa giữ được cảm giác của mẫu (tăng tương
phản bằng lớp phủ, nới vùng chạm mà giữ kích thước nhìn thấy). Không sửa phần thuần phong cách của mẫu
(gradient, nhiều màu, hình minh hoạ, chữ in hoa): đó là gu, không phải lỗi.

## 4. Dựng

- Tạo khung theo loại việc (`new-project --kind landing|website|mobile...`), đổi `brand.css` theo bảng ở bước 2.
  Mẫu khác xa cấu trúc của khung thì dựng từ trang trắng; không ép mẫu vào khung.
- Bố cục theo mẫu; nội dung theo dự án. Mẫu có phần dự án không cần thì bỏ; dự án cần phần mẫu không có thì
  dựng theo cùng ngôn ngữ thị giác của mẫu và ghi trong bàn giao.
- Ảnh, hình minh hoạ: khung giữ chỗ đúng tỉ lệ và vị trí trong mẫu.

## 5. Soát và giao

- `node scripts/design-check.cjs <trang.html> --kind web` (app: `--kind app`). Không thêm `--style`, trừ khi
  brief chọn một bộ gu trong `foundations/styles/`.
- Ghép ảnh mẫu cạnh ảnh bản dựng cùng chiều rộng: `python3 scripts/ref-palette.py <ảnh mẫu> --compare <ảnh bản
  dựng> --out qa/so-mau.png`, rồi gửi chủ repo. Giống mẫu hay không do chủ repo chấm.
- Bàn giao ghi: mức làm theo (sát mẫu hay tinh thần), đặc điểm đo và đoán, chỗ đã sửa vì chuẩn chất lượng, phần
  mẫu không có mà đã tự làm, ảnh và font còn phải thay.
