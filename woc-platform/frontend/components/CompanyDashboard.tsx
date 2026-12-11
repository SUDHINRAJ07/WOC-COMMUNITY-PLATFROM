'use client';



import React, { useState, useEffect } from 'react';

import Link from 'next/link';

import { useQuery } from '@tanstack/react-query';

import {

  Building2, Briefcase, PlusCircle, CheckCircle, Clock,

  XCircle, AlertCircle, Edit, Trash2, ExternalLink, Globe, Mail, Users, LayoutDashboard, GraduationCap, Settings2, Layers, ArrowUpRight, MapPin, Search, RefreshCw

} from 'lucide-react';

import { useWoc } from './Platform';

import { api } from '@/lib/api';



export function CompanyDashboard() {

  const { user, toast } = useWoc();

  const [activeTab, setActiveTab] = useState<'overview' | 'profile' | 'post' | 'manage' | 'partnerships'>('overview');

  const [postType, setPostType] = useState<'job' | 'internship'>('job');

  const [editingOpp, setEditingOpp] = useState<any>(null);



  // Queries

  const { data: dashboardData, refetch: refetchDashboard, isLoading: loadingDash, isError: dashboardError } = useQuery({

    queryKey: ['company-dashboard', user?.id],

    queryFn: () => api('/company/dashboard/'),

    enabled: !!user,

  });



  const [oppPage, setOppPage] = useState(1);

  const [oppFilter, setOppFilter] = useState('all');



  const { data: opportunitiesData, refetch: refetchOpps, isLoading: loadingOpps, isError: postingsError } = useQuery({

    queryKey: ['company-opportunities', user?.id, oppPage, oppFilter],

    queryFn: () => {

      const q = new URLSearchParams();

      q.set('page', String(oppPage));

      if (oppFilter !== 'all') q.set('status', oppFilter);

      return api(`/company/opportunities/?${q.toString()}`);

    },

    enabled: !!user,

  });



  const isCompanyAdmin = user?.authorization?.roles?.includes('company_admin');

  const companyMembership = user?.authorization?.company_memberships?.[0];



  if (!user) {

    return (

      <main id="main" className="section container empty-state">

        <Building2 size={40} />

        <h1>Employer Portal</h1>

        <p>Please sign in to access your company dashboard.</p>

        <Link href="/login/" className="button">Sign In</Link>

      </main>

    );

  }



  // Pending approval state

  if (!isCompanyAdmin) {

    return (

      <main id="main" className="section container narrow">

        <div className="panel" style={{ textAlign: 'center', padding: '40px 24px' }}>

          <Clock size={48} style={{ color: 'var(--crimson)', margin: '0 auto 16px' }} />

          <h2>Organization Review in Progress</h2>

          <p style={{ color: 'var(--muted)', maxWidth: '480px', margin: '0 auto 20px' }}>

            {companyMembership?.company_name

              ? `Your registration for "${companyMembership.company_name}" has been received and is awaiting Super Admin verification.`

              : 'You have not registered an employer organization yet.'}

          </p>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>

            <Link href="/onboarding/" className="button outline">View Registration Status</Link>

            <Link href="/onboarding/?type=company" className="button">Organization status</Link>

          </div>

        </div>

      </main>

    );

  }



  const metrics = dashboardData?.metrics || {

    total_opportunities: 0,

    active_jobs: 0,

    active_internships: 0,

    pending_review: 0,

    drafts: 0,

    closed: 0,

  };



  return (

    <main id="main" className="dashboard company-workspace">

      <aside className="dashboard-nav">

        <p className="eyebrow">COMPANY PORTAL</p>

        <button aria-current={activeTab === 'overview' ? 'page' : undefined} onClick={() => { setActiveTab('overview'); setEditingOpp(null); setOppFilter('all'); setOppPage(1); }}>

          <LayoutDashboard size={18}/>Overview

        </button>

        <button aria-current={activeTab === 'profile' ? 'page' : undefined} onClick={() => { setActiveTab('profile'); setEditingOpp(null); }}>

          <Settings2 size={18}/>Company Profile

        </button>

        <button

          aria-current={activeTab === 'post' && postType === 'job' ? 'page' : undefined}

          onClick={() => { setActiveTab('post'); setEditingOpp(null); setPostType('job'); }}

        >

          <PlusCircle size={18}/>Post a Job

        </button>

        <button aria-current={activeTab==='post' && postType==='internship'?'page':undefined} onClick={()=>{setActiveTab('post');setEditingOpp(null);setPostType('internship')}}><GraduationCap size={18}/>Post an Internship</button>

        <button aria-current={activeTab === 'manage' ? 'page' : undefined} onClick={() => { setActiveTab('manage'); setEditingOpp(null); }}>

          <Layers size={18}/>Manage Postings {metrics.pending_review > 0 && <span className="tab-badge">{metrics.pending_review}</span>}

        </button>

        

        <button aria-current={activeTab==='partnerships'?'page':undefined} onClick={()=>setActiveTab('partnerships')}><GraduationCap size={18}/>College partnerships</button>
      </aside>



      <div className="dashboard-body">

        <div className="company-welcome">

          <div>

            <p className="eyebrow">EMPLOYER WORKSPACE</p>

            <h1 style={{ margin: '4px 0 0' }}>{({overview:'Hiring overview',profile:'Company profile',post:editingOpp?'Edit opportunity':postType==='job'?'Create a job posting':'Create an internship',manage:'Manage postings',partnerships:'College partnerships'})[activeTab]}</h1><p>{dashboardData?.company?.name} · Manage your hiring activity</p>

          </div>

          {activeTab !== 'post' && (

            <div style={{ display: 'flex', gap: '8px' }}>

              <button className="button small" onClick={() => { setActiveTab('post'); setPostType('job'); setEditingOpp(null); }}>

                <PlusCircle size={15} style={{ marginRight: '6px' }} /> Post a Job

              </button>

              <button className="button small outline" onClick={() => { setActiveTab('post'); setPostType('internship'); setEditingOpp(null); }}>

                <PlusCircle size={15} style={{ marginRight: '6px' }} /> Post Internship

              </button>

            </div>

          )}

        </div>



        <div key={activeTab+postType} className="company-tab-content">
        {activeTab === 'partnerships' && <CompanyPartnerships/>}
        {activeTab === 'overview' && (

          <OverviewTab

            metrics={metrics}

            opportunities={opportunitiesData?.results || []}

            onPostJob={() => { setActiveTab('post'); setPostType('job'); }}

            onManage={(status='all') => {setOppFilter(status);setOppPage(1);setActiveTab('manage');}}
            onEdit={(opp:any)=>{setEditingOpp(opp);setPostType(opp.opportunity_type);setActiveTab('post');}}
            loading={loadingDash||loadingOpps}
            error={dashboardError||postingsError}
            onRetry={()=>{refetchDashboard();refetchOpps();}}

          />

        )}



        {activeTab === 'profile' && (

          <CompanyProfileTab

            company={dashboardData?.company}

            onSaved={() => { refetchDashboard(); toast('Company profile updated.'); }}

          />

        )}



        {activeTab === 'post' && (

          <OpportunityFormTab key={editingOpp?.id || postType}

            editingOpp={editingOpp}

            defaultType={postType}

            onSaved={() => {

              refetchDashboard();

              refetchOpps();

              setActiveTab('manage');

              setEditingOpp(null);

            }}

            onCancel={() => { setActiveTab('manage'); setEditingOpp(null); }}

          />

        )}



        {activeTab === 'manage' && (

          <ManageOpportunitiesTab

            opportunities={opportunitiesData?.results || []}

            totalCount={opportunitiesData?.count || 0}

            hasNext={!!opportunitiesData?.next}

            hasPrev={!!opportunitiesData?.previous}

            page={oppPage}

            setPage={setOppPage}

            filter={oppFilter}

            setFilter={setOppFilter}

            loading={loadingOpps}

            onEdit={(opp: any) => { setEditingOpp(opp); setActiveTab('post'); }}

            onUpdated={() => { refetchDashboard(); refetchOpps(); }}

          />

        )}

        </div>
      </div>

    </main>

  );

}



const readable=(value:string)=>String(value||'Not specified').replaceAll('_',' ').replace(/\b\w/g,c=>c.toUpperCase());
const postingStatus=(value:string)=>({approved:'Live',pending_review:'Under review',draft:'Draft',rejected:'Changes requested',closed:'Closed'}[value]||readable(value));
function OverviewTab({metrics,opportunities,onPostJob,onManage,onEdit,loading,error,onRetry}:any){
 if(loading)return <div className="employer-state" role="status"><RefreshCw size={20}/>Loading your hiring activity…</div>;
 if(error)return <div className="employer-state" role="alert"><AlertCircle/><div><h2>We couldn’t load your hiring activity</h2><p>Please retry to see current posting counts and listings.</p><button className="button small outline" onClick={onRetry}>Try again</button></div></div>;
 const tiles=[{label:'Live postings',value:metrics.active_jobs+metrics.active_internships,status:'approved',detail:`${metrics.active_jobs} jobs · ${metrics.active_internships} internships`,icon:Briefcase},{label:'Under review',value:metrics.pending_review,status:'pending_review',detail:'Awaiting platform approval',icon:Clock},{label:'Drafts',value:metrics.drafts,status:'draft',detail:'Continue where you left off',icon:Edit},{label:'Closed',value:metrics.closed,status:'closed',detail:'Previously published roles',icon:CheckCircle}];
 return <div className="employer-overview"><section className="employer-metrics" aria-label="Filter postings by status">{tiles.map(t=><button key={t.status} className="employer-metric" onClick={()=>onManage(t.status)}><span className="employer-metric-label"><t.icon size={17}/>{t.label}<ArrowUpRight size={15}/></span><strong>{t.value}</strong><span className="employer-metric-detail">{t.detail}</span></button>)}</section>
 {metrics.drafts>0&&<section className="employer-next-step"><span className="employer-next-icon"><Edit size={21}/></span><div><h2>{metrics.drafts===1?'You have an unfinished posting':`${metrics.drafts} drafts are ready for your next step`}</h2><p>Complete the role details, then submit your posting for review.</p></div><button className="button small outline" onClick={()=>onManage('draft')}>Continue drafts<ArrowUpRight size={15}/></button></section>}
 <section className="employer-recent"><header><div><h2>Recent postings</h2><p>Track status and take the next step for each role.</p></div><button className="text-link" onClick={()=>onManage('all')}>View all postings <ArrowUpRight size={15}/></button></header>
 {!opportunities.length?<div className="employer-empty"><Briefcase size={30}/><h3>Create your first opportunity</h3><p>Add the role, eligibility and application details. You can save a draft before submitting.</p><button className="button small" onClick={onPostJob}>Create a posting</button></div>:<div className="employer-list">{opportunities.slice(0,5).map((o:any)=><article className="employer-posting-row" key={o.id}><span className="employer-role-icon">{o.opportunity_type==='internship'?<GraduationCap size={21}/>:<Briefcase size={21}/>}</span><div className="employer-role-info"><span className="employer-role-type">{readable(o.opportunity_type)}</span><h3>{o.title}</h3><p><MapPin size={13}/>{o.location||'Location not provided'}<span>·</span>{readable(o.work_mode)}<span>·</span>{readable(o.employment_type)}</p></div><span className={`status-pill status-${o.status}`}>{postingStatus(o.status)}</span><button className="button small outline" onClick={()=>['draft','rejected'].includes(o.status)?onEdit(o):onManage(o.status)}>{o.status==='draft'?'Continue draft':o.status==='rejected'?'Update posting':'Manage'}<ArrowUpRight size={14}/></button></article>)}</div>}
 </section><p className="employer-help"><CheckCircle size={15}/>Postings appear publicly after approval. Manage existing roles from the Postings tab.</p></div>;
}

function CompanyProfileTab({ company, onSaved }: { company: any; onSaved: () => void }) {

  const [busy, setBusy] = useState(false);

  const [error, setError] = useState('');



  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {

    e.preventDefault();

    setBusy(true);

    setError('');

    const fd = new FormData(e.currentTarget);

    const payload = Object.fromEntries(fd.entries());

    try {

      await api('/company/profile/', 'PATCH', payload);

      onSaved();

    } catch (err: any) {

      setError(err.message || 'Failed to update company profile.');

    } finally {

      setBusy(false);

    }

  }



  return (

    <div className="panel">

      <h3>Company Profile & Recruiting Details</h3>

      <p style={{ fontSize: '13px', color: 'var(--muted)', marginBottom: '24px' }}>

        This information appears publicly on your published job and internship postings so students can verify your organization.

      </p>



      <form onSubmit={handleSubmit} className="form-stack">

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>

          <label>Company Name

            <input name="name" defaultValue={company?.name || ''} required />

          </label>

          <label>Industry

            <input name="industry" defaultValue={company?.industry || ''} placeholder="e.g. Software, Healthcare, FinTech" />

          </label>

        </div>



        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>

          <label>Headquarters / Location

            <input name="city" defaultValue={company?.city || ''} placeholder="e.g. Bengaluru, Karnataka" />

          </label>

          <label>Company Size

            <select name="company_size" defaultValue={company?.company_size || ''}>

              <option value="">Select size</option>

              <option value="1-10">1-10 employees (Startup)</option>

              <option value="11-50">11-50 employees</option>

              <option value="51-200">51-200 employees</option>

              <option value="201-500">201-500 employees</option>

              <option value="500+">500+ employees (Enterprise)</option>

            </select>

          </label>

        </div>



        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>

          <label>Official Website (HTTPS)

            <input name="website" type="url" defaultValue={company?.website || ''} required placeholder="https://company.com" />

          </label>

          <label>Official Careers Portal URL (HTTPS)

            <input name="careers_website" type="url" defaultValue={company?.careers_website || ''} placeholder="https://company.com/careers" />

          </label>

        </div>



        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>

          <label>General Contact Email

            <input name="contact_email" type="email" defaultValue={company?.contact_email || ''} required />

          </label>

          <label>Dedicated Recruitment Email

            <input name="recruitment_email" type="email" defaultValue={company?.recruitment_email || ''} placeholder="careers@company.com" />

          </label>

        </div>



        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>

          <label>Contact Person / Lead Recruiter

            <input name="contact_person" defaultValue={company?.contact_person || ''} placeholder="Full Name" />

          </label>

          <label>Company Logo URL (HTTPS)

            <input name="logo_url" type="url" defaultValue={company?.logo_url || ''} placeholder="https://example.com/logo.png" />

          </label>

        </div>



        <label>About the Company

          <textarea name="description" rows={4} defaultValue={company?.description || ''} placeholder="Describe your mission, products, and engineering culture..." />

        </label>



        {error && <p className="form-error" role="alert">{error}</p>}



        <button className="button" disabled={busy} style={{ alignSelf: 'flex-start' }}>

          {busy ? 'Saving Profile…' : 'Save Company Profile'}

        </button>

      </form>

    </div>

  );

}



function OpportunityFormTab({ editingOpp, defaultType, onSaved, onCancel }: any) {

  const [busy, setBusy] = useState(false);

  const [error, setError] = useState('');

  const [oppType, setOppType] = useState<'job' | 'internship'>(editingOpp?.opportunity_type || defaultType);
  const [applicationMode,setApplicationMode]=useState(editingOpp?.recruitment_email?(editingOpp?.careers_url?'both':'email'):(editingOpp?.careers_url?'website':'both'));



  async function handleSave(submitForReview = false) {

    const form = document.getElementById('opp-form') as HTMLFormElement;

    if (!form.reportValidity()) return;



    setBusy(true);

    setError('');

    const fd = new FormData(form);

    const data: any = Object.fromEntries(fd.entries());



    // Clean array

    data.required_skills = data.skills_input ? data.skills_input.split(',').map((s: string) => s.trim()).filter(Boolean) : [];

    delete data.skills_input;
    if(applicationMode==='website')data.recruitment_email='';
    if(applicationMode==='email')data.careers_url='';



    data.is_paid = data.is_paid === 'true';

    if (!data.openings) delete data.openings;

    else data.openings = Number(data.openings);

    if (!data.deadline) delete data.deadline;



    try {

      let resultOpp;

      if (editingOpp) {

        resultOpp = await api(`/company/opportunities/${editingOpp.id}/`, 'PATCH', data);

        if (submitForReview) {

          await api(`/company/opportunities/${editingOpp.id}/submit/`, 'POST');

        }

      } else {

        resultOpp = await api('/company/opportunities/', 'POST', data);

        if (submitForReview) {

          await api(`/company/opportunities/${resultOpp.id}/submit/`, 'POST');

        }

      }

      onSaved();

    } catch (err: any) {

      setError(err.message || 'Failed to save opportunity.');

    } finally {

      setBusy(false);

    }

  }



  return (

    <div className="panel">

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>

        <h3>{editingOpp ? `Edit ${editingOpp.opportunity_type === 'internship' ? 'Internship' : 'Job'}` : `Post New ${oppType === 'internship' ? 'Internship' : 'Job'}`}</h3>

        <button type="button" className="text-link" onClick={onCancel}>Cancel</button>

      </div>



      {editingOpp?.status === 'approved' && (

        <div className="notice" style={{ marginBottom: '20px', borderLeftColor: '#F59E0B' }}>

          <strong>Note:</strong> This posting is currently published. Saving modifications to content or application links will automatically re-queue it for Super Admin review before republication.

        </div>

      )}



      <form id="opp-form" onSubmit={(e) => { e.preventDefault(); handleSave(false); }} className="form-stack">

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>

          <label>Opportunity Type

            <select name="opportunity_type" value={oppType} onChange={(e) => setOppType(e.target.value as any)}>

              <option value="job">Full-time / Part-time Job</option>

              <option value="internship">Student Internship</option>

            </select>

          </label>

          <label>Role Title

            <input name="title" defaultValue={editingOpp?.title || ''} required placeholder="e.g. Junior Python Developer" />

          </label>

        </div>



        <label>Department<input name="department" defaultValue={editingOpp?.department || ''} placeholder="Engineering / Analytics"/></label>

        <label>Department<input name="department" defaultValue={editingOpp?.department || ''} placeholder="Engineering / Analytics"/></label>
        <label>Detailed Description

          <textarea name="description" rows={6} defaultValue={editingOpp?.description || ''} required minLength={30} placeholder="Describe responsibilities, team structure, tech stack, and what the candidate will work on..." />

        </label>



        <label>Responsibilities<textarea name="responsibilities" defaultValue={editingOpp?.responsibilities || ''} rows={3}/></label>

        <label>Eligible graduation years<input name="eligible_graduation_years" defaultValue={editingOpp?.eligible_graduation_years || ''} placeholder="2026, 2027, 2028"/></label>

        <label>Selection process<textarea name="selection_process" defaultValue={editingOpp?.selection_process || ''} rows={2}/></label>

        <label>Benefits<textarea name="benefits" defaultValue={editingOpp?.benefits || ''} rows={2}/></label>

        <label>Responsibilities<textarea name="responsibilities" defaultValue={editingOpp?.responsibilities || ''} rows={3}/></label>
        <label>Eligible graduation years<input name="eligible_graduation_years" defaultValue={editingOpp?.eligible_graduation_years || ''} placeholder="2026, 2027, 2028"/></label>
        <label>Selection process<textarea name="selection_process" defaultValue={editingOpp?.selection_process || ''} rows={2}/></label>
        <label>Benefits<textarea name="benefits" defaultValue={editingOpp?.benefits || ''} rows={2}/></label>
        <label>Required Skills (comma separated)

          <input name="skills_input" defaultValue={editingOpp?.required_skills?.join(', ') || ''} placeholder="e.g. Python, Django, React, REST APIs" />

        </label>



        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>

          <label>Employment Type

            <select name="employment_type" defaultValue={editingOpp?.employment_type || 'full_time'}>

              <option value="full_time">Full-time</option>

              <option value="part_time">Part-time</option>

              <option value="contract">Contract</option>

            </select>

          </label>



          <label>Work Mode

            <select name="work_mode" defaultValue={editingOpp?.work_mode || 'on_site'}>

              <option value="on_site">On-site</option>

              <option value="remote">Remote</option>

              <option value="hybrid">Hybrid</option>

            </select>

          </label>



          <label>Location

            <input name="location" defaultValue={editingOpp?.location || ''} placeholder="e.g. Bengaluru / Remote" />

          </label>

        </div>



        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>

          <label>{oppType === 'internship' ? 'Stipend Amount' : 'Salary Range'}

            <input name="compensation" defaultValue={editingOpp?.compensation || ''} placeholder={oppType === 'internship' ? 'e.g. ₹15,000 / month' : 'e.g. ₹6-8 LPA'} />

          </label>



          <label>Remuneration Status

            <select name="is_paid" defaultValue={editingOpp?.is_paid !== false ? 'true' : 'false'}>

              <option value="true">Paid Position</option>

              <option value="false">Unpaid</option>

            </select>

          </label>



          <label>Number of Openings

            <input name="openings" type="number" min={1} defaultValue={editingOpp?.openings || ''} placeholder="e.g. 2" />

          </label>



          {oppType === 'internship' && (

            <label>Internship Duration

              <input name="duration" defaultValue={editingOpp?.duration || ''} placeholder="e.g. 3 Months" />

            </label>

          )}

        </div>



        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>

          <label>Required Qualification

            <input name="qualification" defaultValue={editingOpp?.qualification || ''} placeholder="e.g. B.E / B.Tech / BCA" />

          </label>

          <label>Experience Required

            <input name="experience_level" defaultValue={editingOpp?.experience_level || ''} placeholder="e.g. Freshers / 0-1 year" />

          </label>

          <label>Application Deadline (Optional)

            <input name="deadline" type="date" defaultValue={editingOpp?.deadline || ''} />

          </label>

        </div>



        <div className="panel" style={{ background: 'var(--cream)', borderColor: '#E8E5DF' }}>

          <h4 style={{ margin: '0 0 8px' }}>Application Destination (At least one required for approval)</h4><label>How should students apply?<select value={applicationMode} onChange={e=>setApplicationMode(e.target.value)}><option value="both">WOC email application and official website</option><option value="email">Apply through WOC — profile and PDF resume by email</option><option value="website">Official website only</option></select></label>

          <p style={{ fontSize: '13px', color: 'var(--muted)', margin: '0 0 16px' }}>

            Choose how you want to receive applications. WOC email applications include student-consented profile details and their PDF resume.

          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>

            <label hidden={applicationMode==='website'}>Recruitment Application Email

              <input name="recruitment_email" type="email" disabled={applicationMode==='website'} required={applicationMode==='email'} defaultValue={editingOpp?.recruitment_email || ''} placeholder="jobs@company.com" />

            </label>

            <label hidden={applicationMode==='email'}>Official Careers Webpage Link (HTTPS)

              <input name="careers_url" type="url" disabled={applicationMode==='email'} required={applicationMode==='website'} defaultValue={editingOpp?.careers_url || ''} placeholder="https://company.com/apply/job-id" />

            </label>

          </div>

        </div>



        {error && <p className="form-error" role="alert">{error}</p>}



        <div style={{ display: 'flex', gap: '12px', marginTop: '16px', flexWrap: 'wrap' }}>

          <button type="button" className="button" disabled={busy} onClick={() => handleSave(true)}>

            {busy ? 'Saving…' : 'Submit for Super Admin Review'}

          </button>

          <button type="button" className="button outline" disabled={busy} onClick={() => handleSave(false)}>

            Save as Draft

          </button>

          <button type="button" className="text-link" onClick={onCancel} style={{ marginLeft: 'auto' }}>

            Cancel

          </button>

        </div>

      </form>

    </div>

  );

}



function ManageOpportunitiesTab({ opportunities, totalCount, hasNext, hasPrev, page, setPage, filter, setFilter, loading, onEdit, onUpdated }: any) {

  const { toast } = useWoc();

  const [actionBusy, setActionBusy] = useState<string | null>(null);

  const totalPages = Math.max(1, Math.ceil(totalCount / 20));

  const filtered = opportunities;



  async function handleSubmitReview(id: string) {

    setActionBusy(id);

    try {

      await api(`/company/opportunities/${id}/submit/`, 'POST');

      toast('Opportunity submitted for review.');

      onUpdated();

    } catch (err: any) {

      toast(err.message || 'Failed to submit.');

    } finally {

      setActionBusy(null);

    }

  }



  async function handleClose(id: string) {

    if (!window.confirm('Are you sure you want to close this opportunity? It will be removed from the public portal.')) return;

    setActionBusy(id);

    try {

      await api(`/company/opportunities/${id}/close/`, 'POST');

      toast('Opportunity closed.');

      onUpdated();

    } catch (err: any) {

      toast(err.message || 'Failed to close.');

    } finally {

      setActionBusy(null);

    }

  }



  async function handleDeleteDraft(id: string) {

    if (!window.confirm('Delete this draft permanently?')) return;

    setActionBusy(id);

    try {

      await api(`/company/opportunities/${id}/`, 'DELETE');

      toast('Draft deleted.');

      onUpdated();

    } catch (err: any) {

      toast(err.message || 'Failed to delete draft.');

    } finally {

      setActionBusy(null);

    }

  }



  return (

    <div>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' }}>

        {['all', 'draft', 'pending_review', 'approved', 'rejected', 'closed'].map((st) => (

          <button

            key={st}

            className={`button small ${filter === st ? '' : 'outline'}`}

            onClick={() => { setFilter(st); setPage(1); }}

          >

            {st === 'all' ? 'All postings' : postingStatus(st)}

          </button>

        ))}

      </div>



      {loading ? (

        <p>Loading opportunities…</p>

      ) : filtered.length === 0 ? (

        <div className="panel" style={{ textAlign: 'center', padding: '40px' }}>

          <p>No opportunities match the selected filter.</p>

        </div>

      ) : (

        <>

          <div className="record-list company-posting-grid">

          {filtered.map((opp: any) => (

            <div className="record company-posting-card" key={opp.id} style={{ alignItems: 'flex-start' }}>

              <div style={{ flex: 1 }}>

                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '6px' }}>

                  <span className={`label ${opp.opportunity_type === 'internship' ? 'outline' : ''}`}>

                    {opp.opportunity_type.toUpperCase()}

                  </span>

                  <span className={`status-pill status-${opp.status}`}>

                    {opp.status.replace('_', ' ')}

                  </span>

                  {opp.deadline && (

                    <span style={{ fontSize: '12px', color: 'var(--muted)' }}>

                      Deadline: {new Date(opp.deadline).toLocaleDateString('en-IN')}

                    </span>

                  )}

                </div>



                <h3>{opp.title}</h3>

                <p style={{ fontSize: '14px', margin: '4px 0 8px' }}>

                  {readable(opp.work_mode)} · {readable(opp.employment_type)} · {opp.location || 'Location unstated'} · {opp.compensation || (opp.is_paid ? 'Paid' : 'Unpaid')}

                </p>



                {opp.review_note && (

                  <div style={{ background: '#FEF3C7', padding: '8px 12px', borderRadius: '4px', fontSize: '13px', color: '#92400E', marginTop: '8px' }}>

                    <strong>Moderation feedback:</strong> {opp.review_note}

                  </div>

                )}

              </div>



              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>

                {opp.status === 'approved' && (

                  <Link href={`/careers/opportunity/?id=${opp.id}`} className="button small outline" target="_blank">

                    <ExternalLink size={14} style={{ marginRight: '4px' }} /> View Live

                  </Link>

                )}



                {['draft', 'rejected'].includes(opp.status) && (

                  <button

                    className="button small"

                    disabled={actionBusy === opp.id}

                    onClick={() => handleSubmitReview(opp.id)}

                  >

                    Submit for Review

                  </button>

                )}



                {opp.status !== 'closed' && (

                  <button className="button small outline" onClick={() => onEdit(opp)}>

                    <Edit size={14} style={{ marginRight: '4px' }} /> Edit

                  </button>

                )}



                {opp.status === 'approved' && (

                  <button

                    className="button small outline"

                    style={{ color: 'var(--crimson)', borderColor: 'var(--crimson)' }}

                    disabled={actionBusy === opp.id}

                    onClick={() => handleClose(opp.id)}

                  >

                    Close

                  </button>

                )}



                {opp.status === 'draft' && (

                  <button

                    className="icon-button"

                    title="Delete draft"

                    disabled={actionBusy === opp.id}

                    onClick={() => handleDeleteDraft(opp.id)}

                  >

                    <Trash2 size={16} style={{ color: 'var(--crimson)' }} />

                  </button>

                )}

              </div>

            </div>

          ))}

        </div>



        {totalPages > 1 && (

          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px', marginTop: '24px' }}>

            <button

              type="button"

              className="button small outline"

              disabled={!hasPrev || page <= 1}

              onClick={() => setPage((p: number) => Math.max(1, p - 1))}

            >

              Previous

            </button>

            <span style={{ fontSize: '13px', color: 'var(--muted)' }}>

              Page {page} of {totalPages} ({totalCount} opportunities)

            </span>

            <button

              type="button"

              className="button small outline"

              disabled={!hasNext || page >= totalPages}

              onClick={() => setPage((p: number) => p + 1)}

            >

              Next

            </button>

          </div>

        )}

        </>

      )}

    </div>

  );

}


function CompanyPartnerships(){
 const [page,setPage]=useState(1);
 const {data,error,isLoading,refetch}=useQuery({queryKey:['company-partnerships',page],queryFn:()=>api(`/company/partnerships/?page=${page}`)});
 return <section className="employer-partnerships"><header className="partnership-intro"><span className="partnership-intro-icon"><GraduationCap size={26}/></span><div><h2>Your campus network</h2><p>College collaborations that connect your team with student talent.</p></div></header>
 {isLoading&&<div className="employer-state" role="status">Loading college partnerships…</div>}
 {error&&<div className="employer-state" role="alert"><p>Partnerships could not be loaded.</p><button className="button small outline" onClick={()=>refetch()}>Try again</button></div>}
 {data&&!error&&<><div className="partnership-card-grid">{data.results.map((p:any)=><article className="partnership-network-card" key={p.id}><div className="partnership-card-top"><PartnershipCollegeLogo name={p.institution_name} logo={p.institution_logo_url}/><span className={`partnership-state ${p.status==='active'?'is-active':''}`}><span/>{readable(p.status)}</span></div><h3>{p.institution_name}</h3><div className="partnership-type"><Users size={16}/><span>{readable(p.partnership_type)}</span></div><footer><CheckCircle size={14}/>{p.status==='active'?'Established collaboration':p.status==='pending'?'Awaiting confirmation':'Collaboration status recorded'}</footer></article>)}</div>
 {!data.results.length&&<div className="employer-empty"><GraduationCap size={32}/><h3>Your campus network starts here</h3><p>College partnerships will appear here once an institution records a relationship with your company.</p></div>}
 <div className="partnership-bottom"><p><Building2 size={15}/>Partnership details are maintained by the respective colleges.</p>{(data.previous||data.next||page>1)&&<nav aria-label="Partnership pages"><button className="button small outline" disabled={!data.previous} onClick={()=>setPage(p=>p-1)}>Previous</button><span>Page {page}</span><button className="button small outline" disabled={!data.next} onClick={()=>setPage(p=>p+1)}>Next</button></nav>}</div></>}
 </section>;
}

function PartnershipCollegeLogo({name,logo}:{name:string;logo?:string}){
 const [failed,setFailed]=useState(false);
 const local=name.toLowerCase().includes('thiagarajar')?'/images/institutions/thiagarajar.png':name.toLowerCase().includes('sivasubramaniya')?'/images/institutions/ssn.png':'';
 const src=logo||local;
 useEffect(()=>setFailed(false),[src]);
 const initials=name.split(/[\s,]+/).filter(Boolean).slice(0,3).map(w=>w[0]).join('').toUpperCase();
 return <span className="partnership-college-logo">{src&&!failed?<img src={src} alt={`${name} logo`} loading="lazy" onError={()=>setFailed(true)}/>:<span aria-label={name}>{initials||'College'}</span>}</span>;
}
