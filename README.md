# 黄楼图数字展陈

《黄楼图》宋式营造全景数字展陈，包含中英双语内容与三维交互。

[进入黄楼图展陈](https://shakeshake666.github.io/huanglou-tu/)

## 展陈流程

轻触启幕 → 筑卷封面与开场动画 → 黄楼构件搭建 → 工笔画展卷 → 宋式建筑图录 → 三组斗栱搭建 → 片尾并回到启幕。

开场采用 2026 年 11 月 29 日的工匠动作修订版。

## 本地运行

在仓库根目录运行下列命令，再访问 `http://127.0.0.1:8000/`。

```sh
python .github/build_pages.py _site
python -m http.server 8000 --directory _site
```

当前网站源码及素材位于 `site/`。开场视频和大模型分段保存在 `.github/media/`，构建会还原原始文件并逐项核对 SHA-256。GitHub Pages 通过 `.github/workflows/pages.yml` 部署构建结果。

## 权利说明

本仓库未附加开源许可证。除 GitHub Pages 在线展示所必需的复制与传输外，不授予素材或代码的再使用许可。
