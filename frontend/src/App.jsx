import { useState, useEffect, createContext } from 'react';
import { auth, clients, templates, campaigns, ai, settings } from './api';
import './App.css';

const AuthContext = createContext(null);

// Modern Block Editor (no drag-drop, just add/reorder/delete)
function BlockEditor({ block, onUpdate, onDelete, onMoveUp, onMoveDown, isFirst, isLast }) {
  return (
    <div className="block-card">
      <div className="block-header">
        <select
          value={block.type}
          onChange={(e) => onUpdate({ ...block, type: e.target.value })}
          className="block-type-select"
        >
          <option value="heading">Heading</option>
          <option value="text">Text</option>
          <option value="image">Image</option>
          <option value="button">Button</option>
          <option value="divider">Divider</option>
          <option value="footer">Footer</option>
        </select>
        <div className="block-actions">
          <button onClick={onMoveUp} disabled={isFirst} title="Move up">↑</button>
          <button onClick={onMoveDown} disabled={isLast} title="Move down">↓</button>
          <button onClick={onDelete} className="btn-danger" title="Delete">✕</button>
        </div>
      </div>
      <div className="block-body">
        {block.type === 'text' && (
          <textarea
            value={block.content}
            onChange={(e) => onUpdate({ ...block, content: e.target.value })}
            placeholder="Enter your text content..."
            rows={4}
          />
        )}
        {block.type === 'heading' && (
          <input
            type="text"
            value={block.content}
            onChange={(e) => onUpdate({ ...block, content: e.target.value })}
            placeholder="Enter heading..."
            className="input-large"
          />
        )}
        {block.type === 'image' && (
          <div className="field-group">
            <label>Image URL</label>
            <input
              type="text"
              value={block.src}
              onChange={(e) => onUpdate({ ...block, src: e.target.value })}
              placeholder="https://example.com/image.jpg"
            />
          </div>
        )}
        {block.type === 'button' && (
          <div className="field-group">
            <div className="field-row">
              <div className="field">
                <label>Button Text</label>
                <input
                  type="text"
                  value={block.text}
                  onChange={(e) => onUpdate({ ...block, text: e.target.value })}
                  placeholder="Click Here"
                />
              </div>
              <div className="field">
                <label>Link URL</label>
                <input
                  type="text"
                  value={block.url}
                  onChange={(e) => onUpdate({ ...block, url: e.target.value })}
                  placeholder="https://example.com"
                />
              </div>
            </div>
          </div>
        )}
        {block.type === 'footer' && (
          <input
            type="text"
            value={block.content}
            onChange={(e) => onUpdate({ ...block, content: e.target.value })}
            placeholder="Footer text..."
          />
        )}
        {block.type === 'divider' && (
          <div className="divider-preview">
            <hr />
            <span>Divider</span>
          </div>
        )}
      </div>
    </div>
  );
}

function TemplateEditor({ template, onSave, onCancel }) {
  const [name, setName] = useState(template?.name || 'Untitled');
  const [blocks, setBlocks] = useState(() => {
    if (template?.content) {
      try { return JSON.parse(template.content); }
      catch { return []; }
    }
    return [];
  });
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const addBlock = (type) => {
    const defaults = {
      heading: { content: 'Your Heading Here' },
      text: { content: 'Enter your text content here. This is a sample paragraph that you can edit.' },
      image: { src: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=600' },
      button: { text: 'Click Here', url: 'https://example.com' },
      divider: { content: '' },
      footer: { content: '© 2026 Your Company. All rights reserved.' },
    };
    const newBlock = {
      id: `block-${Date.now()}`,
      type,
      ...defaults[type],
    };
    setBlocks([...blocks, newBlock]);
  };

  const updateBlock = (id, data) => {
    setBlocks(blocks.map(b => b.id === id ? { ...b, ...data } : b));
  };

  const deleteBlock = (id) => {
    setBlocks(blocks.filter(b => b.id !== id));
  };

  const moveBlock = (index, direction) => {
    const newBlocks = [...blocks];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newBlocks.length) return;
    [newBlocks[index], newBlocks[targetIndex]] = [newBlocks[targetIndex], newBlocks[index]];
    setBlocks(newBlocks);
  };

  const generateWithAI = async () => {
    if (!aiPrompt.trim()) return;
    setAiLoading(true);
    try {
      const res = await ai.generate(aiPrompt);
      const newBlock = {
        id: `block-${Date.now()}`,
        type: 'text',
        content: res.data.content,
      };
      setBlocks([...blocks, newBlock]);
      setAiPrompt('');
    } catch (e) {
      alert('AI generation failed: ' + (e.response?.data?.error || e.message));
    }
    setAiLoading(false);
  };

  const renderBlockPreview = (block) => {
    switch (block.type) {
      case 'heading': return <h2 style={{ margin: '0 0 16px 0', fontSize: '24px', color: '#333' }}>{block.content}</h2>;
      case 'image': return <img src={block.src} alt="" style={{ maxWidth: '100%', height: 'auto' }} />;
      case 'button': return (
        <table border="0" cellPadding="0" cellSpacing="0">
          <tr>
            <td style={{ backgroundColor: '#2563eb', borderRadius: '4px' }}>
              <a href={block.url} style={{ display: 'inline-block', padding: '12px 24px', color: '#fff', textDecoration: 'none', fontWeight: 'bold' }}>{block.text}</a>
            </td>
          </tr>
        </table>
      );
      case 'divider': return <hr style={{ border: 'none', borderTop: '1px solid #e5e7eb', margin: '20px 0' }} />;
      case 'footer': return <p style={{ fontSize: '12px', color: '#6b7280', margin: '16px 0' }}>{block.content}</p>;
      default: return <p style={{ fontSize: '14px', lineHeight: '1.7', color: '#374151', margin: '0 0 16px 0' }}>{block.content}</p>;
    }
  };

  const generateHtmlPreview = () => {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Email Preview</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f3f4f6; font-family: Arial, sans-serif;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0">
    <tr>
      <td align="center" style="padding: 20px;">
        <table width="600" border="0" cellspacing="0" cellpadding="0" style="background-color: #ffffff; max-width: 600px;">
          <tr>
            <td style="padding: 32px;">
              ${blocks.map(block => {
                switch (block.type) {
                  case 'heading': return `<h2 style="margin: 0 0 16px 0; font-size: 24px; color: #333;">${block.content}</h2>`;
                  case 'image': return `<img src="${block.src}" alt="" style="max-width: 100%; height: auto; display: block;">`;
                  case 'button': return `<table border="0" cellspacing="0" cellpadding="0"><tr><td style="background-color: #2563eb; border-radius: 4px;"><a href="${block.url}" style="display: inline-block; padding: 12px 24px; color: #fff; text-decoration: none; font-weight: bold;">${block.text}</a></td></tr></table>`;
                  case 'divider': return `<hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;">`;
                  case 'footer': return `<p style="font-size: 12px; color: #6b7280; margin: 16px 0;">${block.content}</p>`;
                  default: return `<p style="font-size: 14px; line-height: 1.7; color: #374151; margin: 0 0 16px 0;">${block.content}</p>`;
                }
              }).join('')}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
  };

  const saveTemplate = async () => {
    setSaving(true);
    await onSave({ name, content: JSON.stringify(blocks) });
    setSaving(false);
  };

  return (
    <div className="editor-page">
      <header className="editor-header">
        <div className="header-left">
          <button className="btn-ghost" onClick={onCancel}>← Back</button>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="template-name-input"
            placeholder="Template Name"
          />
        </div>
        <div className="header-right">
          <span className="block-count">{blocks.length} blocks</span>
          <button className="btn-secondary" onClick={onCancel}>Cancel</button>
          <button className="btn-primary" onClick={saveTemplate} disabled={saving}>
            {saving ? 'Saving...' : 'Save Template'}
          </button>
        </div>
      </header>

      <div className="editor-toolbar">
        <div className="toolbar-blocks">
          <button onClick={() => addBlock('heading')} className="toolbar-btn">
            <span className="toolbar-icon">H</span> Heading
          </button>
          <button onClick={() => addBlock('text')} className="toolbar-btn">
            <span className="toolbar-icon">¶</span> Text
          </button>
          <button onClick={() => addBlock('image')} className="toolbar-btn">
            <span className="toolbar-icon">◉</span> Image
          </button>
          <button onClick={() => addBlock('button')} className="toolbar-btn">
            <span className="toolbar-icon">▢</span> Button
          </button>
          <button onClick={() => addBlock('divider')} className="toolbar-btn">
            <span className="toolbar-icon">―</span> Divider
          </button>
          <button onClick={() => addBlock('footer')} className="toolbar-btn">
            <span className="toolbar-icon">©</span> Footer
          </button>
        </div>
        <div className="toolbar-ai">
          <input
            type="text"
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            placeholder="Describe content for AI..."
            className="ai-input"
          />
          <button className="btn-ai" onClick={generateWithAI} disabled={aiLoading}>
            {aiLoading ? 'Generating...' : '✨ Generate'}
          </button>
        </div>
      </div>

      <div className="editor-content">
        <div className="blocks-section">
          {blocks.length === 0 ? (
            <div className="empty-editor">
              <div className="empty-icon">📝</div>
              <h3>Start Building Your Template</h3>
              <p>Add blocks from the toolbar above or use AI to generate content</p>
            </div>
          ) : (
            blocks.map((block, index) => (
              <BlockEditor
                key={block.id}
                block={block}
                onUpdate={(data) => updateBlock(block.id, data)}
                onDelete={() => deleteBlock(block.id)}
                onMoveUp={() => moveBlock(index, 'up')}
                onMoveDown={() => moveBlock(index, 'down')}
                isFirst={index === 0}
                isLast={index === blocks.length - 1}
              />
            ))
          )}
        </div>

        <div className="preview-section">
          <div className="preview-header">
            <span className="preview-label">Live Preview</span>
          </div>
          <div className="preview-container">
            {blocks.length === 0 ? (
              <div className="email-frame">
                <div className="preview-empty">Your email preview will appear here</div>
              </div>
            ) : (
              <iframe
                srcDoc={generateHtmlPreview()}
                title="Email Preview"
                className="preview-iframe"
                sandbox="allow-same-origin"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const fn = isRegister ? auth.register : auth.login;
      await fn(username, password);
      onLogin();
    } catch (err) {
      setError(err.response?.data?.error || 'Authentication failed');
    }
    setLoading(false);
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">📧</div>
          <h1>Mail Assistant</h1>
          <p>Create beautiful email templates</p>
        </div>
        <form onSubmit={handleSubmit} className="auth-form">
          <h2>{isRegister ? 'Create Account' : 'Welcome Back'}</h2>
          {error && <div className="alert alert-error">{error}</div>}
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="Enter username"
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />
          </div>
          <button type="submit" className="btn-primary btn-full" disabled={loading}>
            {loading ? 'Please wait...' : (isRegister ? 'Create Account' : 'Sign In')}
          </button>
          <p className="auth-switch">
            {isRegister ? 'Already have an account?' : "Don't have an account?"}
            <button type="button" onClick={() => setIsRegister(!isRegister)}>
              {isRegister ? 'Sign In' : 'Create one'}
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}

function ClientsPage() {
  const [clientList, setClientList] = useState([]);
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    try {
      const res = await clients.getAll();
      setClientList(res.data);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const addClient = async (e) => {
    e.preventDefault();
    if (!newEmail) return;
    try {
      await clients.create({ email: newEmail, name: newName });
      setNewEmail('');
      setNewName('');
      loadClients();
    } catch (e) { alert('Failed to add client'); }
  };

  const deleteClient = async (id) => {
    try {
      await clients.delete(id);
      loadClients();
    } catch (e) { alert('Failed to delete'); }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Clients</h1>
        <p>Manage your email recipients</p>
      </div>

      <form onSubmit={addClient} className="form-inline">
        <div className="form-group">
          <input
            type="text"
            placeholder="Client name (optional)"
            value={newName}
            onChange={e => setNewName(e.target.value)}
          />
        </div>
        <div className="form-group">
          <input
            type="email"
            placeholder="Email address"
            value={newEmail}
            onChange={e => setNewEmail(e.target.value)}
            required
          />
        </div>
        <button type="submit" className="btn-primary">Add Client</button>
      </form>

      <div className="card">
        {clientList.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">👥</div>
            <h3>No clients yet</h3>
            <p>Add your first client to get started</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {clientList.map(c => (
                <tr key={c.id}>
                  <td><strong>{c.name || '—'}</strong></td>
                  <td>{c.email}</td>
                  <td>
                    <button
                      onClick={() => deleteClient(c.id)}
                      className="btn-icon btn-danger"
                      title="Delete"
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function TemplatesPage({ onEdit }) {
  const [templateList, setTemplateList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      const res = await templates.getAll();
      setTemplateList(res.data);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const deleteTemplate = async (id) => {
    if (!confirm('Delete this template?')) return;
    try {
      await templates.delete(id);
      loadTemplates();
    } catch (e) { alert('Failed to delete'); }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Templates</h1>
        <p>Create and manage email templates</p>
      </div>

      <button className="btn-primary" onClick={() => onEdit(null)}>
        + New Template
      </button>

      <div className="card-grid">
        {templateList.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📄</div>
            <h3>No templates yet</h3>
            <p>Create your first email template</p>
          </div>
        ) : (
          templateList.map(t => (
            <div key={t.id} className="template-card">
              <div className="template-preview">
                <div className="template-icon">📧</div>
              </div>
              <div className="template-info">
                <h3>{t.name}</h3>
                <p>Updated {new Date(t.updated_at).toLocaleDateString()}</p>
              </div>
              <div className="template-actions">
                <button className="btn-secondary" onClick={() => onEdit(t)}>Edit</button>
                <button className="btn-icon btn-danger" onClick={() => deleteTemplate(t.id)}>✕</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function CampaignsPage() {
  const [campaignList, setCampaignList] = useState([]);
  const [templateList, setTemplateList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [templateId, setTemplateId] = useState('');
  const [recipientType, setRecipientType] = useState('all_clients');
  const [manualEmails, setManualEmails] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (showForm) {
      templates.getAll().then(res => {
        console.log('Reloading templates:', res.data);
        setTemplateList(res.data);
      });
    }
  }, [showForm]);

  const loadData = async () => {
    try {
      const [cRes, tRes] = await Promise.all([campaigns.getAll(), templates.getAll()]);
      console.log('Campaigns:', cRes.data);
      console.log('Templates:', tRes.data);
      setCampaignList(cRes.data);
      setTemplateList(tRes.data);
    } catch (e) {
      console.error('Load error:', e);
    }
    setLoading(false);
  };

  const createCampaign = async (e) => {
    e.preventDefault();
    if (!name || !subject || !templateId) return;
    const data = {
      name,
      subject,
      template_id: parseInt(templateId),
      recipient_type: recipientType,
      manual_emails: recipientType === 'manual' ? manualEmails : null
    };
    try {
      await campaigns.create(data);
      setShowForm(false);
      setName('');
      setSubject('');
      setTemplateId('');
      setRecipientType('all_clients');
      setManualEmails('');
      loadData();
    } catch (e) { alert('Failed to create campaign'); }
  };

  const sendCampaign = async (id) => {
    const campaign = campaignList.find(c => c.id === id);
    const msg = campaign?.recipient_type === 'manual'
      ? 'Send this campaign to manual email addresses?'
      : 'Send this campaign to all clients?';
    if (!confirm(msg)) return;
    try {
      const res = await campaigns.send(id);
      alert(res.data.message || 'Sent!');
      loadData();
    } catch (e) {
      alert('Failed to send: ' + (e.response?.data?.error || e.message));
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Campaigns</h1>
        <p>Create and send email campaigns</p>
      </div>

      <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
        {showForm ? '− Cancel' : '+ New Campaign'}
      </button>

      {showForm && (
        <div className="card form-card">
          <form onSubmit={createCampaign} className="form-stack">
            <div className="form-group">
              <label>Campaign Name</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g., April Newsletter"
                required
              />
            </div>
            <div className="form-group">
              <label>Subject Line</label>
              <input
                type="text"
                value={subject}
                onChange={e => setSubject(e.target.value)}
                placeholder="e.g., Your Monthly Update"
                required
              />
            </div>
            <div className="form-group">
              <label>Template</label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <select value={templateId} onChange={e => setTemplateId(e.target.value)} required style={{ flex: 1 }}>
                  <option value="">Select a template</option>
                  {(!templateList || templateList.length === 0) ? (
                    <option value="" disabled>No templates - create one first</option>
                  ) : (
                    templateList.map(t => <option key={t.id} value={t.id}>{t.name}</option>)
                  )}
                </select>
                <button type="button" className="btn-secondary" onClick={() => setPage('templates')}>+ New</button>
              </div>
            </div>
            <div className="form-group">
              <label>Recipients</label>
              <select value={recipientType} onChange={e => setRecipientType(e.target.value)}>
                <option value="all_clients">All Clients</option>
                <option value="manual">Manual Emails</option>
              </select>
            </div>
            {recipientType === 'manual' && (
              <div className="form-group">
                <label>Email Addresses (comma-separated)</label>
                <input
                  type="text"
                  value={manualEmails}
                  onChange={e => setManualEmails(e.target.value)}
                  placeholder="email1@example.com, email2@example.com"
                />
              </div>
            )}
            <button type="submit" className="btn-primary">Create Campaign</button>
          </form>
        </div>
      )}

      <div className="campaigns-list">
        {campaignList.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🚀</div>
            <h3>No campaigns yet</h3>
            <p>Create your first campaign to send emails</p>
          </div>
        ) : (
          campaignList.map(c => (
            <div key={c.id} className="campaign-card">
              <div className="campaign-info">
                <div className="campaign-header">
                  <h3>{c.name}</h3>
                  <span className={`badge badge-${c.status}`}>{c.status}</span>
                </div>
                <p className="campaign-subject">{c.subject}</p>
                <p className="campaign-stats">
                  {c.recipient_type === 'manual' ? 'Manual emails' : 'All clients'}
                  {c.sent_at && ` • Sent to ${c.recipient_count} on ${new Date(c.sent_at).toLocaleString()}`}
                </p>
              </div>
              <div className="campaign-actions">
                {c.status === 'draft' && (
                  <button className="btn-primary" onClick={() => sendCampaign(c.id)}>
                    📤 Send
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function Dashboard() {
  const [stats, setStats] = useState({ clients: 0, templates: 0, campaigns: 0, sent: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [cRes, tRes, campRes] = await Promise.all([
        clients.getAll(),
        templates.getAll(),
        campaigns.getAll()
      ]);
      const campaignsSent = campRes.data.filter(c => c.status === 'sent');
      const totalSent = campaignsSent.reduce((sum, c) => sum + c.recipient_count, 0);
      setStats({
        clients: cRes.data.length,
        templates: tRes.data.length,
        campaigns: campRes.data.length,
        sent: totalSent
      });
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Overview of your email campaigns</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-content">
            <span className="stat-value">{stats.clients}</span>
            <span className="stat-label">Clients</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📄</div>
          <div className="stat-content">
            <span className="stat-value">{stats.templates}</span>
            <span className="stat-label">Templates</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🚀</div>
          <div className="stat-content">
            <span className="stat-value">{stats.campaigns}</span>
            <span className="stat-label">Campaigns</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✉️</div>
          <div className="stat-content">
            <span className="stat-value">{stats.sent}</span>
            <span className="stat-label">Emails Sent</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    smtp_host: '',
    smtp_port: 587,
    smtp_username: '',
    smtp_password: '',
    smtp_from_email: '',
    smtp_from_name: '',
    openai_api_key: '',
    anthropic_api_key: ''
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const res = await settings.get();
      setFormData(res.data);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await settings.update(formData);
      alert('Settings saved successfully');
    } catch (e) { alert('Failed to save settings'); }
    setSaving(false);
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Settings</h1>
        <p>Configure your SMTP and AI settings</p>
      </div>

      <form onSubmit={handleSubmit} className="settings-form">
        <div className="settings-section">
          <h2>SMTP Configuration</h2>
          <p className="settings-description">Configure your email server settings for sending campaigns</p>

          <div className="form-row">
            <div className="form-group">
              <label>SMTP Host</label>
              <input
                type="text"
                name="smtp_host"
                value={formData.smtp_host}
                onChange={handleChange}
                placeholder="smtp.gmail.com"
              />
            </div>
            <div className="form-group">
              <label>SMTP Port</label>
              <input
                type="number"
                name="smtp_port"
                value={formData.smtp_port}
                onChange={handleChange}
                placeholder="587"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>SMTP Username</label>
              <input
                type="text"
                name="smtp_username"
                value={formData.smtp_username}
                onChange={handleChange}
                placeholder="your@email.com"
              />
            </div>
            <div className="form-group">
              <label>SMTP Password</label>
              <input
                type="password"
                name="smtp_password"
                value={formData.smtp_password}
                onChange={handleChange}
                placeholder="App password"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>From Email</label>
              <input
                type="email"
                name="smtp_from_email"
                value={formData.smtp_from_email}
                onChange={handleChange}
                placeholder="noreply@yourdomain.com"
              />
            </div>
            <div className="form-group">
              <label>From Name</label>
              <input
                type="text"
                name="smtp_from_name"
                value={formData.smtp_from_name}
                onChange={handleChange}
                placeholder="Your Company"
              />
            </div>
          </div>
        </div>

        <div className="settings-section">
          <h2>AI Configuration</h2>
          <p className="settings-description">Add your API keys for AI-powered content generation</p>

          <div className="form-row">
            <div className="form-group">
              <label>OpenAI API Key</label>
              <input
                type="password"
                name="openai_api_key"
                value={formData.openai_api_key}
                onChange={handleChange}
                placeholder="sk-..."
              />
            </div>
            <div className="form-group">
              <label>Anthropic API Key</label>
              <input
                type="password"
                name="anthropic_api_key"
                value={formData.anthropic_api_key}
                onChange={handleChange}
                placeholder="sk-ant-..."
              />
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState('dashboard');
  const [editingTemplate, setEditingTemplate] = useState(undefined);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const res = await auth.me();
      setUser(res.data);
    } catch { setUser(null); }
  };

  const handleLogin = async () => {
    await checkAuth();
  };

  const handleLogout = async () => {
    await auth.logout();
    setUser(null);
  };

  const saveTemplate = async (data) => {
    try {
      if (editingTemplate) {
        await templates.update(editingTemplate.id, data);
      } else {
        await templates.create(data);
      }
      setEditingTemplate(undefined);
      setPage('templates');
    } catch (e) { alert('Failed to save template'); }
  };

  if (!user) return <Login onLogin={handleLogin} />;

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="brand-icon">📧</span>
          <span className="brand-text">Mail Assistant</span>
        </div>
        <nav className="sidebar-nav">
          <button
            className={`nav-item ${page === 'dashboard' ? 'active' : ''}`}
            onClick={() => { setEditingTemplate(undefined); setPage('dashboard'); }}
          >
            <span className="nav-icon">📊</span>
            Dashboard
          </button>
          <button
            className={`nav-item ${page === 'clients' ? 'active' : ''}`}
            onClick={() => { setEditingTemplate(undefined); setPage('clients'); }}
          >
            <span className="nav-icon">👥</span>
            Clients
          </button>
          <button
            className={`nav-item ${page === 'templates' ? 'active' : ''}`}
            onClick={() => { setEditingTemplate(undefined); setPage('templates'); }}
          >
            <span className="nav-icon">📄</span>
            Templates
          </button>
          <button
            className={`nav-item ${page === 'campaigns' ? 'active' : ''}`}
            onClick={() => { setEditingTemplate(undefined); setPage('campaigns'); }}
          >
            <span className="nav-icon">🚀</span>
            Campaigns
          </button>
          <button
            className={`nav-item ${page === 'settings' ? 'active' : ''}`}
            onClick={() => { setEditingTemplate(undefined); setPage('settings'); }}
          >
            <span className="nav-icon">⚙️</span>
            Settings
          </button>
        </nav>
        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">{user.username[0].toUpperCase()}</div>
            <span className="user-name">{user.username}</span>
          </div>
          <button className="btn-logout" onClick={handleLogout}>Logout</button>
        </div>
      </aside>

      <main className="main-content">
        {editingTemplate !== undefined ? (
          <TemplateEditor
            template={editingTemplate}
            onSave={saveTemplate}
            onCancel={() => setEditingTemplate(undefined)}
          />
        ) : (
          <>
            {page === 'dashboard' && <Dashboard />}
            {page === 'clients' && <ClientsPage />}
            {page === 'templates' && <TemplatesPage onEdit={setEditingTemplate} />}
            {page === 'campaigns' && <CampaignsPage />}
            {page === 'settings' && <SettingsPage />}
          </>
        )}
      </main>
    </div>
  );
}
