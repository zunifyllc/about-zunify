import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Mail, MapPin, Upload } from 'lucide-react';
import { useZunify } from '../context/ZunifyContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import type { JobListing, StaticPage } from '../shared/types';
import { EDITORIAL_IMAGES } from '../shared/seedData';

const COMPANY_SUBNAV = [
  { label: 'About Zunify', href: '/about' },
  { label: 'Our Story', href: '/about/our-story' },
  { label: 'Mission & Vision', href: '/about/mission' },
  { label: 'Leadership', href: '/about/leadership' },
  { label: 'Our Technology', href: '/about/technology' },
  { label: 'Careers', href: '/about/careers' },
  { label: 'Contact', href: '/about/contact' },
];

const CompanySubNav: React.FC<{ activeHref: string }> = ({ activeHref }) => (
  <nav aria-label="Company sections" className="flex flex-wrap gap-2 pb-6 border-b border-[#DADCE0] mb-10">
    {COMPANY_SUBNAV.map((item) => (
      <Link
        key={item.href}
        to={item.href}
        className={`px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
          item.href === activeHref
            ? 'bg-[#202124] text-white'
            : 'bg-[#F8F9FA] text-[#5F6368] hover:text-[#202124]'
        }`}
      >
        {item.label}
      </Link>
    ))}
  </nav>
);

export const CompanyEditorialPage: React.FC<{
  slug: 'about' | 'our-story' | 'mission' | 'technology';
  canonicalPath: string;
}> = ({ slug, canonicalPath }) => {
  const [page, setPage] = useState<StaticPage | null>(null);
  const { stats } = useZunify();

  useEffect(() => {
    fetch(`/api/pages/${slug}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.page) setPage(d.page);
      })
      .catch(() => {});
  }, [slug]);

  useDocumentMeta({
    title: page?.seoTitle || 'About Zunify — Zunify LLC',
    description: page?.seoDescription || 'Learn more about Zunify LLC and our 50-product digital ecosystem.',
    canonicalPath,
  });

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <CompanySubNav activeHref={canonicalPath} />

      <div className="max-w-3xl">
        <p className="text-sm font-medium text-[#1A73E8] mb-3">Zunify LLC</p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#202124]">
          {page?.title ?? 'About Zunify'}
        </h1>
        {page?.subtitle && (
          <p className="mt-4 text-xl text-[#5F6368] leading-relaxed">{page.subtitle}</p>
        )}
      </div>

      {slug === 'about' && (
        <div className="mt-10 rounded-3xl overflow-hidden border border-[#DADCE0] aspect-[16/8]">
          <img
            src={EDITORIAL_IMAGES.news}
            alt="Sunlit modern architectural glass courtyard pavilion"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
      )}

      {slug === 'mission' && (
        <section className="mt-10 max-w-4xl rounded-3xl border border-[#DADCE0] bg-white/75 p-7 sm:p-10 shadow-sm backdrop-blur-xl">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#202124]">
            Building technology for everyone.
          </h2>
          <p className="mt-5 text-lg sm:text-xl leading-relaxed text-[#5F6368]">
            <span>Our </span><span className="font-semibold text-[#4285F4]">mission</span><span> is to organize the world's </span><span className="font-semibold text-[#EA4335]">information</span><span> and make it </span><span className="font-semibold text-[#34A853]">universally accessible</span><span> and </span><span className="font-semibold text-[#F9AB00]">useful</span><span>.</span>
          </p>
        </section>
      )}

      {slug === 'mission' && (
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-8 rounded-3xl bg-[#F8F9FA] border border-[#DADCE0]">
            <p className="text-xs font-semibold text-[#1A73E8] mb-2">Our Mission</p>
            <h2 className="font-display text-2xl font-semibold text-[#202124] leading-snug">
              To make powerful digital technology accessible, useful, and simple for everyone.
            </h2>
          </div>
          <div className="p-8 rounded-3xl bg-[#F8F9FA] border border-[#DADCE0]">
            <p className="text-xs font-semibold text-[#188038] mb-2">Our Vision</p>
            <h2 className="font-display text-2xl font-semibold text-[#202124] leading-snug">
              To build a connected ecosystem of innovative digital products that empower individuals,
              creators, developers, and businesses worldwide.
            </h2>
          </div>
        </div>
      )}

      <div className="mt-10 max-w-3xl space-y-5 text-base sm:text-lg text-[#3C4043] leading-relaxed">
        {(page?.contentParagraphs ?? []).map((p, idx) => (
          <p key={idx}>{p}</p>
        ))}
      </div>

      {slug === 'about' && (
        <div className="mt-14 pt-10 border-t border-[#DADCE0] grid grid-cols-2 sm:grid-cols-4 gap-6">
          <div>
            <div className="font-display text-3xl font-semibold text-[#202124] tabular-nums">
              {stats.totalProducts}
            </div>
            <div className="mt-1 text-sm text-[#5F6368]">Planned &amp; live products</div>
          </div>
          <div>
            <div className="font-display text-3xl font-semibold text-[#202124] tabular-nums">
              {stats.categoriesCount}
            </div>
            <div className="mt-1 text-sm text-[#5F6368]">Core product categories</div>
          </div>
          <div>
            <div className="font-display text-3xl font-semibold text-[#202124] tabular-nums">
              {stats.supportedPlatformsCount}
            </div>
            <div className="mt-1 text-sm text-[#5F6368]">Target platforms</div>
          </div>
          <div>
            <div className="font-display text-3xl font-semibold text-[#202124] tabular-nums">
              {stats.publishedArticlesCount}
            </div>
            <div className="mt-1 text-sm text-[#5F6368]">Newsroom publications</div>
          </div>
        </div>
      )}
    </div>
  );
};

export const LeadershipPage: React.FC = () => {
  const { leadership } = useZunify();

  useDocumentMeta({
    title: 'Leadership — About Zunify',
    description: 'Leadership profiles for Zunify LLC and the About Zunify platform.',
    canonicalPath: '/about/leadership',
  });

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <CompanySubNav activeHref="/about/leadership" />

      <div className="max-w-3xl">
        <p className="text-sm font-medium text-[#1A73E8] mb-3">Company Information</p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#202124]">
          Leadership
        </h1>
        <p className="mt-4 text-lg text-[#5F6368] leading-relaxed">
          Official leadership profiles for Zunify LLC. Official titles, biographies, photographs,
          and responsibilities are managed directly through the About Zunify Administration Panel.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
        {leadership.map((person) => (
          <article
            key={person.id}
            className="rounded-3xl border border-[#DADCE0] bg-white p-8 flex flex-col gap-5"
          >
            <div className="flex items-center gap-5">
              {person.photoUrl ? (
                <img
                  src={person.photoUrl}
                  alt={person.name}
                  className="w-20 h-20 rounded-2xl object-cover border border-[#DADCE0]"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div
                  className="w-20 h-20 rounded-2xl bg-[#F8F9FA] border border-[#DADCE0] flex items-center justify-center font-display text-2xl font-semibold text-[#5F6368]"
                  aria-hidden="true"
                >
                  {person.name
                    .split(' ')
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join('')}
                </div>
              )}
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#202124]">
                  {person.name}
                </h2>
                <p className="mt-1 text-sm text-[#5F6368]">
                  {person.officialTitle || 'Official title configurable in Admin Panel'}
                </p>
              </div>
            </div>

            {person.biography ? (
              <p className="text-sm text-[#3C4043] leading-relaxed">{person.biography}</p>
            ) : (
              <p className="text-sm text-[#5F6368] leading-relaxed">
                Profile details pending official publication by Zunify LLC administrators.
              </p>
            )}

            {person.responsibilities.length > 0 && (
              <ul className="space-y-1.5 text-sm text-[#5F6368] border-t border-[#F1F3F4] pt-4">
                {person.responsibilities.map((r, i) => (
                  <li key={i}>• {r}</li>
                ))}
              </ul>
            )}

            {person.socialLinks.length > 0 && (
              <div className="flex flex-wrap gap-3 pt-2">
                {person.socialLinks.map((s) => (
                  <a
                    key={s.url}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-medium text-[#1A73E8] hover:underline"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
};

export const CareersPage: React.FC = () => {
  const [jobs, setJobs] = useState<JobListing[]>([]);
  const [loading, setLoading] = useState(true);

  useDocumentMeta({
    title: 'Careers — About Zunify',
    description: 'Explore published career opportunities at Zunify LLC.',
    canonicalPath: '/about/careers',
  });

  useEffect(() => {
    fetch('/api/careers')
      .then((r) => r.json())
      .then((d) => setJobs(d.jobs ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <CompanySubNav activeHref="/about/careers" />

      <div className="max-w-3xl">
        <p className="text-sm font-medium text-[#1A73E8] mb-3">Careers at Zunify</p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#202124]">
          Build accessible technology with us.
        </h1>
        <p className="mt-4 text-lg text-[#5F6368] leading-relaxed">
          We publish only genuine, actively hiring positions. All job openings and private resume
          submissions are managed through our official recruitment system.
        </p>
      </div>

      <div className="mt-12">
        {loading ? (
          <p className="text-sm text-[#5F6368]">Checking published career openings...</p>
        ) : jobs.length === 0 ? (
          <div className="rounded-3xl border border-[#DADCE0] bg-[#F8F9FA] p-10 sm:p-12">
            <h2 className="font-display text-2xl font-semibold text-[#202124]">
              No open roles are currently published
            </h2>
            <p className="mt-3 text-base text-[#5F6368] max-w-2xl leading-relaxed">
              Zunify LLC does not list fictional vacancies. When new engineering, product design, or
              operations positions open, they will be posted directly here with online application
              forms. You may also share a general career enquiry via our Contact page.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/about/contact"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1A73E8] text-white text-sm font-medium hover:bg-[#1557B0]"
              >
                <span>Send a career enquiry</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/about/mission"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#DADCE0] bg-white text-sm font-medium text-[#202124] hover:bg-[#F1F3F4]"
              >
                <span>Read our mission</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-[#DADCE0] border-y border-[#DADCE0]">
            {jobs.map((job) => (
              <Link
                key={job.id}
                to={`/about/careers/${job.slug}`}
                className="group py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#F8F9FA]/60 px-2 -mx-2 rounded-xl"
              >
                <div>
                  <div className="text-xs text-[#5F6368] flex flex-wrap items-center gap-2">
                    <span>{job.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{job.employmentType}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {job.location} {job.isRemote ? '(Remote)' : ''}
                    </span>
                  </div>
                  <h2 className="mt-1 font-display text-xl font-semibold text-[#202124] group-hover:text-[#1A73E8]">
                    {job.title}
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1 text-sm font-medium text-[#1A73E8] whitespace-nowrap">
                  View role <ArrowRight className="w-4 h-4" />
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const CareerDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [job, setJob] = useState<JobListing | null>(null);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [resumeFile, setResumeFile] = useState<{ name: string; type: string; base64: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!slug) return;
    fetch(`/api/careers/${encodeURIComponent(slug)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setJob(d?.job ?? null))
      .finally(() => setLoading(false));
  }, [slug]);

  useDocumentMeta({
    title: job ? `${job.title} — Careers at Zunify` : 'Career Opening — About Zunify',
    description: job?.description.slice(0, 150) || 'Apply for published opportunities at Zunify LLC.',
    canonicalPath: `/about/careers/${slug ?? ''}`,
    jsonLd: job
      ? {
          '@context': 'https://schema.org',
          '@type': 'JobPosting',
          title: job.title,
          description: job.description,
          employmentType: job.employmentType,
          datePosted: job.createdAt,
          hiringOrganization: {
            '@type': 'Organization',
            name: 'Zunify LLC',
            sameAs: 'https://about.zunify.site',
          },
        }
      : null,
  });

  const handleResumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setResumeFile({ name: file.name, type: file.type || 'application/pdf', base64: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!slug) return;
    const res = await fetch(`/api/careers/${encodeURIComponent(slug)}/apply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        applicantName: name,
        applicantEmail: email,
        portfolioUrl,
        coverNote,
        resumeFilename: resumeFile?.name,
        resumeMimeType: resumeFile?.type,
        resumeBase64: resumeFile?.base64,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Could not submit application.');
    } else {
      setSubmitted(true);
    }
  };

  if (loading) {
    return (
      <div className="max-w-[900px] mx-auto px-4 py-16 text-sm text-[#5F6368]">
        Loading role details...
      </div>
    );
  }

  if (!job) {
    return (
      <div className="max-w-[900px] mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#202124]">Opening not found</h1>
        <p className="mt-2 text-sm text-[#5F6368]">This position may have closed or been archived.</p>
        <Link to="/about/careers" className="mt-6 inline-block text-sm font-medium text-[#1A73E8] hover:underline">
          Back to Careers
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <Link to="/about/careers" className="text-sm text-[#1A73E8] hover:underline">
        &larr; All career openings
      </Link>
      <div className="mt-6">
        <p className="text-xs text-[#5F6368]">
          {job.category} · {job.employmentType} · {job.location} {job.isRemote ? '(Remote)' : ''}
        </p>
        <h1 className="mt-2 font-display text-4xl font-semibold text-[#202124]">{job.title}</h1>
        <p className="mt-5 text-base text-[#3C4043] leading-relaxed whitespace-pre-line">
          {job.description}
        </p>

        {job.requirements.length > 0 && (
          <div className="mt-8">
            <h2 className="font-display text-xl font-semibold text-[#202124]">Requirements</h2>
            <ul className="mt-3 space-y-2 text-sm text-[#3C4043] list-disc pl-5">
              {job.requirements.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="mt-12 pt-10 border-t border-[#DADCE0]">
        <h2 className="font-display text-2xl font-semibold text-[#202124]">Apply for this role</h2>
        {submitted ? (
          <div className="mt-6 p-6 rounded-2xl bg-[#E6F4EA] text-[#137333] flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5" />
            <p className="text-sm font-medium">
              Your application and private resume have been received securely.
            </p>
          </div>
        ) : (
          <form onSubmit={handleApply} className="mt-6 space-y-5 max-w-xl">
            <div>
              <label htmlFor="app-name" className="block text-sm font-medium text-[#202124] mb-1.5">
                Full name
              </label>
              <input
                id="app-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 text-sm border border-[#DADCE0] rounded-xl"
              />
            </div>
            <div>
              <label htmlFor="app-email" className="block text-sm font-medium text-[#202124] mb-1.5">
                Email address
              </label>
              <input
                id="app-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 text-sm border border-[#DADCE0] rounded-xl"
              />
            </div>
            <div>
              <label htmlFor="app-portfolio" className="block text-sm font-medium text-[#202124] mb-1.5">
                Portfolio or GitHub URL (optional)
              </label>
              <input
                id="app-portfolio"
                type="url"
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                placeholder="https://"
                className="w-full px-4 py-2.5 text-sm border border-[#DADCE0] rounded-xl"
              />
            </div>
            <div>
              <label htmlFor="app-resume" className="block text-sm font-medium text-[#202124] mb-1.5">
                Private resume upload (PDF or DOCX, max 5 MB)
              </label>
              <label className="flex items-center gap-3 px-4 py-3 border border-dashed border-[#DADCE0] rounded-xl cursor-pointer hover:bg-[#F8F9FA]">
                <Upload className="w-4 h-4 text-[#5F6368]" />
                <span className="text-sm text-[#5F6368]">
                  {resumeFile ? resumeFile.name : 'Choose PDF or DOCX file'}
                </span>
                <input
                  id="app-resume"
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleResumeChange}
                  className="sr-only"
                />
              </label>
            </div>
            <div>
              <label htmlFor="app-note" className="block text-sm font-medium text-[#202124] mb-1.5">
                Cover note
              </label>
              <textarea
                id="app-note"
                required
                rows={4}
                value={coverNote}
                onChange={(e) => setCoverNote(e.target.value)}
                className="w-full px-4 py-2.5 text-sm border border-[#DADCE0] rounded-xl"
              />
            </div>
            {error && <p className="text-sm text-[#D93025]">{error}</p>}
            <button
              type="submit"
              className="px-7 py-3 rounded-full bg-[#1A73E8] text-white text-sm font-medium hover:bg-[#1557B0]"
            >
              Submit application
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

const CONTACT_CATEGORIES = [
  'General Enquiries',
  'Product Support',
  'Business Partnerships',
  'Media Enquiries',
  'Career Enquiries',
  'Feedback',
  'Report a Problem',
] as const;

export const ContactPage: React.FC = () => {
  const { settings } = useZunify();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState<(typeof CONTACT_CATEGORIES)[number]>('General Enquiries');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useDocumentMeta({
    title: 'Contact Us — About Zunify',
    description: 'Reach Zunify LLC for general enquiries, product support, partnerships, media, careers, or feedback.',
    canonicalPath: '/about/contact',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, category, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not submit inquiry.');
      } else {
        setSuccessMsg(data.message);
        setName('');
        setEmail('');
        setSubject('');
        setMessage('');
      }
    } catch {
      setError('Network error while sending message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <CompanySubNav activeHref="/about/contact" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5">
          <p className="text-sm font-medium text-[#1A73E8] mb-3">Contact Zunify LLC</p>
          <h1 className="font-display text-4xl font-semibold tracking-tight text-[#202124]">
            Get in touch.
          </h1>
          <p className="mt-4 text-base text-[#5F6368] leading-relaxed">
            Whether you have a question about our 50-product ecosystem, want to report an issue, or
            have a media or partnership inquiry, our team reviews every message submitted here.
          </p>

          <div className="mt-8 p-6 rounded-3xl bg-[#F8F9FA] border border-[#DADCE0] space-y-4">
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-[#1A73E8] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-[#5F6368]">Official email</p>
                <a
                  href={`mailto:${settings.officialEmail}`}
                  className="text-sm font-medium text-[#202124] hover:text-[#1A73E8]"
                >
                  {settings.officialEmail}
                </a>
              </div>
            </div>
            <p className="text-xs text-[#5F6368] leading-relaxed pt-3 border-t border-[#DADCE0]">
              Submissions are stored securely in our database solely to review and respond to your
              request. Read our{' '}
              <Link to="/privacy" className="text-[#1A73E8] hover:underline">
                Privacy Policy
              </Link>
              .
            </p>
          </div>
        </div>

        <div className="lg:col-span-7">
          {successMsg ? (
            <div className="p-8 rounded-3xl bg-[#E6F4EA] border border-[#34A853]/30 text-[#137333] space-y-4">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-6 h-6 shrink-0" />
                <h2 className="font-display text-xl font-semibold">Message received</h2>
              </div>
              <p className="text-sm leading-relaxed">{successMsg}</p>
              <button
                type="button"
                onClick={() => setSuccessMsg(null)}
                className="px-5 py-2.5 rounded-full bg-white text-[#137333] text-sm font-medium border border-[#34A853]/30"
              >
                Send another inquiry
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="p-7 sm:p-9 rounded-3xl border border-[#DADCE0] bg-white space-y-5"
              noValidate
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="contact-name" className="block text-sm font-medium text-[#202124] mb-1.5">
                    Full name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-4 py-2.5 text-sm border border-[#DADCE0] rounded-xl focus:border-[#1A73E8] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-sm font-medium text-[#202124] mb-1.5">
                    Email address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-2.5 text-sm border border-[#DADCE0] rounded-xl focus:border-[#1A73E8] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-category" className="block text-sm font-medium text-[#202124] mb-1.5">
                  Enquiry category
                </label>
                <select
                  id="contact-category"
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as (typeof CONTACT_CATEGORIES)[number])
                  }
                  className="w-full px-4 py-2.5 text-sm border border-[#DADCE0] rounded-xl bg-white focus:border-[#1A73E8] focus:outline-none"
                >
                  {CONTACT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-sm font-medium text-[#202124] mb-1.5">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Brief summary of your inquiry"
                  className="w-full px-4 py-2.5 text-sm border border-[#DADCE0] rounded-xl focus:border-[#1A73E8] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-sm font-medium text-[#202124] mb-1.5">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share details so we can help effectively..."
                  className="w-full px-4 py-2.5 text-sm border border-[#DADCE0] rounded-xl focus:border-[#1A73E8] focus:outline-none"
                />
              </div>

              {error && (
                <p role="alert" className="text-sm text-[#D93025] bg-[#FCE8E6] px-4 py-2.5 rounded-xl">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="px-7 py-3 rounded-full bg-[#1A73E8] text-white text-sm font-medium hover:bg-[#1557B0] disabled:opacity-60 transition-colors"
              >
                {submitting ? 'Sending...' : 'Send message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
