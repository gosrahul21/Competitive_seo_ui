import React, { useState } from 'react';
import { apiClient } from '../api/client';
import { useToast } from '../components/ui/Toast';
import { MessageCircle, Bell, CheckCircle, ExternalLink } from 'lucide-react';
import { Loader2 } from 'lucide-react';

export function Settings() {
  const { toast } = useToast();
  const [botToken, setBotToken] = useState('');
  const [chatId, setChatId] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await apiClient.fetch('/settings/telegram', {
        method: 'PUT',
        body: JSON.stringify({ telegramBotToken: botToken, telegramChatId: chatId }),
      });
      toast('Telegram settings saved!', 'success');
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      toast('Failed to save settings.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '640px' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ margin: '0 0 0.35rem 0' }}>Settings</h1>
        <p style={{ margin: 0, color: 'rgba(255,255,255,0.4)', fontSize: '0.95rem' }}>
          Configure your account and integrations.
        </p>
      </div>

      {/* Telegram Card */}
      <div style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '18px', overflow: 'hidden',
        marginBottom: '1.5rem',
      }}>
        {/* Card header */}
        <div style={{
          padding: '1.5rem',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          display: 'flex', alignItems: 'center', gap: '1rem',
          background: 'rgba(99,102,241,0.05)',
        }}>
          <div style={{
            width: '44px', height: '44px', borderRadius: '12px', flexShrink: 0,
            background: 'rgba(99,102,241,0.15)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#818cf8',
          }}>
            <MessageCircle size={22} />
          </div>
          <div>
            <h3 style={{ margin: '0 0 0.15rem 0', fontSize: '1rem', fontWeight: 700, color: '#fff' }}>
              Telegram Notifications
            </h3>
            <p style={{ margin: 0, fontSize: '0.8rem', color: 'rgba(255,255,255,0.35)' }}>
              Get notified when new competitor blogs are discovered
            </p>
          </div>
        </div>

        {/* Card body */}
        <div style={{ padding: '1.5rem' }}>
          {/* Info box */}
          <div style={{
            background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.2)',
            borderRadius: '12px', padding: '1rem 1.25rem', marginBottom: '1.5rem',
            display: 'flex', gap: '0.75rem',
          }}>
            <Bell size={16} style={{ color: '#60a5fa', flexShrink: 0, marginTop: '0.1rem' }} />
            <div style={{ fontSize: '0.83rem', color: 'rgba(255,255,255,0.5)', lineHeight: 1.6 }}>
              Create a bot via{' '}
              <a href="https://t.me/BotFather" target="_blank" rel="noreferrer" style={{ color: '#60a5fa', display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                @BotFather <ExternalLink size={10} />
              </a>
              {' '}to get your Bot Token. Then message your bot and use{' '}
              <a href="https://api.telegram.org/" target="_blank" rel="noreferrer" style={{ color: '#60a5fa' }}>
                getUpdates
              </a>{' '}to find your Chat ID.
            </div>
          </div>

          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: 600, color: 'rgba(255,255,255,0.7)' }}>
                Bot Token
              </label>
              <input
                type="password"
                placeholder="123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11"
                value={botToken}
                onChange={e => setBotToken(e.target.value)}
                style={{
                  width: '100%', background: 'rgba(0,0,0,0.3)',
                  border: '1px solid rgba(255,255,255,0.08)', color: '#f8fafc',
                  padding: '0.75rem 1rem', borderRadius: '10px',
                  fontFamily: 'inherit', fontSize: '0.875rem', outline: 'none',
                  boxSizing: 'border-box',
                }}
                onFocus={e => e.target.style.borderColor = 'rgba(99,102,241,0.5)'}
                onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: 600, color: 'rgba(255,255,255,0.7)' }}>
                Chat ID
              </label>
              <input
                placeholder="e.g. 123456789"
                value={chatId}
                onChange={e => setChatId(e.target.value)}
                style={{
                  width: '100%', background: 'rgba(0,0,0,0.3)',
                  border: '1px solid rgba(255,255,255,0.08)', color: '#f8fafc',
                  padding: '0.75rem 1rem', borderRadius: '10px',
                  fontFamily: 'inherit', fontSize: '0.875rem', outline: 'none',
                  boxSizing: 'border-box',
                }}
                onFocus={e => e.target.style.borderColor = 'rgba(99,102,241,0.5)'}
                onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
              />
            </div>
            <button
              type="submit"
              disabled={isSaving}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                background: saved ? 'rgba(16,185,129,0.15)' : 'linear-gradient(135deg, #6366f1, #a855f7)',
                border: saved ? '1px solid rgba(16,185,129,0.35)' : 'none',
                color: saved ? '#34d399' : '#fff',
                borderRadius: '10px', padding: '0.875rem',
                fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer',
                transition: 'all 0.3s',
                opacity: isSaving ? 0.7 : 1,
              }}
            >
              {isSaving ? (
                <><Loader2 size={16} className="animate-spin" /> Saving…</>
              ) : saved ? (
                <><CheckCircle size={16} /> Saved!</>
              ) : (
                'Save Settings'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
