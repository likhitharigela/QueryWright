// pages/student/dashboard.tsx
import { useEffect, useState } from 'react';

type Student = { id: number; name: string; email: string; };
type Job = { id: number; title: string; company?: { name: string } };
type Application = {
  id: number; studentId: number; jobId: number; status: string; createdAt: string;
  student?: Student; job?: Job;
};
type Resume = {
  id: number;
  studentId: number;
  filename: string;
  atsScore?: number | null;
  parsedJson?: any;
  createdAt: string;
  student?: Student;
};

const STATUSES = ['applied', 'shortlisted', 'rejected', 'offer'];

export default function StudentDashboard() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<any>(null);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loadingResumes, setLoadingResumes] = useState(false);

  useEffect(() => {
    fetchStudents();
    fetchApplications();
  }, []);

  useEffect(() => {
    if (selectedStudent) fetchResumes(selectedStudent);
  }, [selectedStudent]);

  async function fetchStudents() {
    try {
      const res = await fetch('/api/students');
      const data = await res.json();
      setStudents(data);
      if (data.length > 0 && selectedStudent === null) {
        setSelectedStudent(data[0].id);
      }
    } catch (e) {
      console.error(e);
    }
  }

  async function fetchApplications() {
    try {
      const res = await fetch('/api/applications');
      const data = await res.json();
      setApplications(data);
    } catch (e) {
      console.error(e);
    }
  }

  async function fetchResumes(studentId: number) {
    setLoadingResumes(true);
    try {
      const res = await fetch(`/api/resumes?studentId=${studentId}`);
      const data = await res.json();
      setResumes(data);
    } catch (e) {
      console.error('fetch resumes error', e);
    } finally {
      setLoadingResumes(false);
    }
  }

  async function uploadResume(file: File | null) {
    if (!file || !selectedStudent) return alert('Select a student and a file first');
    setUploading(true);
    setUploadResult(null);
    try {
      const form = new FormData();
      form.append('resume', file);
      form.append('studentId', String(selectedStudent));
      // optional keywords comma-separated to simulate ATS matching
      form.append('keywords', 'sql,python,node.js,react');

      const res = await fetch('/api/resume', { method: 'POST', body: form });
      const json = await res.json();
      setUploadResult(json);
      // refresh resumes list for selected student
      if (selectedStudent) await fetchResumes(selectedStudent);
    } catch (e) {
      console.error(e);
      setUploadResult({ error: 'Upload failed' });
    } finally {
      setUploading(false);
    }
  }

  async function changeStatus(appId: number, newStatus: string) {
    try {
      const res = await fetch(`/api/application/${appId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error('update failed');
      const updated: Application = await res.json();
      setApplications(prev => prev.map(p => p.id === updated.id ? updated : p));
    } catch (err) {
      console.error(err);
    }
  }

  // group by status
  const grouped: Record<string, Application[]> = STATUSES.reduce((acc, s) => ((acc[s] = []), acc), {} as any);
  for (const a of applications) {
    const s = a.status?.toLowerCase() ?? 'applied';
    if (!grouped[s]) grouped[s] = [];
    grouped[s].push(a);
  }

  return (
    <div style={{ padding: 24, fontFamily: 'Inter, Arial, sans-serif' }}>
      <header style={{ marginBottom: 20 }}>
        <h1 style={{ margin: 0 }}>Student Dashboard — Applications</h1>
        <p style={{ color: '#666' }}>
          Simple Kanban-like view. Click dropdown on a card to change status.
        </p>

        <div style={{ marginTop: 12, display: 'flex', gap: 12, alignItems: 'center' }}>
          <label>
            Select student:
            <select
              value={selectedStudent ?? ''}
              onChange={(e) => setSelectedStudent(Number(e.target.value))}
              style={{ marginLeft: 8 }}
            >
              {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.email})</option>)}
            </select>
          </label>

          <label style={{ marginLeft: 12 }}>
            Upload resume:
            <input
              id="resume-file"
              type="file"
              accept="application/pdf"
              onChange={(e) => {
                const f = e.target.files?.[0] ?? null;
                if (f) uploadResume(f);
              }}
              style={{ marginLeft: 8 }}
            />
          </label>

          {uploading && <div style={{ marginLeft: 8 }}>Uploading…</div>}
          {uploadResult && uploadResult.atsScore !== undefined && (
            <div style={{ marginLeft: 12, background: '#f2f8ff', padding: 8, borderRadius: 6 }}>
              ATS Score: <strong>{uploadResult.atsScore}</strong>
            </div>
          )}
        </div>
      </header>

      <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
        <div style={{ flex: 1 }}>
          {/* Kanban */}
          <div style={{ display: 'flex', gap: 16 }}>
            {STATUSES.map(status => (
              <div key={status} style={{ width: 300, background: '#f5f6f8', padding: 12, borderRadius: 8 }}>
                <h3 style={{ textTransform: 'capitalize', marginTop: 0 }}>{status}</h3>
                <div style={{ minHeight: 80, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {(grouped[status] || []).length === 0 ? (<div style={{ color: '#999' }}>— no apps —</div>) : (
                    (grouped[status] || []).map(app => (
                      <div key={app.id} style={{ padding: 10, background: 'white', borderRadius: 6 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <div>
                            <strong>{app.job?.title ?? `Job #${app.jobId}`}</strong>
                            <div style={{ fontSize: 12, color: '#666' }}>{app.job?.company?.name ?? 'Unknown Company'}</div>
                            <div style={{ fontSize: 12, color: '#444', marginTop: 6 }}>
                              Student: {app.student?.name ?? '—'}
                            </div>
                          </div>

                          <div style={{ marginLeft: 12 }}>
                            <select value={app.status} onChange={(e) => changeStatus(app.id, e.target.value)}>
                              {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                          </div>
                        </div>
                        <div style={{ marginTop: 8, fontSize: 12, color: '#777' }}>
                          Applied on: {new Date(app.createdAt).toLocaleString()}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right-side: Resumes list */}
        <aside style={{ width: 360 }}>
          <div style={{ background: '#fff', padding: 12, borderRadius: 8, boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
            <h3 style={{ marginTop: 0 }}>Resumes</h3>

            {selectedStudent === null && <div style={{ color: '#777' }}>Select a student to see resumes</div>}

            {loadingResumes ? (
              <div>Loading resumes…</div>
            ) : resumes.length === 0 ? (
              <div style={{ color: '#999' }}>No resumes uploaded yet</div>
            ) : (
              resumes.map(r => (
                <div key={r.id} style={{ borderBottom: '1px solid #eee', padding: '8px 0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 600 }}>{r.filename}</div>
                      <div style={{ fontSize: 12, color: '#666' }}>{r.student?.name ?? ''} • {new Date(r.createdAt).toLocaleString()}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ background: '#f2f8ff', padding: '6px 8px', borderRadius: 6 }}>
                        ATS: <strong>{r.atsScore ?? '—'}</strong>
                      </div>
                    </div>
                  </div>

                  {r.parsedJson && (
                    <div style={{ marginTop: 8, fontSize: 12, color: '#444' }}>
                      <div>Word count: {r.parsedJson.wordCount ?? '-'}</div>
                      <div>Keyword matches: {r.parsedJson.matches ?? 0} {r.parsedJson.keywords && r.parsedJson.keywords.length>0 && `• ${r.parsedJson.keywords.join(', ')}`}</div>
                    </div>
                  )}
                </div>
              ))
            )}

          </div>
        </aside>
      </div>
    </div>
  );
}
