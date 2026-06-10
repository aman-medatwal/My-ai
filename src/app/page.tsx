'use client';

import React, { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import ChatInterface from '@/components/ChatInterface';
import AuthPage from '@/components/AuthPage';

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

interface User {
  name: string;
  email: string;
}

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [hasLoaded, setHasLoaded] = useState(false);

  // Global settings & customization states
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [accentColor, setAccentColor] = useState<'teal' | 'blue' | 'indigo' | 'emerald'>('teal');
  const [fontSize, setFontSize] = useState<'sm' | 'base' | 'lg'>('base');
  const [customInstructions, setCustomInstructions] = useState('');
  const [trashSessions, setTrashSessions] = useState<ChatSession[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Helper to generate a warm, personalized greeting message from Aman AI
  const getGreetingMessage = (userName: string, mode: 'chat' | 'image' | 'video'): Message => {
    const greetingText = 
      mode === 'chat' 
        ? `**Hello ${userName}! Welcome to Aman AI.** 💻✨\n\nAaj aap kya seekhna ya code likhna chahte hain? Main aapki poori madad karunga! (Aap Hinglish ya Hindi me bhi puch sakte hain)`
        : mode === 'image'
        ? `**Hello ${userName}! Welcome to Aman AI Image Studio.** 🎨✨\n\nAaj aap kaunsi khubsoorat tasveer banwana chahte hain? Bas description dijiye aur main magic kar dunga!`
        : `**Hello ${userName}! Welcome to Aman AI Video Creator.** 🎥✨\n\nAaj aap kis topic par video banana chahte hain? Bas bataiye, main aapke liye cinematic video generate karunga!`;
    
    return {
      role: 'model',
      content: greetingText,
      type: 'text'
    };
  };

  // Load user session, settings, and chat history from localStorage on initial mount safely (avoids SSR hydration mismatch)
  useEffect(() => {
    // 1. Restore User Session
    let currentUser: User | null = null;
    const savedUser = localStorage.getItem('aman_ai_user');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser) as User;
        setUser(parsed);
        currentUser = parsed;
      } catch (e) {
        console.error('Failed to parse saved user:', e);
      }
    }

    // 2. Restore Visual customization options
    const savedTheme = localStorage.getItem('aman_ai_theme');
    if (savedTheme === 'light' || savedTheme === 'dark') setTheme(savedTheme);

    const savedAccent = localStorage.getItem('aman_ai_accent');
    if (savedAccent) setAccentColor(savedAccent as any);

    const savedFontSize = localStorage.getItem('aman_ai_fontsize');
    if (savedFontSize) setFontSize(savedFontSize as any);

    const savedInstructions = localStorage.getItem('aman_ai_instructions');
    if (savedInstructions) setCustomInstructions(savedInstructions);

    const savedTrash = localStorage.getItem('aman_ai_trash');
    if (savedTrash) {
      try {
        setTrashSessions(JSON.parse(savedTrash));
      } catch (e) {}
    }

    // 3. Restore Chat History Sessions
    const savedSessions = localStorage.getItem('aman_ai_sessions');
    if (savedSessions) {
      try {
        const parsed = JSON.parse(savedSessions) as ChatSession[];
        if (parsed.length > 0) {
          setSessions(parsed);
          setActiveSessionId(parsed[0].id);
          setHasLoaded(true);
          return;
        }
      } catch (e) {
        console.error('Failed to load chat history:', e);
      }
    }

    // Default blank session if no saved history exists (pre-populated with personalized welcome greeting!)
    const defaultSession: ChatSession = {
      id: `session-${Date.now()}`,
      title: 'Welcome Chat',
      mode: 'chat',
      messages: [getGreetingMessage(currentUser ? currentUser.name : 'Aman Medatwal', 'chat')],
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    setSessions([defaultSession]);
    setActiveSessionId(defaultSession.id);
    setHasLoaded(true);
  }, []);

  // Save chat sessions list to localStorage whenever it is updated
  useEffect(() => {
    if (hasLoaded) {
      localStorage.setItem('aman_ai_sessions', JSON.stringify(sessions));
    }
  }, [sessions, hasLoaded]);

  // Save user session details when user authenticates or logs out
  useEffect(() => {
    if (hasLoaded) {
      if (user) {
        localStorage.setItem('aman_ai_user', JSON.stringify(user));
      } else {
        localStorage.removeItem('aman_ai_user');
      }
    }
  }, [user, hasLoaded]);

  // Save visual preferences variables
  useEffect(() => {
    if (hasLoaded) {
      localStorage.setItem('aman_ai_theme', theme);
      localStorage.setItem('aman_ai_accent', accentColor);
      localStorage.setItem('aman_ai_fontsize', fontSize);
      localStorage.setItem('aman_ai_instructions', customInstructions);
      localStorage.setItem('aman_ai_trash', JSON.stringify(trashSessions));
    }
  }, [theme, accentColor, fontSize, customInstructions, trashSessions, hasLoaded]);

  // Retrieve active session details
  const activeSession = sessions.find(s => s.id === activeSessionId) || null;
  const currentMode = activeSession ? activeSession.mode : 'chat';

  // Create a brand new blank chat session (supports template preset prompt injects)
  const handleNewChat = (initialPrompt?: string) => {
    const newSessionId = `session-${Date.now()}`;
    const initialGreeting = getGreetingMessage(user ? user.name : 'Aman Medatwal', 'chat');
    
    const newSession: ChatSession = {
      id: newSessionId,
      title: initialPrompt ? 'Template Prompt' : 'New Chat',
      mode: 'chat',
      messages: initialPrompt 
        ? [initialGreeting, { role: 'user', content: initialPrompt } as Message]
        : [initialGreeting],
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    setSessions(prev => [newSession, ...prev]);
    setActiveSessionId(newSessionId);
  };

  // Change modes (Text, Image, Video)
  const handleSetMode = (newMode: 'chat' | 'image' | 'video') => {
    if (activeSession && activeSession.messages.length <= 1) {
      // If active session only has the greeting message, change its mode and update greeting dynamically in-place
      setSessions(prev => prev.map(s => {
        if (s.id === activeSessionId) {
          return { 
            ...s, 
            mode: newMode,
            messages: [getGreetingMessage(user ? user.name : 'Aman Medatwal', newMode)],
            updatedAt: Date.now()
          };
        }
        return s;
      }));
    } else {
      // Otherwise, start a new chat session in the selected mode with a dynamic mode greeting
      const newSessionId = `session-${Date.now()}`;
      const newSession: ChatSession = {
        id: newSessionId,
        title: 'New Chat',
        mode: newMode,
        messages: [getGreetingMessage(user ? user.name : 'Aman Medatwal', newMode)],
        createdAt: Date.now(),
        updatedAt: Date.now()
      };
      setSessions(prev => [newSession, ...prev]);
      setActiveSessionId(newSessionId);
    }
  };

  // Move a session to local Trash folder
  const handleDeleteSession = (id: string) => {
    const sessionToDelete = sessions.find(s => s.id === id);
    if (sessionToDelete) {
      setTrashSessions(prev => [sessionToDelete, ...prev]);
    }

    const updatedSessions = sessions.filter(s => s.id !== id);
    setSessions(updatedSessions);
    
    // If we deleted the currently active session
    if (activeSessionId === id) {
      if (updatedSessions.length > 0) {
        setActiveSessionId(updatedSessions[0].id);
      } else {
        const defaultSession: ChatSession = {
          id: `session-${Date.now()}`,
          title: 'Welcome Chat',
          mode: 'chat',
          messages: [getGreetingMessage(user ? user.name : 'Aman Medatwal', 'chat')],
          createdAt: Date.now(),
          updatedAt: Date.now()
        };
        setSessions([defaultSession]);
        setActiveSessionId(defaultSession.id);
      }
    }
  };

  // Restore a deleted session from trash
  const handleRestoreSession = (restored: ChatSession) => {
    setTrashSessions(prev => prev.filter(s => s.id !== restored.id));
    setSessions(prev => [restored, ...prev]);
    setActiveSessionId(restored.id);
  };

  // Select/activate an existing chat session from history
  const handleSelectSession = (id: string) => {
    setActiveSessionId(id);
  };

  const handleRenameSession = (id: string, title: string) => {
    setSessions(prev => prev.map(session => (
      session.id === id ? { ...session, title, updatedAt: Date.now() } : session
    )));
  };

  const handleTogglePinSession = (id: string) => {
    setSessions(prev => prev.map(session => (
      session.id === id ? { ...session, pinned: !session.pinned, updatedAt: Date.now() } : session
    )));
  };

  const handleClearHistory = () => {
    setTrashSessions(prev => [...sessions, ...prev]);
    const defaultSession: ChatSession = {
      id: `session-${Date.now()}`,
      title: 'Welcome Chat',
      mode: 'chat',
      messages: [getGreetingMessage(user ? user.name : 'Aman Medatwal', 'chat')],
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    setSessions([defaultSession]);
    setActiveSessionId(defaultSession.id);
  };

  const handleDeleteGalleryItem = (sessionId: string, messageIndex: number, kind: 'generated' | 'uploaded') => {
    setSessions(prev => prev.map(session => {
      if (session.id !== sessionId) return session;

      const nextMessages = session.messages
        .map((message, index) => {
          if (index !== messageIndex) return message;
          if (kind === 'uploaded') {
            return { ...message, inlineData: undefined };
          }
          return null;
        })
        .filter(Boolean) as Message[];

      return { ...session, messages: nextMessages, updatedAt: Date.now() };
    }));
  };

  const handleClearAllData = () => {
    localStorage.removeItem('aman_ai_sessions');
    localStorage.removeItem('aman_ai_trash');
    localStorage.removeItem('aman_ai_downloaded_gallery');
    localStorage.removeItem('aman_ai_instructions');
    localStorage.removeItem('aman_ai_api_key');

    const defaultSession: ChatSession = {
      id: `session-${Date.now()}`,
      title: 'Welcome Chat',
      mode: 'chat',
      messages: [getGreetingMessage(user ? user.name : 'Aman Medatwal', 'chat')],
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    setSessions([defaultSession]);
    setTrashSessions([]);
    setCustomInstructions('');
    setActiveSessionId(defaultSession.id);
  };

  // Callback triggered when messages inside the ChatInterface are updated
  const handleMessagesChange = (newMessages: Message[]) => {
    if (!activeSessionId) return;

    setSessions(prev => prev.map(session => {
      if (session.id === activeSessionId) {
        // Generate a descriptive title from the first user prompt if the session is currently named "New Chat"
        let updatedTitle = session.title;
        if ((session.title === 'New Chat' || session.title === 'Welcome Chat' || session.title === 'Template Prompt' || !session.title) && newMessages.length > 0) {
          const firstUserMsg = newMessages.find(m => m.role === 'user');
          if (firstUserMsg) {
            const rawContent = firstUserMsg.content;
            updatedTitle = rawContent.length > 25 ? rawContent.substring(0, 25) + '...' : rawContent;
          }
        }

        return {
          ...session,
          title: updatedTitle,
          messages: newMessages,
          updatedAt: Date.now()
        };
      }
      return session;
    }));
  };

  // Logout Handler
  const handleLogout = () => {
    setUser(null);
  };

  // If user is not authenticated, display the gorgeous Auth login/signup portal!
  if (!user) {
    return <AuthPage onSuccess={(loggedInUser) => {
      setUser(loggedInUser);
      // Immediately pre-populate the welcome chat session with a personalized greeting message for the new user session
      const initialSessionId = `session-${Date.now()}`;
      const greetingMsg = getGreetingMessage(loggedInUser.name, 'chat');
      const initialSession: ChatSession = {
        id: initialSessionId,
        title: 'Welcome Chat',
        mode: 'chat',
        messages: [greetingMsg],
        createdAt: Date.now(),
        updatedAt: Date.now()
      };
      setSessions([initialSession]);
      setActiveSessionId(initialSessionId);
    }} />;
  }

  return (
    <div className={`flex h-dvh w-full font-sans overflow-hidden transition-all ${
      theme === 'dark' ? 'bg-[#343541] text-white' : 'bg-[#F7F7F8] text-[#374151]'
    }`}>
      {isSidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-[2px] lg:hidden"
        />
      )}
      <Sidebar 
        currentMode={currentMode} 
        setMode={handleSetMode} 
        onNewChat={handleNewChat}
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={handleSelectSession}
        onDeleteSession={handleDeleteSession}
        onRenameSession={handleRenameSession}
        onTogglePinSession={handleTogglePinSession}
        onClearHistory={handleClearHistory}
        onDeleteGalleryItem={handleDeleteGalleryItem}
        user={user}
        onLogout={handleLogout}
        trashSessions={trashSessions}
        onRestoreSession={handleRestoreSession}
        theme={theme}
        setTheme={setTheme}
        accentColor={accentColor}
        setAccentColor={setAccentColor}
        fontSize={fontSize}
        setFontSize={setFontSize}
        customInstructions={customInstructions}
        setCustomInstructions={setCustomInstructions}
        onClearAllData={handleClearAllData}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      {hasLoaded && activeSessionId && (
        <ChatInterface 
          key={activeSessionId}
          mode={currentMode}
          initialMessages={activeSession ? activeSession.messages : []}
          onMessagesChange={handleMessagesChange}
          theme={theme}
          setTheme={setTheme}
          accentColor={accentColor}
          setAccentColor={setAccentColor}
          fontSize={fontSize}
          setFontSize={setFontSize}
          customInstructions={customInstructions}
          setCustomInstructions={setCustomInstructions}
          user={user}
          onOpenSidebar={() => setIsSidebarOpen(true)}
        />
      )}
    </div>
  );
}
