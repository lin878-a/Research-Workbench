---
name: journal-deck
description: 把论文、阅读提纲或课题进展制作为可编辑的中文 PPTX，含逐页讲稿和出处。适用于组会、文献汇报与科研进度汇报。
---

# 从资料到可编辑演示稿

若只给了原件，先用 paper-reading 或 research-brief 整理依据。明确听众与时长，默认按 5 分钟组会。文献汇报先讲研究问题和比较设计，再讲数据、可信范围、讨论。进度汇报突出新增结果和待决事项。

保存一份可重新生成的 UTF-8 JSON。下面仅为结构示例。

    {"version":1,"synthetic":true,"title":"阅读练习","kind":"文献汇报","cards":[{"label":"比较设计","body":"同一批读者试用两种界面。","quote":"12 名读者分别体验折叠和展开原文的界面","ref":"示例 L4","cue":"同一人提供两次判断，比较时需要保留配对关系。"}]}

逐页写清一个观点，用最少的必要数字支撑它。讲稿解释证据如何支持该页，不照读正文。正文控制在 100 个汉字内，必要时拆页。原文缺失时明确写待核，不补造引文。合成示例保留 synthetic 标志。

在本 Skill 目录运行 node scripts/deck.js INPUT.json OUTPUT.pptx。Node 需要 pptxgenjs 4.0.1，可在本目录 npm install --no-save --ignore-scripts pptxgenjs@4.0.1。选择新文件名，避免覆盖。检查页数、原文引用、讲者备注，能渲染时逐页查看遮挡与断行，修正 JSON 后重新生成。交付 PPTX 和可复用的 JSON。
