import React, { useState, useEffect } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { apiClient } from '../api/client';
import { Plus, Folder } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Projects() {
  const [projects, setProjects] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);

  // Form state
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

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);
    try {
      await apiClient.fetch('/projects', {
        method: 'POST',
        body: JSON.stringify({ name, domain, description, sanityProjectId })
      });
      setName('');
      setDomain('');
      setDescription('');
      setSanityProjectId('');
      fetchProjects();
    } catch (err) {
      console.error(err);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1>Your Projects</h1>
          <p>Manage your AI-powered content projects and domains.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
        {/* Create New Project Card */}
        <Card>
          <h3 style={{ fontSize: '1.125rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Plus size={18} /> New Project
          </h3>
          <form onSubmit={handleCreate}>
            <Input 
              placeholder="Project Name (e.g., PostBridge Blog)" 
              value={name} 
              onChange={e => setName(e.target.value)}
              required
            />
            <Input 
              placeholder="Domain (e.g., postbridge.com)" 
              value={domain} 
              onChange={e => setDomain(e.target.value)}
              required
            />
            <Input 
              placeholder="Description (Optional)" 
              value={description} 
              onChange={e => setDescription(e.target.value)}
            />
            <Input 
              placeholder="Sanity Project ID" 
              value={sanityProjectId} 
              onChange={e => setSanityProjectId(e.target.value)}
              required
            />
            <Button type="submit" isLoading={isCreating} style={{ width: '100%' }}>
              Create Project
            </Button>
          </form>
        </Card>

        {/* List of Projects */}
        {isLoading ? (
          <p>Loading projects...</p>
        ) : (
          projects.map(project => (
            <Link to={`/projects/${project.id}`} key={project.id} style={{ textDecoration: 'none', color: 'inherit' }}>
              <Card style={{ height: '100%', cursor: 'pointer', display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', color: 'var(--primary)' }}>
                  <Folder size={20} />
                  <h3 style={{ margin: 0, fontSize: '1.25rem' }}>{project.name}</h3>
                </div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1rem' }}>
                  <span style={{ display: 'inline-block', padding: '0.25rem 0.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', marginBottom: '0.5rem' }}>
                    {project.domain}
                  </span>
                  <p style={{ margin: 0 }}>{project.description || 'No description provided.'}</p>
                </div>
                
                <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--border-color)', fontSize: '0.875rem', color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between' }}>
                  <span>Created {new Date(project.createdAt).toLocaleDateString()}</span>
                  <span style={{ color: 'var(--primary)' }}>View Details &rarr;</span>
                </div>
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
