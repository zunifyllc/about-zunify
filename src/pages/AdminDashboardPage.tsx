import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowDown,
  ArrowUp,
  Briefcase,
  Download,
  FileText,
  Globe,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  Plus,
  Search,
  Settings,
  Shield,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { useZunify } from '../context/ZunifyContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import {
  PRODUCT_LIFECYCLE_STATUSES,
  PUBLISHING_STATUSES,
  type AdminRole,
  type AdminUserProfile,
  type Article,
  type AuditLogEntry,
  type ContactMessage,
  type EcosystemStats,
  type HomepageSectionConfig,
  type JobApplication,
  type JobListing,
  type LeadershipProfile,
  type MediaAsset,
  type NewsletterSubscriber,
  type Product,
  type ProductCategory,
  type ProductPlatform,
  type ProductPlatformSlug,
  type ProductSubscription,
  type RedirectRule,
  type RoadmapItem,
  type SiteSettings,
  type StaticPage,
} from '../shared/types';
import { ProductIcon } from '../components/ProductIcon';

type AdminTab =
  | 'overview'
  | 'products'
  | 'website'
  | 'innovation'
  | 'newsroom'
  | 'media'
  | 'audience'
  | 'seo'
  | 'system';

interface OverviewPayload {
  user: { id: string; email: string; displayName: string; role: AdminRole };
  stats: EcosystemStats;
  recentActivity: AuditLogEntry[];
  health: {
    database: { status: string; provider: string; detail: string };
    auth: { neonAuthConfigured: boolean; status: string; adminEmail: string };
    storage: { configured: boolean; status: string; provider: string; detail: string };
  };
  data: {
    products: Product[];
    categories: ProductCategory[];
    platforms: ProductPlatform[];
    homepageSections: HomepageSectionConfig[];
    leadership: LeadershipProfile[];
    roadmap: RoadmapItem[];
    articles: Article[];
    pages: StaticPage[];
    mediaAssets: MediaAsset[];
    newsletterSubscribers: NewsletterSubscriber[];
    productSubscriptions: ProductSubscription[];
    contactMessages: ContactMessage[];
    jobListings: JobListing[];
    jobApplications: JobApplication[];
    redirects: RedirectRule[];
    settings: SiteSettings;
    users: AdminUserProfile[];
  };
}

export const AdminDashboardPage: React.FC = () => {
  const { adminUser, authChecked, setAdminUser, refreshCatalog } = useZunify();
  const navigate = useNavigate();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [payload, setPayload] = useState<OverviewPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Product state
  const [prodSearch, setProdSearch] = useState('');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [creatingProduct, setCreatingProduct] = useState(false);

  // Article form state
  const [newArtTitle, setNewArtTitle] = useState('');
  const [newArtExcerpt, setNewArtExcerpt] = useState('');
  const [newArtHtml, setNewArtHtml] = useState('<p>Write your official announcement here.</p>');
  const [newArtCategory, setNewArtCategory] = useState('Company Announcements');
  const [newArtStatus, setNewArtStatus] = useState<'Draft' | 'Published'>('Published');
  const [newArtPress, setNewArtPress] = useState(false);

  // Media upload category state
  const [uploadCategory, setUploadCategory] = useState('Corporate Branding');

  // Roadmap form state
  const [rmTitle, setRmTitle] = useState('');
  const [rmDesc, setRmDesc] = useState('');
  const [rmQuarter, setRmQuarter] = useState('Phase 3 · Upcoming');
  const [rmStage, setRmStage] = useState<'Planned' | 'In Progress' | 'Research' | 'Completed'>('Planned');

  // Job listing form state
  const [jobTitle, setJobTitle] = useState('');
  const [jobCategory, setJobCategory] = useState('Engineering');
  const [jobLocation, setJobLocation] = useState('Remote');
  const [jobDesc, setJobDesc] = useState('');

  // Redirect form state
  const [redirFrom, setRedirFrom] = useState('');
  const [redirTo, setRedirTo] = useState('');

  // New Neon Auth team member RBAC authorization state (zero custom passwords)
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserName, setNewUserName] = useState('');
  const [newUserRole, setNewUserRole] = useState<AdminRole>('Editor');
  const [newUserNeonId, setNewUserNeonId] = useState('');

  useDocumentMeta({
    title: 'Enterprise Admin Panel — About Zunify',
    description: 'About Zunify enterprise administration console.',
  });

  const notify = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const jsonHeaders = useCallback(
    () => ({
      'Content-Type': 'application/json',
    }),
    []
  );

  const loadAdminData = useCallback(async () => {
    if (!authChecked) return;
    if (!adminUser) {
      navigate('/sign-in', { replace: true });
      return;
    }
    try {
      const res = await fetch('/api/admin/overview', {
        credentials: 'include',
      });
      if (res.status === 401 || res.status === 403 || res.status === 503) {
        setAdminUser(null);
        navigate('/sign-in', { replace: true });
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: OverviewPayload = await res.json();
      setPayload(data);
    } catch {
      notify('err', 'Failed to load administrative overview.');
    } finally {
      setLoading(false);
    }
  }, [adminUser, authChecked, navigate, setAdminUser]);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  const handleSignOut = async () => {
    await fetch('/api/auth/sign-out', {
      method: 'POST',
      credentials: 'include',
      headers: jsonHeaders(),
    }).catch(() => {});
    setAdminUser(null);
    navigate('/');
  };

  // --- Mutations ---

  const handleSaveProductEdit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingProduct) return;
    const form = new FormData(e.currentTarget);
    const body = {
      name: String(form.get('name') || editingProduct.name),
      tagline: String(form.get('tagline') || editingProduct.tagline),
      shortDescription: String(form.get('shortDescription') || editingProduct.shortDescription),
      overview: String(form.get('overview') || editingProduct.overview),
      categorySlug: String(form.get('categorySlug') || editingProduct.categorySlug),
      lifecycleStatus: String(form.get('lifecycleStatus') || editingProduct.lifecycleStatus),
      publishingStatus: String(form.get('publishingStatus') || editingProduct.publishingStatus),
      officialUrl: String(form.get('officialUrl') || '').trim() || null,
      expectedLaunchDate: String(form.get('expectedLaunchDate') || '').trim() || null,
      launchDateConfirmed: form.get('launchDateConfirmed') === 'on',
      featured: form.get('featured') === 'on',
      showInLauncher: form.get('showInLauncher') === 'on',
      statusNote: String(form.get('statusNote') || '').trim(),
    };

    const res = await fetch(`/api/admin/products/${editingProduct.id}`, {
      method: 'PATCH',
      credentials: 'include',
      headers: jsonHeaders(),
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) {
      notify('err', data.error || 'Could not update product.');
      return;
    }
    setEditingProduct(null);
    notify('ok', `Saved changes to ${data.product.name}.`);
    await Promise.all([loadAdminData(), refreshCatalog()]);
  };

  const handleCreateProduct = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const body = {
      name: String(form.get('name') || ''),
      tagline: String(form.get('tagline') || ''),
      shortDescription: String(form.get('shortDescription') || ''),
      overview: String(form.get('overview') || ''),
      categorySlug: String(form.get('categorySlug') || 'developer-utilities'),
      lifecycleStatus: String(form.get('lifecycleStatus') || 'Coming Soon'),
      publishingStatus: String(form.get('publishingStatus') || 'Published'),
      platforms: ['website', 'web-app'] as ProductPlatformSlug[],
      officialUrl: String(form.get('officialUrl') || '').trim() || null,
      featured: form.get('featured') === 'on',
      showInLauncher: true,
    };
    const res = await fetch('/api/admin/products', {
      method: 'POST',
      credentials: 'include',
      headers: jsonHeaders(),
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) {
      notify('err', data.error || 'Failed to create product.');
      return;
    }
    setCreatingProduct(false);
    notify('ok', `Added new product "${data.product.name}" to the ecosystem.`);
    await Promise.all([loadAdminData(), refreshCatalog()]);
  };

  const handleDeleteProduct = async (prod: Product) => {
    const res = await fetch(`/api/admin/products/${prod.id}`, {
      method: 'DELETE',
      credentials: 'include',
      headers: jsonHeaders(),
    });
    const data = await res.json();
    if (!res.ok) {
      notify('err', data.error || 'Cannot delete product.');
      return;
    }
    notify('ok', `Deleted ${prod.name}.`);
    await Promise.all([loadAdminData(), refreshCatalog()]);
  };

  const handleUpdateHomepageSections = async (sections: HomepageSectionConfig[]) => {
    const ordered = sections.map((s, idx) => ({ ...s, displayOrder: idx + 1 }));
    const res = await fetch('/api/admin/homepage', {
      method: 'PUT',
      credentials: 'include',
      headers: jsonHeaders(),
      body: JSON.stringify({ sections: ordered }),
    });
    if (res.ok) {
      notify('ok', 'Homepage layout updated.');
      await Promise.all([loadAdminData(), refreshCatalog()]);
    }
  };

  const handleSaveLeadership = async (profiles: LeadershipProfile[]) => {
    const res = await fetch('/api/admin/leadership', {
      method: 'PUT',
      credentials: 'include',
      headers: jsonHeaders(),
      body: JSON.stringify({ profiles }),
    });
    if (res.ok) {
      notify('ok', 'Leadership profiles saved.');
      await Promise.all([loadAdminData(), refreshCatalog()]);
    }
  };

  const handleCreateArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/articles', {
      method: 'POST',
      credentials: 'include',
      headers: jsonHeaders(),
      body: JSON.stringify({
        title: newArtTitle,
        excerpt: newArtExcerpt,
        contentHtml: newArtHtml,
        categoryName: newArtCategory,
        categorySlug: newArtCategory.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        publishingStatus: newArtStatus,
        isPressRelease: newArtPress,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify('err', data.error || 'Could not create article.');
      return;
    }
    setNewArtTitle('');
    setNewArtExcerpt('');
    setNewArtHtml('<p>Write your official announcement here.</p>');
    notify('ok', `Article "${data.article.title}" saved (${data.article.publishingStatus}).`);
    await Promise.all([loadAdminData(), refreshCatalog()]);
  };

  const handleToggleArticleStatus = async (article: Article) => {
    const nextStatus = article.publishingStatus === 'Published' ? 'Draft' : 'Published';
    const res = await fetch(`/api/admin/articles/${article.id}`, {
      method: 'PATCH',
      credentials: 'include',
      headers: jsonHeaders(),
      body: JSON.stringify({ publishingStatus: nextStatus }),
    });
    if (res.ok) {
      notify('ok', `Article marked as ${nextStatus}.`);
      await Promise.all([loadAdminData(), refreshCatalog()]);
    }
  };

  const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result !== 'string') return;
      const folder = uploadCategory.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const res = await fetch('/api/admin/media/upload', {
        method: 'POST',
        credentials: 'include',
        headers: jsonHeaders(),
        body: JSON.stringify({
          filename: file.name,
          mimeType: file.type || 'image/png',
          base64Content: reader.result,
          folder,
          category: uploadCategory,
          altText: file.name.replace(/\.[^.]+$/, ''),
          isPrivate: false,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify('err', data.error || 'Uploadthing upload failed.');
      } else {
        notify('ok', `Uploaded ${data.asset.filename} to Uploadthing.`);
        await loadAdminData();
      }
    };
    reader.readAsDataURL(file);
  };

  const handleReplaceMedia = async (asset: MediaAsset, file: File) => {
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result !== 'string') return;
      const res = await fetch(`/api/admin/media/${asset.id}/replace`, {
        method: 'PUT',
        credentials: 'include',
        headers: jsonHeaders(),
        body: JSON.stringify({
          filename: file.name,
          mimeType: file.type || 'image/png',
          base64Content: reader.result,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify('err', data.error || 'Media replacement failed.');
      } else {
        notify('ok', `Replaced ${asset.filename} on Uploadthing.`);
        await loadAdminData();
      }
    };
    reader.readAsDataURL(file);
  };

  const handleOpenPrivateAsset = async (asset: MediaAsset) => {
    const res = await fetch(`/api/admin/media/private/${asset.id}`, {
      credentials: 'include',
    });
    const data = await res.json();
    if (!res.ok || !data.signedUrl) {
      notify('err', data.error || 'Could not generate signed URL.');
      return;
    }
    const a = document.createElement('a');
    a.href = data.signedUrl;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.click();
  };

  const handleDeleteMedia = async (asset: MediaAsset) => {
    const res = await fetch(`/api/admin/media/${asset.id}`, {
      method: 'DELETE',
      credentials: 'include',
      headers: jsonHeaders(),
    });
    const data = await res.json();
    if (!res.ok) {
      notify('err', data.error || 'Cannot delete asset.');
      return;
    }
    notify('ok', `Removed ${asset.filename}.`);
    await loadAdminData();
  };

  const handleExportCsv = (filename: string, rows: Record<string, string>[]) => {
    if (rows.length === 0) return;
    const keys = Object.keys(rows[0]);
    const csv = [
      keys.join(','),
      ...rows.map((r) => keys.map((k) => `"${String(r[k] ?? '').replace(/"/g, '""')}"`).join(',')),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAddRoadmap = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/roadmap', {
      method: 'POST',
      credentials: 'include',
      headers: jsonHeaders(),
      body: JSON.stringify({
        title: rmTitle,
        description: rmDesc,
        categorySlug: 'developer-utilities',
        stage: rmStage,
        quarterLabel: rmQuarter,
        publishingStatus: 'Published',
      }),
    });
    if (res.ok) {
      setRmTitle('');
      setRmDesc('');
      notify('ok', 'Added roadmap milestone.');
      await Promise.all([loadAdminData(), refreshCatalog()]);
    }
  };

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/careers', {
      method: 'POST',
      credentials: 'include',
      headers: jsonHeaders(),
      body: JSON.stringify({
        title: jobTitle,
        category: jobCategory,
        employmentType: 'Full-time',
        location: jobLocation,
        isRemote: true,
        description: jobDesc,
        requirements: [],
        publishingStatus: 'Published',
      }),
    });
    if (res.ok) {
      setJobTitle('');
      setJobDesc('');
      notify('ok', 'Published job opening.');
      await loadAdminData();
    }
  };

  const handleSaveSettings = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!payload) return;
    const form = new FormData(e.currentTarget);
    const patch = {
      siteName: String(form.get('siteName') || payload.data.settings.siteName),
      primaryTagline: String(form.get('primaryTagline') || payload.data.settings.primaryTagline),
      secondaryTagline: String(form.get('secondaryTagline') || payload.data.settings.secondaryTagline),
      footerCredit: String(form.get('footerCredit') || payload.data.settings.footerCredit),
      defaultSeoTitle: String(form.get('defaultSeoTitle') || payload.data.settings.defaultSeoTitle),
      defaultSeoDescription: String(form.get('defaultSeoDescription') || payload.data.settings.defaultSeoDescription),
      robotsPolicy: String(form.get('robotsPolicy') || ''),
      googleSiteVerification: String(form.get('googleSiteVerification') || ''),
    };
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      credentials: 'include',
      headers: jsonHeaders(),
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      notify('ok', 'Site & SEO settings saved.');
      await Promise.all([loadAdminData(), refreshCatalog()]);
    }
  };

  const handleAddRedirect = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/redirects', {
      method: 'POST',
      credentials: 'include',
      headers: jsonHeaders(),
      body: JSON.stringify({ fromPath: redirFrom, toPath: redirTo, statusCode: 301 }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify('err', data.error || 'Could not add redirect.');
      return;
    }
    setRedirFrom('');
    setRedirTo('');
    notify('ok', 'Added 301 redirect rule.');
    await loadAdminData();
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/users', {
      method: 'POST',
      credentials: 'include',
      headers: jsonHeaders(),
      body: JSON.stringify({
        email: newUserEmail,
        displayName: newUserName,
        role: newUserRole,
        neonAuthUserId: newUserNeonId.trim() || null,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify('err', data.error || 'Could not authorize team user.');
      return;
    }
    setNewUserEmail('');
    setNewUserName('');
    setNewUserNeonId('');
    notify('ok', `Authorized ${data.user.role} role for Neon Auth account.`);
    await loadAdminData();
  };

  const filteredProducts = useMemo(() => {
    if (!payload) return [];
    const q = prodSearch.trim().toLowerCase();
    return payload.data.products.filter((p) =>
      q ? p.name.toLowerCase().includes(q) || p.slug.includes(q) || p.lifecycleStatus.toLowerCase().includes(q) : true
    );
  }, [payload, prodSearch]);

  if (loading || !payload || !adminUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F9FA] text-sm text-[#5F6368]">
        Loading About Zunify Administration Console...
      </div>
    );
  }

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'products', label: '01. Products (50+)', icon: <Layers className="w-4 h-4" /> },
    { id: 'website', label: '02. Website & CMS', icon: <Globe className="w-4 h-4" /> },
    { id: 'innovation', label: '03. Innovation', icon: <Lightbulb className="w-4 h-4" /> },
    { id: 'newsroom', label: '04. Newsroom', icon: <FileText className="w-4 h-4" /> },
    { id: 'media', label: '05. Media Library', icon: <ImageIcon className="w-4 h-4" /> },
    { id: 'audience', label: '06. Audience & Careers', icon: <Users className="w-4 h-4" /> },
    { id: 'seo', label: '07. SEO & Redirects', icon: <Activity className="w-4 h-4" /> },
    { id: 'system', label: '08. System & RBAC', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col lg:flex-row">
      {/* Left Admin Sidebar */}
      <aside className="w-full lg:w-[260px] bg-white border-b lg:border-b-0 lg:border-r border-[#DADCE0] shrink-0 flex flex-col">
        <div className="h-16 px-5 border-b border-[#DADCE0] flex items-center justify-between">
          <Link to="/" className="font-display text-base font-semibold text-[#202124]">
            About Zunify <span className="text-[#1A73E8]">Admin</span>
          </Link>
        </div>

        <nav aria-label="Admin groups" className="p-3 space-y-1 flex-1 overflow-x-auto lg:overflow-visible flex lg:flex-col gap-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                tab === item.id
                  ? 'bg-[#E8F0FE] text-[#1A73E8]'
                  : 'text-[#5F6368] hover:bg-[#F8F9FA] hover:text-[#202124]'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-[#DADCE0] hidden lg:block">
          <p className="text-xs font-semibold text-[#202124] truncate">{payload.user.displayName}</p>
          <p className="text-[11px] text-[#5F6368] truncate">
            {payload.user.role} · {payload.user.email}
          </p>
          <div className="mt-3 flex items-center justify-between">
            <Link to="/" className="text-xs text-[#1A73E8] hover:underline">
              Public site
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1 text-xs text-[#5F6368] hover:text-[#D93025]"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="h-16 bg-white border-b border-[#DADCE0] px-6 flex items-center justify-between gap-4">
          <div className="text-sm text-[#5F6368] truncate">
            Admin Console <span className="mx-1.5">/</span>{' '}
            <strong className="text-[#202124] font-medium">
              {navItems.find((n) => n.id === tab)?.label}
            </strong>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setTab('products');
                setCreatingProduct(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1A73E8] text-white text-xs font-medium hover:bg-[#1557B0] whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Product</span>
            </button>
          </div>
        </header>

        {toast && (
          <div
            role="status"
            className={`mx-6 mt-4 px-4 py-3 rounded-xl text-xs font-medium flex items-center justify-between ${
              toast.type === 'ok'
                ? 'bg-[#E6F4EA] text-[#137333] border border-[#34A853]/30'
                : 'bg-[#FCE8E6] text-[#C5221F] border border-[#EA4335]/30'
            }`}
          >
            <span>{toast.text}</span>
            <button type="button" onClick={() => setToast(null)} aria-label="Dismiss notification">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="p-6 space-y-6">
          {/* TAB: OVERVIEW */}
          {tab === 'overview' && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {[
                  { label: 'Total Products', val: payload.stats.totalProducts },
                  { label: 'Live Products', val: payload.stats.liveProducts },
                  { label: 'Upcoming Products', val: payload.stats.upcomingProducts },
                  { label: 'In Development', val: payload.stats.inDevelopmentProducts },
                  { label: 'Live Websites', val: payload.stats.liveWebsitesCount },
                  { label: 'Android Apps', val: payload.stats.androidAppsCount },
                  { label: 'Browser Extensions', val: payload.stats.browserExtensionsCount },
                  { label: 'Published Articles', val: payload.stats.publishedArticlesCount },
                  { label: 'Draft Articles', val: payload.stats.draftArticlesCount },
                  { label: 'Newsletter Subs', val: payload.stats.newsletterSubscribersCount },
                  { label: 'Product Subs', val: payload.stats.productSubscribersCount },
                  { label: 'Contact Messages', val: payload.stats.contactMessagesCount },
                  { label: 'Job Applications', val: payload.stats.jobApplicationsCount },
                  { label: 'Uploaded Media', val: payload.stats.mediaAssetsCount },
                  { label: 'Categories', val: payload.stats.categoriesCount },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="bg-white rounded-2xl border border-[#DADCE0] p-4"
                  >
                    <p className="text-[11px] text-[#5F6368]">{stat.label}</p>
                    <p className="mt-1 font-display text-2xl font-semibold text-[#202124] tabular-nums">
                      {stat.val}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 bg-white rounded-2xl border border-[#DADCE0] p-6">
                  <h2 className="font-display text-base font-semibold text-[#202124] mb-4">
                    Recent Administrative Activity
                  </h2>
                  <div className="divide-y divide-[#F1F3F4]">
                    {payload.recentActivity.slice(0, 10).map((log) => (
                      <div key={log.id} className="py-3 text-xs flex items-start justify-between gap-4">
                        <div>
                          <p className="font-medium text-[#202124]">{log.summary}</p>
                          <p className="text-[#5F6368] mt-0.5">
                            {log.actorEmail} · {log.action}
                          </p>
                        </div>
                        <span className="font-mono text-[11px] text-[#5F6368] whitespace-nowrap">
                          {new Date(log.createdAt).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5 bg-white rounded-2xl border border-[#DADCE0] p-6 space-y-4">
                  <h2 className="font-display text-base font-semibold text-[#202124]">
                    Infrastructure Health
                  </h2>
                  <div className="space-y-3 text-xs">
                    <div className="p-3.5 rounded-xl bg-[#F8F9FA] border border-[#DADCE0]">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#202124]">Database</span>
                        <span className="font-mono text-[#1A73E8]">{payload.health.database.status}</span>
                      </div>
                      <p className="mt-1 text-[#5F6368]">{payload.health.database.detail}</p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#F8F9FA] border border-[#DADCE0]">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#202124]">Neon Auth</span>
                        <span className="font-mono text-[#1A73E8]">{payload.health.auth.status}</span>
                      </div>
                      <p className="mt-1 text-[#5F6368]">
                        Admin email: {payload.health.auth.adminEmail}
                      </p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#F8F9FA] border border-[#DADCE0]">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#202124]">Uploadthing Storage</span>
                        <span className="font-mono text-[#1A73E8]">{payload.health.storage.status}</span>
                      </div>
                      <p className="mt-1 text-[#5F6368]">{payload.health.storage.detail}</p>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* TAB 01: PRODUCT MANAGEMENT */}
          {tab === 'products' && (
            <div className="bg-white rounded-2xl border border-[#DADCE0] overflow-hidden">
              <div className="p-4 border-b border-[#DADCE0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative max-w-sm w-full">
                  <Search className="w-4 h-4 text-[#5F6368] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={prodSearch}
                    onChange={(e) => setProdSearch(e.target.value)}
                    placeholder="Filter 50+ products by name or status..."
                    className="w-full pl-9 pr-3 py-2 text-xs border border-[#DADCE0] rounded-lg"
                  />
                </div>
                <p className="text-xs text-[#5F6368] tabular-nums">
                  {filteredProducts.length} products shown
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#DADCE0] bg-[#F8F9FA] text-[#5F6368]">
                      <th className="py-3 px-4 font-medium">Product</th>
                      <th className="py-3 px-4 font-medium">Category</th>
                      <th className="py-3 px-4 font-medium">Lifecycle</th>
                      <th className="py-3 px-4 font-medium">Publishing</th>
                      <th className="py-3 px-4 font-medium">Featured</th>
                      <th className="py-3 px-4 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F3F4]">
                    {filteredProducts.map((p) => (
                      <tr key={p.id} className="hover:bg-[#F8F9FA]">
                        <td className="py-2.5 px-4">
                          <div className="flex items-center gap-2.5">
                            <ProductIcon
                              iconKey={p.iconKey}
                              accentColor={p.accentColor}
                              secondaryColor={p.secondaryColor}
                              name={p.name}
                              size="sm"
                            />
                            <div>
                              <div className="font-medium text-[#202124]">{p.name}</div>
                              <div className="text-[11px] text-[#5F6368] font-mono">/{p.slug}</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 px-4 text-[#5F6368]">{p.categorySlug}</td>
                        <td className="py-2.5 px-4">
                          <span
                            className={`font-medium ${
                              p.lifecycleStatus === 'Live' ? 'text-[#188038]' : 'text-[#202124]'
                            }`}
                          >
                            {p.lifecycleStatus}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 text-[#5F6368]">{p.publishingStatus}</td>
                        <td className="py-2.5 px-4 text-[#5F6368]">{p.featured ? 'Yes' : 'No'}</td>
                        <td className="py-2.5 px-4 text-right whitespace-nowrap space-x-3">
                          <button
                            type="button"
                            onClick={() => setEditingProduct(p)}
                            className="text-[#1A73E8] font-medium hover:underline"
                          >
                            Edit / Lifecycle
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(p)}
                            aria-label={`Delete ${p.name}`}
                            className="text-[#5F6368] hover:text-[#D93025]"
                          >
                            <Trash2 className="w-3.5 h-3.5 inline" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 02: WEBSITE & CMS */}
          {tab === 'website' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-[#DADCE0] p-6">
                <h2 className="font-display text-base font-semibold text-[#202124] mb-1">
                  Homepage Section Builder
                </h2>
                <p className="text-xs text-[#5F6368] mb-4">
                  Enable, disable, or reorder public homepage sections directly in the database.
                </p>
                <div className="divide-y divide-[#F1F3F4] border-y border-[#F1F3F4]">
                  {payload.data.homepageSections.map((sec, idx) => (
                    <div key={sec.id} className="py-3 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-semibold text-[#202124]">{sec.title}</p>
                        <p className="text-[11px] text-[#5F6368]">Section key: {sec.key}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => {
                            const copy = [...payload.data.homepageSections];
                            [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
                            void handleUpdateHomepageSections(copy);
                          }}
                          aria-label={`Move ${sec.title} up`}
                          className="p-1.5 rounded border border-[#DADCE0] disabled:opacity-30"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === payload.data.homepageSections.length - 1}
                          onClick={() => {
                            const copy = [...payload.data.homepageSections];
                            [copy[idx + 1], copy[idx]] = [copy[idx], copy[idx + 1]];
                            void handleUpdateHomepageSections(copy);
                          }}
                          aria-label={`Move ${sec.title} down`}
                          className="p-1.5 rounded border border-[#DADCE0] disabled:opacity-30"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const copy = payload.data.homepageSections.map((s) =>
                              s.id === sec.id ? { ...s, enabled: !s.enabled } : s
                            );
                            void handleUpdateHomepageSections(copy);
                          }}
                          className={`px-3 py-1 rounded-full text-[11px] font-medium ${
                            sec.enabled
                              ? 'bg-[#E6F4EA] text-[#137333]'
                              : 'bg-[#F1F3F4] text-[#5F6368]'
                          }`}
                        >
                          {sec.enabled ? 'Visible' : 'Hidden'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-[#DADCE0] p-6">
                <h2 className="font-display text-base font-semibold text-[#202124] mb-4">
                  Leadership Profiles
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {payload.data.leadership.map((person) => (
                    <form
                      key={person.id}
                      onSubmit={(e) => {
                        e.preventDefault();
                        const form = new FormData(e.currentTarget);
                        const next = payload.data.leadership.map((l) =>
                          l.id === person.id
                            ? {
                                ...l,
                                officialTitle: String(form.get('officialTitle') || ''),
                                biography: String(form.get('biography') || ''),
                              }
                            : l
                        );
                        void handleSaveLeadership(next);
                      }}
                      className="p-4 rounded-xl border border-[#DADCE0] space-y-3"
                    >
                      <p className="font-display text-sm font-semibold text-[#202124]">{person.name}</p>
                      <div>
                        <label className="block text-[11px] text-[#5F6368] mb-1">Official Title</label>
                        <input
                          name="officialTitle"
                          defaultValue={person.officialTitle}
                          placeholder="Configure official title"
                          className="w-full px-3 py-2 text-xs border border-[#DADCE0] rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-[#5F6368] mb-1">Biography</label>
                        <textarea
                          name="biography"
                          rows={3}
                          defaultValue={person.biography}
                          placeholder="Enter verified corporate biography"
                          className="w-full px-3 py-2 text-xs border border-[#DADCE0] rounded-lg"
                        />
                      </div>
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-full bg-[#1A73E8] text-white text-xs font-medium"
                      >
                        Save profile
                      </button>
                    </form>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 03: INNOVATION & ROADMAP */}
          {tab === 'innovation' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={handleAddRoadmap}
                className="lg:col-span-5 bg-white rounded-2xl border border-[#DADCE0] p-6 space-y-4 h-fit"
              >
                <h2 className="font-display text-base font-semibold text-[#202124]">
                  Add Public Roadmap Milestone
                </h2>
                <div>
                  <label className="block text-xs text-[#5F6368] mb-1">Milestone Title</label>
                  <input
                    required
                    value={rmTitle}
                    onChange={(e) => setRmTitle(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#DADCE0] rounded-lg"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[#5F6368] mb-1">Phase Label</label>
                    <input
                      required
                      value={rmQuarter}
                      onChange={(e) => setRmQuarter(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-[#DADCE0] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#5F6368] mb-1">Stage</label>
                    <select
                      value={rmStage}
                      onChange={(e) => setRmStage(e.target.value as typeof rmStage)}
                      className="w-full px-3 py-2 text-xs border border-[#DADCE0] rounded-lg bg-white"
                    >
                      <option value="Planned">Planned</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Research">Research</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-[#5F6368] mb-1">Description</label>
                  <textarea
                    required
                    rows={3}
                    value={rmDesc}
                    onChange={(e) => setRmDesc(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#DADCE0] rounded-lg"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-full bg-[#1A73E8] text-white text-xs font-medium"
                >
                  Publish milestone
                </button>
              </form>

              <div className="lg:col-span-7 bg-white rounded-2xl border border-[#DADCE0] p-6">
                <h2 className="font-display text-base font-semibold text-[#202124] mb-4">
                  Active Roadmap Items ({payload.data.roadmap.length})
                </h2>
                <div className="divide-y divide-[#F1F3F4]">
                  {payload.data.roadmap.map((item) => (
                    <div key={item.id} className="py-3 flex items-start justify-between gap-4">
                      <div>
                        <p className="text-[11px] text-[#1A73E8]">
                          {item.quarterLabel} · {item.stage}
                        </p>
                        <p className="text-xs font-semibold text-[#202124] mt-0.5">{item.title}</p>
                        <p className="text-xs text-[#5F6368] mt-1">{item.description}</p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/admin/roadmap/${item.id}`, {
                            method: 'DELETE',
                            credentials: 'include',
                            headers: jsonHeaders(),
                          });
                          await Promise.all([loadAdminData(), refreshCatalog()]);
                        }}
                        aria-label={`Remove ${item.title}`}
                        className="text-[#5F6368] hover:text-[#D93025]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 04: NEWSROOM */}
          {tab === 'newsroom' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={handleCreateArticle}
                className="lg:col-span-5 bg-white rounded-2xl border border-[#DADCE0] p-6 space-y-4 h-fit"
              >
                <h2 className="font-display text-base font-semibold text-[#202124]">
                  Create Newsroom Article
                </h2>
                <div>
                  <label className="block text-xs text-[#5F6368] mb-1">Article Title</label>
                  <input
                    required
                    value={newArtTitle}
                    onChange={(e) => setNewArtTitle(e.target.value)}
                    placeholder="Official product launch announcement"
                    className="w-full px-3 py-2 text-xs border border-[#DADCE0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#5F6368] mb-1">Excerpt</label>
                  <textarea
                    required
                    rows={2}
                    value={newArtExcerpt}
                    onChange={(e) => setNewArtExcerpt(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#DADCE0] rounded-lg"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[#5F6368] mb-1">Category</label>
                    <select
                      value={newArtCategory}
                      onChange={(e) => setNewArtCategory(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-[#DADCE0] rounded-lg bg-white"
                    >
                      <option>Company Announcements</option>
                      <option>Product Announcements</option>
                      <option>Product Updates</option>
                      <option>Technology</option>
                      <option>Development Milestones</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-[#5F6368] mb-1">Status</label>
                    <select
                      value={newArtStatus}
                      onChange={(e) => setNewArtStatus(e.target.value as 'Draft' | 'Published')}
                      className="w-full px-3 py-2 text-xs border border-[#DADCE0] rounded-lg bg-white"
                    >
                      <option value="Published">Published</option>
                      <option value="Draft">Draft</option>
                    </select>
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs text-[#5F6368]">Rich Text Content (Sanitized HTML)</label>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => setNewArtHtml((h) => `${h}<h2>Section heading</h2>`)}
                        className="px-2 py-0.5 text-[11px] border border-[#DADCE0] rounded"
                      >
                        H2
                      </button>
                      <button
                        type="button"
                        onClick={() => setNewArtHtml((h) => `${h}<p><strong>Bold text</strong></p>`)}
                        className="px-2 py-0.5 text-[11px] border border-[#DADCE0] rounded"
                      >
                        Bold
                      </button>
                    </div>
                  </div>
                  <textarea
                    required
                    rows={5}
                    value={newArtHtml}
                    onChange={(e) => setNewArtHtml(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono border border-[#DADCE0] rounded-lg"
                  />
                </div>
                <label className="flex items-center gap-2 text-xs text-[#202124]">
                  <input
                    type="checkbox"
                    checked={newArtPress}
                    onChange={(e) => setNewArtPress(e.target.checked)}
                    className="accent-[#1A73E8]"
                  />
                  <span>Mark as Official Press Release</span>
                </label>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-full bg-[#1A73E8] text-white text-xs font-medium"
                >
                  Save article
                </button>
              </form>

              <div className="lg:col-span-7 bg-white rounded-2xl border border-[#DADCE0] p-6">
                <h2 className="font-display text-base font-semibold text-[#202124] mb-4">
                  All Newsroom Articles ({payload.data.articles.length})
                </h2>
                <div className="divide-y divide-[#F1F3F4]">
                  {payload.data.articles.map((art) => (
                    <div key={art.id} className="py-3.5 flex items-start justify-between gap-4">
                      <div>
                        <p className="text-[11px] text-[#5F6368]">
                          {art.categoryName} ·{' '}
                          <strong
                            className={
                              art.publishingStatus === 'Published'
                                ? 'text-[#188038]'
                                : 'text-[#5F6368]'
                            }
                          >
                            {art.publishingStatus}
                          </strong>
                        </p>
                        <p className="text-xs font-semibold text-[#202124] mt-0.5">{art.title}</p>
                        <p className="text-xs text-[#5F6368] mt-1 line-clamp-1">{art.excerpt}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleArticleStatus(art)}
                          className="px-3 py-1 rounded-full border border-[#DADCE0] text-[11px] font-medium text-[#1A73E8]"
                        >
                          {art.publishingStatus === 'Published' ? 'Unpublish' : 'Publish'}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch(`/api/admin/articles/${art.id}`, {
                              method: 'DELETE',
                              credentials: 'include',
                              headers: jsonHeaders(),
                            });
                            await Promise.all([loadAdminData(), refreshCatalog()]);
                          }}
                          aria-label={`Delete ${art.title}`}
                          className="text-[#5F6368] hover:text-[#D93025]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 05: MEDIA LIBRARY */}
          {tab === 'media' && (
            <div className="bg-white rounded-2xl border border-[#DADCE0] p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#F1F3F4]">
                <div>
                  <h2 className="font-display text-base font-semibold text-[#202124]">
                    Media Library &amp; Live Uploadthing Storage
                  </h2>
                  <p className="text-xs text-[#5F6368] mt-0.5">{payload.health.storage.detail}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <select
                    aria-label="Upload category"
                    value={uploadCategory}
                    onChange={(e) => setUploadCategory(e.target.value)}
                    className="px-3 py-2 text-xs border border-[#DADCE0] rounded-full bg-white text-[#202124]"
                  >
                    <option value="Corporate Branding">Corporate Logo</option>
                    <option value="Product Logos">Product Logo</option>
                    <option value="Product Screenshots">Product Screenshot</option>
                    <option value="Homepage Images">Homepage Image</option>
                    <option value="News Images">News Article Image</option>
                  </select>
                  <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1A73E8] text-white text-xs font-medium cursor-pointer hover:bg-[#1557B0] whitespace-nowrap">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload via Uploadthing</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml,application/pdf"
                      onChange={handleMediaUpload}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {payload.data.mediaAssets.map((asset) => (
                  <div
                    key={asset.id}
                    className="rounded-2xl border border-[#DADCE0] overflow-hidden flex flex-col"
                  >
                    <div className="aspect-[16/10] bg-[#F8F9FA] flex items-center justify-center overflow-hidden">
                      {asset.mimeType.startsWith('image/') && !asset.isPrivate ? (
                        <img
                          src={asset.url}
                          alt={asset.altText || asset.filename}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <FileText className="w-8 h-8 text-[#5F6368]" />
                      )}
                    </div>
                    <div className="p-3.5 text-xs space-y-1 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="font-medium text-[#202124] truncate">{asset.filename}</p>
                        <p className="text-[11px] text-[#5F6368]">
                          {asset.category} · {(asset.sizeBytes / 1024).toFixed(1)} KB
                          {asset.isPrivate ? ' · Private' : ''}
                        </p>
                        {asset.uploadthingKey && (
                          <p className="text-[10px] font-mono text-[#5F6368] truncate mt-0.5">
                            key: {asset.uploadthingKey}
                          </p>
                        )}
                      </div>
                      <div className="pt-2 flex items-center justify-between gap-2 text-[11px]">
                        <span className="text-[#5F6368]">
                          {asset.usedBy.length > 0 ? `Used (${asset.usedBy.length})` : 'Unused'}
                        </span>
                        <div className="flex items-center gap-2.5">
                          {asset.isPrivate && asset.uploadthingKey ? (
                            <button
                              type="button"
                              onClick={() => handleOpenPrivateAsset(asset)}
                              className="text-[#1A73E8] hover:underline"
                            >
                              Signed URL
                            </button>
                          ) : (
                            <label className="text-[#1A73E8] hover:underline cursor-pointer">
                              Replace
                              <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp,image/svg+xml,application/pdf"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) void handleReplaceMedia(asset, f);
                                }}
                                className="sr-only"
                              />
                            </label>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteMedia(asset)}
                            className="text-[#D93025] hover:underline"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 06: AUDIENCE & CAREERS */}
          {tab === 'audience' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl border border-[#DADCE0] p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display text-base font-semibold text-[#202124]">
                      Newsletter Subscribers ({payload.data.newsletterSubscribers.length})
                    </h2>
                    <button
                      type="button"
                      onClick={() =>
                        handleExportCsv(
                          'zunify-newsletter-subscribers.csv',
                          payload.data.newsletterSubscribers.map((s) => ({
                            email: s.email,
                            name: s.name,
                            status: s.status,
                            consentRecordedAt: s.consentRecordedAt,
                          }))
                        )
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#1A73E8] hover:underline"
                    >
                      <Download className="w-3.5 h-3.5" /> Export CSV
                    </button>
                  </div>
                  {payload.data.newsletterSubscribers.length === 0 ? (
                    <p className="text-xs text-[#5F6368]">No newsletter subscribers recorded yet.</p>
                  ) : (
                    <div className="divide-y divide-[#F1F3F4] text-xs">
                      {payload.data.newsletterSubscribers.map((s) => (
                        <div key={s.id} className="py-2.5 flex items-center justify-between">
                          <div>
                            <p className="font-medium text-[#202124]">{s.email}</p>
                            <p className="text-[11px] text-[#5F6368]">{s.name || 'No name'}</p>
                          </div>
                          <span className="text-[11px] text-[#188038]">{s.status}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-2xl border border-[#DADCE0] p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-display text-base font-semibold text-[#202124]">
                      Product Launch Subscribers ({payload.data.productSubscriptions.length})
                    </h2>
                    <button
                      type="button"
                      onClick={() =>
                        handleExportCsv(
                          'zunify-product-subscribers.csv',
                          payload.data.productSubscriptions.map((s) => ({
                            product: s.productName,
                            email: s.email,
                            status: s.status,
                            consentRecordedAt: s.consentRecordedAt,
                          }))
                        )
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#1A73E8] hover:underline"
                    >
                      <Download className="w-3.5 h-3.5" /> Export CSV
                    </button>
                  </div>
                  {payload.data.productSubscriptions.length === 0 ? (
                    <p className="text-xs text-[#5F6368]">No product launch registrations yet.</p>
                  ) : (
                    <div className="divide-y divide-[#F1F3F4] text-xs">
                      {payload.data.productSubscriptions.map((s) => (
                        <div key={s.id} className="py-2.5 flex items-center justify-between">
                          <div>
                            <p className="font-medium text-[#202124]">{s.email}</p>
                            <p className="text-[11px] text-[#5F6368]">{s.productName}</p>
                          </div>
                          <span className="text-[11px] text-[#1A73E8]">{s.status}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Contact Messages */}
              <div className="bg-white rounded-2xl border border-[#DADCE0] p-6">
                <h2 className="font-display text-base font-semibold text-[#202124] mb-4">
                  Contact Messages ({payload.data.contactMessages.length})
                </h2>
                {payload.data.contactMessages.length === 0 ? (
                  <p className="text-xs text-[#5F6368]">No contact inquiries submitted yet.</p>
                ) : (
                  <div className="divide-y divide-[#F1F3F4] text-xs">
                    {payload.data.contactMessages.map((msg) => (
                      <div key={msg.id} className="py-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div>
                          <p className="font-semibold text-[#202124]">
                            {msg.subject}{' '}
                            <span className="font-normal text-[#5F6368]">({msg.category})</span>
                          </p>
                          <p className="text-[#5F6368] mt-0.5">
                            From {msg.name} &lt;{msg.email}&gt;
                          </p>
                          <p className="text-[#3C4043] mt-1.5">{msg.message}</p>
                        </div>
                        <select
                          value={msg.status}
                          onChange={async (e) => {
                            await fetch(`/api/admin/messages/${msg.id}`, {
                              method: 'PATCH',
                              credentials: 'include',
                              headers: jsonHeaders(),
                              body: JSON.stringify({ status: e.target.value }),
                            });
                            await loadAdminData();
                          }}
                          className="px-2.5 py-1.5 text-xs border border-[#DADCE0] rounded-lg bg-white shrink-0"
                        >
                          <option value="New">New</option>
                          <option value="In Review">In Review</option>
                          <option value="Resolved">Resolved</option>
                          <option value="Archived">Archived</option>
                        </select>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Careers Manager */}
              <div className="bg-white rounded-2xl border border-[#DADCE0] p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
                <form onSubmit={handleCreateJob} className="lg:col-span-5 space-y-3">
                  <h2 className="font-display text-base font-semibold text-[#202124] flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-[#1A73E8]" /> Publish Genuine Career Opening
                  </h2>
                  <input
                    required
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder="Role title"
                    className="w-full px-3 py-2 text-xs border border-[#DADCE0] rounded-lg"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      required
                      value={jobCategory}
                      onChange={(e) => setJobCategory(e.target.value)}
                      placeholder="Department"
                      className="w-full px-3 py-2 text-xs border border-[#DADCE0] rounded-lg"
                    />
                    <input
                      required
                      value={jobLocation}
                      onChange={(e) => setJobLocation(e.target.value)}
                      placeholder="Location"
                      className="w-full px-3 py-2 text-xs border border-[#DADCE0] rounded-lg"
                    />
                  </div>
                  <textarea
                    required
                    rows={3}
                    value={jobDesc}
                    onChange={(e) => setJobDesc(e.target.value)}
                    placeholder="Detailed role description (min 20 chars)"
                    className="w-full px-3 py-2 text-xs border border-[#DADCE0] rounded-lg"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-full bg-[#1A73E8] text-white text-xs font-medium"
                  >
                    Publish role
                  </button>
                </form>

                <div className="lg:col-span-7">
                  <h3 className="font-display text-sm font-semibold text-[#202124] mb-3">
                    Published Roles ({payload.data.jobListings.length}) &amp; Applications (
                    {payload.data.jobApplications.length})
                  </h3>
                  {payload.data.jobListings.length === 0 ? (
                    <p className="text-xs text-[#5F6368]">No active career openings published.</p>
                  ) : (
                    <ul className="space-y-2 text-xs">
                      {payload.data.jobListings.map((j) => (
                        <li key={j.id} className="p-3 rounded-xl bg-[#F8F9FA] border border-[#DADCE0]">
                          <strong>{j.title}</strong> · {j.category} · {j.location}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 07: SEO & REDIRECTS */}
          {tab === 'seo' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={handleSaveSettings}
                className="lg:col-span-7 bg-white rounded-2xl border border-[#DADCE0] p-6 space-y-4"
              >
                <h2 className="font-display text-base font-semibold text-[#202124]">
                  Global SEO &amp; Crawl Configuration
                </h2>
                <div>
                  <label className="block text-xs text-[#5F6368] mb-1">Default SEO Title</label>
                  <input
                    name="defaultSeoTitle"
                    defaultValue={payload.data.settings.defaultSeoTitle}
                    className="w-full px-3 py-2 text-xs border border-[#DADCE0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#5F6368] mb-1">Default Meta Description</label>
                  <textarea
                    name="defaultSeoDescription"
                    rows={2}
                    defaultValue={payload.data.settings.defaultSeoDescription}
                    className="w-full px-3 py-2 text-xs border border-[#DADCE0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#5F6368] mb-1">
                    Google Search Console Verification Code (GOOGLE_SITE_VERIFICATION)
                  </label>
                  <input
                    name="googleSiteVerification"
                    defaultValue={payload.data.settings.googleSiteVerification}
                    placeholder="Leave blank if unverified"
                    className="w-full px-3 py-2 text-xs font-mono border border-[#DADCE0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#5F6368] mb-1">Custom Robots.txt Override</label>
                  <textarea
                    name="robotsPolicy"
                    rows={4}
                    defaultValue={payload.data.settings.robotsPolicy}
                    placeholder="Leave blank to use default secure robots.txt"
                    className="w-full px-3 py-2 text-xs font-mono border border-[#DADCE0] rounded-lg"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-full bg-[#1A73E8] text-white text-xs font-medium"
                >
                  Save SEO settings
                </button>
              </form>

              <div className="lg:col-span-5 space-y-6">
                <div className="bg-white rounded-2xl border border-[#DADCE0] p-6 space-y-3 text-xs">
                  <h2 className="font-display text-base font-semibold text-[#202124]">
                    Live Crawl Endpoints
                  </h2>
                  <div className="flex flex-col gap-2">
                    <a href="/sitemap.xml" target="_blank" rel="noreferrer" className="text-[#1A73E8] hover:underline">
                      /sitemap.xml (Dynamic XML Sitemap) &rarr;
                    </a>
                    <a href="/robots.txt" target="_blank" rel="noreferrer" className="text-[#1A73E8] hover:underline">
                      /robots.txt (Crawl Directives) &rarr;
                    </a>
                    <a href="/feed.xml" target="_blank" rel="noreferrer" className="text-[#1A73E8] hover:underline">
                      /feed.xml (Newsroom RSS 2.0) &rarr;
                    </a>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-[#DADCE0] p-6 space-y-4">
                  <h2 className="font-display text-base font-semibold text-[#202124]">
                    301 Redirect Manager
                  </h2>
                  <form onSubmit={handleAddRedirect} className="space-y-2">
                    <input
                      required
                      value={redirFrom}
                      onChange={(e) => setRedirFrom(e.target.value)}
                      placeholder="/old-path"
                      className="w-full px-3 py-2 text-xs font-mono border border-[#DADCE0] rounded-lg"
                    />
                    <input
                      required
                      value={redirTo}
                      onChange={(e) => setRedirTo(e.target.value)}
                      placeholder="/products"
                      className="w-full px-3 py-2 text-xs font-mono border border-[#DADCE0] rounded-lg"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-full bg-[#202124] text-white text-xs font-medium"
                    >
                      Add 301 redirect
                    </button>
                  </form>
                  <ul className="divide-y divide-[#F1F3F4] text-xs font-mono">
                    {payload.data.redirects.map((r) => (
                      <li key={r.id} className="py-2 flex items-center justify-between">
                        <span>
                          {r.fromPath} &rarr; {r.toPath}
                        </span>
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch(`/api/admin/redirects/${r.id}`, {
                              method: 'DELETE',
                              credentials: 'include',
                              headers: jsonHeaders(),
                            });
                            await loadAdminData();
                          }}
                          className="text-[#D93025]"
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* TAB 08: SYSTEM & RBAC */}
          {tab === 'system' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <form
                  onSubmit={handleSaveSettings}
                  className="lg:col-span-6 bg-white rounded-2xl border border-[#DADCE0] p-6 space-y-3"
                >
                  <h2 className="font-display text-base font-semibold text-[#202124]">
                    General &amp; Branding Settings
                  </h2>
                  <div>
                    <label className="block text-xs text-[#5F6368] mb-1">Website Name</label>
                    <input
                      name="siteName"
                      defaultValue={payload.data.settings.siteName}
                      className="w-full px-3 py-2 text-xs border border-[#DADCE0] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#5F6368] mb-1">Primary Tagline</label>
                    <input
                      name="primaryTagline"
                      defaultValue={payload.data.settings.primaryTagline}
                      className="w-full px-3 py-2 text-xs border border-[#DADCE0] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#5F6368] mb-1">Secondary Tagline</label>
                    <input
                      name="secondaryTagline"
                      defaultValue={payload.data.settings.secondaryTagline}
                      className="w-full px-3 py-2 text-xs border border-[#DADCE0] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#5F6368] mb-1">Corporate Footer Credit</label>
                    <input
                      name="footerCredit"
                      defaultValue={payload.data.settings.footerCredit}
                      className="w-full px-3 py-2 text-xs border border-[#DADCE0] rounded-lg"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-full bg-[#1A73E8] text-white text-xs font-medium"
                  >
                    Save branding settings
                  </button>
                </form>

                <div className="lg:col-span-6 bg-white rounded-2xl border border-[#DADCE0] p-6 space-y-4">
                  <h2 className="font-display text-base font-semibold text-[#202124] flex items-center gap-2">
                    <Shield className="w-4 h-4 text-[#1A73E8]" /> Users &amp; Roles (RBAC)
                  </h2>
                  <ul className="divide-y divide-[#F1F3F4] text-xs">
                    {payload.data.users.map((u) => (
                      <li key={u.id} className="py-2.5 flex items-center justify-between">
                        <div>
                          <p className="font-medium text-[#202124]">{u.displayName}</p>
                          <p className="text-[11px] text-[#5F6368]">{u.email}</p>
                        </div>
                        <span className="font-mono text-[11px] text-[#1A73E8]">{u.role}</span>
                      </li>
                    ))}
                  </ul>

                  <form onSubmit={handleCreateUser} className="pt-4 border-t border-[#F1F3F4] space-y-2.5">
                    <p className="text-xs font-semibold text-[#202124]">
                      Authorize Neon Auth Team Member
                    </p>
                    <p className="text-[11px] text-[#5F6368]">
                      Passwords are managed strictly by Neon Auth. Pre-authorize a verified team
                      email and role here; their Neon Auth User ID binds automatically on first
                      sign-in (or paste it directly).
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        required
                        type="email"
                        value={newUserEmail}
                        onChange={(e) => setNewUserEmail(e.target.value)}
                        placeholder="team@zunify.site"
                        className="px-3 py-2 text-xs border border-[#DADCE0] rounded-lg"
                      />
                      <input
                        required
                        value={newUserName}
                        onChange={(e) => setNewUserName(e.target.value)}
                        placeholder="Full name"
                        className="px-3 py-2 text-xs border border-[#DADCE0] rounded-lg"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={newUserRole}
                        onChange={(e) => setNewUserRole(e.target.value as AdminRole)}
                        className="px-3 py-2 text-xs border border-[#DADCE0] rounded-lg bg-white"
                      >
                        <option>Admin</option>
                        <option>Product Manager</option>
                        <option>Editor</option>
                        <option>Media Manager</option>
                        <option>Viewer</option>
                      </select>
                      <input
                        value={newUserNeonId}
                        onChange={(e) => setNewUserNeonId(e.target.value)}
                        placeholder="Optional Neon Auth User ID"
                        className="px-3 py-2 text-xs font-mono border border-[#DADCE0] rounded-lg"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-full bg-[#202124] text-white text-xs font-medium"
                    >
                      Authorize team role
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* EDIT PRODUCT & LIFECYCLE MODAL */}
      {editingProduct && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={`Edit ${editingProduct.name}`}
        >
          <div className="bg-white rounded-3xl border border-[#DADCE0] max-w-2xl w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-lg font-semibold text-[#202124]">
                Edit Product &amp; Lifecycle: {editingProduct.name}
              </h2>
              <button type="button" onClick={() => setEditingProduct(null)} aria-label="Close modal">
                <X className="w-5 h-5 text-[#5F6368]" />
              </button>
            </div>

            <form onSubmit={handleSaveProductEdit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-[#202124] mb-1">Product Name</label>
                  <input
                    name="name"
                    required
                    defaultValue={editingProduct.name}
                    className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#202124] mb-1">Category</label>
                  <select
                    name="categorySlug"
                    defaultValue={editingProduct.categorySlug}
                    className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg bg-white"
                  >
                    {payload.data.categories.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-[#202124] mb-1">Lifecycle Status</label>
                  <select
                    name="lifecycleStatus"
                    defaultValue={editingProduct.lifecycleStatus}
                    className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg bg-white"
                  >
                    {PRODUCT_LIFECYCLE_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-[#202124] mb-1">Publishing Status</label>
                  <select
                    name="publishingStatus"
                    defaultValue={editingProduct.publishingStatus}
                    className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg bg-white"
                  >
                    {PUBLISHING_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium text-[#202124] mb-1">
                  Verified Official Product URL (Required before setting status to Live)
                </label>
                <input
                  name="officialUrl"
                  type="url"
                  defaultValue={editingProduct.officialUrl ?? ''}
                  placeholder="https://product.zunify.site"
                  className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg font-mono"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-[#202124] mb-1">
                    Expected Launch Date (YYYY-MM-DD)
                  </label>
                  <input
                    name="expectedLaunchDate"
                    type="date"
                    defaultValue={editingProduct.expectedLaunchDate ?? ''}
                    className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="flex items-center gap-2 text-[#202124]">
                    <input
                      name="launchDateConfirmed"
                      type="checkbox"
                      defaultChecked={editingProduct.launchDateConfirmed}
                      className="accent-[#1A73E8]"
                    />
                    <span>Approved public launch date (enables countdown)</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block font-medium text-[#202124] mb-1">Tagline</label>
                <input
                  name="tagline"
                  defaultValue={editingProduct.tagline}
                  className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg"
                />
              </div>

              <div>
                <label className="block font-medium text-[#202124] mb-1">Short Description</label>
                <textarea
                  name="shortDescription"
                  rows={2}
                  defaultValue={editingProduct.shortDescription}
                  className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg"
                />
              </div>

              <div>
                <label className="block font-medium text-[#202124] mb-1">Detailed Overview</label>
                <textarea
                  name="overview"
                  rows={3}
                  defaultValue={editingProduct.overview}
                  className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg"
                />
              </div>

              <div className="flex flex-wrap gap-6">
                <label className="flex items-center gap-2 text-[#202124]">
                  <input
                    name="featured"
                    type="checkbox"
                    defaultChecked={editingProduct.featured}
                    className="accent-[#1A73E8]"
                  />
                  <span>Featured on homepage</span>
                </label>
                <label className="flex items-center gap-2 text-[#202124]">
                  <input
                    name="showInLauncher"
                    type="checkbox"
                    defaultChecked={editingProduct.showInLauncher}
                    className="accent-[#1A73E8]"
                  />
                  <span>Visible in Products Launcher</span>
                </label>
              </div>

              <div>
                <label className="block font-medium text-[#202124] mb-1">Lifecycle Audit Note</label>
                <input
                  name="statusNote"
                  placeholder="Optional reason for status or metadata change"
                  className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg"
                />
              </div>

              {editingProduct.statusHistory.length > 0 && (
                <div className="pt-3 border-t border-[#F1F3F4]">
                  <p className="font-semibold text-[#5F6368] mb-2">Lifecycle History</p>
                  <ul className="space-y-1 text-[11px] text-[#5F6368]">
                    {editingProduct.statusHistory.slice(0, 4).map((h) => (
                      <li key={h.id}>
                        {h.fromStatus} &rarr; <strong>{h.toStatus}</strong> by {h.changedBy} ({h.note})
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-4 py-2 text-[#5F6368]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-[#1A73E8] text-white font-medium hover:bg-[#1557B0]"
                >
                  Save changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE NEW PRODUCT MODAL */}
      {creatingProduct && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Add new product"
        >
          <div className="bg-white rounded-3xl border border-[#DADCE0] max-w-xl w-full p-6 sm:p-8">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-lg font-semibold text-[#202124]">
                Add New Ecosystem Product
              </h2>
              <button type="button" onClick={() => setCreatingProduct(false)} aria-label="Close modal">
                <X className="w-5 h-5 text-[#5F6368]" />
              </button>
            </div>
            <form onSubmit={handleCreateProduct} className="space-y-4 text-xs">
              <div>
                <label className="block font-medium text-[#202124] mb-1">Product Name</label>
                <input
                  name="name"
                  required
                  placeholder="ZunifyNotes"
                  className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#202124] mb-1">Category</label>
                  <select
                    name="categorySlug"
                    className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg bg-white"
                  >
                    {payload.data.categories.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-[#202124] mb-1">Initial Lifecycle</label>
                  <select
                    name="lifecycleStatus"
                    defaultValue="Coming Soon"
                    className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg bg-white"
                  >
                    {PRODUCT_LIFECYCLE_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-medium text-[#202124] mb-1">Tagline</label>
                <input
                  name="tagline"
                  required
                  placeholder="Concise one-line value proposition"
                  className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-medium text-[#202124] mb-1">Short Description</label>
                <textarea
                  name="shortDescription"
                  required
                  rows={2}
                  className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-medium text-[#202124] mb-1">Detailed Overview</label>
                <textarea
                  name="overview"
                  required
                  rows={3}
                  className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-medium text-[#202124] mb-1">
                  Official URL (Optional unless Live)
                </label>
                <input
                  name="officialUrl"
                  type="url"
                  placeholder="https://"
                  className="w-full px-3 py-2 border border-[#DADCE0] rounded-lg"
                />
              </div>
              <div className="pt-3 flex justify-end gap-3">
                <button type="button" onClick={() => setCreatingProduct(false)} className="px-4 py-2 text-[#5F6368]">
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-[#1A73E8] text-white font-medium"
                >
                  Create product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
