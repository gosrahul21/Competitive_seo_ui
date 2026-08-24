import React, { useState, useEffect } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { apiClient } from '../api/client';
import { Plus, Folder, Globe, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Projects() {
  const [projects, setProjects] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState('');
  const [domain, setDomain] = useState('');
  const [description, setDescription] = useState('');
  const [sanityProjectId, setSanityProjectId] = useState('');

  const fetchProjects = async () => {
    try {
      const data = await apiClient.fetch('/projects');
      setProjects(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchProjects(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);
    try {
      await apiClient.fetch('/projects', {
        method: 'POST',
        body: JSON.stringify({ name, domain, description, sanityProjectId }),
      });
      setName(''); setDomain(''); setDescription(''); setSanityProjectId('');
      setShowForm(false);
      fetchProjects();
    } catch (err) {
      console.error(err);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1>Your Projects</h1>
          <p>Manage your AI-powered content projects and domains.</p>
        </div>
        <button
          onClick={() => setShowForm(v => !v)}
          className="btn-gradient"
        >
          <Plus size={16} />
          New Project
        </button>
      </div>

      {/* Create form – slides in */}
      {showForm && (
        <div className="animate-fade-in" style={{
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(99,102,241,0.25)',
          borderRadius: '16px', padding: '1.5rem',
          marginBottom: '2rem',
        }}>
          <h3 style={{ margin: '0 0 1.25rem 0', fontSize: '1.05rem', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Plus size={18} style={{ color: '#818cf8' }} /> Create New Project
          </h3>
          <form onSubmit={handleCreate} style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
            <div>
              <label>Project Name</label>
              <Input placeholder="e.g. PostBridge Blog" value={name} onChange={e => setName(e.target.value)} required style={{ marginBottom: 0 }} />
            </div>
            <div>
              <label>Domain</label>
              <Input placeholder="e.g. postbridge.com" value={domain} onChange={e => setDomain(e.target.value)} required style={{ marginBottom: 0 }} />
            </div>
            <div>
              <label>Description</label>
              <Input placeholder="Optional" value={description} onChange={e => setDescription(e.target.value)} style={{ marginBottom: 0 }} />
            </div>
            <div>
              <label>Sanity Project ID</label>
              <Input placeholder="Project ID" value={sanityProjectId} onChange={e => setSanityProjectId(e.target.value)} required style={{ marginBottom: 0 }} />
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.75rem' }}>
              <Button type="submit" className="btn-primary" isLoading={isCreating} style={{ flex: 1 }}>
                Create
              </Button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)', borderRadius: '10px', padding: '0.875rem 1rem', cursor: 'pointer' }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Projects grid */}
      {isLoading ? (
        <div className="projects-grid">
          {[...Array(3)].map((_, i) => (
            <div key={i} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '16px', height: '180px', animation: 'shimmer 1.5s infinite', backgroundSize: '200% 100%', backgroundImage: 'linear-gradient(90deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.04) 100%)' }} />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 2rem', background: 'rgba(255,255,255,0.02)', border: '1px dashed rgba(255,255,255,0.08)', borderRadius: '20px' }}>
          <Folder size={40} style={{ color: 'rgba(255,255,255,0.1)', marginBottom: '1rem' }} />
          <h3 style={{ color: 'rgba(255,255,255,0.4)', fontWeight: 600, marginBottom: '0.5rem' }}>No projects yet</h3>
          <p style={{ color: 'rgba(255,255,255,0.25)', margin: '0 0 1.5rem 0' }}>Click "New Project" to create your first one</p>
          <button onClick={() => setShowForm(true)} className="btn-gradient">
            <Plus size={16} /> Create Project
          </button>
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map(project => (
            <Link to={`/projects/${project.id}`} key={project.id} style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="project-card">
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.75rem', marginBottom: '1rem' }}>
                  <div style={{
                    width: '44px', height: '44px', borderRadius: '12px', flexShrink: 0,
                    background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(168,85,247,0.2))',
                    border: '1px solid rgba(99,102,241,0.2)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Folder size={20} style={{ color: '#818cf8' }} />
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.35)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Calendar size={11} />
                    {new Date(project.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                  </span>
                </div>
                <h3 style={{ margin: '0 0 0.35rem 0', fontSize: '1.1rem', fontWeight: 700, color: '#fff', lineHeight: 1.3 }}>
                  {project.name}
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.85rem' }}>
                  <Globe size={12} style={{ color: 'rgba(255,255,255,0.3)' }} />
                  <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', fontWeight: 500 }}>{project.domain}</span>
                </div>
                <p style={{ margin: '0 0 1.25rem 0', fontSize: '0.875rem', color: 'rgba(255,255,255,0.3)', lineHeight: 1.5, flex: 1 }}>
                  {project.description || 'No description provided.'}
                </p>
                <div style={{ paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'flex-end' }}>
                  <span style={{ fontSize: '0.82rem', color: '#818cf8', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    Open workspace →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
