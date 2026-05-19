/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Downloader } from './components/Downloader';
import { Github, MonitorPlay } from 'lucide-react';

export default function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col overflow-hidden select-none">
      <nav className="flex items-center justify-between px-8 py-6 border-b border-slate-800/50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-sky-500 rounded-lg flex items-center justify-center">
            <MonitorPlay className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">YTDL<span className="text-sky-400">Pro</span></span>
        </div>
        <div className="flex items-center gap-4 sm:gap-6">
          <a href="#" className="hidden sm:inline-block text-sm font-medium text-slate-400 hover:text-white transition-colors">가이드</a>
          <a href="#" className="hidden sm:inline-block text-sm font-medium text-slate-400 hover:text-white transition-colors">이용약관</a>
          <div className="hidden sm:block h-4 w-[1px] bg-slate-800"></div>
          <div className="px-3 py-1 rounded bg-slate-900 border border-slate-700 text-xs font-semibold text-sky-400">
            6H+ OPTIMIZED
          </div>
          <a href="#" className="p-2 bg-slate-900 border border-slate-800 rounded-full hover:bg-slate-800 transition-colors hidden sm:flex">
            <Github className="w-4 h-4 text-slate-400 hover:text-white transition-colors" />
          </a>
        </div>
      </nav>

      <main className="flex-1 flex flex-col items-center px-4 sm:px-20 py-12 bg-gradient-to-b from-slate-950 to-slate-900 overflow-y-auto">
        <Downloader />
      </main>

      <footer className="w-full text-center py-6 text-slate-500 text-xs sm:text-sm border-t border-slate-800 bg-slate-950">
        <p>본 서비스는 개인적인 용도로만 사용해 주시기 바랍니다. 저작권이 있는 콘텐츠의 무단 배포는 법적 책임을 질 수 있습니다.</p>
        <p className="mt-2 text-slate-600 font-mono text-xs">© 2026 YTDL Pro. All rights reserved.</p>
      </footer>
    </div>
  );
}
