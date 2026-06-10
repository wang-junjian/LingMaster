# LingMaster

LingMaster 是一个沉浸式英语学习应用，提供高中英语教材的课文和单词音频播放，支持字幕同步显示、倍速播放、主题切换等功能。

## 功能特性

- **多教材支持**：覆盖必修一至三、选择必修一至四共7本教材
- **音频播放**：支持播放/暂停、进度拖动、倍速播放（0.8x/1.0x/1.2x）、单曲循环、顺序播放
- **字幕同步**：自动加载同名的 `.vtt` 字幕文件，支持逐句高亮、点击跳转、单句循环
- **全屏字幕模式**：按 F 键进入全屏，大字显示当前字幕
- **键盘快捷键**：空格（播放/暂停）、左右箭头（上一首/下一首）、上箭头（显示字幕）、L（单句循环）、S（切换速度）、F（全屏）、Esc（退出全屏）
- **4 套主题**：暖纸 (warm)、深夜 (midnight)、苔藓 (moss)、雾蓝 (ocean)
- **状态持久化**：通过 localStorage 保存当前教材、单元、课程和播放进度
- **虚拟单元**：每个教材有一个"全部单词"虚拟单元，聚合该教材所有单词音频

## 项目结构

```
LingMaster/
├── public/              # 静态资源
│   ├── data.json        # 课程数据（由 scripts/export_to_json.py 生成）
│   └── audio/ -> ../SeniorHighSchool  # 音频文件符号链接
├── src/                 # Next.js 源代码
│   ├── app/             # App Router 页面
│   ├── components/      # React 组件
│   ├── hooks/           # 自定义 React Hooks
│   └── lib/             # 工具函数和类型定义
├── scripts/             # Python 数据处理脚本
├── SeniorHighSchool/    # 音频数据源（被 .gitignore）
└── lingmaster.db        # SQLite 数据库（被 .gitignore）
```

## 技术栈

- **前端框架**：Next.js 16 (App Router), React 19
- **语言**：TypeScript 5
- **样式**：Tailwind CSS v4
- **测试**：Jest 30 + @testing-library/react
- **数据**：SQLite（通过 Python 脚本管理）
- **构建输出**：静态导出 (`output: 'export'`)

## 快速开始

### 前置条件

- Node.js 20+
- Python 3.x
- `lingmaster.db` 数据库文件（由 `scripts/` 生成）
- `SeniorHighSchool/` 音频数据目录

### 安装依赖

```bash
npm install
```

### 开发

```bash
npm run dev
```

### 构建

```bash
npm run build
```

构建产物输出到 `dist/` 目录。

### 测试

```bash
npm run test
npm run test:watch
npm run test:coverage
```

## 数据管理

```bash
cd scripts

# 初始化数据库
python init_db.py

# 扫描音频文件并入库（会清空现有数据）
python scan_audio.py

# 合并重复单元
python fix_duplicates.py

# 导出数据供前端使用
python export_to_json.py
```

## 快捷键

| 按键 | 功能 |
|------|------|
| `Space` | 播放/暂停 |
| `←` | 上一首 |
| `→` | 下一首 |
| `↑` | 显示字幕 |
| `L` | 单句循环 |
| `S` | 切换播放速度 |
| `F` | 全屏字幕模式 |
| `Esc` | 退出全屏 |
