"""ref-palette.py: vai trò màu gợi ý và ảnh ghép. Bỏ qua khi máy không có Pillow."""
import importlib.util
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SPEC = importlib.util.spec_from_file_location('ref_palette', ROOT / 'scripts/ref-palette.py')
ref = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(ref)
HAS_PIL = ref.load_pillow() is not None


@unittest.skipUnless(HAS_PIL, 'cần Pillow')
class RefPaletteTests(unittest.TestCase):
    def make(self, folder):
        from PIL import Image, ImageDraw
        img = Image.new('RGB', (400, 600), (15, 22, 55))           # nền navy
        draw = ImageDraw.Draw(img)
        draw.rectangle((20, 20, 380, 120), fill=(250, 248, 244))   # khối chữ sáng
        draw.rectangle((40, 500, 120, 530), fill=(235, 150, 100))  # nút cam nhỏ
        path = Path(folder) / 'mau.png'
        img.save(path)
        return path

    def test_roles_find_background_text_and_small_accent(self):
        with tempfile.TemporaryDirectory() as folder:
            colors = ref.palette(self.make(folder), 6)
        roles = {c['role']: c['hex'] for c in colors if c['role']}
        self.assertLess(int(roles['nền'][1:3], 16), 40)
        self.assertGreater(int(roles['chữ'][1:3], 16), 220)
        self.assertGreater(int(roles['nhấn'][1:3], 16), 200)
        self.assertLess(int(roles['nhấn'][5:7], 16), 130)

    def test_compare_puts_two_images_side_by_side(self):
        with tempfile.TemporaryDirectory() as folder:
            src = self.make(folder)
            out = ref.compare(src, src, Path(folder) / 'qa' / 'so.png', width=300)
            from PIL import Image
            with Image.open(out) as img:
                self.assertEqual(img.width, 300 * 2 + 24)


if __name__ == '__main__':
    unittest.main()
