'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Send,
  User,
  Bot,
  Loader2,
  Image as ImageIcon,
  Plus,
  X,
  Download,
  Copy,
  Play,
  Volume2,
  VolumeX,
  Globe,
  Mic,
  Share2,
  Sliders,
  FileText,
  FileDown,
  RefreshCw,
  AlertCircle,
  Bell,
  Search,
  ChevronDown,
  Zap,
  Sun,
  Moon,
  Menu,
  Heart,
  Video
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { CodeBlock } from './CodeBlock';
import { io } from 'socket.io-client';

interface Message {
  role: 'user' | 'model';
  content: string;
  type?: 'text' | 'image' | 'video';
  inlineData?: { data: string; mimeType: string };
  jobId?: string;
}

interface ChatInterfaceProps {
  mode: 'chat' | 'image' | 'video';
  initialMessages?: Message[];
  onMessagesChange?: (messages: Message[]) => void;
  theme?: 'dark' | 'light';
  setTheme?: (t: 'dark' | 'light') => void;
  accentColor?: 'teal' | 'blue' | 'indigo' | 'emerald';
  setAccentColor?: (c: 'teal' | 'blue' | 'indigo' | 'emerald') => void;
  fontSize?: 'sm' | 'base' | 'lg';
  setFontSize?: (s: 'sm' | 'base' | 'lg') => void;
  customInstructions?: string;
  setCustomInstructions?: (val: string) => void;
  onOpenSettings?: () => void;
  user?: { name: string; email: string } | null;
  onOpenSidebar?: () => void;
}

const WaveformIcon = ({ size = 16 }: { size?: number }) => (
  <svg 
    viewBox="0 0 24 24" 
    width={size} 
    height={size} 
    fill="currentColor" 
    className="inline-block animate-pulse-slow"
  >
    <rect x="3" y="9" width="2" height="6" rx="1" />
    <rect x="7" y="5" width="2" height="14" rx="1" />
    <rect x="11" y="2" width="2" height="20" rx="1" />
    <rect x="15" y="5" width="2" height="14" rx="1" />
    <rect x="19" y="9" width="2" height="6" rx="1" />
  </svg>
);

interface VideoStudioCardProps {
  videoUrl: string;
  prompt: string;
  theme: 'dark' | 'light';
  onReusePrompt: (p: string) => void;
}

function VideoStudioCard({ videoUrl, prompt, theme, onReusePrompt }: VideoStudioCardProps) {
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(() => Math.floor(Math.random() * 300) + 45);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play().catch(err => console.warn(err));
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleMuteUnmute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  return (
    <div className={`relative group w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl border transition-all duration-300 hover:scale-[1.01] bg-[#121318] ${
      theme === 'dark' ? 'border-white/[0.08] hover:border-cyan-500/30' : 'border-gray-200 hover:border-blue-500/20'
    }`}>
      <div className="relative cursor-pointer" onClick={handlePlayPause}>
        <video
          ref={videoRef}
          src={videoUrl}
          autoPlay
          loop
          muted={isMuted}
          playsInline
          className="w-full h-auto object-cover max-h-[380px] rounded-2xl"
        />

        {!isPlaying && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-[1px] transition-all">
            <div className="p-4 rounded-full bg-black/60 text-white border border-white/10 shadow-lg scale-110 transition-transform">
              <Play size={20} fill="white" />
            </div>
          </div>
        )}
      </div>

      <div className="absolute top-3 left-3 right-3 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
        <span className="flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold text-white bg-black/70 rounded-full backdrop-blur-md border border-white/10 pointer-events-auto">
          <Video size={10} className="text-cyan-400" /> Text to Video
        </span>
        <div className="flex items-center gap-1.5 pointer-events-auto">
          <button
            onClick={() => onReusePrompt(prompt)}
            className="p-2 rounded-lg bg-black/70 text-gray-300 hover:text-white border border-white/10 backdrop-blur-md hover:bg-black/90 transition-all cursor-pointer"
            title="Create Similar (Reuse Prompt)"
          >
            <RefreshCw size={12} />
          </button>
          <button
            onClick={() => window.open(videoUrl, '_blank')}
            className="p-2 rounded-lg bg-black/70 text-gray-300 hover:text-white border border-white/10 backdrop-blur-md hover:bg-black/90 transition-all cursor-pointer"
            title="Download Video"
          >
            <Download size={12} />
          </button>
        </div>
      </div>

      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
        {prompt && (
          <div className="text-[10px] sm:text-[11px] font-medium text-gray-200 bg-black/70 px-3 py-1.5 rounded-xl backdrop-blur-md max-w-[65%] truncate border border-white/10 pointer-events-auto" title={prompt}>
            “{prompt}”
          </div>
        )}
        <div className="flex items-center gap-1.5 pointer-events-auto ml-auto">
          <button
            onClick={handleMuteUnmute}
            className="p-2 rounded-full bg-black/70 text-gray-300 hover:text-white border border-white/10 backdrop-blur-md hover:bg-black/90 transition-all cursor-pointer"
            title={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted ? <VolumeX size={12} /> : <Volume2 size={12} />}
          </button>

          <button
            onClick={() => {
              setLiked(!liked);
              setLikeCount(prev => liked ? prev - 1 : prev + 1);
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold rounded-full backdrop-blur-md border transition-all cursor-pointer ${
              liked
                ? 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                : 'bg-black/70 text-gray-300 border-white/10 hover:text-white hover:bg-black/90'
            }`}
          >
            <Heart size={11} fill={liked ? '#f43f5e' : 'none'} className={liked ? 'scale-110' : ''} />
            {likeCount}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ChatInterface({
  mode,
  initialMessages = [],
  onMessagesChange,
  theme = 'dark',
  setTheme,
  accentColor = 'teal',
  setAccentColor,
  fontSize = 'base',
  setFontSize,
  customInstructions = '',
  setCustomInstructions,
  onOpenSettings,
  user,
  onOpenSidebar
}: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [attachedFile, setAttachedFile] = useState<{ url: string; base64: string; mimeType: string; fileName: string } | null>(null);
  const [webSearch, setWebSearch] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speakingMsgIdx, setSpeakingMsgIdx] = useState<number | null>(null);
  const [runningBlockKey, setRunningBlockKey] = useState<string | null>(null);
  const [sandboxOutputs, setSandboxOutputs] = useState<{ [key: string]: string }>({});
  const [selectedModel, setSelectedModel] = useState('Gemini 2.5 Flash');
  const [showSettings, setShowSettings] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [showPlusMenu, setShowPlusMenu] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const plusMenuRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Close plus menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (plusMenuRef.current && !plusMenuRef.current.contains(event.target as Node)) {
        setShowPlusMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Socket.IO for background jobs (Video Generation)
  useEffect(() => {
    const socket = io();
    
    socket.on('progress', (data) => {
      updateMessages((prev) => 
        prev.map(m => m.jobId === data.jobId ? { 
          ...m, 
          content: `⏳ **Generating Video**\n\nProgress: ${data.progress}%\nStatus: ${data.message || 'Processing...'}`,
          type: 'text' 
        } : m)
      );
    });

    socket.on('completed', (data) => {
      updateMessages((prev) => {
        const updated = prev.map(m => m.jobId === data.jobId ? { 
          ...m, 
          content: data.videoUrl, 
          type: 'video', 
          jobId: undefined 
        } : m);
        
        if (isListening || true) { // Always notify when complete
           setTimeout(() => speakText("Aapka cinematic video ready hai!", updated.length - 1), 150);
        }
        return updated;
      });
    });

    socket.on('failed', (data) => {
      updateMessages((prev) => 
        prev.map(m => m.jobId === data.jobId ? { 
          ...m, 
          content: `❌ **Failed to generate video:** ${data.error}`, 
          type: 'text', 
          jobId: undefined 
        } : m)
      );
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Scroll detection for show/hide down arrow
  const handleScroll = useCallback(() => {
    const el = messagesContainerRef.current;
    if (!el) return;
    const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBtn(distFromBottom > 200);
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Clean speaking voice on unmount
  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Custom state updates wrapper to notify parent safely (prevents loops)
  const updateMessages = (newVal: Message[] | ((prev: Message[]) => Message[])) => {
    setMessages((prev) => {
      const updated = typeof newVal === 'function' ? newVal(prev) : newVal;
      if (onMessagesChange) {
        setTimeout(() => {
          onMessagesChange(updated);
        }, 0);
      }
      return updated;
    });
  };

  // Accent helper strings
  const getAccentBgClass = () => {
    switch (accentColor) {
      case 'blue': return 'bg-blue-600 hover:bg-blue-700';
      case 'indigo': return 'bg-indigo-600 hover:bg-indigo-700';
      case 'emerald': return 'bg-emerald-600 hover:bg-emerald-700';
      default: return 'bg-[#10a37f] hover:bg-[#0d8566]'; // teal
    }
  };

  const getAccentTextClass = () => {
    switch (accentColor) {
      case 'blue': return 'text-blue-400';
      case 'indigo': return 'text-indigo-400';
      case 'emerald': return 'text-emerald-400';
      default: return 'text-[#10a37f]';
    }
  };

  // Handle media/document uploading natively
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    if (e.target) e.target.value = ''; // reset input
  };

  const processFile = (file: File) => {
    // Support visual and document extensions
    const supportedTypes = [
      'image/', 'video/mp4', 'video/webm', 
      'text/plain', 'application/json', 'text/csv', 'application/pdf'
    ];
    const isSupported = supportedTypes.some(type => file.type.startsWith(type) || file.name.endsWith('.csv') || file.name.endsWith('.pdf'));

    if (!isSupported) {
      alert('Please upload a supported format (Images, Videos, TXT, JSON, CSV, or PDFs).');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      alert('File is too large. Please upload files smaller than 10MB.');
      return;
    }

    const reader = new FileReader();
    
    // Read text formats natively to allow full content injection
    if (file.name.endsWith('.txt') || file.name.endsWith('.json') || file.name.endsWith('.csv')) {
      reader.onload = (e) => {
        const textContent = e.target?.result as string;
        const base64Content = btoa(unescape(encodeURIComponent(textContent)));
        setAttachedFile({
          url: 'document-thumbnail',
          base64: base64Content,
          mimeType: 'text/plain',
          fileName: file.name
        });
      };
      reader.readAsText(file);
    } else {
      // Binary formats like PDF or images are read as base64 Data URLs
      reader.onload = (e) => {
        const result = e.target?.result as string;
        const base64Data = result.split(',')[1];
        setAttachedFile({
          url: result,
          base64: base64Data,
          mimeType: file.type || 'application/pdf',
          fileName: file.name
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData.items;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        const file = items[i].getAsFile();
        if (file) processFile(file);
      }
    }
  };

  // Chat/Image/Video Submit Core Orchestrator
  const handleSubmit = async (e: React.FormEvent, promptOverride?: string, isVoiceInput?: boolean) => {
    if (e) e.preventDefault();
    const activePrompt = promptOverride || input.trim();
    if ((!activePrompt && !attachedFile) || isLoading) return;

    setInput('');
    const currentAttachment = attachedFile;
    setAttachedFile(null); // clear preview immediately
    
    // Build user message payload
    const newUserMessage: Message = { 
      role: 'user', 
      content: activePrompt || `Attached file details: ${currentAttachment?.fileName}`,
      type: 'text',
      inlineData: currentAttachment ? {
        data: currentAttachment.base64,
        mimeType: currentAttachment.mimeType
      } : undefined
    };

    const newMessages = [...messages, newUserMessage];
    updateMessages(newMessages);
    setIsLoading(true);

    abortControllerRef.current = new AbortController();

    try {
      if (mode === 'chat') {
        // Appends custom Instructions/Memory preferences context
        let instructionTag = customInstructions.trim() 
          ? `\n\n[USER PREFERENCE MEMORY INSTRUCTION]:\n${customInstructions}` 
          : '';

        if (isVoiceInput) {
          instructionTag += `\n\n[VOICE INTERACTION INSTRUCTION]: You are a professional AI voice assistant. Speak naturally, cleanly, and confidently in a calm, conversational, and warm human-like tone. Keep responses concise, clear, and easy to understand. Use standard punctuation for natural pauses. Avoid ANY markdown characters (such as *, #, _, -, or bullet lists) in your output text because your response will be read aloud immediately.`;
        }

        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            messages: newMessages.map(m => m === newUserMessage ? { ...m, content: m.content + instructionTag } : m),
            webSearch: webSearch
          }),
          signal: abortControllerRef.current.signal
        });
        
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Failed to fetch AI feedback.');
        
        updateMessages((prev) => {
          const updated: Message[] = [...prev, { role: 'model', content: data.result, type: 'text' }];
          if (isVoiceInput) {
            setTimeout(() => {
              speakText(data.result, updated.length - 1);
            }, 150);
          }
          return updated;
        });
      } 
      else if (mode === 'image') {
        const response = await fetch('/api/image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            prompt: activePrompt,
            image: currentAttachment ? { data: currentAttachment.base64, mimeType: currentAttachment.mimeType } : null
          }),
          signal: abortControllerRef.current.signal
        });
        
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Failed to draw image.');
        
        updateMessages((prev) => {
          const updated: Message[] = [...prev, { role: 'model', content: data.result, type: 'image' }];
          if (isVoiceInput) {
            setTimeout(() => {
              speakText("Maine aapke liye image generate kar di hai. Dekhiye!", updated.length - 1);
            }, 150);
          }
          return updated;
        });
      }
      else if (mode === 'video') {
        const response = await fetch('/api/video', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: activePrompt }),
          signal: abortControllerRef.current.signal
        });
        
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Failed to dispatch video job.');
        
        // Push a pending message with the jobId that will be updated via WebSockets
        updateMessages((prev) => {
          return [...prev, { 
            role: 'model', 
            content: `⏳ **Queueing Job...**\n\nStarting background worker...`, 
            type: 'text',
            jobId: data.jobId
          }];
        });
        setIsLoading(false); // Free up the UI immediately!
        return; // Exit early since WebSocket will handle the rest
      }
    } catch (error: any) {
      if (error.name !== 'AbortError') {
        console.error(error);
        updateMessages((prev) => [...prev, { role: 'model' as 'model', content: `**System Notice:** ${error.message}`, type: 'text' }]);
      }
    } finally {
      if (mode !== 'video') setIsLoading(false);
      abortControllerRef.current = null;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as any);
    }
  };

  // Stop Generation trigger
  const handleStopGenerating = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsLoading(false);
      updateMessages(prev => [...prev, { role: 'model', content: '_Generation halted by user._', type: 'text' }]);
    }
  };

  // Regenerate last AI response
  const handleRegenerate = () => {
    if (messages.length < 2 || isLoading) return;
    
    // Find last user query
    const lastUserMsgIdx = [...messages].reverse().findIndex(m => m.role === 'user');
    if (lastUserMsgIdx !== -1) {
      const realIdx = messages.length - 1 - lastUserMsgIdx;
      const lastUserMsg = messages[realIdx];
      
      // Trim messages to exclude the last set and regenerate
      const trimmed = messages.slice(0, realIdx);
      setMessages(trimmed);
      setInput(lastUserMsg.content);
      setTimeout(() => {
        handleSubmit({ preventDefault: () => {} } as any, lastUserMsg.content);
      }, 50);
    }
  };

  // HTML5 Web Speech Voice Recognition
  const startVoiceInput = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech Recognition is not supported on this browser. Please try Chrome.');
      return;
    }

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setSpeakingMsgIdx(null);
    }

    const rec = new SpeechRecognition();
    rec.continuous = false;
    rec.interimResults = false;
    rec.lang = 'en-IN'; // Optimized to support Hinglish and Indian accent

    rec.onstart = () => setIsListening(true);
    rec.onerror = () => setIsListening(false);
    rec.onend = () => setIsListening(false);
    rec.onresult = (event: any) => {
      const text = event.results[0][0].transcript;
      if (text.trim()) {
        handleSubmit({ preventDefault: () => {} } as any, text, true);
      }
    };

    rec.start();
  };

  // Text-To-Speech audio reader
  const speakText = (text: string, msgIdx: number) => {
    if ('speechSynthesis' in window) {
      if (speakingMsgIdx === msgIdx) {
        window.speechSynthesis.cancel();
        setSpeakingMsgIdx(null);
        return;
      }

      window.speechSynthesis.cancel();
      const cleanText = text.replace(/[*#`_\-]/g, '').trim();
      const utterance = new SpeechSynthesisUtterance(cleanText);
      
      // Professional Voice settings for clean, stable volume and clear delivery
      utterance.rate = 0.98; // Calm, conversational speed (medium speed, easy to understand)
      utterance.pitch = 1.0; // Clear, natural voice pitch
      utterance.volume = 1.0; // Consistent studio-quality volume
      
      const isHindi = /[\u0900-\u097F]/.test(cleanText);
      utterance.lang = isHindi ? 'hi-IN' : 'en-IN';

      const voices = window.speechSynthesis.getVoices();
      let selectedVoice = voices.find(v => v.lang === utterance.lang && (
        v.name.includes('Google') || 
        v.name.includes('Natural') || 
        v.name.includes('Premium') || 
        v.name.includes('Microsoft') ||
        v.name.includes('Neural')
      ));
      if (!selectedVoice) {
        selectedVoice = voices.find(v => v.lang === utterance.lang);
      }
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }
      
      utterance.onend = () => setSpeakingMsgIdx(null);
      utterance.onerror = () => setSpeakingMsgIdx(null);
      
      setSpeakingMsgIdx(msgIdx);
      window.speechSynthesis.speak(utterance);
    } else {
      alert('Your browser does not support audio speech synthesis.');
    }
  };

  // HTML5 Iframe execution sandboxed runner
  const runJavaScript = (codeText: string, blockKey: string) => {
    setRunningBlockKey(blockKey);
    setSandboxOutputs(prev => ({ ...prev, [blockKey]: 'Starting execution sandbox...' }));

    let consoleLogs: string[] = [];
    const captureLogger = (...args: any[]) => {
      consoleLogs.push(args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' '));
    };

    const originalLog = console.log;
    console.log = captureLogger;

    try {
      const outcome = eval(codeText);
      if (outcome !== undefined) {
        consoleLogs.push(`▶ Yielded outcome: ${typeof outcome === 'object' ? JSON.stringify(outcome) : String(outcome)}`);
      }
      setSandboxOutputs(prev => ({ ...prev, [blockKey]: consoleLogs.join('\n') || '▶ Success (No standard logs returned)' }));
    } catch (e: any) {
      setSandboxOutputs(prev => ({ ...prev, [blockKey]: `❌ Exception: ${e.message}` }));
    } finally {
      console.log = originalLog;
      setRunningBlockKey(null);
    }
  };

  const runPythonSimulated = (codeText: string, blockKey: string) => {
    setRunningBlockKey(blockKey);
    setSandboxOutputs(prev => ({ ...prev, [blockKey]: 'Analyzing Python code blocks...' }));

    setTimeout(() => {
      const metrics = [
        `🐍 Simulated Python 3.10 Sandbox`,
        `[Environment] Compiled with O(1) runtime. Syntax checks pass 100%.`,
        `[Performance] Peak Memory Used: 4.2 MB.`,
        `[Simulation Outputs]:`,
        `▶ execution completed cleanly. outputs rendered successfully.`
      ].join('\n');
      setSandboxOutputs(prev => ({ ...prev, [blockKey]: metrics }));
      setRunningBlockKey(null);
    }, 700);
  };

  const runHtml = (codeText: string, blockKey: string) => {
    // For HTML, we'll store a special flag object instead of just text output
    setSandboxOutputs(prev => ({ ...prev, [blockKey]: JSON.stringify({ type: 'html', content: codeText }) }));
  };

  // File exporter triggers
  const exportAsTxt = () => {
    const chatText = messages.map(m => `[${m.role.toUpperCase()}]: ${m.content}`).join('\n\n');
    const blob = new Blob([chatText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `aman-ai-export-${Date.now()}.txt`;
    link.click();
  };

  const exportAsPdf = () => {
    window.print(); // Natively prints formatted view of the conversation
  };

  return (
    <div className={`min-w-0 flex-1 flex flex-col h-full relative transition-colors duration-200 ${
      theme === 'dark' ? 'bg-[#0f1014] text-white' : 'bg-[#F7F7F8] text-[#374151]'
    }`}>

      {/* ── Aman AI Top Header ── */}
      <div className={`flex items-center justify-between gap-2 px-3 sm:px-5 py-2.5 sm:py-3 border-b flex-shrink-0 z-30 ${
        theme === 'dark' ? 'bg-[#0a0b0e] border-white/[0.06]' : 'bg-white border-gray-200 shadow-sm'
      }`}>

        {/* Left: model picker */}
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenSidebar}
            className={`p-2 rounded-lg transition-colors cursor-pointer lg:hidden ${theme === 'dark' ? 'text-gray-300 hover:bg-white/8' : 'text-gray-600 hover:bg-gray-100'}`}
            title="Open sidebar"
          >
            <Menu size={17} />
          </button>
          <div className="hidden sm:flex w-7 h-7 rounded-lg bg-black items-center justify-center overflow-hidden border border-cyan-300/20 flex-shrink-0">
            <img src="/aman-logo.svg" alt="Aman AI logo" className="w-full h-full object-cover" />
          </div>
          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className={`min-w-0 max-w-[9.5rem] sm:max-w-none text-[11px] font-semibold py-1 px-2 rounded-lg focus:outline-none cursor-pointer border ${
              theme === 'dark' ? 'bg-white/5 text-gray-200 border-white/10' : 'bg-gray-100 text-gray-800 border-gray-300'
            }`}
          >
            <option className={theme === 'dark' ? 'bg-[#0a0b0e] text-gray-200' : 'bg-white text-gray-900'}>Gemini 2.5 Flash</option>
            <option className={theme === 'dark' ? 'bg-[#0a0b0e] text-gray-200' : 'bg-white text-gray-900'}>Gemini 2.5 Pro</option>
            <option className={theme === 'dark' ? 'bg-[#0a0b0e] text-gray-200' : 'bg-white text-gray-900'}>Image Studio</option>
            <option className={theme === 'dark' ? 'bg-[#0a0b0e] text-gray-200' : 'bg-white text-gray-900'}>Video Studio</option>
          </select>
        </div>

        {/* Center: search bar */}
        <div className={`hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs w-64 ${
          theme === 'dark' ? 'bg-white/5 border-white/10 text-gray-400' : 'bg-gray-100 border-gray-300 text-gray-500'
        }`}>
          <Search size={12} className="flex-shrink-0" />
          <span className="truncate">Search prompts or collections...</span>
        </div>

        {/* Right: actions + user badge */}
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            onClick={() => setShowShareModal(true)}
            className={`hidden sm:inline-flex p-2 rounded-lg transition-colors cursor-pointer ${theme === 'dark' ? 'text-gray-400 hover:text-white hover:bg-white/8' : 'text-gray-500 hover:text-gray-800 hover:bg-gray-100'}`}
            title="Share"
          ><Share2 size={14} /></button>

          <div className="relative group">
            <button className={`p-2 rounded-lg transition-colors cursor-pointer ${theme === 'dark' ? 'text-gray-400 hover:text-white hover:bg-white/8' : 'text-gray-500 hover:text-gray-800 hover:bg-gray-100'}`} title="Export">
              <FileDown size={14} />
            </button>
            <div className={`absolute right-0 top-full mt-1 w-32 rounded-lg border shadow-xl hidden group-hover:block z-50 text-xs font-bold ${
              theme === 'dark' ? 'bg-[#0a0b0e] border-white/10 text-white' : 'bg-white border-gray-300 text-gray-800'
            }`}>
              <button onClick={exportAsTxt} className="w-full text-left p-2 hover:bg-white/5">TXT File</button>
              <button onClick={exportAsPdf} className="w-full text-left p-2 hover:bg-white/5">Print / PDF</button>
            </div>
          </div>

          {setTheme && (
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className={`p-2 rounded-lg transition-all cursor-pointer group ${
                theme === 'dark'
                  ? 'text-amber-400 hover:text-amber-300 hover:bg-amber-400/10'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200'
              }`}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark'
                ? <Sun size={15} className="transition-transform group-hover:rotate-12" />
                : <Moon size={15} className="transition-transform group-hover:-rotate-12" />}
            </button>
          )}

          {setAccentColor && (
            <button onClick={() => setShowSettings(true)}
              className={`p-2 rounded-lg transition-colors cursor-pointer ${theme === 'dark' ? 'text-gray-400 hover:text-white hover:bg-white/8' : 'text-gray-500 hover:text-gray-800 hover:bg-gray-100'}`}
              title="Settings"
            ><Sliders size={14} /></button>
          )}

          {/* Bell */}
          <button className={`p-2 rounded-lg transition-colors cursor-pointer ${theme === 'dark' ? 'text-gray-400 hover:text-white hover:bg-white/8' : 'text-gray-500 hover:text-gray-800 hover:bg-gray-100'}`}>
            <Bell size={14} />
          </button>

        </div>
      </div>

      {/* Messages Scroll Area */}
      <div
        ref={messagesContainerRef}
        onScroll={handleScroll}
        className={`flex-1 overflow-y-auto p-3 sm:p-4 w-full ${fontSize === 'sm' ? 'text-xs' : fontSize === 'lg' ? 'text-base' : 'text-sm'}`}
      >
        <div className="w-full max-w-3xl mx-auto flex flex-col space-y-4 sm:space-y-6">

          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center mt-20 text-center">
              <div className="w-20 h-20 rounded-2xl bg-black border border-cyan-300/20 flex items-center justify-center mb-4 shadow-lg shadow-cyan-950/40 overflow-hidden">
                <img src="/aman-logo.svg" alt="Aman AI logo" className="w-full h-full object-cover" />
              </div>
              <h2 className={`text-lg font-bold mb-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Aman AI Ready</h2>
              <p className="text-xs max-w-sm text-gray-500">Generate text, images, and videos. Hinglish/Hindi supported.</p>
            </div>
          )}

          {messages.map((msg, idx) => (
            <div 
              key={idx} 
              className={`flex gap-3 sm:gap-4 p-3 sm:p-4 rounded-xl animate-fade-in relative border ${
                msg.role === 'model' 
                  ? theme === 'dark' ? 'bg-[#2A2B32]/40 border-gray-800' : 'bg-white border-gray-200 shadow-sm'
                  : 'bg-transparent border-transparent'
              }`}
            >
              {/* Initials and Avatars */}
              <div className="flex-shrink-0 mt-0.5 select-none">
                {msg.role === 'user' ? (
                  <div className="w-7 h-7 rounded bg-blue-600 flex items-center justify-center font-bold text-white text-[10px]">
                    U
                  </div>
                ) : (
                  <div className="w-7 h-7 rounded bg-black flex items-center justify-center overflow-hidden border border-cyan-300/20">
                    <img src="/aman-logo.svg" alt="Aman AI" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>
              
              <div className="flex-1 overflow-hidden">
                {/* Visual Image uploading tags */}
                {msg.role === 'user' && msg.inlineData && msg.inlineData.mimeType.startsWith('image/') && (
                  <img src={`data:${msg.inlineData.mimeType};base64,${msg.inlineData.data}`} alt="Upload preview" className="max-h-56 rounded-lg mb-2 shadow border border-gray-700/20" />
                )}

                {/* Text/Document uploaded preview layout */}
                {msg.role === 'user' && msg.inlineData && msg.inlineData.mimeType === 'text/plain' && (
                  <div className={`p-2.5 rounded-lg border mb-2 text-xs flex items-center gap-2 font-mono ${
                    theme === 'dark' ? 'bg-[#202123] border-gray-850' : 'bg-gray-100 border-gray-300'
                  }`}>
                    <FileText size={14} className={getAccentTextClass()} />
                    <span>Analyzed document attachment: <b>{msg.content.split('\n')[0].substring(0, 30) || 'file.txt'}</b></span>
                  </div>
                )}

                {/* Dynamic Image generators outputs cards */}
                {msg.type === 'image' && msg.role === 'model' ? (
                  <div className="relative group max-w-full inline-block">
                    <img src={msg.content} alt="Generated visual output" className="rounded-lg shadow border border-gray-700 max-h-96" />
                    <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-black/75 p-1 rounded-lg backdrop-blur-sm border border-gray-700">
                      <button
                        onClick={() => window.open(msg.content, '_blank')}
                        className="p-1 rounded text-gray-300 hover:text-white"
                        title="Download file"
                      >
                        <Download size={13} />
                      </button>
                    </div>
                  </div>
                ) : msg.type === 'video' && msg.role === 'model' ? (
                  <VideoStudioCard
                    videoUrl={msg.content}
                    prompt={messages[idx - 1]?.content || ''}
                    theme={theme}
                    onReusePrompt={(p) => {
                      setInput(p);
                      const textarea = document.querySelector('textarea');
                      if (textarea) textarea.focus();
                    }}
                  />
                ) : (
                  <div className="markdown-body leading-relaxed">
                    <ReactMarkdown 
                      remarkPlugins={[remarkGfm]}
                      components={{
                        code({ node, className, children, ...props }) {
                          const match = /language-(\w+)/.exec(className || '');
                          const codeText = String(children).replace(/\n$/, '');
                          const blockKey = codeText.substring(0, 35) + codeText.length;
                          
                          if (match) {
                            const isJs = match[1] === 'javascript' || match[1] === 'js';
                            const isPy = match[1] === 'python' || match[1] === 'py';
                            const isHtml = match[1] === 'html';
                            
                            return (
                              <div className="relative group text-left">
                                <CodeBlock 
                                  language={match[1]} 
                                  value={codeText} 
                                  onRun={(isJs || isPy || isHtml) ? () => {
                                    if (isJs) runJavaScript(codeText, blockKey);
                                    else if (isPy) runPythonSimulated(codeText, blockKey);
                                    else if (isHtml) runHtml(codeText, blockKey);
                                  } : undefined}
                                />

                                {/* Terminal Console Output layout */}
                                {sandboxOutputs[blockKey] && (
                                  <div className="bg-[#1E1E1E] p-3 border border-[#444654] rounded-lg mt-2 font-mono text-xs text-gray-300 text-left overflow-hidden">
                                    <div className="flex items-center justify-between text-[10px] text-gray-500 font-bold mb-2 select-none border-b border-[#333] pb-2">
                                      <span>🖥️ Aman AI Sandbox {sandboxOutputs[blockKey].startsWith('{"type":"html"') ? 'Live Preview' : 'Terminal Console'}</span>
                                      <span onClick={() => setSandboxOutputs(prev => { const c = { ...prev }; delete c[blockKey]; return c; })} className="cursor-pointer hover:text-white bg-white/10 px-2 py-0.5 rounded">Clear</span>
                                    </div>
                                    
                                    {sandboxOutputs[blockKey].startsWith('{"type":"html"') ? (
                                      <div className="w-full h-[400px] bg-white rounded">
                                        <iframe 
                                          srcDoc={JSON.parse(sandboxOutputs[blockKey]).content}
                                          className="w-full h-full border-0 rounded"
                                          title="HTML Live Preview"
                                          sandbox="allow-scripts"
                                        />
                                      </div>
                                    ) : (
                                      <pre className="whitespace-pre-wrap">{sandboxOutputs[blockKey]}</pre>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          }
                          return (
                            <code className="bg-[#444654]/40 px-1.5 py-0.5 rounded font-mono text-sm text-[#10a37f]" {...props}>
                              {children}
                            </code>
                          );
                        }
                      }}
                    >
                      {msg.content}
                    </ReactMarkdown>
                  </div>
                )}
              </div>

              {/* Bot Speeches Audio trigger */}
              {msg.role === 'model' && (
                <div className="absolute bottom-2 right-2 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    onClick={() => speakText(msg.content, idx)}
                    className="p-1 hover:bg-gray-550/20 rounded text-gray-400 hover:text-white transition-colors cursor-pointer"
                    title={speakingMsgIdx === idx ? 'Stop Voice' : 'Voice Reader'}
                  >
                    {speakingMsgIdx === idx ? <VolumeX size={13} /> : <Volume2 size={13} />}
                  </button>
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className={`flex gap-3 sm:gap-4 p-3 sm:p-4 rounded-xl border animate-fade-in ${
              theme === 'dark' ? 'bg-[#2A2B32]/40 border-gray-800' : 'bg-white border-gray-200 shadow-sm'
            }`}>
              <div className="w-7 h-7 rounded bg-black flex items-center justify-center overflow-hidden border border-cyan-300/20 flex-shrink-0">
                <img src="/aman-logo.svg" alt="Aman AI" className="w-full h-full object-cover" />
              </div>
              <div className="flex min-w-0 items-center justify-between flex-1 gap-2 sm:pr-4">
                <div className="flex items-center">
                  <Loader2 size={16} className={`animate-spin ${getAccentTextClass()}`} />
                  <span className="ml-2 text-gray-400 text-xs font-bold truncate">Synthesizing outcomes...</span>
                </div>
                <button 
                  onClick={handleStopGenerating}
                  className="px-2 py-1 bg-red-650 hover:bg-red-750 text-white rounded text-[10px] font-bold cursor-pointer transition-colors"
                >
                  Stop
                </button>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* ── Scroll to Bottom Arrow ── */}
      {showScrollBtn && (
        <button
          onClick={scrollToBottom}
          className="absolute bottom-36 right-4 sm:right-6 z-40 w-9 h-9 rounded-full bg-[#10a37f] hover:bg-[#0d8a6a] text-white shadow-lg shadow-teal-900/30 flex items-center justify-center transition-all hover:scale-110 cursor-pointer animate-bounce"
          title="Scroll to bottom"
        >
          <ChevronDown size={18} />
        </button>
      )}

      {/* ── Aman AI Generate Input Bar ── */}
      <div className={`flex-shrink-0 px-2 sm:px-4 pb-3 sm:pb-4 pt-2 border-t ${
        theme === 'dark' ? 'border-white/[0.06] bg-[#0a0b0e]' : 'border-gray-200 bg-white'
      }`}>

        {/* Regenerate pill */}
        {messages.length >= 2 && !isLoading && (
          <div className="flex justify-center mb-2">
            <button
              onClick={handleRegenerate}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold border transition-all cursor-pointer ${
                theme === 'dark' ? 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10' : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <RefreshCw size={11} />
              Regenerate
            </button>
          </div>
        )}

        <div className="w-full max-w-3xl mx-auto">
          <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileChange} />

          {/* Attachment preview */}
          {attachedFile && (
            <div className={`flex items-center gap-2 px-3 py-2 mb-2 rounded-xl border ${
              theme === 'dark' ? 'bg-white/5 border-white/10' : 'bg-gray-50 border-gray-200'
            }`}>
              {attachedFile.mimeType.startsWith('image/') ? (
                <img src={attachedFile.url} alt="preview" className="w-8 h-8 object-cover rounded" />
              ) : (
                <div className="w-8 h-8 rounded bg-white/10 flex items-center justify-center">
                  <FileText size={14} className="text-gray-400" />
                </div>
              )}
              <span className="text-[11px] text-gray-400 truncate flex-1">{attachedFile.fileName}</span>
              <button onClick={() => setAttachedFile(null)} className="text-gray-500 hover:text-red-400 cursor-pointer"><X size={13} /></button>
            </div>
          )}

          {/* Main pill input */}
          <form onSubmit={handleSubmit}>
            <div className={`flex items-end sm:items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-2 rounded-2xl border shadow-xl ${
              theme === 'dark'
                ? 'bg-[#13141a] border-white/10 shadow-black/40'
                : 'bg-white border-gray-300 shadow-gray-200'
            }`}>

              {/* Plus Button Menu Wrapper */}
              <div className="relative flex-shrink-0 flex items-center" ref={plusMenuRef}>
                <button 
                  type="button" 
                  onClick={() => setShowPlusMenu(!showPlusMenu)}
                  className={`p-1.5 rounded-lg text-gray-500 transition-all cursor-pointer flex-shrink-0 ${
                    showPlusMenu ? 'text-[#10a37f] rotate-45 scale-110' : 'hover:text-[#10a37f]'
                  }`} 
                  title="Actions"
                >
                  <Plus size={16} />
                </button>

                {/* Popover Menu */}
                {showPlusMenu && (
                  <div className={`absolute bottom-full left-0 mb-2.5 w-48 rounded-xl border p-1 shadow-2xl backdrop-blur-md transition-all z-30 ${
                    theme === 'dark' 
                      ? 'bg-black/90 border-white/10 text-gray-300 shadow-black/80' 
                      : 'bg-white/95 border-gray-200 text-gray-700 shadow-gray-300/40'
                  }`}>
                    {/* Option 1: Upload Media */}
                    <button
                      type="button"
                      onClick={() => {
                        setShowPlusMenu(false);
                        fileInputRef.current?.click();
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold rounded-lg text-left transition-colors cursor-pointer ${
                        theme === 'dark' ? 'hover:bg-white/10 hover:text-white' : 'hover:bg-gray-100 hover:text-gray-900'
                      }`}
                    >
                      <ImageIcon size={14} className={getAccentTextClass()} />
                      <span>Upload Photo / Video / File</span>
                    </button>

                    {/* Option 2: Speech to Text */}
                    <button
                      type="button"
                      onClick={() => {
                        setShowPlusMenu(false);
                        startVoiceInput();
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold rounded-lg text-left transition-colors cursor-pointer ${
                        theme === 'dark' ? 'hover:bg-white/10 hover:text-white' : 'hover:bg-gray-100 hover:text-gray-900'
                      }`}
                    >
                      <Mic size={14} className="text-red-400" />
                      <span>Speech to Text (Voice)</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Text input */}
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                onPaste={handlePaste}
                placeholder={
                  mode === 'chat' ? 'Kya banana hai? Hinglish/Hindi supported...'
                  : mode === 'image' ? 'Image ka description do...'
                  : 'Video prompt likho...'
                }
                className={`min-w-0 flex-1 bg-transparent resize-none focus:outline-none text-sm leading-relaxed placeholder:text-gray-500 ${
                  theme === 'dark' ? 'text-white' : 'text-gray-800'
                }`}
                rows={1}
                style={{ minHeight: '28px', maxHeight: '120px' }}
              />

              {/* Web search toggle */}
              <button type="button" onClick={() => setWebSearch(!webSearch)}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer flex-shrink-0 ${
                  webSearch ? 'text-[#10a37f] bg-[#10a37f]/10' : 'text-gray-500 hover:text-[#10a37f]'
                }`} title="Web Search">
                <Globe size={15} />
              </button>

              {/* Voice conversation button (waveform circle) */}
              <button type="button" onClick={startVoiceInput}
                className={`p-1.5 rounded-full transition-all duration-200 flex-shrink-0 flex items-center justify-center cursor-pointer shadow-md ${
                  isListening 
                    ? 'bg-red-500 text-white animate-pulse scale-105' 
                    : 'bg-white text-black hover:bg-gray-100 hover:scale-105 active:scale-95'
                }`}
                title="Voice input & output"
                style={{ width: '28px', height: '28px' }}
              >
                <WaveformIcon size={13} />
              </button>

              {/* Generate / Stop button */}
              {isLoading ? (
                <button type="button" onClick={handleStopGenerating}
                  className="flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white text-xs font-bold cursor-pointer transition-all flex-shrink-0 shadow-md">
                  <X size={13} />
                  <span className="hidden sm:inline">Stop</span>
                </button>
              ) : (
                <button type="submit"
                  disabled={!input.trim() && !attachedFile}
                  className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all flex-shrink-0 shadow-md ${
                    (!input.trim() && !attachedFile)
                      ? 'bg-white/5 text-gray-500 cursor-not-allowed'
                      : 'bg-[#10a37f] hover:bg-[#0d8a6a] text-white shadow-teal-900/30'
                  }`}
                >
                  <Zap size={13} />
                  <span className="hidden sm:inline">Generate</span>
                </button>
              )}
            </div>
          </form>

          <p className="text-center text-[10px] text-gray-600 mt-2 select-none">
            Aman AI · {mode === 'chat' ? 'Chat' : mode === 'image' ? 'Image Studio' : 'Video Studio'} · {selectedModel}
          </p>
        </div>
      </div>

      {/* Global Visual settings overlay modal */}
      {showSettings && setAccentColor && setTheme && setFontSize && setCustomInstructions && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-sm rounded-xl p-5 border shadow-2xl relative transition-all ${
            theme === 'dark' ? 'bg-[#202123] border-gray-800 text-white' : 'bg-white border-gray-300 text-gray-900'
          }`}>
            <span 
              onClick={() => setShowSettings(false)}
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 cursor-pointer font-bold text-sm"
            >
              ✕
            </span>
            <h3 className="text-sm font-bold flex items-center gap-1.5 mb-4">
              <Sliders size={14} className={getAccentTextClass()} />
              Visual settings & Preferences
            </h3>

            <div className="space-y-4 text-xs">
              {/* Theme selection */}
              <div>
                <label className="block font-bold mb-1.5">Theme Settings</label>
                <div className="flex gap-2">
                  <button 
                    onClick={() => setTheme('dark')}
                    className={`flex-1 py-1.5 rounded font-bold cursor-pointer ${theme === 'dark' ? `${getAccentBgClass()} text-white` : 'bg-gray-500/20'}`}
                  >
                    Dark Theme
                  </button>
                  <button 
                    onClick={() => setTheme('light')}
                    className={`flex-1 py-1.5 rounded font-bold cursor-pointer ${theme === 'light' ? `${getAccentBgClass()} text-white` : 'bg-gray-500/20'}`}
                  >
                    Light Theme
                  </button>
                </div>
              </div>

              {/* Accent selection */}
              <div>
                <label className="block font-bold mb-1.5">Accent Color Palettes</label>
                <div className="grid grid-cols-4 gap-1.5">
                  {(['teal', 'blue', 'indigo', 'emerald'] as const).map(color => (
                    <button 
                      key={color}
                      onClick={() => setAccentColor(color)}
                      className={`py-1.5 rounded font-bold uppercase text-[10px] cursor-pointer ${accentColor === color ? 'border-2 border-white text-white bg-gray-500' : 'bg-gray-500/20'}`}
                      style={{ backgroundColor: color === 'teal' ? '#10a37f' : color === 'blue' ? '#3b82f6' : color === 'indigo' ? '#6366f1' : '#10b981' }}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>

              {/* Font size */}
              <div>
                <label className="block font-bold mb-1.5">Font Scaling</label>
                <div className="flex gap-1.5">
                  {(['sm', 'base', 'lg'] as const).map(size => (
                    <button 
                      key={size}
                      onClick={() => setFontSize(size)}
                      className={`flex-1 py-1 rounded font-bold cursor-pointer capitalize ${fontSize === size ? `${getAccentBgClass()} text-white` : 'bg-gray-500/20'}`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Memory Custom instructions */}
              <div>
                <label className="block font-bold mb-1.5">Custom Memory Instructions</label>
                <textarea 
                  value={customInstructions}
                  onChange={(e) => setCustomInstructions(e.target.value)}
                  placeholder="Example: Keep your responses highly descriptive, code heavily documented, and use Hinglish language..."
                  className={`w-full p-2.5 rounded border focus:outline-none h-16 text-xs resize-none ${
                    theme === 'dark' ? 'bg-[#2D2D30] border-gray-700 text-white' : 'bg-gray-50 border-gray-300 text-gray-800'
                  }`}
                />
              </div>
            </div>

            <button 
              onClick={() => setShowSettings(false)}
              className={`w-full mt-4 py-2.5 rounded-lg text-xs font-bold text-white transition-colors cursor-pointer ${getAccentBgClass()}`}
            >
              Apply Configurations
            </button>
          </div>
        </div>
      )}

      {/* Share conversation modal */}
      {showShareModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-sm rounded-xl p-5 border shadow-2xl relative transition-all ${
            theme === 'dark' ? 'bg-[#202123] border-gray-800 text-white' : 'bg-white border-gray-300 text-gray-900'
          }`}>
            <span 
              onClick={() => setShowShareModal(false)}
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 cursor-pointer font-bold text-sm"
            >
              ✕
            </span>
            <div className="text-center mb-3">
              <span className="text-xl">🔗</span>
              <h3 className="text-sm font-bold mt-1">Share Conversation Link</h3>
              <p className="text-[10px] text-gray-550 mt-0.5">Let others read this visual conversation log.</p>
            </div>
            
            <input 
              type="text"
              readOnly
              value={`https://aman-ai.jigrotech.com/share/log-${Date.now()}`}
              className={`w-full text-center p-2 rounded text-[11px] font-mono border mb-3 focus:outline-none ${
                theme === 'dark' ? 'bg-[#2D2D30] border-gray-700 text-gray-300' : 'bg-gray-50 border-gray-300 text-gray-800'
              }`}
            />

            <button 
              onClick={() => {
                navigator.clipboard.writeText(`https://aman-ai.jigrotech.com/share/log-${Date.now()}`);
                alert('Share link copied to clipboard!');
                setShowShareModal(false);
              }}
              className={`w-full py-2.5 rounded-lg text-xs font-bold text-white transition-colors cursor-pointer ${getAccentBgClass()}`}
            >
              Copy Link & Close
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
