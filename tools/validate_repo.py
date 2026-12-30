"""Validate repo structure from the filesystem only (no code execution).
Usage: python3 tools/validate_repo.py [repo_root]
Exit 0 = all checks pass, 1 = failures printed."""
import re, sys
from pathlib import Path

def numbered_folders(root):
    return sorted(p for p in root.iterdir() if p.is_dir() and re.match(r"^\d{2}-", p.name))

def check(root, min_folders, extra_dir=None, readme_must_contain=()):
    root=Path(root); errors=[]
    folders=numbered_folders(root)
    if len(folders)<min_folders: errors.append(f"expected >={min_folders} numbered folders, found {len(folders)}")
    for f in folders:
        if not (f/"README.md").exists(): errors.append(f"{f.name}: missing README.md")
    readme=root/"README.md"
    if not readme.exists(): errors.append("missing root README.md"); text=""
    else: text=readme.read_text(encoding="utf-8",errors="ignore")
    for needle in readme_must_contain:
        if needle not in text: errors.append(f"root README missing: {needle!r}")
    # every relative markdown link to a folder/file must resolve
    for target in re.findall(r"\]\(([^)#]+)\)", text):
        if target.startswith(("http://","https://","mailto:")): continue
        if not (root/target).exists(): errors.append(f"broken README link: {target}")
    if extra_dir:
        d=root/extra_dir
        if not d.is_dir(): errors.append(f"missing {extra_dir}/")
        elif len(list(d.iterdir()))<min_folders: errors.append(f"{extra_dir}/ has {len(list(d.iterdir()))} files, expected >={min_folders}")
    return errors

if __name__=="__main__":
    root=Path(sys.argv[1]) if len(sys.argv)>1 else Path(".")
    errs=check(root, 0, None, ("Live demo",))
    if errs:
        print("FAIL"); [print("-",e) for e in errs]; sys.exit(1)
    print(f"OK: {len(numbered_folders(root))} numbered folders validated in {root}")
