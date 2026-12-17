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

Có link thì đo bằng một lệnh, không đọc CSS bằng tay:

```sh
node scripts/ref-extract.cjs <link trang mẫu> --out <thư mục dự án>/qa/ref
```

Lệnh mở trang ở 1440 và 390 px, cuộn hết trang rồi ghi `ref.md` (bảng dán thẳng vào `DESIGN-NOTES.md`), `ref.json`
và ảnh chụp cả trang: họ chữ và thang chữ (cỡ, độ đậm, line-height, tracking), màu nền theo diện tích, màu chữ,
màu và hình nút, gradient, bo góc, bóng, lề, từng section (vị trí, chiều cao, số cột, nền), chuyển động
(transition, `@keyframes`, phần tử hiện dần khi cuộn kèm trạng thái ban đầu, phần tử dính, hover, thư viện như
GSAP hay Lenis), và bảng **chỗ mẫu phạm chuẩn chất lượng**. Trang chặn trình duyệt tự động hoặc cần đăng nhập thì
lệnh báo lỗi: xin chủ repo ảnh chụp và làm theo cột "Chỉ có ảnh".

| Đặc điểm | Có link | Chỉ có ảnh |
|---|---|---|
| Màu | `ref-extract`: màu nền, chữ, nút | Lấy từ điểm ảnh: `python3 scripts/ref-palette.py <ảnh>` |
| Font | `ref-extract`: họ chữ, thang chữ | Đoán theo dáng chữ, ghi "đoán"; chọn font có bộ chữ tiếng Việt gần nhất |
| Bố cục, lưới | `ref-extract`: bảng section ở 1440 và 390 px | Đo trên ảnh theo tỉ lệ chiều rộng |
| Bo góc, viền, bóng | `ref-extract` | Ước theo ảnh |
| Chuyển động, hover | `ref-extract`, rồi xem trên trang để hiểu nhịp | Không có: làm tối giản, liệt kê trong bàn giao |
| Bản điện thoại | `ref-extract` ở 390 px, mở `ref-390.png` | Không có: xếp chồng theo thứ tự đọc, liệt kê trong bàn giao |

Số đo không thay việc nhìn: mở `ref-1440.png` và `ref-390.png`, ghi thêm thứ lệnh không đo được (tỉ lệ và cách
cắt ảnh, nhịp dày thưa giữa các section, chuyển động chạy bằng JavaScript theo vị trí cuộn).

Font từ Google Fonts hoặc tự host có bộ chữ tiếng Việt; font trả phí của trang mẫu thì chọn font thay thế gần
nhất và ghi rõ.

## 3. Làm tốt hơn mẫu, không chép y nguyên

Bản dựng giữ thứ làm mẫu đẹp (bố cục, nhịp, chữ, màu, chuyển động) và sửa thứ mẫu làm chưa tốt. Lập bảng
**giữ / sửa / lý do** trong `DESIGN-NOTES.md` trước khi dựng, bắt đầu từ bảng "chỗ mẫu phạm chuẩn" của `ref-extract`:

| Tối ưu | Làm gì |
|---|---|
| Chuẩn chất lượng | Mọi dòng `ref-extract` nêu: chữ dưới 12 px, tương phản, vùng chạm, `href="#"`, tràn ngang |
| Giảm chuyển động | Mỗi chuyển động của mẫu có bản tĩnh; nội dung không bị che quá 1,2 s (TASTE mục 4) |
| Chuyển động nhẹ | Dựng lại bằng CSS và `IntersectionObserver` với đúng thời lượng, easing đã đo ([motion-recipes](../foundations/motion-recipes/index.html)); chỉ đổi `transform`, `opacity`, `clip-path`. Không kéo GSAP, Lenis vào chỉ vì mẫu dùng |
| Chữ tiếng Việt | Font của mẫu thiếu dấu hoặc trả phí: font gần nhất có bộ chữ tiếng Việt; line-height thân ≥ 1,5 |
| Token | Màu, bo góc, họ chữ đã đo đi vào `brand.css`; không gán cứng từng chỗ như mẫu |
| Nguồn sạch | Thẻ ngữ nghĩa, một `h1`, `alt`, focus nhìn thấy, form có nhãn và màn kết quả |
| Điện thoại | Mẫu chỉ co nhỏ bản máy tính: sắp lại theo thứ tự đọc ở 390 px |

Không "tối ưu" phần thuần phong cách (gradient, nhiều màu, hình minh hoạ, chữ in hoa, mật độ): đó là gu của mẫu.
Mọi chỗ khác mẫu ghi trong bàn giao để chủ repo quyết.

### Đối chiếu mẫu với chuẩn chất lượng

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
- Đo lại bản dựng bằng chính `ref-extract` (`node scripts/ref-extract.cjs <trang.html> --out qa/ban-dung`) và
  so hai file `ref.md`: thang chữ, màu, bo góc, lề, số cột từng section, thời lượng chuyển động. Lệch có chủ ý
  thì ghi lý do; lệch vô ý thì sửa.
- Ghép ảnh mẫu cạnh ảnh bản dựng cùng chiều rộng: `python3 scripts/ref-palette.py <ảnh mẫu> --compare <ảnh bản
  dựng> --out qa/so-mau.png` (ảnh mẫu có link: `qa/ref/ref-1440.png`), rồi gửi chủ repo. Giống mẫu hay không do chủ repo chấm.
- Bàn giao ghi: mức làm theo (sát mẫu hay tinh thần), đặc điểm đo và đoán, bảng giữ / sửa / lý do, phần
  mẫu không có mà đã tự làm, ảnh và font còn phải thay.
