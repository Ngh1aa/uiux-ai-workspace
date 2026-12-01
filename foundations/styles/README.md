# Bộ gu

Một bộ gu là tập luật phần nhìn của một phong cách: màu, chữ, card, bố cục, chuyển động. Repo **không có gu
mặc định**. Phong cách của một dự án lấy theo thứ tự:

1. Brief và design system của khách.
2. Mẫu tham khảo chủ repo gửi (link hoặc ảnh), theo [`workflows/from-reference.md`](../../workflows/from-reference.md).
3. Một bộ gu trong thư mục này, khi brief chọn.
4. Không có gì ở trên: hỏi chủ repo phong cách mong muốn, kèm vài gợi ý từ
   [`owner-picks.md`](../owner-picks.md) và [`reference-gallery.md`](../reference-gallery.md).

[`TASTE.md`](../../TASTE.md) (chuẩn chất lượng) luôn áp, dù dùng phong cách nào.

| Bộ gu | Khi dùng | Bật trong checker |
|---|---|---|
| [`toi-gian`](toi-gian.md) | Brief chọn tối giản, hoặc chủ repo nói "theo gu của mình" | `--style toi-gian` |

Thêm bộ gu mới: một file `<tên>.md` cùng khuôn `toi-gian.md`; luật nào đo được thì thêm vào checker và xếp vào
`skills_UIUX/ui-craft-and-visual-qa/scripts/style-rules.cjs`.
