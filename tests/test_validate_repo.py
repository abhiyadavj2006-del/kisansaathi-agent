import sys, tempfile, unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]/"tools"))
import validate_repo as v

def make(root, n, readme="# x\n", extra=None, extra_files=0):
    for i in range(1,n+1):
        d=root/f"{i:02d}-item"; d.mkdir(); (d/"README.md").write_text("# item\n")
    (root/"README.md").write_text(readme)
    if extra:
        d=root/extra; d.mkdir()
        for i in range(extra_files): (d/f"f{i}.png").write_text("x")

class T(unittest.TestCase):
    def run_case(self, **kw):
        with tempfile.TemporaryDirectory() as td:
            root=Path(td); make(root, **kw.pop("make")); return v.check(root, **kw)
    def test_ok(self):
        self.assertEqual(self.run_case(make=dict(n=3,extra="badges",extra_files=3),min_folders=3,extra_dir="badges"),[])
    def test_too_few(self):
        self.assertTrue(self.run_case(make=dict(n=1),min_folders=3))
    def test_missing_folder_readme(self):
        with tempfile.TemporaryDirectory() as td:
            root=Path(td); make(root,n=2); (root/"01-item/README.md").unlink()
            self.assertTrue(any("01-item" in e for e in v.check(root,2)))
    def test_broken_link(self):
        errs=self.run_case(make=dict(n=1,readme="# x\n[a](99-nope/)\n"),min_folders=1)
        self.assertTrue(any("broken" in e for e in errs))
    def test_missing_phrase(self):
        errs=self.run_case(make=dict(n=1),min_folders=1,readme_must_contain=("Honest notes",))
        self.assertTrue(errs)
    def test_extra_dir_short(self):
        errs=self.run_case(make=dict(n=3,extra="badges",extra_files=1),min_folders=3,extra_dir="badges")
        self.assertTrue(errs)
if __name__=="__main__": unittest.main()
