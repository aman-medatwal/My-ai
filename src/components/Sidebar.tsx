'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  MessageSquare, Image as ImageIcon, Plus, Settings, Video,
  Trash2, LogOut, RotateCcw, Clock, LayoutDashboard,
  GalleryHorizontal, FileText, Search, Pin, Pencil, Download,
  Eye, X, Bell, Shield, KeyRound, Database, Languages,
  UserCog, Lock, Moon, Sun, Check
} from 'lucide-react';

interface Message {
  role: 'user' | 'model';
  content: string;
  type?: 'text' | 'image' | 'video';
  inlineData?: { data: string; mimeType: string };
}

interface ChatSession {
  id: string;
  title: string;
  mode: 'chat' | 'image' | 'video';
  messages: Message[];
  createdAt: number;
  updatedAt?: number;
  pinned?: boolean;
}

interface User { name: string; email: string; }

interface SidebarProps {
  currentMode: 'chat' | 'image' | 'video';
  setMode: (mode: 'chat' | 'image' | 'video') => void;
  onNewChat: (initialPrompt?: string) => void;
  sessions: ChatSession[];
  activeSessionId: string | null;
  onSelectSession: (id: string) => void;
  onDeleteSession: (id: string) => void;
  onRenameSession?: (id: string, title: string) => void;
  onTogglePinSession?: (id: string) => void;
  onClearHistory?: () => void;
  onDeleteGalleryItem?: (sessionId: string, messageIndex: number, kind: 'generated' | 'uploaded') => void;
  user: User | null;
  onLogout: () => void;
  trashSessions?: ChatSession[];
  onRestoreSession?: (session: ChatSession) => void;
  theme?: 'dark' | 'light';
  setTheme?: (theme: 'dark' | 'light') => void;
  onOpenSettings?: () => void;
  accentColor?: 'teal' | 'blue' | 'indigo' | 'emerald';
  setAccentColor?: (color: 'teal' | 'blue' | 'indigo' | 'emerald') => void;
  fontSize?: 'sm' | 'base' | 'lg';
  setFontSize?: (size: 'sm' | 'base' | 'lg') => void;
  customInstructions?: string;
  setCustomInstructions?: (value: string) => void;
  onClearAllData?: () => void;
  isOpen?: boolean;
  onClose?: () => void;
}

export default function Sidebar({
  currentMode, setMode, onNewChat, sessions = [], activeSessionId,
  onSelectSession, onDeleteSession, onRenameSession, onTogglePinSession,
  onClearHistory, onDeleteGalleryItem, user, onLogout,
  trashSessions = [], onRestoreSession, theme = 'dark', setTheme, onOpenSettings,
  accentColor = 'teal', setAccentColor, fontSize = 'base', setFontSize,
  customInstructions = '', setCustomInstructions, onClearAllData,
  isOpen = false, onClose
}: SidebarProps) {
  const [activeTab, setActiveTab] = useState<'studio' | 'history' | 'gallery' | 'settings' | 'trash'>('studio');
  const [historySearch, setHistorySearch] = useState('');
  const [historySort, setHistorySort] = useState<'latest' | 'oldest' | 'favorites'>('latest');
  const [gallerySearch, setGallerySearch] = useState('');
  const [galleryFilter, setGalleryFilter] = useState<'all' | 'generated' | 'uploaded' | 'downloaded'>('all');
  const [previewItem, setPreviewItem] = useState<GalleryItem | null>(null);
  const [downloadedItems, setDownloadedItems] = useState<string[]>([]);
  const [language, setLanguage] = useState('Hinglish');
  const [personality, setPersonality] = useState('Friendly');
  const [notifications, setNotifications] = useState(true);
  const [apiKey, setApiKey] = useState('');

  interface GalleryItem {
    id: string;
    sessionId: string;
    messageIndex: number;
    kind: 'generated' | 'uploaded';
    title: string;
    src: string;
    createdAt: number;
  }

  const getInitials = (name: string, email?: string) => {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }

    const emailNameParts = email?.split('@')[0]?.split(/[._-]+/).filter(Boolean) || [];
    if (emailNameParts.length >= 2) {
      return `${emailNameParts[0][0]}${emailNameParts[emailNameParts.length - 1][0]}`.toUpperCase();
    }

    return (parts[0] || 'Aman').charAt(0).toUpperCase();
  };

  const displayName = user ? user.name : 'Aman Medatwal';
  const isAman = user && user.name.toLowerCase().includes('aman');
  const displayPlan = isAman ? 'Pro Account' : 'Free Account';

  const navItems = [
    { key: 'studio', label: 'Studio', icon: LayoutDashboard },
    { key: 'history', label: 'History', icon: Clock },
    { key: 'gallery', label: 'Gallery', icon: GalleryHorizontal },
    { key: 'settings', label: 'Settings', icon: Settings },
  ];

  const isDark = theme === 'dark';
  const closeOnMobile = () => onClose?.();
  const panelClass = isDark ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200';
  const subtleText = isDark ? 'text-gray-400' : 'text-gray-500';
  const inputClass = `w-full rounded-lg border px-2.5 py-2 text-xs outline-none ${
    isDark ? 'bg-white/5 border-white/10 text-white placeholder:text-gray-600' : 'bg-white border-gray-300 text-gray-900 placeholder:text-gray-400'
  }`;

  useEffect(() => {
    try {
      setDownloadedItems(JSON.parse(localStorage.getItem('aman_ai_downloaded_gallery') || '[]'));
      setLanguage(localStorage.getItem('aman_ai_language') || 'Hinglish');
      setPersonality(localStorage.getItem('aman_ai_personality') || 'Friendly');
      setNotifications(localStorage.getItem('aman_ai_notifications') !== 'false');
      setApiKey(localStorage.getItem('aman_ai_api_key') || '');
    } catch (e) {}
  }, []);

  const savePreference = (key: string, value: string) => {
    localStorage.setItem(key, value);
  };

  const sortedSessions = useMemo(() => {
    const query = historySearch.trim().toLowerCase();
    const list = sessions.filter((session) => {
      const chatText = session.messages.map((message) => message.content).join(' ').toLowerCase();
      return session.title.toLowerCase().includes(query) || chatText.includes(query);
    });

    return list.sort((a, b) => {
      if (historySort === 'favorites') {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      }
      const aTime = a.updatedAt || a.createdAt;
      const bTime = b.updatedAt || b.createdAt;
      return historySort === 'oldest' ? aTime - bTime : bTime - aTime;
    });
  }, [historySearch, historySort, sessions]);

  const galleryItems = useMemo<GalleryItem[]>(() => {
    return sessions.flatMap((session) => (
      session.messages.flatMap((message, messageIndex) => {
        const items: GalleryItem[] = [];
        if (message.type === 'image' && message.role === 'model' && message.content) {
          items.push({
            id: `${session.id}-${messageIndex}-generated`,
            sessionId: session.id,
            messageIndex,
            kind: 'generated',
            title: session.title || 'Generated image',
            src: message.content,
            createdAt: session.updatedAt || session.createdAt,
          });
        }
        if (message.inlineData?.mimeType.startsWith('image/')) {
          items.push({
            id: `${session.id}-${messageIndex}-uploaded`,
            sessionId: session.id,
            messageIndex,
            kind: 'uploaded',
            title: message.content || session.title || 'Uploaded image',
            src: `data:${message.inlineData.mimeType};base64,${message.inlineData.data}`,
            createdAt: session.updatedAt || session.createdAt,
          });
        }
        return items;
      })
    ));
  }, [sessions]);

  const visibleGalleryItems = galleryItems.filter((item) => {
    const matchesSearch = item.title.toLowerCase().includes(gallerySearch.trim().toLowerCase());
    const matchesFilter = galleryFilter === 'all'
      || item.kind === galleryFilter
      || (galleryFilter === 'downloaded' && downloadedItems.includes(item.id));
    return matchesSearch && matchesFilter;
  });

  const downloadGalleryItem = (item: GalleryItem) => {
    const link = document.createElement('a');
    link.href = item.src;
    link.download = `aman-ai-${item.kind}-${Date.now()}.png`;
    link.click();

    const nextItems = Array.from(new Set([...downloadedItems, item.id]));
    setDownloadedItems(nextItems);
    localStorage.setItem('aman_ai_downloaded_gallery', JSON.stringify(nextItems));
  };

  const renameSession = (id: string, currentTitle: string) => {
    const nextTitle = window.prompt('Rename chat', currentTitle)?.trim();
    if (nextTitle) onRenameSession?.(id, nextTitle);
  };

  const exportUserData = () => {
    const payload = {
      user,
      sessions,
      trashSessions,
      settings: { theme, accentColor, fontSize, customInstructions, language, personality, notifications }
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `aman-ai-data-${Date.now()}.json`;
    link.click();
  };

  return (
    <div className={`fixed inset-y-0 left-0 z-50 w-[min(18rem,86vw)] h-full flex flex-col flex-shrink-0 transition-all duration-200 lg:static lg:z-auto lg:w-56 lg:translate-x-0 ${
      isOpen ? 'translate-x-0 shadow-2xl shadow-black/50' : '-translate-x-full'
    } ${isDark ? 'bg-[#0a0b0e] border-r border-white/[0.06]' : 'bg-[#f0f2f5] border-r border-gray-200'}`}>

      {/* Branding */}
      <div className={`px-4 py-4 border-b ${isDark ? 'border-white/[0.06]' : 'border-gray-200'}`}>
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-black flex items-center justify-center shadow-lg shadow-teal-900/30 flex-shrink-0 overflow-hidden border border-cyan-300/20">
            <img src="/aman-logo.svg" alt="Aman AI logo" className="w-full h-full object-cover" />
          </div>
          <div>
            <p className={`text-sm font-bold leading-none ${isDark ? 'text-white' : 'text-gray-900'}`}>Aman AI</p>
            <p className="text-[10px] text-gray-500 mt-0.5 leading-none">Creative Engine</p>
          </div>
        </div>
      </div>

      {/* New Project Button */}
      <div className="px-3 pt-3 pb-2">
        <button
          onClick={() => {
            onNewChat();
            closeOnMobile();
          }}
          className="w-full flex items-center justify-center gap-1.5 py-2 px-3 bg-[#10a37f] hover:bg-[#0d8a6a] text-white text-xs font-semibold rounded-lg transition-all cursor-pointer shadow-md shadow-teal-900/20 active:scale-95"
        >
          <Plus size={13} />
          New Project
        </button>
      </div>

      {/* Mode Switcher (mini) */}
      <div className="px-3 pb-2">
        <div className={`flex rounded-lg p-0.5 ${isDark ? 'bg-white/5' : 'bg-gray-200'}`}>
          {[
            { m: 'chat' as const, icon: MessageSquare, label: 'Chat' },
            { m: 'image' as const, icon: ImageIcon, label: 'Image' },
            { m: 'video' as const, icon: Video, label: 'Video' },
          ].map(({ m, icon: Icon, label }) => (
            <button
              key={m}
              onClick={() => {
                setMode(m);
                closeOnMobile();
              }}
              title={label}
              className={`flex-1 py-1.5 rounded-md text-[10px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                currentMode === m
                  ? 'bg-[#10a37f] text-white shadow-sm'
                  : isDark ? 'text-gray-500 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Icon size={11} />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Navigation */}
      <nav className={`px-2 pb-2 border-b ${isDark ? 'border-white/[0.06]' : 'border-gray-200'}`}>
        {navItems.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key as any)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer mb-0.5 text-left ${
              activeTab === key
                ? isDark
                  ? 'bg-white/8 text-white border-l-2 border-[#10a37f] pl-[10px]'
                  : 'bg-[#10a37f]/10 text-[#0d8566] border-l-2 border-[#10a37f] pl-[10px]'
                : isDark
                  ? 'text-gray-400 hover:text-white hover:bg-white/5'
                  : 'text-gray-500 hover:text-gray-800 hover:bg-black/5'
            }`}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </nav>

      {/* Tab Content Area */}
      <div className="flex-1 overflow-y-auto px-2 py-2 space-y-0.5">

        {/* Studio Tab = active chats */}
        {activeTab === 'studio' && (
          sessions.length === 0 ? (
            <div className="text-center py-8 text-gray-600 text-[11px] italic">No sessions yet</div>
          ) : (
            sessions.map((session) => (
              <div
                key={session.id}
                className={`group flex items-center justify-between px-2.5 py-2 rounded-lg text-[11px] transition-all cursor-pointer ${
                  session.id === activeSessionId
                    ? isDark ? 'bg-white/8 text-white' : 'bg-[#10a37f]/10 text-[#0d7a5f]'
                    : isDark ? 'text-gray-400 hover:bg-white/5 hover:text-white' : 'text-gray-600 hover:bg-black/5'
                }`}
              >
                <div
                  onClick={() => {
                    onSelectSession(session.id);
                    closeOnMobile();
                  }}
                  className="flex items-center gap-2 overflow-hidden flex-1 mr-1"
                >
                  {session.mode === 'image' ? <ImageIcon size={11} className="flex-shrink-0 text-gray-500" /> :
                   session.mode === 'video' ? <Video size={11} className="flex-shrink-0 text-gray-500" /> :
                   <MessageSquare size={11} className="flex-shrink-0 text-gray-500" />}
                  <span className="truncate">{session.title}</span>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); onDeleteSession(session.id); }}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded hover:text-red-400 transition-all cursor-pointer flex-shrink-0"
                >
                  <Trash2 size={11} />
                </button>
              </div>
            ))
          )
        )}

        {/* History Tab */}
        {activeTab === 'history' && (
          <div className="space-y-2">
            <div className="relative">
              <Search size={12} className="absolute left-2.5 top-2.5 text-gray-500" />
              <input
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                placeholder="Search chats..."
                className={`${inputClass} pl-8`}
              />
            </div>

            <div className="grid grid-cols-[1fr_auto] gap-1.5">
              <select
                value={historySort}
                onChange={(e) => setHistorySort(e.target.value as typeof historySort)}
                className={inputClass}
              >
                <option className={isDark ? 'bg-[#0a0b0e]' : 'bg-white'} value="latest">Latest</option>
                <option className={isDark ? 'bg-[#0a0b0e]' : 'bg-white'} value="oldest">Oldest</option>
                <option className={isDark ? 'bg-[#0a0b0e]' : 'bg-white'} value="favorites">Favorites</option>
              </select>
              <button
                onClick={() => {
                  if (window.confirm('Clear all chat history?')) onClearHistory?.();
                }}
                className="px-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20"
                title="Clear all history"
              >
                <Trash2 size={13} />
              </button>
            </div>

            {sortedSessions.length === 0 ? (
              <div className="text-center py-8 text-gray-600 text-[11px] italic">No matching chats</div>
            ) : (
              sortedSessions.map((session) => (
                <div
                  key={session.id}
                  className={`group rounded-lg border p-2 text-[11px] transition-all ${
                    session.id === activeSessionId
                      ? isDark ? 'bg-white/8 border-[#10a37f]/40 text-white' : 'bg-[#10a37f]/10 border-[#10a37f]/40 text-[#0d7a5f]'
                      : isDark ? 'bg-white/[0.03] border-white/5 text-gray-400 hover:bg-white/5 hover:text-white' : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <button
                    onClick={() => {
                      onSelectSession(session.id);
                      closeOnMobile();
                    }}
                    className="w-full text-left"
                    title="Continue conversation"
                  >
                    <div className="flex items-start gap-2">
                      {session.pinned ? <Pin size={12} className="mt-0.5 text-[#10a37f] flex-shrink-0" /> : <Clock size={12} className="mt-0.5 text-gray-500 flex-shrink-0" />}
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">{session.title}</p>
                        <p className={`mt-1 text-[10px] ${subtleText}`}>
                          {new Date(session.updatedAt || session.createdAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                        </p>
                      </div>
                    </div>
                  </button>

                  <div className="mt-2 flex items-center justify-end gap-1">
                    <button onClick={() => onTogglePinSession?.(session.id)} className="p-1 rounded hover:bg-white/10" title="Pin chat">
                      <Pin size={12} className={session.pinned ? 'text-[#10a37f]' : ''} />
                    </button>
                    <button onClick={() => renameSession(session.id, session.title)} className="p-1 rounded hover:bg-white/10" title="Rename chat">
                      <Pencil size={12} />
                    </button>
                    <button onClick={() => onDeleteSession(session.id)} className="p-1 rounded hover:bg-red-500/10 hover:text-red-400" title="Delete chat">
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Gallery Tab */}
        {activeTab === 'gallery' && (
          <div className="space-y-2">
            <div className="relative">
              <Search size={12} className="absolute left-2.5 top-2.5 text-gray-500" />
              <input
                value={gallerySearch}
                onChange={(e) => setGallerySearch(e.target.value)}
                placeholder="Search gallery..."
                className={`${inputClass} pl-8`}
              />
            </div>

            <select
              value={galleryFilter}
              onChange={(e) => setGalleryFilter(e.target.value as typeof galleryFilter)}
              className={inputClass}
            >
              <option className={isDark ? 'bg-[#0a0b0e]' : 'bg-white'} value="all">All media</option>
              <option className={isDark ? 'bg-[#0a0b0e]' : 'bg-white'} value="generated">Generated</option>
              <option className={isDark ? 'bg-[#0a0b0e]' : 'bg-white'} value="uploaded">Uploaded</option>
              <option className={isDark ? 'bg-[#0a0b0e]' : 'bg-white'} value="downloaded">Downloaded</option>
            </select>

            {visibleGalleryItems.length === 0 ? (
              <div className="text-center py-8 text-gray-600 text-[11px] italic">No media yet</div>
            ) : (
              <div className="grid grid-cols-2 gap-1.5 pt-1">
                {visibleGalleryItems.map((item) => (
                <div
                  key={item.id}
                  className={`group relative aspect-square overflow-hidden rounded-lg border ${
                    isDark ? 'bg-white/5 border-white/10' : 'bg-gray-200 border-gray-300'
                  }`}
                >
                  <img src={item.src} alt={item.title} className="h-full w-full object-cover transition-transform group-hover:scale-105" />
                  <div className="absolute inset-x-1 bottom-1 flex justify-end gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    <button onClick={() => setPreviewItem(item)} className="rounded bg-black/75 p-1 text-white" title="Preview">
                      <Eye size={12} />
                    </button>
                    <button onClick={() => downloadGalleryItem(item)} className="rounded bg-black/75 p-1 text-white" title="Download">
                      <Download size={12} />
                    </button>
                    <button onClick={() => onDeleteGalleryItem?.(item.sessionId, item.messageIndex, item.kind)} className="rounded bg-black/75 p-1 text-red-300" title="Delete">
                      <Trash2 size={12} />
                    </button>
                  </div>
                  {downloadedItems.includes(item.id) && (
                    <div className="absolute left-1 top-1 rounded bg-[#10a37f] p-0.5 text-white">
                      <Check size={10} />
                    </div>
                  )}
                </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="space-y-2 text-xs">
            <div className={`rounded-xl border p-3 ${panelClass}`}>
              <p className="mb-2 flex items-center gap-2 font-bold"><Sun size={13} /> Appearance</p>
              <div className="grid grid-cols-2 gap-1.5">
                <button onClick={() => setTheme?.('dark')} className={`rounded-lg py-2 font-semibold ${theme === 'dark' ? 'bg-[#10a37f] text-white' : 'bg-black/10 text-gray-400'}`}>
                  <Moon size={13} className="inline mr-1" /> Dark
                </button>
                <button onClick={() => setTheme?.('light')} className={`rounded-lg py-2 font-semibold ${theme === 'light' ? 'bg-[#10a37f] text-white' : 'bg-black/10 text-gray-400'}`}>
                  <Sun size={13} className="inline mr-1" /> Light
                </button>
              </div>
              <select value={accentColor} onChange={(e) => setAccentColor?.(e.target.value as any)} className={`${inputClass} mt-2`}>
                <option className={isDark ? 'bg-[#0a0b0e]' : 'bg-white'} value="teal">Teal accent</option>
                <option className={isDark ? 'bg-[#0a0b0e]' : 'bg-white'} value="blue">Blue accent</option>
                <option className={isDark ? 'bg-[#0a0b0e]' : 'bg-white'} value="indigo">Indigo accent</option>
                <option className={isDark ? 'bg-[#0a0b0e]' : 'bg-white'} value="emerald">Emerald accent</option>
              </select>
              <select value={fontSize} onChange={(e) => setFontSize?.(e.target.value as any)} className={`${inputClass} mt-2`}>
                <option className={isDark ? 'bg-[#0a0b0e]' : 'bg-white'} value="sm">Small text</option>
                <option className={isDark ? 'bg-[#0a0b0e]' : 'bg-white'} value="base">Normal text</option>
                <option className={isDark ? 'bg-[#0a0b0e]' : 'bg-white'} value="lg">Large text</option>
              </select>
            </div>

            <div className={`rounded-xl border p-3 ${panelClass}`}>
              <p className="mb-2 flex items-center gap-2 font-bold"><Languages size={13} /> Language & AI</p>
              <select
                value={language}
                onChange={(e) => {
                  setLanguage(e.target.value);
                  savePreference('aman_ai_language', e.target.value);
                }}
                className={inputClass}
              >
                <option className={isDark ? 'bg-[#0a0b0e]' : 'bg-white'}>Hinglish</option>
                <option className={isDark ? 'bg-[#0a0b0e]' : 'bg-white'}>Hindi</option>
                <option className={isDark ? 'bg-[#0a0b0e]' : 'bg-white'}>English</option>
              </select>
              <select
                value={personality}
                onChange={(e) => {
                  setPersonality(e.target.value);
                  savePreference('aman_ai_personality', e.target.value);
                }}
                className={`${inputClass} mt-2`}
              >
                <option className={isDark ? 'bg-[#0a0b0e]' : 'bg-white'}>Friendly</option>
                <option className={isDark ? 'bg-[#0a0b0e]' : 'bg-white'}>Professional</option>
                <option className={isDark ? 'bg-[#0a0b0e]' : 'bg-white'}>Creative</option>
                <option className={isDark ? 'bg-[#0a0b0e]' : 'bg-white'}>Coder</option>
              </select>
              <textarea
                value={customInstructions}
                onChange={(e) => setCustomInstructions?.(e.target.value)}
                placeholder="Custom AI instructions..."
                className={`${inputClass} mt-2 h-16 resize-none`}
              />
            </div>

            <div className={`rounded-xl border p-3 ${panelClass}`}>
              <p className="mb-2 flex items-center gap-2 font-bold"><UserCog size={13} /> Account</p>
              <p className="truncate text-[11px] font-semibold">{displayName}</p>
              <p className={`truncate text-[10px] ${subtleText}`}>{user?.email}</p>
              <button className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-white/10 py-2 font-semibold">
                <Lock size={12} /> Change password
              </button>
            </div>

            <div className={`rounded-xl border p-3 ${panelClass}`}>
              <p className="mb-2 flex items-center gap-2 font-bold"><Bell size={13} /> Notifications & Privacy</p>
              <button
                onClick={() => {
                  const next = !notifications;
                  setNotifications(next);
                  savePreference('aman_ai_notifications', String(next));
                }}
                className="flex w-full items-center justify-between rounded-lg bg-white/10 px-3 py-2 font-semibold"
              >
                Notifications <span className={notifications ? 'text-[#10a37f]' : 'text-gray-500'}>{notifications ? 'On' : 'Off'}</span>
              </button>
              <p className={`mt-2 flex items-center gap-2 text-[10px] ${subtleText}`}><Shield size={12} /> Chat data stays in local storage.</p>
            </div>

            <div className={`rounded-xl border p-3 ${panelClass}`}>
              <p className="mb-2 flex items-center gap-2 font-bold"><KeyRound size={13} /> API Key</p>
              <input
                value={apiKey}
                onChange={(e) => {
                  setApiKey(e.target.value);
                  savePreference('aman_ai_api_key', e.target.value);
                }}
                placeholder="Paste API key..."
                className={inputClass}
              />
            </div>

            <div className={`rounded-xl border p-3 ${panelClass}`}>
              <p className="mb-2 flex items-center gap-2 font-bold"><Database size={13} /> Data</p>
              <div className="grid grid-cols-2 gap-1.5">
                <button onClick={exportUserData} className="rounded-lg bg-white/10 py-2 font-semibold">Export</button>
                <button
                  onClick={() => {
                    if (window.confirm('Clear all app data?')) onClearAllData?.();
                  }}
                  className="rounded-lg bg-red-500/10 py-2 font-semibold text-red-400"
                >
                  Clear
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Trash Tab */}
        {activeTab === 'trash' && (
          trashSessions.length === 0 ? (
            <div className="text-center py-8 text-gray-600 text-[11px] italic">Trash is empty</div>
          ) : (
            trashSessions.map((session) => (
              <div
                key={session.id}
                className={`group flex items-center justify-between px-2.5 py-2 rounded-lg text-[11px] transition-all ${
                  isDark ? 'text-gray-500 hover:bg-white/5' : 'text-gray-500 hover:bg-black/5'
                }`}
              >
                <span className="truncate flex items-center gap-1.5 mr-1">
                  <FileText size={11} className="flex-shrink-0" />
                  {session.title}
                </span>
                {onRestoreSession && (
                  <button onClick={() => onRestoreSession(session)} className="p-1 rounded hover:text-green-400 cursor-pointer flex-shrink-0 opacity-0 group-hover:opacity-100 transition-all">
                    <RotateCcw size={11} />
                  </button>
                )}
              </div>
            ))
          )
        )}
      </div>

      {/* Bottom User Section */}
      <div className={`px-3 py-3 border-t ${isDark ? 'border-white/[0.06]' : 'border-gray-200'}`}>
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#10a37f] to-teal-400 flex items-center justify-center text-white text-[11px] font-bold flex-shrink-0 shadow-md shadow-teal-900/20">
            {getInitials(displayName, user?.email)}
          </div>
          <div className="flex-1 overflow-hidden">
            <p className={`text-xs font-semibold leading-none truncate ${isDark ? 'text-white' : 'text-gray-900'}`}>
              {displayName}
            </p>
            <p className="text-[10px] text-gray-500 mt-0.5 leading-none">{displayPlan}</p>
          </div>
          <button
            onClick={onLogout}
            className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-400/10 transition-all cursor-pointer flex-shrink-0"
            title="Log Out"
          >
            <LogOut size={13} />
          </button>
        </div>
      </div>

      {previewItem && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <button
            type="button"
            onClick={() => setPreviewItem(null)}
            className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
            title="Close preview"
          >
            <X size={18} />
          </button>
          <div className="max-h-full max-w-4xl overflow-hidden rounded-xl border border-white/10 bg-black">
            <img src={previewItem.src} alt={previewItem.title} className="max-h-[82vh] w-full object-contain" />
            <div className="flex items-center justify-between gap-3 border-t border-white/10 px-3 py-2 text-xs text-white">
              <span className="truncate">{previewItem.title}</span>
              <button
                onClick={() => downloadGalleryItem(previewItem)}
                className="flex items-center gap-1 rounded-lg bg-[#10a37f] px-3 py-1.5 font-semibold"
              >
                <Download size={12} />
                Download
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
