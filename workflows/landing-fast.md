# Landing nhanh (một trang)

Đường gọn cho một landing hoặc trang chủ một trang. Thay cho brand brief, khối kế hoạch thị giác và bảng màn ×
trạng thái của cỡ M; các luật trong [TASTE.md](../TASTE.md) vẫn giữ nguyên. Từ hai trang trở lên thì theo
[website-system.md](website-system.md).

Lý do có đường này: quy trình M đầy đủ quá nặng cho một trang, agent hay cắt bớt và cắt nhầm đúng bước quan
trọng (như bỏ qua playbook ngành). Mười một bước dưới đây là phần không được cắt.

1. **Hỏi một lượt rồi chờ:** có ảnh thật không; phong cách lấy từ đâu (mẫu theo [from-reference](from-reference.md),
   một [bộ gu](../foundations/styles/README.md), hay để mình gợi ý); trang gồm những phần nào; nội dung thật hay mẫu.
2. **Mở playbook đúng ngành** trong [`industry-playbooks/references/`](../skills_UIUX/industry-playbooks/SKILL.md)
   (bán hàng: `ecommerce-website.md`, phần mềm: `saas-website.md`, chung: `landing-page.md`). Ghi ra một
   điều playbook đòi mà trang phải có, ví dụ thẻ sản phẩm bán hàng phải dẫn tới trang chi tiết hoặc giỏ hàng.
3. **Tạo khung:** `node scripts/new-project.cjs <thư mục> --kind landing`. Khung có sẵn chỗ giữ ảnh, menu, form
   có màn kết quả và chuyển động có bản tĩnh. Chỉ giữ phần brief yêu cầu. Khung không bắt buộc: phong cách khác
   xa bố cục của khung thì dựng từ trang trắng, vẫn giữ `data-flow-form` và `[data-result]` để bấm thử được.
4. **Ghi năm dòng vào `DESIGN-NOTES.md`** trước khi dựng: nguồn phong cách (mẫu hoặc bộ gu), một ý tưởng của ngành thành hình
   khối hoặc chuyển động, họ chữ, màu (nền, chữ, **một màu nhấn dùng chung cho cả trang**: nút chính, liên kết, focus đều lấy từ một
   token, không mỗi chỗ một màu), bo góc.
5. **Đổi `brand.css`** theo năm dòng đó, rồi chạy `python3 design-system/scripts/check-brand.py brand.css`.
6. **Đặt ảnh thật vào mọi khung ảnh** trước khi chụp cho chủ repo. Trang toàn khung xám qua được checker nhưng
   không chấm được phần nhìn: ảnh quyết định phần lớn vẻ đẹp ([owner-picks](../foundations/owner-picks.md) mục 6).
   Ảnh của khách trước; chưa có thì `node scripts/find-photos.cjs "<câu tìm>" --out <dự án>/img/chon --brand <dự án>/brand.css`
   (ảnh miễn phí từ Unsplash hoặc Open Images, xếp theo mức hợp design system của dự án), **mở `contact.png` ra
   xem**, chọn một bộ cùng ánh sáng, hợp bảng màu, giữ màu ảnh, `--keep` các ảnh đó, giao kèm `CREDITS.md`
   ([cách chọn](../foundations/illustration-and-imagery.md)). Chỉ để khung giữ chỗ khi chủ repo nói không dùng ảnh.
7. **Hai hướng cho phần đầu trang** khi tự đề xuất phong cách: giữ nguyên phần dưới, đổi hero. Hai hướng phải
   khác cấu trúc, không chỉ khác màu. Làm sát một mẫu thì một hướng theo mẫu là đủ. Khung đã thay chữ và ảnh
   chưa phải một hướng: mỗi hướng qua ba phép thử ở mục website của
   [SIGNATURE.md](../design-system/starter/SIGNATURE.md) trước khi chụp
   ([mẫu hai hướng](../design-system/examples/lo-men-tro/README.md)).
8. **Mỗi thứ bấm được dẫn tới chỗ thật.** Chưa có trang đích thì ghi trong ghi chú giao, không để `href="#"`.
9. **Soát một lệnh:** `node scripts/design-check.cjs <trang.html> --kind web`. Lệnh soát nguồn, render ở bốn cỡ
   màn, thương hiệu và bấm thử thật (menu, Back, form có `data-flow-form`, giảm chuyển động).
10. **Mở ảnh** 390 và 1440 px, sáng và tối, đối chiếu TASTE và phong cách đã chọn.
11. **Giao:** ảnh hai hướng, link bản bấm được, lỗi đã soát, điều chưa kiểm (`UNKNOWN`), dữ liệu mẫu, ảnh kho
    đang giữ chỗ cho ảnh của khách (kèm `CREDITS.md`). Phần nhìn ghi `CHƯA DUYỆT`; chủ repo chọn hướng và chấm.
