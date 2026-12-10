'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useI18n } from '@/lib/i18n';

const STORAGE_KEY = 'dh-site-help-chats-v1';
const MAX_CHATS = 20;
const MAX_MESSAGES_PER_CHAT = 60;
const allowedPaths = new Set(['/doctor', '/pharmacy', '/blood-bank', '/report', '/shop', '/contact', '/family', '/insurance', '/caregiver']);
const topics = [
  {
    key: 'order',
    path: '/pharmacy',
    words: ['order medicine', 'medicine order', 'buy medicine', 'ওষুধ অর্ডার', 'ওষুধ কিন', 'ওষুধের অর্ডার'],
  },
  {
    key: 'blood',
    path: '/blood-bank',
    words: ['blood bank', 'blood donor', 'রক্ত', 'ব্লাড ব্যাংক', 'রক্তদাতা'],
  },
  {
    key: 'pharmacy',
    path: '/pharmacy',
    words: ['pharmacy', 'medicine', 'drugstore', 'ফার্মেসি', 'ওষুধ', 'মেডিসিন'],
  },
  {
    key: 'doctor',
    path: '/doctor',
    words: ['doctor', 'appointment', 'specialist', 'ডাক্তার', 'অ্যাপয়েন্টমেন্ট', 'বিশেষজ্ঞ'],
  },
  {
    key: 'report',
    path: '/report',
    words: ['report', 'prescription', 'scan', 'রিপোর্ট', 'প্রেসক্রিপশন', 'স্ক্যান'],
  },
  {
    key: 'shop',
    path: '/shop',
    words: ['shop', 'equipment', 'product', 'দোকান', 'ইকুইপমেন্ট', 'পণ্য'],
  },
  {
    key: 'contact',
    path: '/contact',
    words: ['contact', 'support', 'যোগাযোগ', 'সহায়তা'],
  },
  {
    key: 'family',
    path: '/family',
    words: ['family', 'পরিবার', 'বিদেশে'],
  },
  {
    key: 'insurance',
    path: '/insurance',
    words: ['insurance', 'ইন্স্যুরেন্স', 'বীমা'],
  },
  {
    key: 'caregiver',
    path: '/caregiver',
    words: ['caregiver', 'patient care', 'কেয়ারগিভার', 'রোগীর পরিচর্যা'],
  },
];

const emergencyWords = ['emergency', 'urgent', 'chest pain', "can't breathe", 'unconscious', 'জরুরি', 'শ্বাস নিতে কষ্ট', 'বুকে ব্যথা', 'অজ্ঞান'];
const healthWords = ['symptom', 'sick', 'pain', 'fever', 'medical advice', 'লক্ষণ', 'অসুস্থ', 'ব্যথা', 'জ্বর', 'চিকিৎসা'];

function getAnswer(question) {
  const text = question.toLocaleLowerCase().normalize('NFC');
  if (emergencyWords.some((word) => text.includes(word))) return { key: 'emergency', path: '/doctor' };
  const topic = topics.find((item) => item.words.some((word) => text.includes(word)));
  if (topic) return { key: topic.key, path: topic.path };
  if (healthWords.some((word) => text.includes(word))) return { key: 'health', path: '/doctor' };
  return { key: 'general', path: '/contact' };
}

function newChat() {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    createdAt: new Date().toISOString(),
    messages: [],
  };
}

function restoreChats(value) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((chat) => chat && typeof chat.id === 'string' && Array.isArray(chat.messages))
    .slice(0, MAX_CHATS)
    .map((chat) => ({
      id: chat.id.slice(0, 100),
      createdAt: typeof chat.createdAt === 'string' ? chat.createdAt : new Date().toISOString(),
      messages: chat.messages
        .filter((message) => message && ['user', 'assistant'].includes(message.role) && typeof message.text === 'string')
        .slice(-MAX_MESSAGES_PER_CHAT)
        .map((message) => ({
          id: String(message.id || `${Date.now()}-${Math.random()}`).slice(0, 120),
          role: message.role,
          text: message.text.slice(0, 600),
          ...(allowedPaths.has(message.path) ? { path: message.path } : {}),
          ...(typeof message.link === 'string' ? { link: message.link.slice(0, 120) } : {}),
        })),
    }));
}

export default function SiteHelpChatbot() {
  const pathname = usePathname();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState('');
  const [storageReady, setStorageReady] = useState(false);
  const [storageFailed, setStorageFailed] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      const restored = saved ? restoreChats(JSON.parse(saved)) : [];
      const currentChat = newChat();
      const initialChats = [currentChat, ...restored].slice(0, MAX_CHATS);
      setChats(initialChats);
      setActiveChatId(currentChat.id);
    } catch {
      const chat = newChat();
      setChats([chat]);
      setActiveChatId(chat.id);
      setStorageFailed(true);
    } finally {
      setStorageReady(true);
    }
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(chats.slice(0, MAX_CHATS)));
    } catch {
      setStorageFailed(true);
    }
  }, [chats, storageReady]);

  if (pathname?.startsWith('/admin')) return null;

  const ask = (text) => {
    const value = text.trim();
    if (!value || !activeChatId || !storageReady) return;
    const answer = getAnswer(value);
    setChats((current) => current.map((chat) => chat.id === activeChatId
      ? {
        ...chat,
        messages: [
          ...chat.messages,
          { id: `${Date.now()}-user`, role: 'user', text: value },
          {
            id: `${Date.now()}-assistant`,
            role: 'assistant',
            text: t(`help.answer.${answer.key}`),
            path: answer.path,
            link: t(`help.link.${answer.key}`),
          },
        ].slice(-MAX_MESSAGES_PER_CHAT),
      }
      : chat));
    setQuestion('');
  };

  const activeChat = chats.find((chat) => chat.id === activeChatId);
  const messages = activeChat?.messages || [];
  const visibleMessages = messages.length
    ? messages
    : [{ id: 'welcome', role: 'assistant', text: t('help.intro') }];
  const startNewChat = () => {
    const chat = newChat();
    setChats((current) => [chat, ...current].slice(0, MAX_CHATS));
    setActiveChatId(chat.id);
    setQuestion('');
  };

  return (
    <div className="site-help-widget">
      {open && (
        <section className="site-help-panel" aria-label={t('help.title')}>
          <header className="site-help-header">
            <div>
              <strong>{t('help.title')}</strong>
              <span>{t('help.subtitle')}</span>
            </div>
            <button type="button" className="site-help-close" aria-label={t('help.close')} onClick={() => setOpen(false)}>×</button>
          </header>
          <div className="site-help-chat-controls">
            <label className="site-help-history">
              <span>{t('help.history')}</span>
              <select value={activeChatId} onChange={(event) => setActiveChatId(event.target.value)} disabled={!storageReady}>
                {chats.map((chat, index) => {
                  const firstQuestion = chat.messages.find((message) => message.role === 'user')?.text;
                  return <option key={chat.id} value={chat.id}>{firstQuestion?.slice(0, 32) || `${t('help.newChat')} ${chats.length - index}`}</option>;
                })}
              </select>
            </label>
            <button type="button" className="site-help-new-chat" onClick={startNewChat} disabled={!storageReady}>{t('help.newChat')}</button>
          </div>
          <div className="site-help-messages" role="log" aria-live="polite">
            {visibleMessages.map((message) => (
              <article className={`site-help-message ${message.role}`} key={message.id}>
                <p>{message.text}</p>
                {message.path && (
                  <Link href={message.path} className="site-help-link" onClick={() => setOpen(false)}>
                    {message.link}
                  </Link>
                )}
              </article>
            ))}
            {!messages.length && (
              <div className="site-help-suggestions">
                {['doctor', 'pharmacy', 'blood'].map((topic) => (
                  <button key={topic} type="button" disabled={!storageReady} onClick={() => ask(t(`help.quick.${topic}`))}>
                    {t(`help.quick.${topic}`)}
                  </button>
                ))}
              </div>
            )}
          </div>
          <form className="site-help-form" onSubmit={(event) => { event.preventDefault(); ask(question); }}>
            <input
              aria-label={t('help.inputLabel')}
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder={t('help.placeholder')}
              maxLength={240}
              disabled={!storageReady}
            />
            <button type="submit" disabled={!question.trim() || !storageReady}>{t('help.send')}</button>
          </form>
          <p className="site-help-disclaimer">{storageFailed ? t('help.storageError') : t('help.disclaimer')}</p>
        </section>
      )}
      <button
        type="button"
        className="site-help-launcher"
        aria-expanded={open}
        aria-label={open ? t('help.close') : t('help.open')}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? '×' : '?'}
      </button>
    </div>
  );
}
