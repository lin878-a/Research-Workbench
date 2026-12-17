# 研读台 · Research Workbench

从一份文献笔记生成能继续改的组会 PPT，再从幻灯片回到支持它的那句话。

我在医学院准备组会时，经常花时间找同一个数字。第一次在论文里看过，做幻灯片时还得翻回去，试讲时又要确认一次。这个项目把原文、提纲和备注放到了一起。讲稿改了，出处还在。

## 先用一分钟试一遍

下载仓库 ZIP，解压后双击 **index.html**。所有浏览器依赖都在项目里，打开后无需联网。点「主要结果」查看原文，修改要讲的内容，然后导出 PPTX。也可以切到「生信结果」，改变筛选阈值，观察火山图变化。

| 工作区 | 输入 | 可以带走的文件 |
| --- | --- | --- |
| 文献汇报 | [示例文献](examples/paper.md) 或分节的 DOCX、TXT、Markdown | 原文摘录、Markdown 笔记、提纲 JSON、含讲者备注的 PPTX |
| 课题进展 | [进展记录](examples/progress.md) | 围绕目标、进展、证据、风险和计划的演示稿 |
| 配对分析 | [前后两次判断](examples/pairs.csv) | 变化比例、配对计数和精确 McNemar 双侧检验 JSON |
| 生信结果 | [完整差异结果表](examples/results.csv) | BH 校正表、SVG 火山图 |

所有示例为合成数据。页面不上传材料，不保留跨会话副本。存档 JSON 包含原文，请保存在可信位置。网页按章节标题抽取首行，不调用大模型。无标题的资料可手动选中原文，再点「引用选段」。讲者提示可改成讲稿，导出的备注保留原文。行号指向导入后的文本。扫描件、复杂分栏和表格需核对原页。

## 在 Codex 里读整篇文章

需要 Node.js 18 以上版本。Python 3.10 以上用于 PDF 与 Word 文本提取。在下载目录用终端执行下面的命令，安装到当前项目，不改全局配置。已有同名技能会停止复制。

```sh
mkdir -p .agents/skills
for skill in skills/*; do
  dest=".agents/skills/$(basename "$skill")"
  if test -e "$dest"; then echo "已存在 $dest"; break; fi
  cp -R "$skill" "$dest"
done
npm install --ignore-scripts
python3 -m venv .venv
.venv/bin/python -m pip install pypdf
```

重新在这个项目开启 Codex 会话，使用以下任务。模型读取材料时遵循你的 Codex 环境设置，请先做好脱敏。

> 用 $paper-reading 阅读 paper.pdf，用 .venv 的 Python 提取文本。给我一页中文阅读笔记，核对关键数字后，用 $journal-deck 做一份五分钟的文献汇报，保留原句和逐页讲稿。

> 用 $research-brief 阅读我的组会记录，整理本周的进展和需要导师确认的问题，再用 $journal-deck 导出 PPTX。

> 用 $paired-study 分析 examples/pairs.csv，告诉我前后两次有多少人改变了判断。

> 用 $bio-results 查看 examples/results.csv，输出可编辑的 SVG 和全部校正结果。

[文献精读](skills/paper-reading/SKILL.md) · [PPT 生成](skills/journal-deck/SKILL.md) · [课题进展](skills/research-brief/SKILL.md) · [配对数据](skills/paired-study/SKILL.md) · [生信结果](skills/bio-results/SKILL.md)

## 在本地复现

```sh
npm test
mkdir -p output
node skills/paper-reading/scripts/read.js examples/paper.md > output/paper.json
node skills/journal-deck/scripts/deck.js output/paper.json output/reading.pptx
node skills/research-brief/scripts/progress.js examples/progress.md > output/brief.json
node skills/paired-study/scripts/paired.js examples/pairs.csv
node skills/bio-results/scripts/results.js examples/results.csv --svg > output/volcano.svg
```

配对示例的前后比例分别为 50% 和 75%，四对从 0 变到 1，一对从 1 变到 0，双侧 P 为 0.375。不同配对需相互独立。生信模块只接收已有统计结果，不做原始测序分析。请提交同一次比较的完整检验表，输入原始 P 值，不能先挑显著项。表头参考示例，使用简单 CSV 或 TSV，不支持复杂引号和缺失值。

网页内置 PptxGenJS 4.0.1 与 JSZip。第三方许可见 [PptxGenJS](vendor/PPTX-LICENSE.txt) 和 [JSZip](vendor/JSZIP-LICENSE.md)。
