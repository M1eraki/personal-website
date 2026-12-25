# M1eraki · 学术主页填写指南

本站使用 [al-folio](https://github.com/alshedivat/al-folio) 的个人主页、导航、深色模式和论文模板。英文首页在 [这里](https://m1eraki.github.io/personal-website/)，[中文简介](https://m1eraki.github.io/personal-website/zh/) 和 [论文列表](https://m1eraki.github.io/personal-website/publications/) 共用同一份论文数据。

## 从哪里开始

**先看示例，再填资料。** [profile.yml](./homepage/_data/profile.yml) 顶部的 `show_examples: true` 会在资料缺失时展示占位内容。改为 `false` 即可一次关闭全部示例。示例论文不在 BibTeX 文件里，无需手动删除。首页只展示带 `selected = {true}` 的前三篇真实论文；只有示例模式且没有精选条目时才展示论文占位。

在 GitHub 上打开下表中的文件，点击铅笔编辑，用 **Commit changes** 保存。上传文件时进入目标文件夹，点击 **Add file → Upload files**。请先上传照片和 PDF，再填写对应文件名。文件名区分大小写，推荐使用小写英文和短横线。提交到 `main` 会自动公开发布，请只上传允许公开的资料。若要一次发布多项修改，可以先在同一分支编辑，最后合并到 `main`。

| 内容                                 | 编辑位置                                                                  |
| ------------------------------------ | ------------------------------------------------------------------------- |
| 姓名、搜索摘要                       | [根目录的配置文件](./_config.yml) 开头                                    |
| 单位、简介、研究兴趣、经历、联系方式 | [homepage/\_data/profile.yml](./homepage/_data/profile.yml)               |
| 照片、论文缩略图                     | [homepage/assets/img/](./homepage/assets/img/)                            |
| 简历和论文 PDF                       | [homepage/assets/pdf/](./homepage/assets/pdf/)                            |
| 论文                                 | [homepage/\_bibliography/papers.bib](./homepage/_bibliography/papers.bib) |
| 项目                                 | [homepage/\_data/projects.yml](./homepage/_data/projects.yml)             |

正式站点的源目录是 `homepage/`。根目录的 `_pages/`、`_data/`、`_bibliography/` 和 `assets/` 是原主题测试用的示例，不要把资料填在那里。不要手动编辑 `gh-pages`，下次发布会覆盖它。

## 1. 姓名和单位

在 [配置文件](./_config.yml) 的开头修改以下字段。保留 `title: blank`，al-folio 会自动拼接姓名。想使用完整中文名时，将全名填入 `first_name`，其余两项留空。不要更改 `source`、`url` 和 `baseurl`。

```yaml
title: blank
first_name: "名"
middle_name:
last_name: "姓"
description: "一句话概括你的学术身份和研究方向"
```

如需在作者列表中突出自己的名字，请同时修改同一个文件中已有的 `scholar` 段。把论文中实际使用的姓和名分别填入 `last_name: ["姓"]` 和 `first_name: ["名", "名的缩写"]`，保留其余设置。

## 2. 照片、联系方式、简历和中英文简介

把照片上传到图片目录，把简历上传到 PDF 目录。在 [profile.yml](./homepage/_data/profile.yml) 中修改已有字段。照片和简历只填文件名。学术主页链接填完整网址。不希望展示的字段保留冒号，删除冒号后面的值即可。

```yaml
show_examples: false
photo: portrait.jpg
email: "你的公开邮箱"
github: "https://github.com/M1eraki"
scholar: "你的 Google Scholar 主页网址"
orcid: "你的 ORCID 主页网址"
cv: cv.pdf
en:
  affiliation: "Your department, university"
  bio: |
    Write your biography here.

    A second paragraph can include [a link](https://example.org).
  research: "Current research, shown on the CV page"
  interests:
    - area: "Research area"
      topics: "topic A, topic B."
  experience: []
zh:
  affiliation: "学校 · 院系，城市"
  bio: |
    第一段介绍目前的研究工作。

    第二段可以写教育背景、导师或合作经历。
  interests:
    - area: "研究方向"
      topics: "主题一、主题二。"
  experience:
    - role: "学位或职位"
      dates: "2020/09/01 – 2025/09/30"
      institution: "学校 · 专业"
      location: "城市"
```

英文版和中文版独立编辑。`bio` 可省略，省略后首页不显示简介。英文 `research` 只显示在 CV 页。两者都支持 Markdown。经历按文件顺序显示，最新的一条放在最前。没有经历时使用 `experience: []`。保留每层两个空格的缩进。

## 3. 出版物

从 Google Scholar 的「引用 → BibTeX」或出版社页面复制论文条目，粘贴到 [papers.bib](./homepage/_bibliography/papers.bib)。每条记录使用不同的引用键。请把下面的示例内容替换为真实信息后再提交。

```bibtex
@article{yourkey2026,
  title    = {论文标题},
  author   = {Surname, Given Name and Surname, Given Name},
  journal  = {期刊名称},
  year     = {2026},
  doi      = {10.xxxx/xxxxx},
  pdf      = {paper.pdf},
  code     = {https://github.com/用户名/仓库名},
  abstract = {论文摘要},
  selected = {true}
}
```

- 所有条目按年份倒序出现在论文页。添加 `selected = {true}` 即可同时放到首页，首页按文件顺序只取前三篇，新论文请放在文件最前面。没有精选论文时，首页会隐藏该栏目。
- `pdf` 可填已上传到 `homepage/assets/pdf/` 的文件名或公开 PDF 的完整网址。只填写 DOI 编号时无需加网址前缀。
- 如需预览图，将图片上传到 `homepage/assets/img/publication_preview/`，添加 `preview = {figure.png}`。上传时可以新建该子目录。
- 没有的字段可以删除。各字段之间要有英文逗号，作者之间使用 `and`。会议论文使用 `@inproceedings` 和 `booktitle`。

## 4. 项目

在 [projects.yml](./homepage/_data/projects.yml) 中将 `[]` 替换为以下格式，可重复添加多项。图片字段可省略。没有项目时保留 `[]`。

```yaml
- url: "https://example.org"
  image: /assets/img/project.jpg
  en:
    title: "Project name"
    summary: "Project description"
  zh:
    title: "项目名称"
    summary: "项目摘要"
```

## 5. 检查发布

提交后查看 [Deploy site](https://github.com/M1eraki/personal-website/actions/workflows/deploy.yml)。工作流会构建站点并测试中英文页面、手机和桌面布局及本地链接，再将结果推送到 `gh-pages` 根目录。发布完成后刷新页面。如果出现 `Missing linked file`，核对文件名、目录和大小写。

本地开发使用 Ruby 3.3.5、Bundler 4.0.6、Node.js 22 和 ImageMagick。在仓库根目录运行以下命令。

```sh
bundle install
npm ci
bundle exec jekyll serve
```

停止开发服务后可验证生产构建。

```sh
npx playwright install chromium
JEKYLL_ENV=production bundle exec jekyll build
node test/homepage.cjs
```
