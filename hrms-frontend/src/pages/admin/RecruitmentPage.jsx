import { useState, useEffect, useCallback, useRef } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Modal from '../../components/ui/Modal';
import AlertBanner from '../../components/ui/AlertBanner';
import api from '../../utils/api';
import { initials } from '../../utils/format';
import { input, select, label, btnPrimary, btnGhost, btnDanger, btnSm, btnSuccess } from '../../utils/uiStyles';

const STAGES = ['Applied', 'AI Screened', 'Shortlisted', 'Interviewed', 'Offer Sent', 'Hired', 'Rejected'];
const STAGE_COLORS = {
  Applied: { bg: 'rgba(27,38,59,0.1)', color: '#333333' },
  'AI Screened': { bg: 'rgba(0,212,255,0.12)', color: '#00d4ff' },
  Shortlisted: { bg: 'rgba(0,212,255,0.12)', color: '#00d4ff' },
  Interviewed: { bg: 'rgba(124,58,237,0.12)', color: '#a78bfa' },
  'Offer Sent': { bg: 'rgba(16,185,129,0.12)', color: '#10b981' },
  Hired: { bg: 'rgba(16,185,129,0.15)', color: '#10b981' },
  Rejected: { bg: 'rgba(244,63,94,0.12)', color: '#f43f5e' },
};

const REC_COLORS = { Interview: '#10b981', Screen: '#00d4ff', Hold: '#f59e0b', Reject: '#f43f5e' };

const EMPTY_JOB = { title: '', department: 'Engineering', description: '', location: 'Remote', type: 'Full-time', requirements: '' };
const EMPTY_CAND = { jobId: '', name: '', email: '', phone: '', resumeText: '' };

function scoreColor(score) {
  if (score >= 85) return '#10b981';
  if (score >= 70) return '#00d4ff';
  if (score >= 50) return '#f59e0b';
  return '#f43f5e';
}

export default function RecruitmentPage() {
  const [jobs, setJobs] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [pipeline, setPipeline] = useState([]);
  const [stats, setStats] = useState(null);
  const [aiStatus, setAiStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showJobModal, setShowJobModal] = useState(false);
  const [editJobId, setEditJobId] = useState(null);
  const [showCandModal, setShowCandModal] = useState(false);
  const [screenResult, setScreenResult] = useState(null);
  const [jobForm, setJobForm] = useState(EMPTY_JOB);
  const [candForm, setCandForm] = useState(EMPTY_CAND);
  const [resumeFile, setResumeFile] = useState(null);
  const [filterJob, setFilterJob] = useState('');
  const [saving, setSaving] = useState(false);
  const [screening, setScreening] = useState(null);
  const [msg, setMsg] = useState(null);
  const [interviewQs, setInterviewQs] = useState(null);
  const [scheduleModal, setScheduleModal] = useState(null);
  const [scheduleForm, setScheduleForm] = useState({
    scheduledAt: '', mode: 'Video', locationOrLink: '', interviewerName: '', generateQuestions: true,
  });
  const [aiInterview, setAiInterview] = useState(null);
  const [aiAnswers, setAiAnswers] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [viewResume, setViewResume] = useState(null);
  const [activeTab, setActiveTab] = useState('candidates');
  const [registeredApplicants, setRegisteredApplicants] = useState([]);
  const [applicantsMeta, setApplicantsMeta] = useState(null);
  const [resumeTab, setResumeTab] = useState('pdf');
  const [pdfBlobUrl, setPdfBlobUrl] = useState(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const pdfInputRef = useRef(null);
  const screenPdfRef = useRef(null);
  const [screenPdfTarget, setScreenPdfTarget] = useState(null);

  const openResumeViewer = (candidate) => {
    setResumeTab(candidate.resumeUrl ? 'pdf' : 'text');
    setViewResume(candidate);
  };

  useEffect(() => {
    if (!viewResume?.resumeUrl || resumeTab !== 'pdf') {
      if (pdfBlobUrl) URL.revokeObjectURL(pdfBlobUrl);
      setPdfBlobUrl(null);
      return undefined;
    }

    let cancelled = false;
    setPdfLoading(true);
    api.get(`/candidates/${viewResume._id}/resume`, { responseType: 'blob' })
      .then((res) => {
        if (!cancelled) {
          setPdfBlobUrl(URL.createObjectURL(res.data));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setMsg({ text: 'Could not load PDF. Ensure backend is running and re-upload if needed.', type: 'error' });
        }
      })
      .finally(() => { if (!cancelled) setPdfLoading(false); });

    return () => { cancelled = true; };
  }, [viewResume?._id, viewResume?.resumeUrl, resumeTab]);

  useEffect(() => () => {
    if (pdfBlobUrl) URL.revokeObjectURL(pdfBlobUrl);
  }, [pdfBlobUrl]);

  const closeResumeViewer = () => {
    if (pdfBlobUrl) URL.revokeObjectURL(pdfBlobUrl);
    setPdfBlobUrl(null);
    setViewResume(null);
  };

  const fetchData = useCallback(() => {
    setLoading(true);
    const candParams = filterJob ? { jobId: filterJob } : {};
    Promise.all([
      api.get('/jobs'),
      api.get('/candidates', { params: candParams }),
      api.get('/candidates/pipeline'),
      api.get('/jobs/stats'),
      api.get('/ai/status'),
      api.get('/interviews'),
    ])
      .then(([jobsRes, candRes, pipeRes, statsRes, aiRes, intRes]) => {
        setJobs(jobsRes.data.data);
        setCandidates(candRes.data.data);
        setPipeline(pipeRes.data.data);
        setStats(statsRes.data.data);
        setAiStatus(aiRes.data.data);
        setInterviews(intRes.data.data || []);
      })
      .catch((err) => setMsg({ text: err.response?.data?.message || 'Failed to load', type: 'error' }))
      .finally(() => setLoading(false));
  }, [filterJob]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const fetchApplicants = useCallback(() => {
    api.get('/applicant/registry')
      .then(r => { setRegisteredApplicants(r.data.data); setApplicantsMeta(r.data.meta); })
      .catch(() => setMsg({ text: 'Could not load registered applicants', type: 'error' }));
  }, []);

  useEffect(() => {
    if (activeTab === 'applicants') fetchApplicants();
  }, [activeTab, fetchApplicants]);

  const handleCreateJob = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...jobForm,
        requirements: jobForm.requirements.split(',').map(s => s.trim()).filter(Boolean),
        salary: { min: 500000, max: 1500000 },
      };
      if (editJobId) {
        await api.put(`/jobs/${editJobId}`, payload);
        setMsg({ text: 'Job updated', type: 'success' });
      } else {
        await api.post('/jobs', { ...payload, status: 'Active' });
        setMsg({ text: 'Job posted', type: 'success' });
      }
      setShowJobModal(false);
      setEditJobId(null);
      setJobForm(EMPTY_JOB);
      fetchData();
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Failed', type: 'error' });
    }
    setSaving(false);
  };

  const handleAddCandidate = async (e) => {
    e.preventDefault();
    if (!resumeFile && (!candForm.resumeText || candForm.resumeText.trim().length < 20)) {
      setMsg({ text: 'Upload a PDF resume or paste resume text (min 20 characters)', type: 'error' });
      return;
    }
    setSaving(true);
    try {
      let data;
      if (resumeFile) {
        const fd = new FormData();
        fd.append('jobId', candForm.jobId);
        fd.append('name', candForm.name);
        fd.append('email', candForm.email);
        if (candForm.phone) fd.append('phone', candForm.phone);
        if (candForm.resumeText) fd.append('resumeText', candForm.resumeText);
        fd.append('autoScreen', 'false');
        fd.append('resume', resumeFile);
        const res = await api.post('/candidates', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        data = res.data;
      } else {
        const res = await api.post('/candidates', { ...candForm, autoScreen: false });
        data = res.data;
      }
      const provider = data.data?.screeningProvider === 'openai' ? 'GPT' : 'ATS';
      setMsg({
        text: data.data?.aiScore
          ? `Candidate added — ${provider} score: ${data.data.aiScore}/100`
          : 'Candidate added',
        type: 'success',
      });
      setShowCandModal(false);
      setCandForm(EMPTY_CAND);
      setResumeFile(null);
      fetchData();
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Failed to add candidate', type: 'error' });
    }
    setSaving(false);
  };

  const runScreen = async (candidateId, pdfFile = null) => {
    setScreening(candidateId);
    try {
      let data;
      if (pdfFile) {
        const fd = new FormData();
        fd.append('resume', pdfFile);
        const res = await api.post(`/candidates/${candidateId}/screen`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        data = res.data;
      } else {
        const res = await api.post(`/candidates/${candidateId}/screen`);
        data = res.data;
      }
      const candidate = data.data;
      const screening = data.screening || {};
      const merged = candidate ? { ...screening, ...candidate } : screening;
      setScreenResult(merged);
      const prov = merged.screeningProvider === 'gemini' ? 'Gemini' : merged.screeningProvider === 'openai' ? 'GPT' : 'ATS';
      setMsg({ text: `${prov} screening complete — Score: ${merged.aiScore ?? '—'}/100`, type: 'success' });
      fetchData();
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Screening failed', type: 'error' });
    }
    setScreening(null);
    setScreenPdfTarget(null);
  };

  const handleScreenPdfUpload = (e) => {
    const file = e.target.files?.[0];
    if (file && screenPdfTarget) runScreen(screenPdfTarget, file);
    e.target.value = '';
  };

  const runBulkScreen = async () => {
    setScreening('bulk');
    try {
      const { data } = await api.post('/candidates/screen-bulk', { jobId: filterJob || undefined });
      setMsg({ text: data.message, type: 'success' });
      fetchData();
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Bulk screening failed', type: 'error' });
    }
    setScreening(null);
  };

  const runBulkRelease = async () => {
    if (!confirm('Release AI screening results to all screened candidates for this job filter? They will see scores on Track Application.')) return;
    try {
      const { data } = await api.post('/candidates/release-bulk', { jobId: filterJob || undefined, screenedOnly: true });
      setMsg({ text: data.message, type: 'success' });
      fetchData();
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Release failed', type: 'error' });
    }
  };

  const toggleRelease = async (candidateId, released) => {
    try {
      const { data } = await api.put(`/candidates/${candidateId}/release-results`, { released });
      setMsg({ text: data.message, type: 'success' });
      fetchData();
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Failed', type: 'error' });
    }
  };

  const generateQuestions = async (candidate) => {
    try {
      const { data } = await api.post(`/ai/generate-questions/${candidate._id}`);
      setInterviewQs({ candidate: candidate.name, questions: data.data });
      setMsg({ text: 'Interview questions generated and saved', type: 'success' });
      fetchData();
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Failed to generate questions', type: 'error' });
    }
  };

  const runAiShortlist = async () => {
    if (!filterJob) {
      setMsg({ text: 'Select a job first to AI shortlist', type: 'error' });
      return;
    }
    if (!confirm('AI Smart Shortlist will mark top screened candidates as Shortlisted with hiring recommendations. Continue?')) return;
    setScreening('shortlist');
    try {
      const { data } = await api.post(`/ai/shortlist/${filterJob}`, { topN: 5, minScore: 65 });
      setMsg({ text: data.message, type: 'success' });
      fetchData();
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'AI shortlist failed', type: 'error' });
    }
    setScreening(null);
  };

  const handleStageChange = async (candidateId, stage) => {
    try {
      await api.put(`/candidates/${candidateId}/stage`, { stage });
      setMsg({ text: `Moved to ${stage}`, type: 'success' });
      fetchData();
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Failed to update stage', type: 'error' });
    }
  };

  const openSchedule = (candidate) => {
    const dt = new Date();
    dt.setDate(dt.getDate() + 3);
    dt.setMinutes(0, 0, 0);
    setScheduleForm({
      scheduledAt: dt.toISOString().slice(0, 16),
      mode: 'Video',
      locationOrLink: '',
      interviewerName: '',
      generateQuestions: true,
    });
    setScheduleModal(candidate);
  };

  const submitSchedule = async (e) => {
    e.preventDefault();
    if (!scheduleModal) return;
    setSaving(true);
    try {
      const { data } = await api.post('/interviews/schedule', {
        candidateId: scheduleModal._id,
        ...scheduleForm,
      });
      setMsg({ text: data.message || 'Interview scheduled', type: 'success' });
      setScheduleModal(null);
      fetchData();
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Failed to schedule', type: 'error' });
    }
    setSaving(false);
  };

  const openAiInterview = async (candidate) => {
    try {
      let questions = candidate.interviewQuestions || [];
      if (!questions.length) {
        const { data } = await api.post(`/ai/generate-questions/${candidate._id}`);
        questions = data.data;
      }
      setAiAnswers(questions.map(q => ({ question: q, answer: '' })));
      setAiInterview({ candidate, questions });
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'Could not load questions', type: 'error' });
    }
  };

  const submitAiInterview = async () => {
    if (!aiInterview) return;
    setSaving(true);
    try {
      let interviewId = interviews.find(i => i.candidateId?._id === aiInterview.candidate._id || i.candidateId === aiInterview.candidate._id)?._id;
      if (!interviewId) {
        const dt = new Date();
        const { data: sched } = await api.post('/interviews/schedule', {
          candidateId: aiInterview.candidate._id,
          scheduledAt: dt.toISOString(),
          mode: 'AI',
          locationOrLink: 'AI Interview Session',
          generateQuestions: false,
        });
        interviewId = sched.data._id;
      }
      const { data } = await api.post(`/interviews/${interviewId}/ai-evaluate`, { responses: aiAnswers });
      setMsg({
        text: `AI interview scored ${data.data.aiScore}/100 — ${data.data.aiRecommendation}`,
        type: 'success',
      });
      setAiInterview(null);
      fetchData();
    } catch (err) {
      setMsg({ text: err.response?.data?.message || 'AI interview failed', type: 'error' });
    }
    setSaving(false);
  };

  const providerLabel = (p) => (p === 'gemini' ? 'Gemini' : p === 'openai' ? 'GPT' : 'Local ATS');

  const maxCount = Math.max(...pipeline.map(p => p.count), 1);
  const appliedCount = pipeline.find(p => p.stage === 'Applied')?.count || 0;

  const statCards = [
    { l: 'Active Jobs', value: stats?.active ?? '—', c: '#00d4ff' },
    { l: 'Applications', value: stats?.candidates ?? '—', c: '#a78bfa' },
    { l: 'AI Screened', value: stats?.screened ?? '—', c: '#10b981' },
    { l: 'Hired', value: stats?.hired ?? '—', c: '#f59e0b' },
  ];

  return (
    <DashboardLayout title="Recruitment" subtitle="Enterprise ATS — PDF parsing, skill matching, optional GPT analysis">
      <AlertBanner message={msg?.text} type={msg?.type} onClose={() => setMsg(null)} />

      {/* AI engine status */}
      <div style={{
        background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.2)',
        borderRadius: 12, padding: '12px 16px', marginBottom: 20,
        display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', fontSize: '.85rem',
      }}>
        <span style={{ color: '#a78bfa', fontWeight: 700 }}>AI Engine</span>
        <span style={{ color: '#222222' }}>
          {aiStatus?.geminiConfigured
            ? `Gemini (${aiStatus.geminiModel}) + local ATS`
            : aiStatus?.openaiConfigured
              ? `GPT (${aiStatus.openaiModel}) + local ATS`
              : 'Local ATS engine — add GEMINI_API_KEY (free) in backend .env'}
        </span>
        <span style={{ color: '#555555', marginLeft: 'auto', fontSize: '.75rem' }}>
          Flow: PDF → parse → skills → ATS score → job match → rank
        </span>
      </div>

      <input ref={screenPdfRef} type="file" accept="application/pdf" style={{ display: 'none' }} onChange={handleScreenPdfUpload} />

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {[
          ['candidates', 'Candidates & Pipeline'],
          ['applicants', 'Registered Applicants'],
        ].map(([key, label]) => (
          <button key={key} onClick={() => setActiveTab(key)} style={{
            padding: '10px 18px', borderRadius: 10, border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '.85rem',
            background: activeTab === key ? 'rgba(0,212,255,0.15)' : 'rgba(27,38,59,0.06)',
            color: activeTab === key ? '#00d4ff' : '#555555',
            borderBottom: activeTab === key ? '2px solid #1B263B' : '2px solid transparent',
          }}>{label}{key === 'applicants' && applicantsMeta ? ` (${applicantsMeta.total})` : ''}</button>
        ))}
      </div>

      {activeTab === 'applicants' ? (
        <div style={{ background: '#ffffff', border: '1px solid rgba(27,38,59,0.12)', borderRadius: 16, padding: 24 }}>
          <h3 style={{ color: '#111111', margin: '0 0 8px' }}>Careers Portal Signups</h3>
          <p style={{ color: '#444444', fontSize: '.85rem', marginBottom: 20 }}>
            Applicants who registered via Sign Up on /careers. Applications are linked when they apply while signed in.
          </p>
          {registeredApplicants.length === 0 ? (
            <p style={{ color: '#555555' }}>No registered applicants yet.</p>
          ) : (
            <div style={{ display: 'grid', gap: 12 }}>
              {registeredApplicants.map(a => (
                <div key={a._id} style={{ padding: 16, borderRadius: 12, background: '#ffffff', border: '1px solid rgba(27,38,59,0.1)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                    <div>
                      <strong style={{ color: '#111111' }}>{a.firstName} {a.lastName}</strong>
                      <div style={{ color: '#333333', fontSize: '.85rem' }}>{a.email} {a.phone ? `· ${a.phone}` : ''}</div>
                      <div style={{ color: '#555555', fontSize: '.75rem', marginTop: 4 }}>
                        Registered {new Date(a.registeredAt).toLocaleDateString()} · {a.applicationCount} application(s)
                      </div>
                    </div>
                  </div>
                  {a.applications?.length > 0 && (
                    <div style={{ marginTop: 12, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {a.applications.map(app => (
                        <span key={app._id} style={{ fontSize: '.75rem', padding: '4px 10px', borderRadius: 999, background: 'rgba(124,58,237,0.15)', color: '#a78bfa' }}>
                          {app.jobId?.title} · {app.stage}{app.aiScore > 0 ? ` · ${app.aiScore}` : ''}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
      <>

      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
        <button onClick={() => { setEditJobId(null); setJobForm(EMPTY_JOB); setShowJobModal(true); }} style={btnPrimary}>+ Post Job</button>
        <button onClick={() => { setCandForm(EMPTY_CAND); setResumeFile(null); setShowCandModal(true); }} style={btnGhost}>+ Add Candidate</button>
        <button onClick={runBulkScreen} disabled={screening === 'bulk' || appliedCount === 0} style={{ ...btnSuccess, opacity: screening === 'bulk' ? 0.7 : 1 }}>
          {screening === 'bulk' ? 'Screening...' : `AI Screen All Applied (${appliedCount})`}
        </button>
        <button onClick={runBulkRelease} style={{ ...btnGhost, border: '1px solid rgba(16,185,129,0.4)', color: '#10b981' }}>
          Release Results to Candidates
        </button>
        <button onClick={runAiShortlist} disabled={!filterJob || screening === 'shortlist'} style={{ ...btnGhost, border: '1px solid rgba(124,58,237,0.4)', color: '#a78bfa' }}>
          {screening === 'shortlist' ? 'Shortlisting...' : 'AI Smart Shortlist'}
        </button>
        <select value={filterJob} onChange={e => setFilterJob(e.target.value)} style={{ ...select, width: 'auto', marginLeft: 'auto' }}>
          <option value="">All jobs</option>
          {jobs.map(j => <option key={j._id} value={j._id} style={{ background: '#ffffff' }}>{j.title}</option>)}
        </select>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 24 }}>
        {statCards.map(s => (
          <div key={s.l} style={{ background: '#f8f9fa', border: '1px solid rgba(27,38,59,0.12)', borderRadius: 16, padding: 20 }}>
            <div style={{ fontSize: '.75rem', textTransform: 'uppercase', letterSpacing: '.06em', color: '#555555', marginBottom: 6 }}>{s.l}</div>
            <div style={{ fontFamily: "'Syne',sans-serif", fontSize: '2rem', fontWeight: 800, color: s.c }}>{s.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        <div style={{ background: '#ffffff', border: '1px solid rgba(27,38,59,0.12)', borderRadius: 16, padding: 24 }}>
          <h3 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, color: '#111111', marginBottom: 16 }}>Pipeline</h3>
          {pipeline.map(p => (
            <div key={p.stage} style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: '.85rem', color: '#222222' }}>{p.stage}</span>
                <span style={{ fontWeight: 700, color: '#111111' }}>{p.count}</span>
              </div>
              <div style={{ height: 6, background: '#f4f5f7', borderRadius: 999 }}>
                <div style={{ height: '100%', width: `${(p.count / maxCount) * 100}%`, background: 'linear-gradient(to right,#7c3aed,#00d4ff)', borderRadius: 999 }} />
              </div>
            </div>
          ))}
        </div>
        <div style={{ background: '#ffffff', border: '1px solid rgba(27,38,59,0.12)', borderRadius: 16, padding: 24 }}>
          <h3 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, color: '#111111', marginBottom: 16 }}>Job Postings</h3>
          {jobs.length === 0 ? (
            <div style={{ color: '#555555' }}>No jobs posted yet</div>
          ) : jobs.map(job => (
            <div key={job._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid rgba(27,38,59,0.08)' }}>
              <div>
                <div style={{ color: '#111111', fontWeight: 600 }}>{job.title}</div>
                <div style={{ color: '#333333', fontSize: '.8rem' }}>
                  {job.department} · {job.applicationCount} applicants
                  {job.requirements?.length ? ` · ${job.requirements.length} skills required` : ''}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button onClick={() => { setJobForm({ title: job.title, department: job.department, description: job.description, location: job.location || 'Remote', type: job.type || 'Full-time', requirements: (job.requirements || []).join(', '), status: job.status }); setEditJobId(job._id); setShowJobModal(true); }} style={btnSm}>Edit</button>
                <button onClick={async () => { if (confirm('Delete this job?')) { await api.delete(`/jobs/${job._id}`); fetchData(); } }} style={btnDanger}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Button guide */}
      <div style={{
        background: '#ffffff', border: '1px solid rgba(27,38,59,0.12)',
        borderRadius: 12, padding: '12px 16px', marginBottom: 16, fontSize: '.8rem', color: '#555555',
      }}>
        <strong style={{ color: '#00d4ff' }}>Careers flow:</strong>{' '}
        Candidates apply at /careers (no login) → HR runs <strong>AI Screen</strong> → ranked by score →{' '}
        <strong>Release Results</strong> lets them see scores on Track Application ·{' '}
        <strong>Actions:</strong> View Resume · AI Screen · Upload PDF · Release/Hide
      </div>

      {/* Candidates table */}
      <div style={{ background: '#ffffff', border: '1px solid rgba(27,38,59,0.12)', borderRadius: 16, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(27,38,59,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, color: '#111111', margin: 0 }}>Candidates</h3>
          <span style={{ fontSize: '.75rem', color: '#555555' }}>Ranked by AI score (#1 = best match for role)</span>
        </div>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#555555' }}>Loading...</div>
        ) : candidates.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#666666' }}>No candidates yet</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8f9fa' }}>
                {['Rank', 'Candidate', 'Job', 'AI Score', 'ATS', 'Match', 'Stage', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '.75rem', fontWeight: 700, textTransform: 'uppercase', color: '#444444' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {candidates.map(c => (
                <tr key={c._id} style={{ borderBottom: '1px solid rgba(27,38,59,0.08)' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 800, color: c.screeningRank ? '#00d4ff' : '#aaaaaa' }}>
                    {c.screeningRank ? `#${c.screeningRank}` : '—'}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'linear-gradient(135deg,#7c3aed,#00d4ff)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '.65rem', fontWeight: 700 }}>
                        {initials(c.name.split(' ')[0], c.name.split(' ')[1])}
                      </div>
                      <div>
                        <div style={{ color: '#111111', fontWeight: 600, fontSize: '.9rem' }}>{c.name}</div>
                        <div style={{ color: '#444444', fontSize: '.75rem' }}>{c.email}</div>
                        {c.applicationRef && (
                          <div style={{ color: '#555555', fontSize: '.65rem' }}>
                            {c.applicationRef} · {c.appliedVia === 'careers' ? 'Careers' : 'internal'}
                            {c.resultsReleased && <span style={{ color: '#10b981', marginLeft: 6 }}>✓ Released</span>}
                          </div>
                        )}
                        {(c.resumeUrl || c.resumeText) && (
                          <button type="button" onClick={() => openResumeViewer(c)} style={{
                            background: 'none', border: 'none', padding: 0, cursor: 'pointer',
                            fontSize: '.7rem', color: '#00d4ff', fontWeight: 600,
                          }}>
                            {c.resumeUrl ? 'View PDF' : 'View text'}
                          </button>
                        )}
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px', color: '#222222', fontSize: '.85rem' }}>{c.jobId?.title || '—'}</td>
                  <td style={{ padding: '12px 16px' }}>
                    {c.aiScore > 0 ? (
                      <button onClick={() => setScreenResult(c)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                        <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 800, fontSize: '1.1rem', color: scoreColor(c.aiScore) }}>{c.aiScore}</span>
                        <span style={{ color: '#555555', fontSize: '.75rem' }}>/100</span>
                        {c.screeningProvider === 'openai' && (
                          <span style={{ marginLeft: 4, fontSize: '.65rem', color: '#a78bfa' }}>GPT</span>
                        )}
                      </button>
                    ) : (
                      <span style={{ color: '#666666', fontSize: '.85rem' }}>Not screened</span>
                    )}
                  </td>
                  <td style={{ padding: '12px 16px', color: '#333333', fontSize: '.85rem' }}>{c.atsScore || '—'}</td>
                  <td style={{ padding: '12px 16px', color: '#333333', fontSize: '.85rem' }}>{c.matchScore || '—'}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ padding: '4px 10px', borderRadius: 999, fontSize: '.75rem', fontWeight: 600, background: STAGE_COLORS[c.stage]?.bg, color: STAGE_COLORS[c.stage]?.color }}>{c.stage}</span>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {(c.resumeUrl || c.resumeText) && (
                        <button
                          onClick={() => openResumeViewer(c)}
                          style={{ ...btnSm, background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.3)', color: '#10b981' }}>
                          View Resume
                        </button>
                      )}
                      <button
                        onClick={() => runScreen(c._id)}
                        disabled={screening === c._id || (!c.resumeText && !c.resumeUrl)}
                        title="Re-run AI scoring against job requirements using saved resume"
                        style={{ ...btnSm, background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.3)', color: '#a78bfa', opacity: (c.resumeText || c.resumeUrl) ? 1 : 0.5 }}>
                        {screening === c._id ? '...' : 'AI Screen'}
                      </button>
                      <button
                        onClick={() => { setScreenPdfTarget(c._id); screenPdfRef.current?.click(); }}
                        disabled={screening === c._id}
                        title="Upload a new PDF resume and run AI screening"
                        style={{ ...btnSm, background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.2)', color: '#00d4ff' }}>
                        Upload PDF
                      </button>
                      {c.aiScore > 0 && (
                        <button
                          onClick={() => toggleRelease(c._id, !c.resultsReleased)}
                          style={{
                            ...btnSm,
                            background: c.resultsReleased ? 'rgba(244,63,94,0.12)' : 'rgba(16,185,129,0.12)',
                            border: `1px solid ${c.resultsReleased ? 'rgba(244,63,94,0.3)' : 'rgba(16,185,129,0.3)'}`,
                            color: c.resultsReleased ? '#f43f5e' : '#10b981',
                          }}>
                          {c.resultsReleased ? 'Hide Results' : 'Release Results'}
                        </button>
                      )}
                      {c.aiScore > 0 && (
                        <button onClick={() => generateQuestions(c)} style={btnSm}>Questions</button>
                      )}
                      <button onClick={() => openSchedule(c)} style={{ ...btnSm, background: 'rgba(245,158,11,0.12)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.3)' }}>Schedule</button>
                      {(c.interviewQuestions?.length > 0 || c.aiScore > 0) && (
                        <button onClick={() => openAiInterview(c)} style={{ ...btnSm, background: 'rgba(0,212,255,0.12)', color: '#00d4ff', border: '1px solid rgba(0,212,255,0.3)' }}>AI Interview</button>
                      )}
                      <select value={c.stage} onChange={e => handleStageChange(c._id, e.target.value)} style={{ ...select, width: 'auto', fontSize: '.75rem', padding: '6px 10px' }}>
                        {STAGES.map(s => <option key={s} value={s} style={{ background: '#ffffff' }}>{s}</option>)}
                      </select>
                      <button onClick={async () => { if (confirm('Delete candidate?')) { await api.delete(`/candidates/${c._id}`); fetchData(); } }} style={btnDanger}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      </>
      )}

      {/* Job Modal */}
      <Modal open={showJobModal} title={editJobId ? 'Edit Job' : 'Post New Job'} onClose={() => { setShowJobModal(false); setEditJobId(null); }} wide>
        <form onSubmit={handleCreateJob} style={{ display: 'grid', gap: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div>
              <label style={label}>Job Title</label>
              <input required value={jobForm.title} onChange={e => setJobForm(f => ({ ...f, title: e.target.value }))} style={input} />
            </div>
            <div>
              <label style={label}>Department</label>
              <select value={jobForm.department} onChange={e => setJobForm(f => ({ ...f, department: e.target.value }))} style={select}>
                {['Engineering', 'Design', 'Product', 'HR', 'Marketing', 'Analytics'].map(d => <option key={d} value={d} style={{ background: '#ffffff' }}>{d}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label style={label}>Description</label>
            <textarea required value={jobForm.description} onChange={e => setJobForm(f => ({ ...f, description: e.target.value }))} rows={3} style={{ ...input, resize: 'vertical' }} />
          </div>
          <div>
            <label style={label}>Required Skills (comma-separated — drives ATS keyword matching)</label>
            <input required value={jobForm.requirements} onChange={e => setJobForm(f => ({ ...f, requirements: e.target.value }))} style={input} placeholder="React, Node.js, MongoDB, 3 years experience" />
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="submit" disabled={saving} style={{ ...btnPrimary, opacity: saving ? 0.7 : 1 }}>{saving ? 'Saving...' : editJobId ? 'Update Job' : 'Post Job'}</button>
            <button type="button" onClick={() => setShowJobModal(false)} style={btnGhost}>Cancel</button>
          </div>
        </form>
      </Modal>

      {/* Add Candidate Modal */}
      <Modal open={showCandModal} title="Add Candidate" onClose={() => { setShowCandModal(false); setResumeFile(null); }} wide>
        <form onSubmit={handleAddCandidate} style={{ display: 'grid', gap: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div>
              <label style={label}>Job</label>
              <select required value={candForm.jobId} onChange={e => setCandForm(f => ({ ...f, jobId: e.target.value }))} style={select}>
                <option value="">Select job...</option>
                {jobs.filter(j => j.status === 'Active').map(j => <option key={j._id} value={j._id} style={{ background: '#ffffff' }}>{j.title}</option>)}
              </select>
            </div>
            <div>
              <label style={label}>Full Name</label>
              <input required value={candForm.name} onChange={e => setCandForm(f => ({ ...f, name: e.target.value }))} style={input} />
            </div>
            <div>
              <label style={label}>Email</label>
              <input required type="email" value={candForm.email} onChange={e => setCandForm(f => ({ ...f, email: e.target.value }))} style={input} />
            </div>
            <div>
              <label style={label}>Phone</label>
              <input value={candForm.phone} onChange={e => setCandForm(f => ({ ...f, phone: e.target.value }))} style={input} />
            </div>
          </div>

          {/* PDF Upload — primary method in real ATS */}
          <div style={{
            border: '2px dashed rgba(0,212,255,0.25)', borderRadius: 12, padding: 20, textAlign: 'center',
            background: resumeFile ? 'rgba(16,185,129,0.06)' : 'rgba(0,212,255,0.04)',
          }}>
            <input ref={pdfInputRef} type="file" accept="application/pdf" style={{ display: 'none' }}
              onChange={e => setResumeFile(e.target.files?.[0] || null)} />
            {resumeFile ? (
              <div>
                <div style={{ color: '#10b981', fontWeight: 600, marginBottom: 8 }}>{resumeFile.name}</div>
                <button type="button" onClick={() => { setResumeFile(null); pdfInputRef.current.value = ''; }} style={btnGhost}>Remove PDF</button>
              </div>
            ) : (
              <div>
                <div style={{ color: '#00d4ff', fontWeight: 600, marginBottom: 6 }}>Upload Resume PDF</div>
                <div style={{ color: '#444444', fontSize: '.8rem', marginBottom: 10 }}>Max 5MB · text-based PDF (not scanned images)</div>
                <button type="button" onClick={() => pdfInputRef.current?.click()} style={btnPrimary}>Choose PDF</button>
              </div>
            )}
          </div>

          <div>
            <label style={label}>Or paste resume text (optional if PDF uploaded)</label>
            <textarea
              value={candForm.resumeText}
              onChange={e => setCandForm(f => ({ ...f, resumeText: e.target.value }))}
              rows={6}
              style={{ ...input, resize: 'vertical', fontFamily: 'monospace', fontSize: '.8rem' }}
              placeholder="Paste resume text if you don't have a PDF. AI auto-screens on submit."
            />
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="submit" disabled={saving} style={{ ...btnPrimary, opacity: saving ? 0.7 : 1 }}>
              {saving ? 'Parsing & Screening...' : 'Add & AI Screen'}
            </button>
            <button type="button" onClick={() => setShowCandModal(false)} style={btnGhost}>Cancel</button>
          </div>
        </form>
      </Modal>

      {/* AI Screening Results Modal */}
      <Modal open={!!screenResult} title="AI Screening Report" onClose={() => setScreenResult(null)} wide>
        {screenResult && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 24 }}>
              {[
                { l: 'Overall Fit', v: screenResult.aiScore, c: scoreColor(screenResult.aiScore) },
                { l: 'ATS Score', v: screenResult.atsScore, c: '#a78bfa' },
                { l: 'Skill Match', v: screenResult.matchScore, c: '#00d4ff' },
                { l: 'Experience', v: screenResult.experienceYears ? `${screenResult.experienceYears} yrs` : '—', c: '#111111', text: true },
              ].map(s => (
                <div key={s.l} style={{ background: '#f8f9fa', borderRadius: 12, padding: 16, textAlign: 'center' }}>
                  <div style={{ fontSize: '.7rem', textTransform: 'uppercase', color: '#555555', marginBottom: 6 }}>{s.l}</div>
                  <div style={{ fontFamily: "'Syne',sans-serif", fontSize: s.text ? '1.1rem' : '2rem', fontWeight: 800, color: s.c }}>
                    {s.v}{!s.text && s.v !== '—' && '/100'}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
              <span style={{ padding: '4px 12px', borderRadius: 999, fontSize: '.75rem', background: 'rgba(124,58,237,0.15)', color: '#a78bfa' }}>
                Engine: {providerLabel(screenResult.screeningProvider)}
              </span>
              {screenResult.aiAnalysis?.recommendation && (
                <span style={{ padding: '4px 12px', borderRadius: 999, fontSize: '.75rem', fontWeight: 700, background: 'rgba(16,185,129,0.15)', color: REC_COLORS[screenResult.aiAnalysis.recommendation] || '#10b981' }}>
                  Recommendation: {screenResult.aiAnalysis.recommendation}
                </span>
              )}
              {screenResult.aiAnalysis?.experienceLevel && (
                <span style={{ padding: '4px 12px', borderRadius: 999, fontSize: '.75rem', background: '#f4f5f7', color: '#222222' }}>
                  Level: {screenResult.aiAnalysis.experienceLevel}
                </span>
              )}
              {screenResult.aiAnalysis?.cultureFit && (
                <span style={{ padding: '4px 12px', borderRadius: 999, fontSize: '.75rem', background: '#f4f5f7', color: '#222222' }}>
                  Culture fit: {screenResult.aiAnalysis.cultureFit}
                </span>
              )}
              <span style={{ padding: '4px 12px', borderRadius: 999, fontSize: '.75rem', background: STAGE_COLORS[screenResult.stage]?.bg, color: STAGE_COLORS[screenResult.stage]?.color }}>
                Stage: {screenResult.stage}
              </span>
            </div>

            {screenResult.aiSummary && (
              <div style={{ background: 'rgba(0,212,255,0.06)', border: '1px solid rgba(0,212,255,0.15)', borderRadius: 12, padding: 16, marginBottom: 20 }}>
                <div style={{ fontSize: '.75rem', fontWeight: 700, color: '#00d4ff', marginBottom: 8, textTransform: 'uppercase' }}>Recruiter Assessment</div>
                <p style={{ color: '#222222', lineHeight: 1.6, margin: 0, fontSize: '.9rem' }}>{screenResult.aiSummary}</p>
              </div>
            )}

            {screenResult.aiAnalysis?.strengths?.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: '.75rem', fontWeight: 700, color: '#10b981', marginBottom: 8, textTransform: 'uppercase' }}>Strengths</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {screenResult.aiAnalysis.strengths.map(s => (
                    <span key={s} style={{ padding: '4px 10px', borderRadius: 999, fontSize: '.75rem', background: 'rgba(16,185,129,0.15)', color: '#10b981' }}>{s}</span>
                  ))}
                </div>
              </div>
            )}

            {screenResult.aiAnalysis?.concerns?.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: '.75rem', fontWeight: 700, color: '#f59e0b', marginBottom: 8, textTransform: 'uppercase' }}>Concerns</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {screenResult.aiAnalysis.concerns.map(s => (
                    <span key={s} style={{ padding: '4px 10px', borderRadius: 999, fontSize: '.75rem', background: 'rgba(245,158,11,0.15)', color: '#f59e0b' }}>{s}</span>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <div style={{ fontSize: '.75rem', fontWeight: 700, color: '#10b981', marginBottom: 10, textTransform: 'uppercase' }}>Skills Matched</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {(screenResult.skillsFound || []).length ? screenResult.skillsFound.map(s => (
                    <span key={s} style={{ padding: '4px 10px', borderRadius: 999, fontSize: '.75rem', background: 'rgba(16,185,129,0.15)', color: '#10b981' }}>{s}</span>
                  )) : <span style={{ color: '#555555', fontSize: '.85rem' }}>None matched</span>}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '.75rem', fontWeight: 700, color: '#f43f5e', marginBottom: 10, textTransform: 'uppercase' }}>Skill Gaps</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {(screenResult.skillGaps || []).length ? screenResult.skillGaps.map(s => (
                    <span key={s} style={{ padding: '4px 10px', borderRadius: 999, fontSize: '.75rem', background: 'rgba(244,63,94,0.15)', color: '#f43f5e' }}>{s}</span>
                  )) : <span style={{ color: '#555555', fontSize: '.85rem' }}>No gaps</span>}
                </div>
              </div>
            </div>

            {(screenResult.resumeUrl || screenResult.resumeText) && (
              <div style={{ marginTop: 20 }}>
                <button type="button" onClick={() => { setScreenResult(null); openResumeViewer(screenResult); }} style={btnSm}>
                  View Resume
                </button>
              </div>
            )}

            {screenResult.screenedAt && (
              <p style={{ marginTop: 12, fontSize: '.75rem', color: '#555555' }}>
                Screened: {new Date(screenResult.screenedAt).toLocaleString()}
              </p>
            )}
          </div>
        )}
      </Modal>

      {/* Resume Viewer Modal */}
      <Modal
        open={!!viewResume}
        title={`Resume — ${viewResume?.name || ''}`}
        onClose={closeResumeViewer}
        wide
      >
        {viewResume && (
          <div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
              {viewResume.resumeUrl && (
                <button type="button" onClick={() => setResumeTab('pdf')} style={{
                  ...btnSm,
                  background: resumeTab === 'pdf' ? 'rgba(0,212,255,0.15)' : 'rgba(27,38,59,0.08)',
                  color: resumeTab === 'pdf' ? '#00d4ff' : '#333333',
                }}>
                  PDF
                </button>
              )}
              {viewResume.resumeText && (
                <button type="button" onClick={() => setResumeTab('text')} style={{
                  ...btnSm,
                  background: resumeTab === 'text' ? 'rgba(0,212,255,0.15)' : 'rgba(27,38,59,0.08)',
                  color: resumeTab === 'text' ? '#00d4ff' : '#333333',
                }}>
                  Extracted Text
                </button>
              )}
              {pdfBlobUrl && (
                <a
                  href={pdfBlobUrl}
                  target="_blank"
                  rel="noreferrer"
                  download={viewResume.resumeFileName || 'resume.pdf'}
                  style={{ ...btnSm, textDecoration: 'none', marginLeft: 'auto' }}
                >
                  Download PDF ↗
                </a>
              )}
            </div>

            {viewResume.resumeFileName && (
              <p style={{ fontSize: '.8rem', color: '#444444', marginBottom: 12 }}>
                File: {viewResume.resumeFileName}
              </p>
            )}

            {resumeTab === 'pdf' && viewResume.resumeUrl ? (
              pdfLoading ? (
                <div style={{ padding: 40, textAlign: 'center', color: '#555555' }}>Loading PDF...</div>
              ) : pdfBlobUrl ? (
                <iframe
                  title={`Resume ${viewResume.name}`}
                  src={pdfBlobUrl}
                  style={{
                    width: '100%', height: '70vh', border: '1px solid rgba(27,38,59,0.15)',
                    borderRadius: 12, background: '#fff',
                  }}
                />
              ) : (
                <div style={{ padding: 24, textAlign: 'center', color: '#333333' }}>
                  PDF could not be loaded. Check that the backend is running on port 5000, or switch to <strong>Extracted Text</strong> tab.
                </div>
              )
            ) : viewResume.resumeText ? (
              <div style={{
                maxHeight: '70vh', overflow: 'auto', padding: 16,
                background: '#f8f9fa', border: '1px solid rgba(27,38,59,0.12)',
                borderRadius: 12, fontFamily: 'monospace', fontSize: '.8rem',
                lineHeight: 1.7, color: '#111111', whiteSpace: 'pre-wrap',
              }}>
                {viewResume.resumeText}
              </div>
            ) : (
              <p style={{ color: '#555555' }}>No resume on file for this candidate.</p>
            )}
          </div>
        )}
      </Modal>

      {/* Interview Questions Modal */}
      <Modal open={!!interviewQs} title={`Interview Questions — ${interviewQs?.candidate || ''}`} onClose={() => setInterviewQs(null)} wide>
        {interviewQs && (
          <ol style={{ margin: 0, paddingLeft: 20, color: '#111111', lineHeight: 1.8 }}>
            {interviewQs.questions.map((q, i) => <li key={i} style={{ marginBottom: 8 }}>{q}</li>)}
          </ol>
        )}
      </Modal>

      {/* Schedule Interview Modal */}
      <Modal open={!!scheduleModal} title={`Schedule Interview — ${scheduleModal?.name || ''}`} onClose={() => setScheduleModal(null)} wide>
        {scheduleModal && (
          <form onSubmit={submitSchedule} style={{ display: 'grid', gap: 14 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div>
                <label style={label}>Date & Time</label>
                <input required type="datetime-local" value={scheduleForm.scheduledAt}
                  onChange={e => setScheduleForm(f => ({ ...f, scheduledAt: e.target.value }))} style={input} />
              </div>
              <div>
                <label style={label}>Mode</label>
                <select value={scheduleForm.mode} onChange={e => setScheduleForm(f => ({ ...f, mode: e.target.value }))} style={select}>
                  {['Video', 'In-person', 'Phone'].map(m => <option key={m} value={m} style={{ background: '#ffffff' }}>{m}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label style={label}>Location / Meeting Link</label>
              <input value={scheduleForm.locationOrLink} onChange={e => setScheduleForm(f => ({ ...f, locationOrLink: e.target.value }))}
                style={input} placeholder="Zoom link or office room" />
            </div>
            <div>
              <label style={label}>Interviewer Name</label>
              <input value={scheduleForm.interviewerName} onChange={e => setScheduleForm(f => ({ ...f, interviewerName: e.target.value }))} style={input} />
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#222222', fontSize: '.85rem' }}>
              <input type="checkbox" checked={scheduleForm.generateQuestions}
                onChange={e => setScheduleForm(f => ({ ...f, generateQuestions: e.target.checked }))} />
              Auto-generate AI interview questions (Gemini/OpenAI)
            </label>
            <button type="submit" disabled={saving} style={btnPrimary}>{saving ? 'Scheduling...' : 'Schedule Interview'}</button>
          </form>
        )}
      </Modal>

      {/* AI Interview Modal */}
      <Modal open={!!aiInterview} title={`AI Interview — ${aiInterview?.candidate?.name || ''}`} onClose={() => setAiInterview(null)} wide>
        {aiInterview && (
          <div>
            <p style={{ color: '#555555', fontSize: '.85rem', marginBottom: 16 }}>
              Enter candidate responses below. Gemini/OpenAI will score the interview and update the pipeline stage.
            </p>
            {aiAnswers.map((item, i) => (
              <div key={i} style={{ marginBottom: 16 }}>
                <div style={{ fontWeight: 600, color: '#00d4ff', fontSize: '.85rem', marginBottom: 6 }}>Q{i + 1}. {item.question}</div>
                <textarea
                  value={item.answer}
                  onChange={e => setAiAnswers(prev => prev.map((a, j) => j === i ? { ...a, answer: e.target.value } : a))}
                  rows={3}
                  style={{ ...input, width: '100%', resize: 'vertical' }}
                  placeholder="Candidate answer..."
                />
              </div>
            ))}
            <button type="button" onClick={submitAiInterview} disabled={saving} style={btnPrimary}>
              {saving ? 'Evaluating...' : 'Submit & AI Evaluate'}
            </button>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
