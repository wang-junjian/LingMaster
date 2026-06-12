/**
 * Centralized Chinese UI strings.
 *
 * Keep this module plain TypeScript constants/functions so it remains
 * tree-shakeable and requires no runtime i18n framework. If the app ever
 * supports multiple languages, this object is the natural migration point
 * for an i18n catalog.
 */

import { APP_DESCRIPTION, APP_FULL_TITLE, APP_TITLE } from "@/lib/constants";

export const UI = {
  app: {
    title: APP_TITLE,
    fullTitle: APP_FULL_TITLE,
    description: APP_DESCRIPTION,
  },

  player: {
    region: "音频播放器",
    play: "播放",
    pause: "暂停",
    prev: "上一首",
    next: "下一首",
    loopOn: "单曲循环",
    loopOff: "顺序播放",
    repeatOn: "循环播放该句",
    repeatOff: "取消循环",
    repeatOnShort: "循环该句",
    fullscreen: "全屏字幕",
    fullscreenTitle: "全屏字幕 (F)",
    closeFullscreen: "关闭全屏字幕",
    closeFullscreenTitle: "关闭 (F)",
    toggleTranscriptExpand: "展开字幕列表",
    toggleTranscriptCollapse: "收起字幕列表",
    toggleListExpand: "展开列表",
    toggleListCollapse: "收起列表",
    transcriptRegion: "字幕列表",
    loading: "加载中...",
    ready: "准备就绪...",
    subtitleLoading: "字幕加载中...",
    progressLabel: "播放进度",
    speedTitle: "切换速度 (S)",
    speedLabel: (rate: number): string =>
      `当前速度 ${rate.toFixed(1)}x，点击切换`,
    jumpTo: (time: string): string => `跳转到 ${time}`,
  },

  sidebar: {
    bookNav: "单元导航",
    unitList: "单元列表",
    noUnits: "该教材暂无单元数据",
    switchBook: "点击切换教材",
    currentBookAria: (name: string): string => `当前教材：${name}，点击切换`,
  },

  bookSelector: {
    title: "选择教材",
    close: "关闭",
  },

  lesson: {
    course: "课程",
    courseCount: (n: number): string => `${n} 个音频课程`,
    selectUnitPrompt: "请选择一个单元以查看课程",
    wordBadge: "单词",
    textBadge: "课文",
    playIcon: "▶",
  },

  errors: {
    loadFailed: "加载失败",
    reload: "重新加载",
  },
} as const;
