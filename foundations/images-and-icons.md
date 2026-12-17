# Ảnh và icon

Mở khi màn có ảnh hoặc cần thêm icon. Tách từ [`CRAFT.md`](../CRAFT.md) mục 4; quy tắc giữ nguyên.

**Ảnh, theo thứ tự ưu tiên**
1. Ảnh khách cung cấp. Hỏi trong brand brief (mục 8).
2. Ảnh stock miễn phí có giấy phép dùng thương mại, tìm bằng `node scripts/find-photos.cjs "<câu tìm>" --out <dự án>/img/chon --brand <dự án>/brand.css`
   (Unsplash khi có `UNSPLASH_ACCESS_KEY`, không thì Open Images CC BY 2.0); ảnh xếp theo mức hợp design system. Ghi nguồn và tên tác giả trong ghi
   chú giao (`CREDITS.md`); không dùng ảnh có người nhận diện được trong ngữ cảnh nhạy cảm. Cách chọn một bộ ảnh
   cùng tông: [ảnh, minh hoạ và icon](illustration-and-imagery.md) mục 4.
3. Khung giữ chỗ: khối màu bề mặt, đúng tỉ lệ ảnh thật; ảnh còn thiếu ghi trong phần bàn giao. Chỉ dùng khi chủ
   repo không cho dùng ảnh hoặc không tìm được ảnh hợp tông; website đưa chủ repo chấm phần nhìn thì cần ảnh thật.

Không dùng: ảnh AI tạo người thật hoặc sản phẩm thật trông như ảnh chụp, ảnh lấy từ web khác không
rõ giấy phép, ảnh chèn chữ không đọc được. Ảnh có chữ đè lên phải qua kiểm tra tương phản ở vùng chữ.
Ảnh luôn có `alt` mô tả nội dung (ảnh trang trí: `alt=""`), có `width`/`height` để không nhảy bố cục.

**Icon**
1. Bộ icon của design system khi đủ: `design-system/components/icons.svg` (32 icon) và
   `design-system/starter/icons-app.svg` (11 icon).
2. Thiếu thì lấy từ **Lucide** (ISC) hoặc **Phosphor** (MIT), một bộ cho cả dự án, cùng độ dày nét
   với bộ sẵn có (1,75 px ở 24 px, đầu nét tròn). Chép SVG vào dự án, ghi tên bộ và giấy phép trong ghi chú giao.
   Không chép cả bộ vào repo này.
3. App native: SF Symbols (iOS), Material Symbols (Android).

Cỡ: 16 trong dòng chữ, 20 mặc định, 24 điều hướng. Icon đi kèm nhãn trong điều hướng; nút chỉ có
icon phải có `aria-label`. Không trộn hai bộ icon, không dùng emoji thay icon.
