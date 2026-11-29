"""构建时自动把导航里漏掉的 Markdown 页挂到「新文章（待归类）」下。

用法：mkdocs.yml 里
    hooks:
      - hooks/auto_nav.py

规则：
- 只扫描 docs 下、跳过 blog/posts（博客由 blog 插件自己管）和 assets
- 标题优先取 front matter 的 title，其次取正文第一个 "# " 标题，再其次取文件名
- 已经在 nav 里出现过的页面不会重复挂
- 新挂的条目每次构建时按路径排序，方便回头人工归类
"""

import os
import re

SKIP_PREFIXES = ("blog/posts", "assets")


def _title(md_path: str, rel: str) -> str:
    try:
        with open(md_path, encoding="utf-8") as f:
            text = f.read()
    except OSError:
        return rel

    body = text
    m = re.match(r"^---\s*\n(.*?)\n---\s*\n", text, re.S)
    if m:
        fm = m.group(1)
        t = re.search(r"^title:\s*(.+?)\s*$", fm, re.M)
        if t:
            return t.group(1).strip().strip("\"'")
        body = text[m.end():]

    h = re.search(r"^#\s+(.+?)\s*$", body, re.M)
    if h:
        return h.group(1).strip()

    return os.path.splitext(rel)[0]


def _collect(nav, used):
    for item in nav:
        if isinstance(item, dict):
            for value in item.values():
                if isinstance(value, str):
                    used.add(os.path.normpath(value).replace("\\", "/"))
                elif isinstance(value, list):
                    _collect(value, used)


def on_config(config):
    docs_dir = config["docs_dir"]
    used = set()
    _collect(config.get("nav") or [], used)

    missing = []
    for root, dirs, files in os.walk(docs_dir):
        rel_dir = os.path.relpath(root, docs_dir).replace("\\", "/")
        if rel_dir == ".":
            rel_dir = ""

        def skipped(rel_path):
            return any(rel_path == p or rel_path.startswith(p + "/") for p in SKIP_PREFIXES)

        dirs[:] = sorted(
            d for d in dirs
            if not d.startswith(".") and not skipped(f"{rel_dir}/{d}" if rel_dir else d)
        )
        if rel_dir and skipped(rel_dir):
            continue

        for fn in sorted(files):
            if not fn.endswith(".md"):
                continue
            rel = f"{rel_dir}/{fn}" if rel_dir else fn
            if rel in used or skipped(rel):
                continue
            missing.append((rel, _title(os.path.join(root, fn), rel)))

    if not missing:
        return config

    nav = config.get("nav")
    if not nav:
        return config

    nav.append({"新文章（待归类）": [{title: rel} for rel, title in missing]})
    print(f"INFO    - auto_nav: 补挂 {len(missing)} 页到「新文章（待归类）」")
    return config
