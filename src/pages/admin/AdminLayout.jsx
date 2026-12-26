import { useCallback, useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useModals } from '../../context/ModalContext';
import Logo from '../../components/Logo';
import LeadsInbox from './LeadsInbox';
import ApplicationsInbox from './ApplicationsInbox';
import BusinessProblemsInbox from './BusinessProblemsInbox';
import CareerInterestInbox from './CareerInterestInbox';
import LeadDetailDrawer from './LeadDetailDrawer';
import InsightsView from './InsightsView';
import CatalogueManager from './CatalogueManager';
import StaffManager from './StaffManager';
import BlogManager from './BlogManager';
import './Admin.css';

function getSectionFromPath(pathname) {
  const clean = pathname.replace(/\/+$/, '');
  if (clean === '/admin/blog') return 'blog';
  if (clean === '/admin/applications') return 'applications';
  if (clean === '/admin/business-problems') return 'business_problems';
  if (clean === '/admin/career-interest') return 'career_interest';
  if (clean === '/admin/insights') return 'insights';
  if (clean === '/admin/catalogue') return 'catalogue';
  if (clean === '/admin/staff') return 'staff';
  if (clean === '/admin' || clean === '/admin/leads') return 'leads';
  return null;
}

export default function AdminLayout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { showToast } = useModals();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authState, setAuthState] = useState({
    isStaff: false,
    isEditor: false,
    isAdmin: false,
    profile: null,
  });
  const [leads, setLeads] = useState([]);
  const [applications, setApplications] = useState([]);
  const [problems, setProblems] = useState([]);
  const [problemsError, setProblemsError] = useState('');
  const [careerInterest, setCareerInterest] = useState([]);
  const [careerInterestError, setCareerInterestError] = useState('');
  const [staffList, setStaffList] = useState([]);
  const [selectedLeadId, setSelectedLeadId] = useState(null);

  const loadInbox = useCallback(async () => {
    if (!supabase) return;
    const [leadsRes, appsRes, staffRes, problemsRes, interestRes] = await Promise.all([
      supabase
        .from('v_lead_inbox')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase
        .from('job_applications')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase.from('staff_profiles').select('*').order('full_name'),
      supabase
        .from('business_problems')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase
        .from('career_interest')
        .select('*')
        .order('created_at', { ascending: false }),
    ]);
    if (leadsRes.data) setLeads(leadsRes.data);
    if (appsRes.data) setApplications(appsRes.data);
    if (staffRes.data) setStaffList(staffRes.data);
    if (problemsRes.error) {
      setProblemsError(problemsRes.error.message || 'Unable to load table');
    } else {
      setProblemsError('');
      if (problemsRes.data) setProblems(problemsRes.data);
    }
    if (interestRes.error) {
      setCareerInterestError(interestRes.error.message || 'Unable to load table');
    } else {
      setCareerInterestError('');
      if (interestRes.data) setCareerInterest(interestRes.data);
    }
  }, []);

  useEffect(() => {
    if (!supabase) {
      navigate('/admin/login', { replace: true });
      return;
    }

    supabase.auth.getSession().then(async ({ data }) => {
      const user = data?.session?.user;
      if (!user) {
        navigate('/admin/login', { replace: true });
        return;
      }

      const [staffRpc, editorRpc, adminRpc] = await Promise.all([
        supabase.rpc('is_staff'),
        supabase.rpc('is_editor'),
        supabase.rpc('is_admin'),
      ]);

      const isStaff = staffRpc.data === true;
      const isEditor = editorRpc.data === true;
      const isAdmin = adminRpc.data === true;

      if (!isStaff && !isEditor) {
        await supabase.auth.signOut();
        navigate('/admin/login', { replace: true });
        return;
      }

      let profile = {
        id: user.id,
        full_name: user.user_metadata?.full_name || user.email || 'Blog Editor',
        role: isEditor && !isStaff ? 'editor' : 'staff',
      };

      if (isStaff) {
        const { data: staffRow } = await supabase
          .from('staff_profiles')
          .select('*')
          .eq('id', user.id)
          .maybeSingle();
        if (staffRow) {
          profile = staffRow;
        }
        loadInbox();
      }

      setAuthState({ isStaff, isEditor, isAdmin, profile });
      setCheckingAuth(false);
    });
  }, [navigate, loadInbox]);

  useEffect(() => {
    if (!supabase || !authState.isStaff) return;

    const channel = supabase
      .channel('admin-leads-realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'leads' },
        async (payload) => {
          const newId = payload.new?.id;
          let label = 'a visitor';
          if (newId) {
            const { data: row } = await supabase
              .from('v_lead_inbox')
              .select('full_name')
              .eq('id', newId)
              .maybeSingle();
            if (row?.full_name) label = row.full_name;
          }
          showToast(`New lead from ${label}`);
          loadInbox();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [authState.isStaff, loadInbox, showToast]);

  const handleSignOut = async () => {
    if (supabase) await supabase.auth.signOut();
    navigate('/admin/login', { replace: true });
  };

  if (checkingAuth) {
    return (
      <div className="adm-login-wrap">
        <Helmet>
          <title>Admin — AtLa/BTS</title>
          <meta name="robots" content="noindex,nofollow" />
        </Helmet>
        <p style={{ color: 'var(--muted)' }}>Verifying session…</p>
      </div>
    );
  }

  const { isStaff, isEditor, isAdmin, profile } = authState;
  const editorOnly = isEditor && !isStaff;
  const sectionFromPath = getSectionFromPath(pathname);

  // Editors may only access /admin/blog; redirect any other /admin/* URL to /admin/blog
  if (editorOnly && sectionFromPath !== 'blog') {
    return <Navigate to="/admin/blog" replace />;
  }

  // Unknown /admin/* paths or non-admin accessing admin-only sections redirect to /admin
  if (!editorOnly && (!sectionFromPath || ((sectionFromPath === 'catalogue' || sectionFromPath === 'staff') && !isAdmin))) {
    return <Navigate to="/admin" replace />;
  }

  const section = editorOnly ? 'blog' : sectionFromPath;
  const canAccessBlog = isAdmin || isEditor;
  const newCount = leads.filter((l) => l.status === 'new').length;
  const newAppsCount = applications.filter((a) => a.status === 'new').length;
  const newProblemsCount = problems.filter((p) => p.status === 'new').length;
  const newInterestCount = careerInterest.filter((c) => c.status === 'new').length;

  return (
    <div className="adm-shell">
      <Helmet>
        <title>Admin Dashboard — AtLa/BTS</title>
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>

      <aside className="adm-side glass">
        <div className="brand">
          <Logo />
          <div className="brand-txt">
            <b>AtLa/BTS</b>
            <span>{editorOnly ? 'Blog Studio' : 'Admin Console'}</span>
          </div>
        </div>

        <div className="adm-side-user">
          <b>{profile.full_name}</b>
          <span>{profile.role}</span>
        </div>

        {isStaff && (
          <>
            <button
              type="button"
              className={`adm-nav-btn ${section === 'leads' ? 'on' : ''}`}
              onClick={() => navigate('/admin')}
            >
              <span>Leads inbox</span>
              {newCount > 0 && <span className="adm-badge">{newCount}</span>}
            </button>

            <button
              type="button"
              className={`adm-nav-btn ${section === 'business_problems' ? 'on' : ''}`}
              onClick={() => navigate('/admin/business-problems')}
            >
              <span>Business problems</span>
              {newProblemsCount > 0 && <span className="adm-badge">{newProblemsCount}</span>}
            </button>

            <button
              type="button"
              className={`adm-nav-btn ${section === 'career_interest' ? 'on' : ''}`}
              onClick={() => navigate('/admin/career-interest')}
            >
              <span>Career interest</span>
              {newInterestCount > 0 && <span className="adm-badge">{newInterestCount}</span>}
            </button>

            <button
              type="button"
              className={`adm-nav-btn ${section === 'applications' ? 'on' : ''}`}
              onClick={() => navigate('/admin/applications')}
            >
              <span>Applications</span>
              {newAppsCount > 0 && <span className="adm-badge">{newAppsCount}</span>}
            </button>

            <button
              type="button"
              className={`adm-nav-btn ${section === 'insights' ? 'on' : ''}`}
              onClick={() => navigate('/admin/insights')}
            >
              <span>Insights</span>
            </button>
          </>
        )}

        {canAccessBlog && (
          <button
            type="button"
            className={`adm-nav-btn ${section === 'blog' ? 'on' : ''}`}
            onClick={() => navigate('/admin/blog')}
          >
            <span>Blog</span>
          </button>
        )}

        {isAdmin && (
          <>
            <button
              type="button"
              className={`adm-nav-btn ${section === 'catalogue' ? 'on' : ''}`}
              onClick={() => navigate('/admin/catalogue')}
            >
              <span>Catalogue</span>
            </button>
            <button
              type="button"
              className={`adm-nav-btn ${section === 'staff' ? 'on' : ''}`}
              onClick={() => navigate('/admin/staff')}
            >
              <span>Staff</span>
            </button>
          </>
        )}

        <div className="adm-side-foot">
          <Link
            to="/"
            className="btn btn-neu"
            style={{ justifyContent: 'center', padding: '10px 14px', fontSize: '0.82rem' }}
          >
            View website
          </Link>
          <button
            type="button"
            className="btn btn-neu"
            style={{ justifyContent: 'center', padding: '10px 14px', fontSize: '0.82rem' }}
            onClick={handleSignOut}
          >
            Sign out
          </button>
        </div>
      </aside>

      <main className="adm-main">
        <div className="adm-topbar glass">
          <h1>
            {section === 'leads' && isStaff && 'Leads Inbox'}
            {section === 'business_problems' && isStaff && 'Business Problems'}
            {section === 'career_interest' && isStaff && 'Career Interest'}
            {section === 'applications' && isStaff && 'Applications'}
            {section === 'insights' && isStaff && 'Growth Insights'}
            {section === 'blog' && canAccessBlog && 'Blog Manager'}
            {section === 'catalogue' && isAdmin && 'Catalogue Manager'}
            {section === 'staff' && isAdmin && 'Staff Access'}
          </h1>
          {isStaff && section !== 'blog' && (
            <button
              type="button"
              className="btn btn-neu"
              style={{ padding: '9px 16px', fontSize: '0.82rem' }}
              onClick={loadInbox}
            >
              Refresh
            </button>
          )}
        </div>

        {section === 'leads' && isStaff && (
          <LeadsInbox
            leads={leads}
            staffList={staffList}
            onSelectLead={(id) => setSelectedLeadId(id)}
          />
        )}

        {section === 'business_problems' && isStaff && (
          <BusinessProblemsInbox
            problems={problems}
            loadError={problemsError}
            onUpdated={loadInbox}
          />
        )}

        {section === 'career_interest' && isStaff && (
          <CareerInterestInbox
            items={careerInterest}
            loadError={careerInterestError}
            onUpdated={loadInbox}
          />
        )}

        {section === 'applications' && isStaff && (
          <ApplicationsInbox applications={applications} onUpdated={loadInbox} />
        )}

        {section === 'insights' && isStaff && <InsightsView leads={leads} />}

        {section === 'blog' && canAccessBlog && (
          <BlogManager
            isAdmin={isAdmin}
            isEditor={isEditor}
            currentUserId={profile.id}
          />
        )}

        {section === 'catalogue' && isAdmin && <CatalogueManager />}
        {section === 'staff' && isAdmin && (
          <StaffManager staffList={staffList} onRefresh={loadInbox} />
        )}
      </main>

      {selectedLeadId && isStaff && (
        <LeadDetailDrawer
          leadId={selectedLeadId}
          staffList={staffList}
          currentUserId={profile.id}
          onClose={() => setSelectedLeadId(null)}
          onUpdated={loadInbox}
        />
      )}
    </div>
  );
}
