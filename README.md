# M1eraki · 个人学术主页

基于 [Jekyll](https://jekyllrb.com/) 和 [al-folio](https://github.com/alshedivat/al-folio) 的中英文静态站点。正式内容只从 `homepage/` 读取。根目录的示例集合、图片和数据留作原主题集成测试使用。

## 修改个人资料

编辑 [homepage/\_data/profile.yml](homepage/_data/profile.yml)。`name`、`github`、`email` 和 `cv` 由两个语言版本共用。将简历放在 `homepage/cv.pdf` 后填写 `cv: /cv.pdf`。修改名字时同步更新 `_config.yml` 中的站点标题和描述。

在 `en` 和 `zh` 下分别填写 `bio`、`research` 和 `publications`。每条论文使用 `title` 和 `url` 两个字段。没有内容的栏目会自动隐藏。页面结构和项目列表位于 [personal.html](homepage/_layouts/personal.html)。

## 本地开发

使用 Ruby 3.3.5、Bundler 4.0.6、Node.js 22 和 ImageMagick。在仓库根目录运行以下命令。

```sh
bundle install
npm ci
bundle exec jekyll serve
```

英文入口为 `/personal-website/`，中文入口为 `/personal-website/zh/`。修改站点配置后重启 Jekyll。

## 发布

先停止本地服务，再验证生产构建。

```sh
npx playwright install chromium
JEKYLL_ENV=production bundle exec jekyll build
node test/homepage.cjs
```

也可以通过 `CHROMIUM_PATH` 指定本机 Chromium。测试会检查中英文页面、手机和桌面布局、语言和主题切换、山景生成以及示例文件隔离。

合入 `main` 后，Deploy site 工作流会构建、检查并将产物推送到 `gh-pages`。在 GitHub 仓库的 **Settings → Pages** 中选择 **Deploy from a branch → gh-pages → / (root)**。默认发布地址为 `https://m1eraki.github.io/personal-website/`。
