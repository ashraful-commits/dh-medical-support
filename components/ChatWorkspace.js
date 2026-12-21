'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useI18n } from '@/lib/i18n';
import Toast from '@/components/ui/Toast';

const IconPhone = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const IconVideo = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M23 7l-7 5 7 5V7Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="1" y="5" width="15" height="14" rx="2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const IconHide = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24M1 1l22 22" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const IconSend = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function ChatWorkspace() {
  const { t } = useI18n();
  const [user, setUser] = useState(null);
  const [chats, setChats] = useState([]);
  const [active, setActive] = useState(null);
  const [messages, setMessages] = useState([]);
  const [hasOlderMessages, setHasOlderMessages] = useState(false);
  const [olderMessagesCursor, setOlderMessagesCursor] = useState(null);
  const [loadingOlderMessages, setLoadingOlderMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [draft, setDraft] = useState('');
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [needsLogin, setNeedsLogin] = useState(false);
  const [confirmHide, setConfirmHide] = useState(false);
  const [toast, setToast] = useState(null);
  const [callState, setCallState] = useState('idle');
  const [callError, setCallError] = useState('');
  const [incoming, setIncoming] = useState(null);
  const localVideo = useRef(null);
  const remoteVideo = useRef(null);
  const localStream = useRef(null);
  const remoteStream = useRef(null);
  const peer = useRef(null);
  const lastSignalId = useRef('');
  const pendingCandidates = useRef([]);
  const pollingSignals = useRef(false);
  const messagesInitialized = useRef(null);
  const bottom = useRef(null);

  const loadChats = useCallback(async () => {
    const response = await fetch('/api/chats');
    const data = await response.json();
    if (response.status === 401) {
      setNeedsLogin(true);
      setUser(null);
      setChats([]);
      return null;
    }
    if (!response.ok) throw new Error(data.error || 'Unable to load chats.');
    setNeedsLogin(false);
    setChats(data.items || []);
    return data.items || [];
  }, []);

  useEffect(() => {
    let activeEffect = true;
    const initialize = async () => {
      try {
        const authResponse = await fetch('/api/auth');
        const authData = await authResponse.json();
        if (activeEffect) setUser(authData.user || null);
        if (!authData.user?.id) {
          if (activeEffect) setNeedsLogin(true);
          return;
        }
        const items = await loadChats();
        if (!activeEffect || !items) return;
        const params = new URLSearchParams(window.location.search);
        const providerType = params.get('providerType');
        const providerId = params.get('providerId');
        if (providerType && providerId) {
          const response = await fetch('/api/chats', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ providerType, providerId }),
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.error || 'Unable to start chat.');
          if (activeEffect) {
            setActive({ ...data.item, providerName: data.providerName });
            await loadChats();
          }
        } else if (items.length) {
          setActive(items[0]);
        }
      } catch (requestError) {
        if (activeEffect) setError(requestError.message || 'Unable to load chats.');
      } finally {
        if (activeEffect) setLoading(false);
      }
    };
    initialize();
    return () => { activeEffect = false; };
  }, [loadChats]);

  useEffect(() => {
    const refreshAuth = async () => {
      try {
        const authResponse = await fetch('/api/auth');
        const authData = await authResponse.json();
        setUser(authData.user || null);
        if (!authData.user?.id) {
          setNeedsLogin(true);
          setActive(null);
          setMessages([]);
          setChats([]);
          return;
        }
        const items = await loadChats();
        if (!items) {
          setActive(null);
          setMessages([]);
          return;
        }
        const params = new URLSearchParams(window.location.search);
        const providerType = params.get('providerType');
        const providerId = params.get('providerId');
        if (providerType && providerId) {
          const response = await fetch('/api/chats', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ providerType, providerId }),
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.error || 'Unable to start chat.');
          setActive({ ...data.item, providerName: data.providerName });
          await loadChats();
        } else setActive(items[0] || null);
        setError('');
      } catch (requestError) {
        setError(requestError.message || 'Unable to load chats.');
      }
    };
    window.addEventListener('dh:auth-changed', refreshAuth);
    return () => window.removeEventListener('dh:auth-changed', refreshAuth);
  }, [loadChats]);

  const loadOlderMessages = async () => {
    if (!active?._id || !olderMessagesCursor || loadingOlderMessages) return;
    setLoadingOlderMessages(true);
    try {
      const response = await fetch(`/api/chats/${active._id}/messages?before=${encodeURIComponent(olderMessagesCursor)}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to load older messages.');
      setMessages((current) => [...(data.items || []), ...current]);
      setHasOlderMessages(data.hasMore === true);
      setOlderMessagesCursor(data.nextCursor || null);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoadingOlderMessages(false);
    }
  };

  useEffect(() => {
    setMessages([]);
    setHasOlderMessages(false);
    setOlderMessagesCursor(null);
    setConfirmHide(false);
    messagesInitialized.current = null;
    if (!active?._id) return undefined;
    let disposed = false;
    const refresh = async () => {
      try {
        const response = await fetch(`/api/chats/${active._id}/messages`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Unable to load messages.');
        if (!disposed) {
          if (messagesInitialized.current !== active._id) {
            messagesInitialized.current = active._id;
            setMessages(data.items || []);
            setHasOlderMessages(data.hasMore === true);
            setOlderMessagesCursor(data.nextCursor || null);
          } else {
            setMessages((current) => {
              const merged = new Map([...current, ...(data.items || [])].map((message) => [String(message._id), message]));
              return [...merged.values()].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
            });
          }
        }
      } catch (requestError) {
        if (!disposed) setError(requestError.message);
      }
    };
    refresh();
    const interval = window.setInterval(refresh, 2500);
    return () => { disposed = true; window.clearInterval(interval); };
  }, [active?._id]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  const postSignal = useCallback(async (kind, data) => {
    if (!active?._id) return;
    const response = await fetch(`/api/chats/${active._id}/signals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind, data }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Unable to connect call.');
  }, [active?._id]);

  const closeCall = useCallback((sendHangup = false) => {
    if (sendHangup) postSignal('hangup', null).catch((requestError) => setCallError(requestError.message));
    peer.current?.close();
    peer.current = null;
    localStream.current?.getTracks().forEach((track) => track.stop());
    localStream.current = null;
    remoteStream.current?.getTracks().forEach((track) => track.stop());
    remoteStream.current = null;
    if (localVideo.current) localVideo.current.srcObject = null;
    if (remoteVideo.current) remoteVideo.current.srcObject = null;
    pendingCandidates.current = [];
    setIncoming(null);
    setCallState('idle');
  }, [postSignal]);

  useEffect(() => {
    lastSignalId.current = '';
    setCallState('idle');
    setIncoming(null);
    setCallError('');
    return () => {
      if (peer.current) {
        postSignal('hangup', null).catch((requestError) => console.error('Unable to notify call participant during cleanup.', requestError));
      }
      peer.current?.close();
      peer.current = null;
      localStream.current?.getTracks().forEach((track) => track.stop());
      localStream.current = null;
      remoteStream.current?.getTracks().forEach((track) => track.stop());
      remoteStream.current = null;
    };
  }, [active?._id, postSignal]);

  const makePeer = useCallback(async (mode) => {
    if (!navigator.mediaDevices?.getUserMedia || !window.RTCPeerConnection) {
      throw new Error(t('chat.mediaDenied'));
    }
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: mode === 'video' });
    localStream.current = stream;
    if (localVideo.current) localVideo.current.srcObject = stream;
    const connection = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
    });
    peer.current = connection;
    stream.getTracks().forEach((track) => connection.addTrack(track, stream));
    connection.ontrack = (event) => {
      if (!remoteStream.current) remoteStream.current = new MediaStream();
      event.streams[0]?.getTracks().forEach((track) => remoteStream.current.addTrack(track));
      if (remoteVideo.current) remoteVideo.current.srcObject = remoteStream.current;
    };
    connection.onicecandidate = (event) => {
      if (event.candidate) postSignal('candidate', event.candidate.toJSON()).catch((requestError) => setCallError(requestError.message));
    };
    connection.onconnectionstatechange = () => {
      if (connection.connectionState === 'connected') setCallState('connected');
      if (connection.connectionState === 'failed' || connection.connectionState === 'disconnected') {
        setCallError(t('chat.callFailed'));
      }
    };
    return connection;
  }, [postSignal, t]);

  const addPendingCandidates = useCallback(async (connection) => {
    const candidates = pendingCandidates.current.splice(0);
    for (const candidate of candidates) await connection.addIceCandidate(new RTCIceCandidate(candidate));
  }, []);

  const startCall = async (mode) => {
    setCallError('');
    setCallState('connecting');
    try {
      const connection = await makePeer(mode);
      const description = await connection.createOffer();
      await connection.setLocalDescription(description);
      await postSignal('offer', { description: connection.localDescription.toJSON(), mode });
    } catch (requestError) {
      closeCall();
      setCallError(requestError.name === 'NotAllowedError' ? t('chat.mediaDenied') : requestError.message || t('chat.callFailed'));
    }
  };

  const acceptCall = async () => {
    if (!incoming) return;
    setCallError('');
    setCallState('connecting');
    try {
      const connection = await makePeer(incoming.mode || 'video');
      await connection.setRemoteDescription(new RTCSessionDescription(incoming.description));
      await addPendingCandidates(connection);
      const answer = await connection.createAnswer();
      await connection.setLocalDescription(answer);
      await postSignal('answer', { description: connection.localDescription.toJSON() });
      setIncoming(null);
    } catch (requestError) {
      closeCall();
      setCallError(requestError.name === 'NotAllowedError' ? t('chat.mediaDenied') : requestError.message || t('chat.callFailed'));
    }
  };

  useEffect(() => {
    if (!active?._id || !user?.id) return undefined;
    let disposed = false;
    const poll = async () => {
      if (pollingSignals.current) return;
      pollingSignals.current = true;
      try {
        const suffix = lastSignalId.current ? `?after=${encodeURIComponent(lastSignalId.current)}` : '';
        const response = await fetch(`/api/chats/${active._id}/signals${suffix}`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Unable to check call status.');
        for (const signal of data.items || []) {
          if (disposed) return;
          lastSignalId.current = signal._id;
          if (signal.fromUserId === String(user.id)) continue;
          if (signal.kind === 'offer') {
            setIncoming(signal.data);
          } else if (signal.kind === 'answer' && peer.current) {
            await peer.current.setRemoteDescription(new RTCSessionDescription(signal.data.description));
            await addPendingCandidates(peer.current);
          } else if (signal.kind === 'candidate' && signal.data) {
            if (peer.current?.remoteDescription) await peer.current.addIceCandidate(new RTCIceCandidate(signal.data));
            else pendingCandidates.current.push(signal.data);
          } else if (signal.kind === 'hangup') {
            closeCall();
          }
        }
      } catch (requestError) {
        if (!disposed && callState !== 'idle') setCallError(requestError.message);
      } finally {
        pollingSignals.current = false;
      }
    };
    poll();
    const interval = window.setInterval(poll, 1200);
    return () => { disposed = true; window.clearInterval(interval); };
  }, [active?._id, addPendingCandidates, callState, closeCall, user?.id]);

  const send = async (event) => {
    event.preventDefault();
    const body = draft.trim();
    if ((!body && !file) || !active?._id || sending) return;
    setError('');
    setSending(true);
    try {
      const form = new FormData();
      if (body) form.append('body', body);
      if (file) form.append('file', file);
      const response = await fetch(`/api/chats/${active._id}/messages`, {
        method: 'POST',
        body: form,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to send message.');
      setMessages((current) => [...current, data.item]);
      setDraft('');
      setFile(null);
      await loadChats();
    } catch (requestError) {
      setError(requestError.message);
      setToast({ kind: 'error', message: requestError.message });
    } finally {
      setSending(false);
    }
  };

  const hideChat = async () => {
    if (!active?._id) return;
    try {
      const response = await fetch(`/api/chats/${active._id}`, { method: 'DELETE' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to hide chat.');
      setConfirmHide(false);
      const items = await loadChats();
      setActive(items?.[0] || null);
      setToast({ kind: 'success', message: t('chat.archived') });
    } catch (requestError) {
      setToast({ kind: 'error', message: requestError.message });
    }
  };

  const onKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      if ((draft.trim() || file) && !sending) send(event);
    }
  };

  const declineCall = async () => {
    try {
      await postSignal('hangup', null);
      setIncoming(null);
    } catch (requestError) {
      setCallError(requestError.message);
    }
  };

  if (loading) return <div className="chat-loading card" role="status">Loading messages…</div>;
  if (needsLogin) return (
    <section className="chat-gate card">
      <span className="chat-brand-mark" aria-hidden="true">DH</span>
      <p className="doctor-eyebrow">DH Medical Support</p>
      <h1>{t('chat.loginTitle')}</h1>
      <p>{t('chat.loginNote')}</p>
      <button className="btn" type="button" onClick={() => window.dispatchEvent(new Event('dh:open-auth'))}>{t('chat.loginButton')}</button>
    </section>
  );

  return (
    <section className="chat-workspace chat-page" aria-label={t('chat.title')}>
      <Toast kind={toast?.kind} message={toast?.message} onClose={() => setToast(null)} />
      {error && <p className="err" role="alert">{error}</p>}
      <div className={`chat-layout card ${active ? 'mobile-active' : ''}`}>
        <aside className="chat-sidebar" aria-label="Conversation list">
          <div className="chat-sidebar-heading"><div><h2>{t('chat.inbox')}</h2><p>{chats.length} {t('chat.conversations')}</p></div></div>
          {chats.length ? chats.map((chat) => (
            <button type="button" key={chat._id} className={`chat-list-item ${active?._id === chat._id ? 'active' : ''}`} onClick={() => setActive(chat)}>
              <span className="chat-avatar">{(chat.peerName || chat.providerName || 'P').slice(0, 1).toUpperCase()}</span>
              <span className="chat-list-copy"><strong>{chat.peerName || chat.providerName}</strong><small>{chat.isProviderViewer ? chat.providerName : t(`chat.provider.${chat.providerType}`)}</small><span>{chat.lastMessage?.body || (chat.lastMessage?.fileName ? `📎 ${chat.lastMessage.fileName}` : t('chat.noMessageYet'))}</span></span>
            </button>
          )) : <p className="chat-empty-note">{t('chat.emptyNote')}</p>}
        </aside>
        <div className="chat-thread">
          {active ? <>
            <header className="chat-thread-head">
              <button className="chat-back-btn" type="button" onClick={() => setActive(null)} aria-label={t('chat.back')}>‹</button>
              <span className="chat-avatar">{(active.peerName || active.providerName || 'P').slice(0, 1).toUpperCase()}</span>
              <div><h2>{active.peerName || active.providerName}</h2><p>{active.isProviderViewer ? active.providerName : t(`chat.provider.${active.providerType}`)}</p></div>
              <div className="chat-thread-actions">
                <button className="btn ghost-dark sm chat-icon-btn" type="button" onClick={() => startCall('audio')} disabled={callState !== 'idle' || Boolean(incoming)} title={t('chat.audio')} aria-label={t('chat.audio')}><IconPhone /><span>{t('chat.audio')}</span></button>
                <button className="btn ghost-dark sm chat-icon-btn" type="button" onClick={() => startCall('video')} disabled={callState !== 'idle' || Boolean(incoming)} title={t('chat.video')} aria-label={t('chat.video')}><IconVideo /><span>{t('chat.video')}</span></button>
                {confirmHide ? (
                  <>
                    <button className="btn sm danger" type="button" onClick={hideChat}>{t('chat.confirmHide')}</button>
                    <button className="btn ghost-dark sm" type="button" onClick={() => setConfirmHide(false)}>{t('chat.cancel')}</button>
                  </>
                ) : (
                  <button className="btn ghost-dark sm chat-icon-btn danger" type="button" onClick={() => setConfirmHide(true)} title={t('chat.archive')} aria-label={t('chat.archive')}><IconHide /><span>{t('chat.archive')}</span></button>
                )}
              </div>
            </header>
            {(callState !== 'idle' || incoming || callError) && <section className="chat-call-panel" aria-live="polite">
              {(callState !== 'idle' || incoming) && (
                <>
                  <p className="chat-call-status">{incoming ? t('chat.incoming') : callState === 'connected' ? t('chat.connected') : t('chat.connecting')}</p>
                  <div className="chat-call-videos">
                    <video ref={remoteVideo} autoPlay playsInline />
                    <video ref={localVideo} autoPlay muted playsInline />
                  </div>
                </>
              )}
              {callError && <p className="err" role="alert">{callError}</p>}
              {(callState !== 'idle' || incoming) && (
                <div className="chat-call-controls">
                  {incoming && <button className="btn" type="button" onClick={acceptCall}>{t('chat.accept')}</button>}
                  {incoming && <button className="btn ghost-dark" type="button" onClick={declineCall}>{t('chat.decline')}</button>}
                  {!incoming && <button className="btn danger" type="button" onClick={() => closeCall(true)}>{t('chat.endCall')}</button>}
                </div>
              )}
            </section>}
            <div className="chat-messages" aria-live="polite">
              {hasOlderMessages && <button className="chat-load-older" type="button" onClick={loadOlderMessages} disabled={loadingOlderMessages}>{loadingOlderMessages ? t('chat.loading') : t('chat.loadOlder')}</button>}
              {messages.length ? messages.map((message) => (
                <div key={message._id} className={`chat-message ${String(message.senderId) === String(user?.id) ? 'mine' : ''}`}>
                  {message.body ? <p>{message.body}</p> : null}
                  {message.fileUrl ? (
                    message.fileMime?.startsWith('image/') ? (
                      <a href={message.fileUrl} target="_blank" rel="noreferrer" className="chat-file-link">
                        <img src={message.fileUrl} alt={message.fileName || 'attachment'} className="chat-file-image" loading="lazy" />
                      </a>
                    ) : (
                      <a href={message.fileUrl} target="_blank" rel="noreferrer" className="chat-file-doc">📄 {message.fileName || 'Open file'}</a>
                    )
                  ) : null}
                  <time dateTime={message.createdAt}>{new Date(message.createdAt).toLocaleString()}</time>
                </div>
              )) : <div className="chat-thread-empty"><span className="chat-avatar">{(active.peerName || active.providerName || 'P').slice(0, 1).toUpperCase()}</span><strong>{active.peerName || active.providerName}</strong><p>{t('chat.firstMessage')}</p></div>}
              <div ref={bottom} />
            </div>
            <form className="chat-composer" onSubmit={send}>
              <label className="chat-attach-btn" title="Attach report/prescription">
                <input type="file" accept="image/*,application/pdf,.pdf,.jpg,.jpeg,.png,.webp" className="sr-only" onChange={(event) => { setFile(event.target.files?.[0] || null); event.target.value=''; }} />
                <span aria-hidden="true">+</span>
              </label>
              <div className="chat-compose-main">
                {file && <div className="chat-file-preview"><span>{file.name}</span><button type="button" onClick={() => setFile(null)} aria-label="Remove file">×</button></div>}
                <label className="sr-only" htmlFor="chat-message">{t('chat.messagePlaceholder')}</label>
                <textarea id="chat-message" value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={onKeyDown} placeholder={t('chat.messagePlaceholder')} maxLength={4000} rows={1} />
              </div>
              <button className="btn chat-send-btn" type="submit" disabled={(!draft.trim() && !file) || sending} aria-label={t('chat.send')}><IconSend /><span>{sending ? t('chat.sending') : t('chat.send')}</span></button>
            </form>
          </> : <div className="chat-thread-empty"><span className="chat-brand-mark" aria-hidden="true">DH</span><h2>{t('chat.selectTitle')}</h2><p>{t('chat.selectNote')}</p></div>}
        </div>
      </div>
    </section>
  );
}
