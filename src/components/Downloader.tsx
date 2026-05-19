import React, { useState } from "react";
import { Download, Loader2, AlertCircle, Youtube, Search, CheckCircle2, Clock } from "lucide-react";

interface VideoFormat {
  itag: number;
  qualityLabel: string;
  hasAudio: boolean;
  hasVideo: boolean;
  mimeType: string;
  contentLength?: string;
  audioBitrate?: number;
}

interface VideoInfo {
  title: string;
  lengthSeconds: number;
  thumbnail: string;
  formats: VideoFormat[];
}

export function Downloader() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<VideoInfo | null>(null);
  const [selectedItag, setSelectedItag] = useState<number | null>(null);
  const [downloading, setDownloading] = useState(false);

  const formatDuration = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) return `${h}시간 ${m}분 ${s}초`;
    return `${m}분 ${s}초`;
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    setLoading(true);
    setError(null);
    setInfo(null);
    setSelectedItag(null);

    try {
      const res = await fetch(`/api/info?url=${encodeURIComponent(url)}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "영상 정보를 가져오는데 실패했습니다.");
      }

      setInfo(data);
      if (data.formats.length > 0) {
        setSelectedItag(data.formats[0].itag);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!url || !selectedItag) return;
    
    // We initiate download via window.location to allow browser to handle the file saving.
    // An iframe or an anchor tag is also fine.
    setDownloading(true);
    const downloadUrl = `/api/download?url=${encodeURIComponent(url)}&itag=${selectedItag}`;
    
    const a = document.createElement("a");
    a.href = downloadUrl;
    a.download = "";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    // Give it a brief moment to show visual feedback
    setTimeout(() => {
      setDownloading(false);
    }, 2000);
  };

  return (
    <div className="w-full flex-1 flex flex-col items-center max-w-4xl pt-8">
      <div className="text-center max-w-2xl mb-12">
        <h1 className="text-4xl font-extrabold text-white mb-4 leading-tight">유튜브 영상 다운로더</h1>
        <p className="text-slate-400 text-lg">최대 6시간의 긴 유튜브 영상을 고화질 혹은 MP3로 빠르게 다운로드하세요.</p>
      </div>

      <div className="w-full max-w-3xl">
        <form onSubmit={handleSearch} className="relative flex items-center group">
          <div className="absolute left-4 text-slate-500">
            <Search className="w-6 h-6" />
          </div>
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="유튜브 링크를 붙여넣으세요 (예: https://youtube.com/watch?v=...)"
            className="w-full h-16 pl-12 pr-[120px] sm:pr-40 bg-slate-900 border border-slate-800 rounded-2xl text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500 transition-all text-lg"
            required
          />
          <button
            type="submit"
            disabled={loading || !url}
            className="absolute right-2 h-12 px-6 sm:px-8 bg-sky-500 hover:bg-sky-400 text-white font-bold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-w-[100px]"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "EXTRACT"}
          </button>
        </form>
        {error && (
          <div className="flex items-center gap-3 p-4 mt-4 text-rose-200 bg-rose-950/30 border border-rose-900/50 rounded-xl">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm">{error}</p>
          </div>
        )}
      </div>

      {info && (
        <div className="mt-16 w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/80">
              <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest">Active Process</h3>
              <span className="text-xs text-sky-400 font-mono">ID: {Math.floor(Math.random() * 10000)}-X9</span>
            </div>
            
            <div className="p-6 flex flex-col sm:flex-row gap-6">
              <div className="w-full sm:w-48 aspect-video bg-slate-800 rounded-lg flex-shrink-0 relative overflow-hidden group">
                <img
                  src={info.thumbnail}
                  alt={info.title}
                  className="w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity"
                />
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-40">
                   <Youtube className="w-10 h-10 text-white" />
                </div>
                <div className="absolute bottom-2 right-2 bg-black/80 text-[10px] px-1.5 py-0.5 rounded text-white font-mono">
                  {formatDuration(info.lengthSeconds)}
                </div>
              </div>
              
              <div className="flex-1 flex flex-col justify-center min-w-0">
                <div className="flex flex-col sm:flex-row justify-between mb-4 gap-2">
                  <span className="font-medium text-slate-200 truncate sm:pr-4" title={info.title}>{info.title}</span>
                </div>
                
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                    {info.formats.map((format) => {
                      const isSelected = selectedItag === format.itag;
                      const isAudioOnly = !format.hasVideo;
                      return (
                        <button
                          key={format.itag}
                          type="button"
                          onClick={() => setSelectedItag(format.itag)}
                          className={`flex items-center justify-between p-3 rounded-xl border text-sm transition-all focus:outline-none ${
                            isSelected
                              ? "bg-slate-800 border-sky-500/50 text-sky-100 ring-1 ring-sky-500/20"
                              : "bg-slate-900/50 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                          }`}
                        >
                          <div className="flex flex-col items-start text-left truncate">
                            <span className="font-medium text-slate-200 truncate w-full">
                              {format.qualityLabel || "알 수 없음"}
                            </span>
                            <span className="text-[10px] opacity-70 mt-0.5">
                              {isAudioOnly ? "MP3 (오디오 전용)" : "MP4 (비디오+오디오)"}
                            </span>
                          </div>
                          {isSelected && <CheckCircle2 className="w-4 h-4 text-sky-400 flex-shrink-0 ml-2" />}
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row gap-4 items-center justify-between">
                     <span className="text-xs px-2 py-0.5 bg-slate-800 text-slate-400 rounded">
                        {downloading ? "Downloading chunks..." : "Ready to extract"}
                     </span>
                     <button
                        onClick={handleDownload}
                        disabled={downloading || !selectedItag}
                        className="w-full sm:w-auto px-8 py-3 bg-sky-500 hover:bg-sky-400 text-white font-bold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-wait flex items-center justify-center gap-2"
                      >
                       {downloading ? (
                         <>
                           <Loader2 className="w-4 h-4 animate-spin" />
                           DOWNLOADING...
                         </>
                       ) : (
                         <>
                           <Download className="w-4 h-4" />
                           DOWNLOAD
                         </>
                       )}
                     </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
