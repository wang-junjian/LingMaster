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
- **桌面应用**：基于 Tauri v2 构建的跨平台桌面应用，支持 Windows / macOS / Linux / iOS / Android，完全离线运行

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
├── src-tauri/           # Tauri 桌面应用后端 (Rust)
│   ├── src/lib.rs       # HTTP 音频服务器 + Tauri 命令
│   ├── Cargo.toml       # Rust 依赖
│   └── tauri.conf.json  # Tauri 应用配置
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
- **桌面框架**：Tauri v2 (Rust + WebView)
- **桌面构建**：`cargo` + `tauri-cli`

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

## 桌面应用

LingMaster 通过 [Tauri v2](https://tauri.app/) 构建为跨平台桌面应用，将 620MB+ 音频文件打包进应用，实现完全离线使用。

### 桌面技术架构

```
Next.js 静态导出 (dist/)
    ├── index.html      ──→ Tauri WebView (asset:// 协议)
    ├── data.json       ──→ fetch("/data.json")
    └── audio/          ──→ 嵌入应用资源目录

Tauri v2 Rust 后端
    ├── 本地 HTTP 服务器 (tiny_http)  ──→ 流式传输音频 (Range 请求)
    ├── get_audio_server_port 命令    ──→ 暴露端口给前端
    └── bundle.resources              ──→ 打包音频到 Resources/audio/
```

### 核心问题与解决方案

| 问题 | 原因 | 解决方案 |
|------|------|----------|
| `asset://` 协议不能播放音频 | macOS WKWebView 对自定义协议的 Range 请求支持不完整，大文件会全量下载 | 启动本地 HTTP 服务器 (`127.0.0.1:随机端口`)，通过 `http://` 流式传输 |
| URL-encoded 文件名无法匹配 | `tiny_http` 收到 `%20`，但文件系统是空格 | Rust 侧对 `request.url()` 进行 URL 解码 (`%20` → 空格) |
| 前端异步初始化 | 端口获取是异步的，同步返回会回退到 `asset://` | `AudioPlayer` 组件使用 `useState` 等待 `initDesktopAudio()` 完成后设置 `src` |
| 字体离线加载 | Google Fonts CDN 离线不可用 | 保留 CDN + CSS 系统字体回退栈 |

### 构建桌面应用

**前置条件**：
- Rust 工具链 (`rustc`, `cargo`)
- Tauri CLI: `npm install -g @tauri-apps/cli`

**构建命令**：

```bash
# 构建 Web 前端
npm run build

# 构建桌面应用（macOS .app + .dmg）
npm run tauri:build

# 开发模式（热重载）
npm run tauri:dev
```

构建产物：
- `src-tauri/target/release/bundle/macos/LingMaster.app`
- `src-tauri/target/release/bundle/dmg/LingMaster_0.1.0_aarch64.dmg`

### 技术选型对比

| 方案 | 安装包大小 | 内存 | 音频流式 | 跨平台 |
|------|-----------|------|----------|--------|
| **Tauri v2 (本项目)** | 5-15MB + 音频 | 30-80MB | 本地 HTTP 服务器 | Win/Mac/Linux/iOS/Android |
| Electron | 150-200MB | 150-300MB | 内置 Chromium | Win/Mac/Linux |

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
