import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { apiClient } from '../api/client';
import { useToast } from '../components/ui/Toast';
import {
  ArrowLeft, Target, Lightbulb, CheckCircle, Zap, Search,
  Plus, RefreshCw, Globe, ChevronDown, ChevronUp, Loader2,
  AlertCircle, Clock, RotateCcw, TrendingUp, BookOpen, Sparkles
} from 'lucide-react';

// ── Tiny helper components ───────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; color: string; bg: string; border: string }> = {
    PENDING:      { label: 'Pending',     color: '#fbbf24', bg: 'rgba(245,158,11,0.1)',  border: 'rgba(245,158,11,0.25)' },
    IN_PROGRESS:  { label: 'In Progress', color: '#60a5fa', bg: 'rgba(59,130,246,0.1)',  border: 'rgba(59,130,246,0.25)' },
    BLOG_CREATED: { label: 'Published',   color: '#34d399', bg: 'rgba(16,185,129,0.1)',  border: 'rgba(16,185,129,0.25)' },
    COMPLETED:    { label: 'Published',   color: '#34d399', bg: 'rgba(16,185,129,0.1)',  border: 'rgba(16,185,129,0.25)' },
    FAILED:       { label: 'Failed',      color: '#fb7185', bg: 'rgba(244,63,94,0.1)',   border: 'rgba(244,63,94,0.25)' },
  };
  const s = map[status] ?? { label: status, color: '#94a3b8', bg: 'rgba(148,163,184,0.1)', border: 'rgba(148,163,184,0.2)' };
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
      padding: '0.3rem 0.75rem', borderRadius: '9999px', fontSize: '0.72rem',
      fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase',
      color: s.color, background: s.bg, border: `1px solid ${s.border}`,
    }}>
      {status === 'IN_PROGRESS' && <Loader2 size={10} className="animate-spin" />}
      {status === 'FAILED' && <AlertCircle size={10} />}
      {(status === 'BLOG_CREATED' || status === 'COMPLETED') && <CheckCircle size={10} />}
      {s.label}
    </span>
  );
}

function Skeleton({ width = '100%', height = '1.2rem' }: { width?: string; height?: string }) {
  return (
    <div style={{
      width, height, borderRadius: '6px',
      background: 'linear-gradient(90deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.04) 100%)',
      backgroundSize: '200% 100%',
      animation: 'shimmer 1.5s infinite',
    }} />
  );
}

// ── Main Page ────────────────────────────────────────────────────────────────

const getUrlType = (url: string) => {
  const lowerUrl = url.toLowerCase();
  if (lowerUrl.includes('/tools/') || lowerUrl.includes('/apps/') || lowerUrl.includes('/calculators/') || lowerUrl.includes('/generators/') || lowerUrl.includes('free-tools')) return 'TOOL';
  if (lowerUrl.includes('/news/') || lowerUrl.includes('/press/')) return 'NEWS';
  return 'BLOG';
};

export function ProjectDetails() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);
  const [competitors, setCompetitors] = useState<any[]>([]);
  const [topics, setTopics] = useState<any[]>([]);
  const [compDomain, setCompDomain] = useState('');
  const [compMonitoredPaths, setCompMonitoredPaths] = useState('/blog,/news,/tools,/insights,/articles');
  const [isAddingComp, setIsAddingComp] = useState(false);
  const [generatingTopicId, setGeneratingTopicId] = useState<string | null>(null);
  const [searchingCompId, setSearchingCompId] = useState<string | null>(null);
  const [blogsMap, setBlogsMap] = useState<Record<string, any[]>>({});
  const [expandedComp, setExpandedComp] = useState<string | null>(null);
  const [blogSortOrder, setBlogSortOrder] = useState<Record<string, 'desc' | 'asc'>>({});
  const [blogSearchTerm, setBlogSearchTerm] = useState<Record<string, string>>({});
  const [blogTypeFilter, setBlogTypeFilter] = useState<Record<string, 'ALL' | 'BLOG' | 'TOOL' | 'NEWS'>>({});
  const [processingBlogId, setProcessingBlogId] = useState<string | null>(null);
  const [manualTopic, setManualTopic] = useState('');
  const [isAddingTopic, setIsAddingTopic] = useState(false);
  const [topicFilter, setTopicFilter] = useState<'ALL' | 'PENDING' | 'IN_PROGRESS' | 'BLOG_CREATED' | 'FAILED'>('ALL');
  const [activeTab, setActiveTab] = useState<'discovery' | 'pipeline'>('discovery');

  const fetchData = async () => {
    try {
      const [compsData, topicsData] = await Promise.all([
        apiClient.fetch(`/projects/${id}/competitors`),
        apiClient.fetch(`/projects/${id}/topics`),
      ]);
      setCompetitors(compsData);
      setTopics(topicsData);
    } catch (err) {
      toast('Failed to load project data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [id]);

  const handleAddCompetitor = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAddingComp(true);
    try {
      await apiClient.fetch(`/projects/${id}/competitors`, {
        method: 'POST',
        body: JSON.stringify({ domain: compDomain, monitoredPaths: compMonitoredPaths }),
      });
      setCompDomain('');
      setCompMonitoredPaths('/blog,/news,/tools,/insights,/articles');
      toast(`Competitor "${compDomain}" added!`, 'success');
      fetchData();
    } catch {
      toast('Failed to add competitor', 'error');
    } finally {
      setIsAddingComp(false);
    }
  };

  const handleGenerateBlog = async (topicId: string) => {
    setGeneratingTopicId(topicId);
    try {
      await apiClient.fetch(`/topics/${topicId}/generate`, { method: 'POST' });
      toast('Blog generation started! Publishing to your CMS shortly.', 'success');
      fetchData();
    } catch {
      toast('Failed to start generation. Please try again.', 'error');
    } finally {
      setGeneratingTopicId(null);
    }
  };

  const loadBlogsForComp = async (compId: string) => {
    try {
      const blogs = await apiClient.fetch(`/projects/${id}/competitors/${compId}/blogs`);
      setBlogsMap(prev => ({ ...prev, [compId]: blogs }));
    } catch {
      toast('Failed to load blogs', 'error');
    }
  };

  const toggleExpand = async (compId: string) => {
    if (expandedComp === compId) {
      setExpandedComp(null);
    } else {
      setExpandedComp(compId);
      if (!blogsMap[compId]) await loadBlogsForComp(compId);
    }
  };

  const handleSearchBlogs = async (compId: string) => {
    setSearchingCompId(compId);
    try {
      const res = await apiClient.fetch(`/projects/${id}/competitors/${compId}/search-blogs`, { method: 'POST' });
      const count = res.result?.newBlogs?.length || 0;
      toast(count > 0 ? `Found ${count} new page${count === 1 ? '' : 's'}!` : 'No new content found.', count > 0 ? 'success' : 'info');
      await loadBlogsForComp(compId);
      if (expandedComp !== compId) setExpandedComp(compId);
    } catch {
      toast('Search failed. Check logs for details.', 'error');
    } finally {
      setSearchingCompId(null);
    }
  };

  const handleProcessBlog = async (compId: string, blogId: string) => {
    setProcessingBlogId(blogId);
    try {
      await apiClient.fetch(`/projects/${id}/competitors/${compId}/blogs/${blogId}/process`, { method: 'POST' });
      toast('Generating topic ideas from this blog…', 'info');
      await loadBlogsForComp(compId);
    } catch {
      toast('Failed to process blog.', 'error');
    } finally {
      setProcessingBlogId(null);
    }
  };

  const handleAddManualTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualTopic.trim()) return;
    setIsAddingTopic(true);
    try {
      await apiClient.fetch(`/projects/${id}/topics`, {
        method: 'POST',
        body: JSON.stringify({ topic: manualTopic, searchIntent: 'Informational' }),
      });
      setManualTopic('');
      toast('Topic added!', 'success');
      fetchData();
    } catch {
      toast('Failed to add topic.', 'error');
    } finally {
      setIsAddingTopic(false);
    }
  };

  const handleEditPaths = async (compId: string, currentPaths: string) => {
    const defaultPaths = '/blog,/news,/tools,/insights,/articles';
    const newPaths = prompt('Enter subdirectories to monitor (comma separated):', currentPaths || defaultPaths);
    if (newPaths !== null && newPaths !== currentPaths) {
      try {
        await apiClient.fetch(`/projects/${id}/competitors/${compId}`, {
          method: 'PUT',
          body: JSON.stringify({ monitoredPaths: newPaths }),
        });
        toast('Monitored paths updated!', 'success');
        fetchData();
      } catch {
        toast('Failed to update paths', 'error');
      }
    }
  };

  const filteredTopics = topics.filter(t => topicFilter === 'ALL' || t.status === topicFilter);

  const statsData = [
    { label: 'Competitors', value: competitors.length, icon: <Target size={18} />, color: '#818cf8' },
    { label: 'Topics', value: topics.length, icon: <Lightbulb size={18} />, color: '#34d399' },
    { label: 'Pending', value: topics.filter(t => t.status === 'PENDING').length, icon: <Clock size={18} />, color: '#fbbf24' },
    { label: 'Published', value: topics.filter(t => t.status === 'BLOG_CREATED' || t.status === 'COMPLETED').length, icon: <TrendingUp size={18} />, color: '#60a5fa' },
  ];

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1200px', margin: '0 auto' }}>

      {/* ── Header ──────────────────────────────────────────────── */}
      <div style={{ marginBottom: '2rem' }}>
        <Link to="/" style={{
          color: 'rgba(255,255,255,0.4)', textDecoration: 'none',
          display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
          marginBottom: '1.25rem', fontSize: '0.85rem', fontWeight: 500,
          transition: 'color 0.2s', letterSpacing: '0.01em',
        }}>
          <ArrowLeft size={14} /> Back to Projects
        </Link>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '2.2rem', fontWeight: 800, letterSpacing: '-0.04em' }}>
              Project Workspace
            </h1>
            <p style={{ margin: '0.35rem 0 0 0', fontSize: '0.95rem', color: 'rgba(255,255,255,0.45)' }}>
              Track competitors, discover content gaps, and publish AI-powered blogs.
            </p>
          </div>
          <button onClick={fetchData} style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
            color: 'rgba(255,255,255,0.6)', borderRadius: '10px', padding: '0.6rem 1rem',
            fontSize: '0.85rem', fontWeight: 500, cursor: 'pointer', transition: 'all 0.2s',
          }}>
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      {/* ── Stats Row ────────────────────────────────────────────── */}
      {loading ? (
        <div className="stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
          {[...Array(4)].map((_, i) => <Skeleton key={i} height="80px" />)}
        </div>
      ) : (
        <div className="stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
          {statsData.map(s => (
            <div key={s.label} style={{
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.07)',
              borderRadius: '14px', padding: '1.25rem 1.5rem',
              display: 'flex', alignItems: 'center', gap: '1rem',
            }}>
              <div style={{
                width: '40px', height: '40px', borderRadius: '10px', flexShrink: 0,
                background: `${s.color}18`, display: 'flex', alignItems: 'center',
                justifyContent: 'center', color: s.color,
              }}>
                {s.icon}
              </div>
              <div>
                <div style={{ fontSize: '1.8rem', fontWeight: 800, lineHeight: 1, color: '#fff' }}>{s.value}</div>
                <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.4)', fontWeight: 500, marginTop: '0.2rem' }}>{s.label}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Tabs Selector ────────────────────────────────────────────── */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '0.5rem' }}>
        <button
          onClick={() => setActiveTab('discovery')}
          style={{
            background: 'none', border: 'none', color: activeTab === 'discovery' ? '#fff' : 'rgba(255,255,255,0.4)',
            fontSize: '1rem', fontWeight: 600, cursor: 'pointer', padding: '0.5rem 1rem',
            borderBottom: activeTab === 'discovery' ? '2px solid #818cf8' : '2px solid transparent',
            transition: 'all 0.2s'
          }}
        >
          Competitor Discovery
        </button>
        <button
          onClick={() => setActiveTab('pipeline')}
          style={{
            background: 'none', border: 'none', color: activeTab === 'pipeline' ? '#fff' : 'rgba(255,255,255,0.4)',
            fontSize: '1rem', fontWeight: 600, cursor: 'pointer', padding: '0.5rem 1rem',
            borderBottom: activeTab === 'pipeline' ? '2px solid #34d399' : '2px solid transparent',
            transition: 'all 0.2s'
          }}
        >
          Content Pipeline
        </button>
      </div>

      {/* ── Main Grid ────────────────────────────────────────────── */}
      <div className="workspace-grid" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem', alignItems: 'start' }}>

        {/* ══ LEFT: Competitors ══════════════════════════════════ */}
        {activeTab === 'discovery' && (
        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '800px', margin: '0 auto', width: '100%' }}>

          {/* Add Competitor card */}
          <div style={{
            background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '16px', padding: '1.5rem',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem' }}>
              <div style={{
                width: '32px', height: '32px', borderRadius: '8px',
                background: 'rgba(99,102,241,0.15)', display: 'flex', alignItems: 'center',
                justifyContent: 'center', color: '#818cf8',
              }}>
                <Target size={16} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#fff' }}>Tracked Competitors</h3>
                <p style={{ margin: 0, fontSize: '0.78rem', color: 'rgba(255,255,255,0.35)' }}>
                  {competitors.length} domain{competitors.length !== 1 ? 's' : ''} tracked
                </p>
              </div>
            </div>

            <form onSubmit={handleAddCompetitor} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <div style={{ flex: 1, position: 'relative' }}>
                  <Globe size={14} style={{
                    position: 'absolute', left: '0.875rem', top: '50%',
                    transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)', pointerEvents: 'none',
                  }} />
                  <input
                    placeholder="e.g. vegavid.com"
                    value={compDomain}
                    onChange={e => setCompDomain(e.target.value)}
                    required
                    style={{
                      width: '100%', background: 'rgba(0,0,0,0.3)',
                      border: '1px solid rgba(255,255,255,0.08)', color: '#f8fafc',
                      padding: '0.65rem 0.875rem 0.65rem 2.25rem',
                      borderRadius: '10px', fontFamily: 'inherit',
                      fontSize: '0.875rem', outline: 'none', transition: 'border-color 0.2s',
                    }}
                    onFocus={e => e.target.style.borderColor = 'rgba(99,102,241,0.5)'}
                    onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <div style={{ flex: 1, position: 'relative' }}>
                  <Search size={14} style={{
                    position: 'absolute', left: '0.875rem', top: '50%',
                    transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)', pointerEvents: 'none',
                  }} />
                  <input
                    placeholder="Paths to monitor (e.g. /blog,/news)"
                    value={compMonitoredPaths}
                    onChange={e => setCompMonitoredPaths(e.target.value)}
                    style={{
                      width: '100%', background: 'rgba(0,0,0,0.3)',
                      border: '1px solid rgba(255,255,255,0.08)', color: '#f8fafc',
                      padding: '0.65rem 0.875rem 0.65rem 2.25rem',
                      borderRadius: '10px', fontFamily: 'inherit',
                      fontSize: '0.875rem', outline: 'none', transition: 'border-color 0.2s',
                    }}
                    onFocus={e => e.target.style.borderColor = 'rgba(99,102,241,0.5)'}
                    onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
                  />
                </div>
                <button
                  type="submit"
                  disabled={isAddingComp || !compDomain}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '0.4rem',
                    background: 'linear-gradient(135deg, #6366f1, #a855f7)',
                    color: '#fff', border: 'none', borderRadius: '10px',
                    padding: '0.65rem 1rem', fontWeight: 600, fontSize: '0.85rem',
                    cursor: 'pointer', whiteSpace: 'nowrap', opacity: isAddingComp ? 0.6 : 1,
                  }}
                >
                  {isAddingComp ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                  Add
                </button>
              </div>
            </form>
          </div>

          {/* Competitor list */}
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <Skeleton height="72px" />
              <Skeleton height="72px" />
            </div>
          ) : competitors.length === 0 ? (
            <div style={{
              background: 'rgba(255,255,255,0.02)', border: '1px dashed rgba(255,255,255,0.08)',
              borderRadius: '14px', padding: '2rem', textAlign: 'center',
            }}>
              <Globe size={24} style={{ color: 'rgba(255,255,255,0.2)', marginBottom: '0.75rem' }} />
              <p style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.35)', margin: 0 }}>
                Add your first competitor to start tracking
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {competitors.map(comp => {
                const isExpanded = expandedComp === comp.id;
                const blogs = blogsMap[comp.id];
                const blogCount = blogs?.length;
                return (
                  <div key={comp.id} style={{
                    background: 'rgba(255,255,255,0.03)',
                    border: `1px solid ${isExpanded ? 'rgba(99,102,241,0.3)' : 'rgba(255,255,255,0.07)'}`,
                    borderRadius: '14px', overflow: 'hidden',
                    transition: 'border-color 0.2s',
                  }}>
                    {/* Comp header row */}
                    <div style={{ padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <img
                        src={`https://www.google.com/s2/favicons?domain=${comp.domain || comp.url}&sz=32`}
                        alt=""
                        onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
                        style={{ width: '22px', height: '22px', borderRadius: '5px', flexShrink: 0 }}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem', color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {comp.domain || comp.url}
                        </div>
                        {blogCount !== undefined && (
                          <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.35)', marginTop: '0.1rem' }}>
                            {blogCount} blog{blogCount !== 1 ? 's' : ''} discovered
                          </div>
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: '0.4rem', flexShrink: 0 }}>
                        <button
                          onClick={() => handleSearchBlogs(comp.id)}
                          disabled={searchingCompId === comp.id}
                          title="Search for new blogs"
                          style={{
                            display: 'flex', alignItems: 'center', gap: '0.3rem',
                            background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.25)',
                            color: '#818cf8', borderRadius: '8px', padding: '0.45rem 0.75rem',
                            fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer',
                            opacity: searchingCompId === comp.id ? 0.6 : 1,
                          }}
                        >
                          {searchingCompId === comp.id
                            ? <Loader2 size={13} className="animate-spin" />
                            : <Search size={13} />}
                          Scan
                        </button>
                        <button
                          onClick={() => handleEditPaths(comp.id, comp.monitoredPaths)}
                          title="Edit Monitored Paths"
                          style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
                            color: 'rgba(255,255,255,0.5)', borderRadius: '8px',
                            padding: '0.45rem 0.55rem', cursor: 'pointer',
                          }}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                        </button>
                        <button
                          onClick={() => toggleExpand(comp.id)}
                          title={isExpanded ? 'Collapse' : 'View blogs'}
                          style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
                            color: 'rgba(255,255,255,0.5)', borderRadius: '8px',
                            padding: '0.45rem 0.55rem', cursor: 'pointer',
                          }}
                        >
                          {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                        </button>
                      </div>
                    </div>

                    {/* Expanded blogs */}
                    {isExpanded && (
                      <div className="animate-fade-in" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                        <div style={{ padding: '0.75rem 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(0,0,0,0.2)' }}>
                          <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.35)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                            Discovered Content (Blogs & Tools)
                          </span>
                          <button
                            onClick={() => setBlogSortOrder(prev => ({ ...prev, [comp.id]: prev[comp.id] === 'asc' ? 'desc' : 'asc' }))}
                            style={{
                              display: 'flex', alignItems: 'center', gap: '0.3rem',
                              background: 'none', border: '1px solid rgba(255,255,255,0.1)',
                              color: 'rgba(255,255,255,0.4)', borderRadius: '6px',
                              padding: '0.2rem 0.5rem', fontSize: '0.7rem', cursor: 'pointer',
                            }}
                          >
                            <Clock size={10} />
                            {blogSortOrder[comp.id] === 'asc' ? 'Oldest' : 'Newest'}
                          </button>
                        </div>
                        <div style={{ padding: '0.75rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', background: 'rgba(0,0,0,0.15)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                            {(['ALL', 'BLOG', 'TOOL', 'NEWS'] as const).map(f => {
                              const isActive = (blogTypeFilter[comp.id] || 'ALL') === f;
                              return (
                                <button
                                  key={f}
                                  onClick={() => setBlogTypeFilter(prev => ({ ...prev, [comp.id]: f }))}
                                  style={{
                                    padding: '0.25rem 0.6rem', borderRadius: '6px', fontSize: '0.7rem', fontWeight: 600,
                                    cursor: 'pointer', transition: 'all 0.15s',
                                    background: isActive ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.04)',
                                    border: isActive ? '1px solid rgba(99,102,241,0.4)' : '1px solid rgba(255,255,255,0.07)',
                                    color: isActive ? '#a5b4fc' : 'rgba(255,255,255,0.4)',
                                  }}
                                >
                                  {f}
                                </button>
                              );
                            })}
                          </div>
                          <div style={{ position: 'relative' }}>
                            <Search size={12} style={{ position: 'absolute', left: '0.6rem', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)' }} />
                            <input
                              type="text"
                              placeholder="Search discovered content..."
                              value={blogSearchTerm[comp.id] || ''}
                              onChange={e => setBlogSearchTerm(prev => ({ ...prev, [comp.id]: e.target.value }))}
                              style={{
                                width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.08)',
                                color: '#fff', padding: '0.4rem 0.5rem 0.4rem 1.8rem', borderRadius: '8px',
                                fontSize: '0.75rem', outline: 'none'
                              }}
                            />
                          </div>
                        </div>

                        {!blogs ? (
                          <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <Skeleton height="36px" />
                            <Skeleton height="36px" />
                            <Skeleton height="36px" />
                          </div>
                        ) : blogs.length === 0 ? (
                          <div style={{ padding: '1.5rem', textAlign: 'center' }}>
                            <BookOpen size={20} style={{ color: 'rgba(255,255,255,0.15)', marginBottom: '0.5rem' }} />
                            <p style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.3)', margin: 0 }}>
                              No blogs yet — click Scan to discover them
                            </p>
                          </div>
                        ) : (
                          <div style={{ maxHeight: '380px', overflowY: 'auto', padding: '0.75rem 1rem' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                              {[...blogs]
                                .filter(blog => {
                                  const searchStr = (blogSearchTerm[comp.id] || '').toLowerCase();
                                  if (searchStr && !(blog.title || '').toLowerCase().includes(searchStr) && !blog.url.toLowerCase().includes(searchStr)) {
                                    return false;
                                  }
                                  const filterType = blogTypeFilter[comp.id] || 'ALL';
                                  if (filterType !== 'ALL') {
                                    if (getUrlType(blog.url) !== filterType) return false;
                                  }
                                  return true;
                                })
                                .sort((a, b) => {
                                  const dir = blogSortOrder[comp.id] === 'asc' ? 1 : -1;
                                  return dir * (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
                                })
                                .map((blog: any) => (
                                <div key={blog.id} style={{
                                  display: 'flex', alignItems: 'center', gap: '0.75rem',
                                  padding: '0.6rem 0.875rem', borderRadius: '10px',
                                  background: 'rgba(255,255,255,0.03)',
                                  border: '1px solid rgba(255,255,255,0.05)',
                                  transition: 'background 0.15s',
                                }}>
                                  <div style={{ flex: 1, minWidth: 0 }}>
                                    <a
                                      href={blog.url} target="_blank" rel="noreferrer"
                                      title={blog.title || blog.url}
                                      style={{
                                        fontSize: '0.8rem', color: '#c7d2fe', textDecoration: 'none',
                                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                                        display: 'block', fontWeight: 500,
                                      }}
                                    >
                                      {blog.title || blog.url}
                                    </a>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.3rem' }}>
                                      <span style={{
                                        fontSize: '0.6rem', fontWeight: 700, padding: '0.15rem 0.35rem', borderRadius: '4px',
                                        background: getUrlType(blog.url) === 'TOOL' ? 'rgba(52,211,153,0.15)' : getUrlType(blog.url) === 'NEWS' ? 'rgba(96,165,250,0.15)' : 'rgba(99,102,241,0.15)',
                                        color: getUrlType(blog.url) === 'TOOL' ? '#34d399' : getUrlType(blog.url) === 'NEWS' ? '#60a5fa' : '#818cf8',
                                      }}>
                                        {getUrlType(blog.url)}
                                      </span>
                                      <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.25)' }}>
                                        {new Date(blog.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                      </div>
                                    </div>
                                  </div>
                                  {blog.isProcessed ? (
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.7rem', color: '#34d399', flexShrink: 0 }}>
                                      <CheckCircle size={12} /> Done
                                    </span>
                                  ) : (
                                    <button
                                      onClick={() => handleProcessBlog(comp.id, blog.id)}
                                      disabled={processingBlogId === blog.id}
                                      style={{
                                        display: 'flex', alignItems: 'center', gap: '0.3rem',
                                        background: 'rgba(168,85,247,0.1)', border: '1px solid rgba(168,85,247,0.25)',
                                        color: '#c084fc', borderRadius: '7px',
                                        padding: '0.3rem 0.6rem', fontSize: '0.72rem',
                                        fontWeight: 600, cursor: 'pointer', flexShrink: 0,
                                        opacity: processingBlogId === blog.id ? 0.5 : 1,
                                      }}
                                    >
                                      {processingBlogId === blog.id ? <Loader2 size={10} className="animate-spin" /> : <Sparkles size={10} />}
                                      Topics
                                    </button>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
        )}

        {/* ══ RIGHT: Topics ═══════════════════════════════════════ */}
        {activeTab === 'pipeline' && (
        <div className="animate-fade-in" style={{ maxWidth: '900px', margin: '0 auto', width: '100%' }}>
          {/* Manual topic input */}
          <div style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '16px', padding: '1.5rem', marginBottom: '1.25rem',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
              <div style={{
                width: '32px', height: '32px', borderRadius: '8px',
                background: 'rgba(20,184,166,0.12)', display: 'flex', alignItems: 'center',
                justifyContent: 'center', color: '#2dd4bf',
              }}>
                <Plus size={16} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#fff' }}>Add Target Keyword</h3>
                <p style={{ margin: 0, fontSize: '0.78rem', color: 'rgba(255,255,255,0.35)' }}>Manually queue a topic for blog generation</p>
              </div>
            </div>
            <form onSubmit={handleAddManualTopic} style={{ display: 'flex', gap: '0.6rem' }}>
              <input
                placeholder="e.g. Best CRM for SaaS Startups in 2026"
                value={manualTopic}
                onChange={e => setManualTopic(e.target.value)}
                required
                style={{
                  flex: 1, background: 'rgba(0,0,0,0.3)',
                  border: '1px solid rgba(255,255,255,0.08)', color: '#f8fafc',
                  padding: '0.7rem 1rem', borderRadius: '10px',
                  fontFamily: 'inherit', fontSize: '0.9rem', outline: 'none',
                }}
                onFocus={e => e.target.style.borderColor = 'rgba(20,184,166,0.4)'}
                onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
              />
              <button
                type="submit"
                disabled={isAddingTopic}
                style={{
                  display: 'flex', alignItems: 'center', gap: '0.4rem',
                  background: 'rgba(20,184,166,0.15)', border: '1px solid rgba(20,184,166,0.35)',
                  color: '#2dd4bf', borderRadius: '10px',
                  padding: '0.7rem 1.25rem', fontWeight: 600, fontSize: '0.875rem',
                  cursor: 'pointer', whiteSpace: 'nowrap', opacity: isAddingTopic ? 0.6 : 1,
                }}
              >
                {isAddingTopic ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                Add Topic
              </button>
            </form>
          </div>

          {/* Topics header with filter tabs */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem' }}>
              <Lightbulb size={16} style={{ color: '#818cf8' }} />
              <span style={{ fontWeight: 600, color: '#fff' }}>{filteredTopics.length}</span> content opportunities
            </div>
            <div className="filter-tabs" style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              {(['ALL', 'PENDING', 'IN_PROGRESS', 'BLOG_CREATED', 'FAILED'] as const).map(f => {
                const labelMap = { ALL: 'All', PENDING: 'Pending', IN_PROGRESS: 'Active', BLOG_CREATED: 'Published', FAILED: 'Failed' };
                const isActive = topicFilter === f;
                return (
                  <button
                    key={f}
                    onClick={() => setTopicFilter(f)}
                    style={{
                      padding: '0.35rem 0.75rem', borderRadius: '8px', fontSize: '0.75rem', fontWeight: 600,
                      cursor: 'pointer', transition: 'all 0.15s',
                      background: isActive ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.04)',
                      border: isActive ? '1px solid rgba(99,102,241,0.4)' : '1px solid rgba(255,255,255,0.07)',
                      color: isActive ? '#a5b4fc' : 'rgba(255,255,255,0.4)',
                    }}
                  >
                    {labelMap[f]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Topics list */}
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {[...Array(3)].map((_, i) => <Skeleton key={i} height="120px" />)}
            </div>
          ) : filteredTopics.length === 0 ? (
            <div style={{
              background: 'rgba(255,255,255,0.02)', border: '1px dashed rgba(255,255,255,0.08)',
              borderRadius: '16px', padding: '3.5rem 2rem', textAlign: 'center',
            }}>
              <Lightbulb size={32} style={{ color: 'rgba(255,255,255,0.1)', marginBottom: '1rem' }} />
              <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.1rem', color: 'rgba(255,255,255,0.5)' }}>
                {topicFilter === 'ALL' ? 'No topics yet' : `No ${topicFilter.toLowerCase()} topics`}
              </h3>
              <p style={{ margin: 0, fontSize: '0.875rem', color: 'rgba(255,255,255,0.25)' }}>
                {topicFilter === 'ALL'
                  ? 'Scan a competitor blog or add a keyword manually above.'
                  : 'Try switching to a different filter.'}
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {filteredTopics.map(topic => (
                <div key={topic.id} style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.07)',
                  borderRadius: '16px', padding: '1.25rem 1.5rem',
                  display: 'flex', gap: '1.25rem', alignItems: 'center',
                  transition: 'border-color 0.2s, background 0.2s',
                }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '0.6rem', flexWrap: 'wrap' }}>
                      <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 600, color: '#fff', lineHeight: 1.35, flex: 1 }}>
                        {topic.topic}
                      </h3>
                      <StatusBadge status={topic.status} />
                    </div>
                    <div style={{ display: 'flex', gap: '1.25rem', fontSize: '0.8rem', color: 'rgba(255,255,255,0.35)', flexWrap: 'wrap' }}>
                      {topic.audience && <span><strong style={{ color: 'rgba(255,255,255,0.55)' }}>Audience: </strong>{topic.audience}</span>}
                      {topic.searchIntent && <span><strong style={{ color: 'rgba(255,255,255,0.55)' }}>Intent: </strong>{topic.searchIntent}</span>}
                    </div>
                  </div>

                  <div style={{ flexShrink: 0 }}>
                    {topic.status === 'PENDING' && (
                      <button
                        onClick={() => handleGenerateBlog(topic.id)}
                        disabled={generatingTopicId === topic.id}
                        style={{
                          display: 'flex', alignItems: 'center', gap: '0.5rem',
                          background: 'linear-gradient(135deg, #6366f1, #a855f7)',
                          color: '#fff', border: 'none', borderRadius: '10px',
                          padding: '0.65rem 1.1rem', fontWeight: 700, fontSize: '0.85rem',
                          cursor: 'pointer', boxShadow: '0 4px 14px rgba(168,85,247,0.3)',
                          opacity: generatingTopicId === topic.id ? 0.7 : 1,
                        }}
                      >
                        {generatingTopicId === topic.id
                          ? <Loader2 size={15} className="animate-spin" />
                          : <Zap size={15} fill="currentColor" />}
                        Generate
                      </button>
                    )}
                    {topic.status === 'IN_PROGRESS' && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#60a5fa', fontSize: '0.82rem', fontWeight: 600 }}>
                        <Loader2 size={15} className="animate-spin" /> Writing…
                      </div>
                    )}
                    {(topic.status === 'BLOG_CREATED' || topic.status === 'COMPLETED') && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#34d399', fontSize: '0.82rem', fontWeight: 600 }}>
                        <CheckCircle size={15} /> Published
                      </div>
                    )}
                    {topic.status === 'FAILED' && (
                      <button
                        onClick={() => handleGenerateBlog(topic.id)}
                        disabled={generatingTopicId === topic.id}
                        style={{
                          display: 'flex', alignItems: 'center', gap: '0.4rem',
                          background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.3)',
                          color: '#fb7185', borderRadius: '10px',
                          padding: '0.6rem 1rem', fontWeight: 600, fontSize: '0.8rem',
                          cursor: 'pointer',
                        }}
                      >
                        <RotateCcw size={13} /> Retry
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        )}
      </div>
    </div>
  );
}
