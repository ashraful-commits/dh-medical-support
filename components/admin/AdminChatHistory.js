'use client';
import { useEffect, useState } from 'react';

export default function AdminChatHistory() {
  const [chats, setChats] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [provider, setProvider] = useState(null);
  const [hasOlder, setHasOlder] = useState(false);
  const [olderCursor, setOlderCursor] = useState(null);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadChats = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/chats');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to load chat history.');
      setChats(data.items || []);
      setError('');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadChats(); }, []);

  const openChat = async (chat) => {
    setSelected(chat);
    setError('');
    try {
      const response = await fetch(`/api/admin/chats/${chat._id}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to load conversation.');
      setMessages(data.items || []);
      setParticipants(data.users || []);
      setProvider(data.provider || null);
      setHasOlder(data.hasMore === true);
      setOlderCursor(data.nextCursor || null);
    } catch (requestError) {
      setMessages([]);
      setError(requestError.message);
    }
  };

  const senderName = (id) => participants.find((participant) => String(participant._id) === String(id))?.name || 'Account';

  const loadOlder = async () => {
    if (!selected?._id || !olderCursor || loadingOlder) return;
    setLoadingOlder(true);
    try {
      const response = await fetch(`/api/admin/chats/${selected._id}?before=${encodeURIComponent(olderCursor)}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to load older messages.');
      setMessages((current) => [...(data.items || []), ...current]);
      setHasOlder(data.hasMore === true);
      setOlderCursor(data.nextCursor || null);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoadingOlder(false);
    }
  };

  return (
    <section className="admin-chat-history">
      <div className="admin-chat-notice card">
        <strong>Restricted access</strong>
        <p>Chat records are retained when a participant hides a conversation. Only authorized administrators can review message contents. Follow the organization’s consent, access-control, and retention policy.</p>
      </div>
      {error && <p className="err" role="alert">{error}</p>}
      <div className="admin-chat-layout">
        <section className="card admin-chat-list">
          <div className="panel-head"><div><h2>Conversations</h2><p className="note">{chats.length} stored conversation(s)</p></div><button className="btn ghost-dark sm" type="button" onClick={loadChats} disabled={loading}>Refresh</button></div>
          {loading ? <p className="note">Loading conversations…</p> : chats.length ? chats.map((chat) => (
            <button type="button" key={chat._id} onClick={() => openChat(chat)} className={`admin-chat-item ${selected?._id === chat._id ? 'active' : ''}`}>
              <span className="admin-chat-avatar">{(chat.patient?.name || 'U').slice(0, 1).toUpperCase()}</span>
              <span><strong>{chat.patient?.name || chat.patient?.email || 'Patient'}</strong><small>{chat.providerName} · {chat.providerType}</small><small>{chat.lastMessage?.body || 'No messages yet'}</small></span>
            </button>
          )) : <div className="empty-state"><strong>No conversations</strong><span className="note">New provider chats will appear here.</span></div>}
        </section>
        <section className="card admin-chat-detail">
          {selected ? <>
            <header className="admin-chat-detail-head">
              <div><h2>{provider?.name || selected.providerName}</h2><p className="note">{senderName(selected.patientId)} ↔ {senderName(selected.providerUserId)}</p></div>
              <span className="status processing">{selected.providerType}</span>
            </header>
            <div className="admin-chat-messages">
              {hasOlder && <button className="btn ghost-dark sm" type="button" onClick={loadOlder} disabled={loadingOlder}>{loadingOlder ? 'Loading…' : 'Load older messages'}</button>}
              {messages.length ? messages.map((message) => (
                <article className="admin-chat-message" key={message._id}>
                  <div><strong>{senderName(message.senderId)}</strong><time>{new Date(message.createdAt).toLocaleString()}</time></div>
                  {message.body ? <p>{message.body}</p> : null}
                  {message.fileUrl ? <p><a href={message.fileUrl} target="_blank" rel="noreferrer">📎 {message.fileName || 'Attachment'}</a></p> : null}
                </article>
              )) : <p className="note">No messages have been sent in this conversation.</p>}
            </div>
          </> : <div className="admin-chat-detail-empty"><h2>Select a conversation</h2><p className="note">Message history is available only in this restricted admin view.</p></div>}
        </section>
      </div>
    </section>
  );
}
