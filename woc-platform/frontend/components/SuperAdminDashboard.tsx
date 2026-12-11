'use client';



import React, { useState } from 'react';

import Link from 'next/link';

import { useQuery } from '@tanstack/react-query';

import {

  ShieldAlert, CheckCircle, XCircle, Clock, Building2,

  Briefcase, GraduationCap, Users, ExternalLink, AlertTriangle, LayoutDashboard, RefreshCw, ArrowUpRight, CalendarDays, Settings2, CheckCheck

} from 'lucide-react';

import { useWoc } from './Platform';

import { api, getApiBase, privateFileUrl } from '@/lib/api';

import { SuperAdminEngagementTab } from './EngagementPanels';



export function SuperAdminDashboard() {

  const { user, toast } = useWoc();

  const [tab, setTab] = useState<'overview' | 'organizations' | 'opportunities' | 'engagement' | 'accounts'>('overview');

  const [filterOrgStatus, setFilterOrgStatus] = useState<string>('pending');

  const [filterOppStatus, setFilterOppStatus] = useState<string>('pending_review');



  const isSuperAdmin = user?.authorization?.roles?.includes('super_admin') || user?.is_superuser;



  const { data: overviewData, refetch: refetchOverview, isLoading: loadingOverview, isError: overviewError, isFetching: refreshingOverview } = useQuery({

    queryKey: ['super-admin-overview'],

    queryFn: () => api('/super-admin/overview/'),

    enabled: !!user && !!isSuperAdmin,

  });



  const { data: orgData, refetch: refetchOrgs, isLoading: loadingOrgs, isError: orgError } = useQuery({

    queryKey: ['super-admin-orgs', filterOrgStatus],

    queryFn: () => api(`/super-admin/approvals/organizations/?status=${filterOrgStatus}`),

    enabled: !!user && !!isSuperAdmin,

  });



  const { data: oppData, refetch: refetchOpps, isLoading: loadingOpps, isError: oppError } = useQuery({

    queryKey: ['super-admin-opps', filterOppStatus],

    queryFn: () => api(`/super-admin/approvals/opportunities/?status=${filterOppStatus}`),

    enabled: !!user && !!isSuperAdmin,

  });



  if (!user) {

    return (

      <main id="main" className="section container empty-state">

        <ShieldAlert size={40} />

        <h1>Platform Administration</h1>

        <p>Sign in with your Super Administrator account.</p>

        <Link href="/login/" className="button">Sign In</Link>

      </main>

    );

  }



  if (!isSuperAdmin) {

    return (

      <main id="main" className="section container empty-state">

        <AlertTriangle size={40} style={{ color: 'var(--crimson)' }} />

        <h1>Access Restricted</h1>

        <p>This portal is exclusively accessible to authorized Super Administrators with explicit organization management permissions.</p>

        <Link href="/dashboard/" className="button">Return to Dashboard</Link>

      </main>

    );

  }



  const summary = overviewData?.summary || {

    total_students: 0,

    registered_colleges: 0,

    registered_companies: 0,

    pending_organizations: 0,

    published_jobs: 0,

    published_internships: 0,

    pending_opportunities: 0,

  };



  return (

    <main id="main" className="dashboard admin-workspace">

      <aside className="dashboard-nav">

        <p className="eyebrow">SUPER ADMIN</p>

        <button aria-current={tab === 'overview' ? 'page' : undefined} onClick={() => setTab('overview')}>

          <LayoutDashboard size={18}/>Overview

        </button>

        <button aria-current={tab === 'organizations' ? 'page' : undefined} onClick={() => setTab('organizations')}>

          <Building2 size={18}/>Organization Approvals {summary.pending_organizations > 0 && <span className="tab-badge">{summary.pending_organizations}</span>}

        </button>

        <button aria-current={tab === 'opportunities' ? 'page' : undefined} onClick={() => setTab('opportunities')}>

          <Briefcase size={18}/>Opportunity Moderation {summary.pending_opportunities > 0 && <span className="tab-badge">{summary.pending_opportunities}</span>}

        </button>

        <button aria-current={tab === 'engagement' ? 'page' : undefined} onClick={() => setTab('engagement')}>

          <CalendarDays size={18}/>Campus Engagement

        </button>

        <button aria-current={tab === 'accounts' ? 'page' : undefined} onClick={() => setTab('accounts')}><Settings2 size={18}/>Account Management</button>

        <a href={`${getApiBase().replace(/\/api\/?$/, '')}/admin/`} target="_blank" rel="noopener noreferrer" style={{ fontSize: '12px', marginTop: '16px' }}>

          Django Admin <ExternalLink size={12} style={{ display: 'inline', marginLeft: '4px' }} />

        </a>

      </aside>



      <div className="dashboard-body">

        <header className="admin-page-heading">
          <div><p className="eyebrow">ADMINISTRATION WORKSPACE</p><h1>{({overview:'Platform overview',organizations:'Organization approvals',opportunities:'Opportunity moderation',engagement:'Campus engagement',accounts:'Account management'})[tab]}</h1><p>Manage your community, review submissions and keep opportunities up to date.</p></div>
          <button className="button outline small" disabled={refreshingOverview} onClick={()=>{refetchOverview();refetchOrgs();refetchOpps();}}><RefreshCw size={16} className={refreshingOverview?'admin-refreshing':''}/>{refreshingOverview?'Refreshing…':'Refresh data'}</button>
        </header>
        <div key={tab} className="admin-tab-content">
        {tab === 'overview' && <div className="admin-overview">
          {overviewError ? <div className="admin-data-message" role="alert"><AlertTriangle/><div><h2>Platform data could not be loaded</h2><p>Refresh to try again. Counts are unavailable until the connection is restored.</p></div></div> : loadingOverview ? <div className="admin-data-message" role="status"><RefreshCw className="admin-refreshing"/><p>Loading your platform overview…</p></div> : <>
          <section className="admin-review-section" aria-labelledby="review-heading"><div className="admin-section-heading"><div><p className="eyebrow">YOUR REVIEW QUEUE</p><h2 id="review-heading">What needs your attention</h2></div><span className="admin-status"><span/>{summary.pending_organizations+summary.pending_opportunities} pending reviews</span></div>
          <div className="admin-review-grid">
           {[{key:'organizations' as const,title:'Organizations',count:summary.pending_organizations,icon:Building2,description:summary.pending_organizations?'Check institution and employer details before approval.':'No organizations are waiting for approval.',action:'Review organizations'},{key:'opportunities' as const,title:'Job & internship listings',count:summary.pending_opportunities,icon:Briefcase,description:summary.pending_opportunities?'Review submitted roles before they appear publicly.':'All submitted listings have been reviewed.',action:'Review listings'}].map(item=><button key={item.key} className={`admin-review-card ${item.count?'has-pending':''}`} onClick={()=>{if(item.key==='organizations')setFilterOrgStatus('pending');else setFilterOppStatus('pending_review');setTab(item.key)}}><div className="admin-review-top"><span className="admin-icon"><item.icon size={22}/></span><span className="admin-count">{item.count}</span></div><h3>{item.title}</h3><p>{item.description}</p><span className="admin-review-link">{item.action}<ArrowUpRight size={18}/></span></button>)}
          </div></section>
          <section aria-labelledby="community-heading"><div className="admin-section-heading"><div><p className="eyebrow">PLATFORM SNAPSHOT</p><h2 id="community-heading">Your community at a glance</h2></div></div><div className="admin-metric-grid">{[{label:'Registered students',value:summary.total_students,icon:Users},{label:'Registered colleges',value:summary.registered_colleges,icon:GraduationCap},{label:'Registered companies',value:summary.registered_companies,icon:Building2},{label:'Published jobs',value:summary.published_jobs,icon:Briefcase},{label:'Published internships',value:summary.published_internships,icon:CheckCheck}].map(item=><div className="admin-metric" key={item.label}><item.icon size={20}/><strong>{item.value}</strong><span>{item.label}</span></div>)}</div></section>
          <section className="admin-engagement-card"><span className="admin-icon"><CalendarDays size={24}/></span><div><h3>Keep campus activities moving</h3><p>Manage events, participation and campus engagement in one place.</p></div><button className="button outline small" onClick={()=>setTab('engagement')}>Manage engagement<ArrowUpRight size={16}/></button></section>
          </>}
        </div>}

        {tab === 'accounts' && <AccountManagement />}

        {tab === 'engagement' && <SuperAdminEngagementTab />}



        {tab === 'organizations' && (

          <div>

            <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>

              {['pending', 'approved', 'rejected', 'suspended'].map((st) => (

                <button

                  key={st}

                  className={`button small ${filterOrgStatus === st ? '' : 'outline'}`}

                  onClick={() => setFilterOrgStatus(st)}

                >

                  {st.toUpperCase()}

                </button>

              ))}

            </div>



            {orgError ? <div className="admin-data-message" role="alert">Organizations could not be loaded. <button className="button small outline" onClick={()=>refetchOrgs()}>Try again</button></div> : loadingOrgs ? (

              <p>Loading organizations…</p>

            ) : orgData?.organizations?.length === 0 ? (

              <div className="panel" style={{ textAlign: 'center', padding: '32px' }}>

                <p>No organizations found matching "{filterOrgStatus}".</p>

              </div>

            ) : (

              <div className="record-list admin-review-list">

                {orgData?.organizations?.map((org: any) => (

                  <OrgReviewCard

                    key={`${org.kind}-${org.id}`}

                    org={org}

                    onReviewed={() => {

                      refetchOrgs();

                      refetchOverview();

                      toast('Organization review updated.');

                    }}

                  />

                ))}

              </div>

            )}

          </div>

        )}



        {tab === 'opportunities' && (

          <div>

            <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>

              {['pending_review', 'approved', 'rejected', 'suspended'].map((st) => (

                <button

                  key={st}

                  className={`button small ${filterOppStatus === st ? '' : 'outline'}`}

                  onClick={() => setFilterOppStatus(st)}

                >

                  {st.replace('_', ' ').toUpperCase()}

                </button>

              ))}

            </div>



            {oppError ? <div className="admin-data-message" role="alert">Listings could not be loaded. <button className="button small outline" onClick={()=>refetchOpps()}>Try again</button></div> : loadingOpps ? (

              <p>Loading opportunities…</p>

            ) : oppData?.opportunities?.length === 0 ? (

              <div className="panel" style={{ textAlign: 'center', padding: '32px' }}>

                <p>No opportunities matching status "{filterOppStatus}".</p>

              </div>

            ) : (

              <div className="record-list admin-review-list">

                {oppData?.opportunities?.map((opp: any) => (

                  <OppReviewCard

                    key={opp.id}

                    opp={opp}

                    onReviewed={() => {

                      refetchOpps();

                      refetchOverview();

                      toast('Posting review updated.');

                    }}

                  />

                ))}

              </div>

            )}

          </div>

        )}

        </div>
      </div>

    </main>

  );

}



function OrgReviewCard({ org, onReviewed }: { org: any; onReviewed: () => void }) {

  const [busy, setBusy] = useState(false);

  const [note, setNote] = useState('');
  const [noteError, setNoteError] = useState('');

  const [showNoteInput, setShowNoteInput] = useState(false);

  const [pendingAction, setPendingAction] = useState<string | null>(null);



  async function executeReview(action: string) {
    if (['reject','suspend'].includes(action) && note.trim().length < 8) { setNoteError('Enter a reason of at least 8 characters.'); return; }
    setNoteError('');

    setBusy(true);

    try {

      await api(`/super-admin/approvals/organizations/${org.kind}/${org.id}/review/`, 'POST', {

        action,

        note: note.trim(),

      });

      setShowNoteInput(false);

      setPendingAction(null);

      onReviewed();

    } catch (err: any) {

      alert(err.message || 'Review failed.');

    } finally {

      setBusy(false);

    }

  }



  return (

    <div className="record admin-detail-card" style={{ flexDirection: 'column', alignItems: 'stretch' }}>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>

        <div>

          <span className="label" style={{ marginRight: '8px' }}>{org.kind.toUpperCase()}</span>

          <span className={`status-pill status-${org.approval_status}`}>{org.approval_status}</span>

          <h3 style={{ marginTop: '8px' }}>{org.name}</h3>

          <p style={{ fontSize: '13px', color: 'var(--muted)' }}>

            Location: {org.city || 'Unstated'} · Website: <a href={org.website} target="_blank" rel="noopener noreferrer">{org.website}</a>

          </p>

          <p style={{ fontSize: '13px', color: 'var(--muted)' }}>

            {org.registration_reference&&<span>Registration reference: {org.registration_reference}<br/></span>}
            {org.has_verification_document&&<button type="button" className="text-link" onClick={async()=>{try{const url=await privateFileUrl(`/onboarding/${org.kind}/${org.id}/document/`);const a=document.createElement('a');a.href=url;a.download='verification.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}catch{alert('Unable to download verification document.')}}}>Download verification PDF</button>}
            Contact: {org.contact_email} {org.recruitment_email && `· Recruitment: ${org.recruitment_email}`}

          </p>

          {org.submitted_by && <p style={{ fontSize: '12px', color: '#6B7280' }}>Submitted by: {org.submitted_by}</p>}

          {org.description && <p style={{ fontSize: '13px', marginTop: '6px' }}>{org.description}</p>}

          {org.review_note && (

            <p style={{ fontSize: '12px', background: '#F3F4F6', padding: '6px 10px', borderRadius: '4px', marginTop: '6px' }}>

              <strong>Audit Note:</strong> {org.review_note}

            </p>

          )}

        </div>



        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>

          {org.approval_status !== 'approved' && (

            <button className="button small" disabled={busy} onClick={() => { setPendingAction('approve'); setShowNoteInput(true); }}>

              Approve

            </button>

          )}

          {org.approval_status !== 'rejected' && (

            <button className="button small outline" disabled={busy} onClick={() => { setPendingAction('reject'); setShowNoteInput(true); }}>

              Reject

            </button>

          )}

          {org.approval_status === 'approved' && (

            <button className="button small outline" style={{ color: 'var(--crimson)', borderColor: 'var(--crimson)' }} disabled={busy} onClick={() => { setPendingAction('suspend'); setShowNoteInput(true); }}>

              Suspend

            </button>

          )}

          {org.approval_status === 'suspended' && (

            <button className="button small" disabled={busy} onClick={() => { setPendingAction('reactivate'); setShowNoteInput(true); }}>

              Reactivate

            </button>

          )}

        </div>

      </div>



      {showNoteInput && (

        <div style={{ marginTop: '16px', background: 'var(--cream)', padding: '16px', borderRadius: '6px' }}>

          <label style={{ fontSize: '13px', fontWeight: 600 }}>

            Audit / Review Note for {pendingAction?.toUpperCase()}:

            <input

              type="text"

              value={note}
              maxLength={1000}
              aria-invalid={!!noteError}

              onChange={(e) => setNote(e.target.value)}

              placeholder="Add rationale, verification remarks or rejection reason..."

              style={{ marginTop: '6px' }}

            />

          </label>

          {noteError && <p role="alert" className="admin-field-error">{noteError}</p>}
          <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>

            <button className="button small" disabled={busy} onClick={() => pendingAction && executeReview(pendingAction)}>

              {busy ? 'Processing…' : `Confirm ${pendingAction}`}

            </button>

            <button className="button small outline" onClick={() => { setShowNoteInput(false); setPendingAction(null); }}>

              Cancel

            </button>

          </div>

        </div>

      )}

    </div>

  );

}



function OppReviewCard({ opp, onReviewed }: { opp: any; onReviewed: () => void }) {

  const [busy, setBusy] = useState(false);

  const [note, setNote] = useState('');
  const [noteError, setNoteError] = useState('');

  const [showNoteInput, setShowNoteInput] = useState(false);

  const [pendingAction, setPendingAction] = useState<string | null>(null);



  async function executeReview(action: string) {
    if (['reject','suspend'].includes(action) && note.trim().length < 8) { setNoteError('Enter a reason of at least 8 characters.'); return; }
    setNoteError('');

    setBusy(true);

    try {

      await api(`/super-admin/approvals/opportunities/${opp.id}/review/`, 'POST', {

        action,

        note: note.trim(),

      });

      setShowNoteInput(false);

      setPendingAction(null);

      onReviewed();

    } catch (err: any) {

      alert(err.message || 'Review failed.');

    } finally {

      setBusy(false);

    }

  }



  return (

    <div className="record admin-detail-card" style={{ flexDirection: 'column', alignItems: 'stretch' }}>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>

        <div>

          <span className="label" style={{ marginRight: '8px' }}>{opp.opportunity_type.toUpperCase()}</span>

          <span className={`status-pill status-${opp.status}`}>{opp.status.replace('_', ' ')}</span>

          <span style={{ fontSize: '13px', color: 'var(--muted)', marginLeft: '8px' }}>

            Company: <strong>{opp.company_name}</strong> ({opp.company_approval})

          </span>

          <h3 style={{ marginTop: '8px' }}>{opp.title}</h3>

          <p style={{ fontSize: '13px', color: 'var(--muted)' }}>

            {opp.work_mode} · {opp.employment_type} · {opp.location || 'Location unstated'} · {opp.compensation || 'Unstated'}

          </p>



          <div style={{ margin: '8px 0', fontSize: '13px' }}>

            <strong>Application Destinations:</strong>{' '}

            {opp.recruitment_email && <span>Email: <code>{opp.recruitment_email}</code> </span>}

            {opp.careers_url && (

              <span>

                Careers URL: <a href={opp.careers_url} target="_blank" rel="noopener noreferrer">{opp.careers_url}</a>

              </span>

            )}

          </div>



          <details style={{ fontSize: '13px', color: '#4B5563', margin: '8px 0' }}>

            <summary style={{ cursor: 'pointer', fontWeight: 600 }}>Read Full Description & Skills</summary>

            <p style={{ marginTop: '8px', whiteSpace: 'pre-line' }}>{opp.description}</p>

            {opp.required_skills?.length > 0 && (

              <p><strong>Skills:</strong> {opp.required_skills.join(', ')}</p>

            )}

          </details>



          {opp.review_note && (

            <p style={{ fontSize: '12px', background: '#F3F4F6', padding: '6px 10px', borderRadius: '4px', marginTop: '6px' }}>

              <strong>Review Note:</strong> {opp.review_note}

            </p>

          )}

        </div>



        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>

          {opp.status !== 'approved' && (

            <button className="button small" disabled={busy} onClick={() => { setPendingAction('approve'); setShowNoteInput(true); }}>

              Approve Posting

            </button>

          )}

          {opp.status !== 'rejected' && (

            <button className="button small outline" disabled={busy} onClick={() => { setPendingAction('reject'); setShowNoteInput(true); }}>

              Reject

            </button>

          )}

          {opp.status === 'approved' && (

            <button className="button small outline" style={{ color: 'var(--crimson)', borderColor: 'var(--crimson)' }} disabled={busy} onClick={() => { setPendingAction('suspend'); setShowNoteInput(true); }}>

              Suspend

            </button>

          )}

        </div>

      </div>



      {showNoteInput && (

        <div style={{ marginTop: '16px', background: 'var(--cream)', padding: '16px', borderRadius: '6px' }}>

          <label style={{ fontSize: '13px', fontWeight: 600 }}>

            Moderation Note / Feedback for {pendingAction?.toUpperCase()}:

            <input

              type="text"

              value={note}
              maxLength={1000}
              aria-invalid={!!noteError}

              onChange={(e) => setNote(e.target.value)}

              placeholder="Reason or feedback for company recruiter..."

              style={{ marginTop: '6px' }}

            />

          </label>

          {noteError && <p role="alert" className="admin-field-error">{noteError}</p>}
          <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>

            <button className="button small" disabled={busy} onClick={() => pendingAction && executeReview(pendingAction)}>

              {busy ? 'Processing…' : `Confirm ${pendingAction}`}

            </button>

            <button className="button small outline" onClick={() => { setShowNoteInput(false); setPendingAction(null); }}>

              Cancel

            </button>

          </div>

        </div>

      )}

    </div>

  );

}





function AccountManagement() {

 const [q,setQ]=useState(''),[role,setRole]=useState(''),[status,setStatus]=useState(''),[page,setPage]=useState(1),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);

 const {data,error,isLoading,refetch}=useQuery({queryKey:['admin-accounts',q,role,status,page],queryFn:()=>api(`/super-admin/accounts/?${new URLSearchParams({q,role,status,page:String(page)})}`)});

 async function act(id:number,action:string){setBusy(true);setMessage('');try{await api('/super-admin/accounts/','POST',{user_id:id,action});setMessage('Account updated.');await refetch();}catch(e:any){setMessage(e.message);}finally{setBusy(false);}}

 const roleName=(value:string)=>({student:'Student',college_admin:'College admin',company_admin:'Company admin',super_admin:'Super admin'}[value]||value.replaceAll('_',' '));
 return <section className="admin-accounts"><div className="admin-account-toolbar"><div><h2>People & access</h2><p>Find accounts and manage platform access.</p></div><div className="filter-bar"><input aria-label="Search accounts" placeholder="Search name or email" value={q} onChange={e=>{setQ(e.target.value);setPage(1);}}/><select aria-label="Account role" value={role} onChange={e=>{setRole(e.target.value);setPage(1);}}><option value="">All roles</option>{['student','college_admin','company_admin','super_admin'].map(r=><option key={r} value={r}>{roleName(r)}</option>)}</select><select aria-label="Account status" value={status} onChange={e=>{setStatus(e.target.value);setPage(1);}}><option value="">All statuses</option><option value="active">Active</option><option value="suspended">Suspended</option></select></div></div>
 {isLoading&&<p role="status">Loading accounts…</p>}{error&&<p role="alert">{error.message}<button onClick={()=>refetch()}>Retry</button></p>}{message&&<p role="status">{message}</p>}
 {data&&<><div className="admin-account-totals">{Object.entries(data.statistics).map(([k,v])=><button type="button" key={k} aria-pressed={role===k} onClick={()=>{setRole(k);setPage(1);}}>{roleName(k)}<strong>{String(v)}</strong></button>)}</div>{!data.results.length&&<div className="panel">No matching accounts. Try another name or filter.</div>}<div className="admin-account-grid">{data.results.map((u:any)=><article className="admin-person-card" key={u.id}><div className="admin-person-top"><span className="admin-person-avatar">{(u.name||u.email||'?').slice(0,2).toUpperCase()}</span><span className={`admin-access-status ${u.is_active?'active':''}`}>{u.is_active?'Active':'Suspended'}</span></div><h3>{u.name||'Unnamed account'}</h3><p>{u.email}</p><span className="admin-role-label">{roleName(u.role)}</span><div className="admin-person-action">{u.role==='super_admin'?<span><ShieldAlert size={14}/>Protected administrator</span>:<button className="button small outline" disabled={busy} onClick={()=>act(u.id,u.is_active?'suspend':'activate')}>{u.is_active?'Suspend account':'Activate account'}</button>}</div></article>)}</div><nav className="admin-pagination" aria-label="Account pages"><button className="button small outline" disabled={page<=1} onClick={()=>setPage(page-1)}>Previous</button><span>Page {page} of {Math.max(1,data.pages)}</span><button className="button small outline" disabled={page>=data.pages} onClick={()=>setPage(page+1)}>Next</button></nav><details className="admin-history"><summary>Administrative action history ({data.history.length})</summary>{data.history.length?data.history.map((h:any,i:number)=><p key={i}>{h.created_at} · Actor {h.user_id} · {h.event_type} · Account {h.metadata.target_user_id}</p>):<p>No account actions recorded.</p>}</details></>}
 </section>;

}

