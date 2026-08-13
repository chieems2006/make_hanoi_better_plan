import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import type { StoryReport, ReportMessage } from '@/types/report.types';
import { formatDateTime } from '@/utils/date';

export function MessagesTab({ report }: { report: StoryReport }) {
  const [messages, setMessages] = useState<ReportMessage[]>(report.messages);
  const [inputText, setInputText] = useState('');
  const [authorName, setAuthorName] = useState('Người dân Hà Nội');

  const publicMessages = messages.filter((message) => message.visibility === 'public');

  const handleSendMessage = (e: FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const newMsg: ReportMessage = {
      id: `msg-${Date.now()}`,
      author: authorName.trim() || 'Người dân Hà Nội',
      authorRole: 'CITIZEN',
      content: inputText.trim(),
      createdAt: new Date().toISOString(),
      visibility: 'public',
    };

    setMessages((prev) => [...prev, newMsg]);
    report.messages.push(newMsg);
    setInputText('');
  };

  return (
    <div className="message-tab-container" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="message-list">
        {publicMessages.length === 0 ? (
          <p className="empty-text" style={{ fontSize: '0.88rem', color: '#64748b', fontStyle: 'italic' }}>
            Chưa có trao đổi công khai. Hãy là người đầu tiên để lại ý kiến về vấn đề này!
          </p>
        ) : (
          publicMessages.map((message) => (
            <article key={message.id} className="message-item" style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '0.75rem', padding: '0.85rem 1rem', marginBottom: '0.6rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <strong style={{ fontSize: '0.88rem', color: '#0f172a' }}>{message.author}</strong>
                  <span style={{
                    fontSize: '0.68rem',
                    padding: '2px 8px',
                    borderRadius: '12px',
                    fontWeight: 700,
                    background: message.authorRole === 'ADMIN' ? '#dcfce7' : message.authorRole === 'STAFF' ? '#fef3c7' : '#f1f5f9',
                    color: message.authorRole === 'ADMIN' ? '#15803d' : message.authorRole === 'STAFF' ? '#b45309' : '#475569',
                  }}>
                    {message.authorRole === 'CITIZEN' ? '👤 Người dân' : message.authorRole === 'STAFF' ? '👷 Cán bộ hiện trường' : '🏛️ Quản trị viên'}
                  </span>
                </div>
                <small style={{ fontSize: '0.72rem', color: '#94a3b8' }}>{formatDateTime(message.createdAt)}</small>
              </div>
              <p style={{ fontSize: '0.88rem', color: '#334155', margin: 0, lineHeight: 1.5 }}>{message.content}</p>
            </article>
          ))
        )}
      </div>

      <form className="message-form-box" onSubmit={handleSendMessage} style={{ paddingTop: '0.85rem', borderTop: '1px solid #e2e8f0' }}>
        <h4 style={{ fontSize: '0.85rem', fontWeight: 800, margin: '0 0 0.5rem 0', color: '#1e3a2b', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          💬 Tham gia trao đổi & Cung cấp thêm thông tin
        </h4>
        <div style={{ marginBottom: '0.5rem' }}>
          <input
            type="text"
            placeholder="Tên của bạn (vd: Nguyễn Văn A)"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            style={{ width: '100%', padding: '0.4rem 0.65rem', fontSize: '0.82rem', borderRadius: '0.375rem', border: '1px solid #cbd5e1', background: '#f8fafc', color: '#0f172a' }}
          />
        </div>
        <textarea
          rows={2}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Viết ý kiến, câu hỏi hoặc thông tin cập nhật mới nhất từ hiện trường..."
          style={{ width: '100%', padding: '0.5rem 0.65rem', fontSize: '0.85rem', borderRadius: '0.375rem', border: '1px solid #cbd5e1', resize: 'vertical', background: '#ffffff', color: '#0f172a' }}
          maxLength={400}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.4rem' }}>
          <small style={{ color: '#64748b', fontSize: '0.72rem' }}>{inputText.length}/400 ký tự</small>
          <Button type="submit" size="small" disabled={!inputText.trim()}>
            Gửi trao đổi
          </Button>
        </div>
      </form>
    </div>
  );
}
