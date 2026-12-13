export type ProductLifecycleStatus =
  | 'Planned'
  | 'Research'
  | 'In Development'
  | 'Alpha'
  | 'Beta'
  | 'Coming Soon'
  | 'Live'
  | 'Maintenance'
  | 'Discontinued'
  | 'Archived';

export type PublishingStatus =
  | 'Draft'
  | 'Pending Review'
  | 'Scheduled'
  | 'Published'
  | 'Private'
  | 'Archived';

export type ProductPlatformSlug =
  | 'website'
  | 'web-app'
  | 'android'
  | 'ios'
  | 'chrome-extension'
  | 'firefox-extension'
  | 'edge-extension'
  | 'desktop'
  | 'pwa';

export type AdminRole =
  | 'Super Admin'
  | 'Admin'
  | 'Product Manager'
  | 'Editor'
  | 'Media Manager'
  | 'Viewer';

export type AdminPermission =
  | 'products:read'
  | 'products:write'
  | 'products:publish'
  | 'products:delete'
  | 'website:read'
  | 'website:write'
  | 'innovation:read'
  | 'innovation:write'
  | 'news:read'
  | 'news:write'
  | 'news:publish'
  | 'media:read'
  | 'media:write'
  | 'media:delete'
  | 'audience:read'
  | 'audience:write'
  | 'seo:read'
  | 'seo:write'
  | 'system:read'
  | 'system:write'
  | 'users:manage';

export const PRODUCT_LIFECYCLE_STATUSES: ProductLifecycleStatus[] = [
  'Planned',
  'Research',
  'In Development',
  'Alpha',
  'Beta',
  'Coming Soon',
  'Live',
  'Maintenance',
  'Discontinued',
  'Archived',
];

export const PUBLISHING_STATUSES: PublishingStatus[] = [
  'Draft',
  'Pending Review',
  'Scheduled',
  'Published',
  'Private',
  'Archived',
];

export interface ProductCategory {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  description: string;
  accentColor: string;
  displayOrder: number;
}

export interface ProductPlatform {
  id: string;
  slug: ProductPlatformSlug;
  name: string;
  routePath: string;
  description: string;
  displayOrder: number;
}

export interface ProductFeatureItem {
  id: string;
  title: string;
  description: string;
  isAvailable: boolean;
}

export interface ProductFAQItem {
  id: string;
  question: string;
  answer: string;
}

export interface ProductReleaseItem {
  id: string;
  version: string;
  title: string;
  notes: string;
  releasedAt: string;
}

export interface ProductDownloadItem {
  id: string;
  platform: ProductPlatformSlug;
  label: string;
  url: string;
  version?: string;
  checksum?: string;
}

export interface ProductStatusHistoryItem {
  id: string;
  fromStatus: ProductLifecycleStatus;
  toStatus: ProductLifecycleStatus;
  changedBy: string;
  note: string;
  changedAt: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  shortDescription: string;
  overview: string;
  categorySlug: string;
  lifecycleStatus: ProductLifecycleStatus;
  publishingStatus: PublishingStatus;
  platforms: ProductPlatformSlug[];
  featured: boolean;
  showInLauncher: boolean;
  launcherOrder: number;
  displayOrder: number;
  accentColor: string;
  secondaryColor: string;
  iconKey: string;
  officialUrl: string | null;
  expectedLaunchDate: string | null;
  launchDateConfirmed: boolean;
  systemRequirements: string;
  intendedAudience: string[];
  benefits: string[];
  features: ProductFeatureItem[];
  faqs: ProductFAQItem[];
  releases: ProductReleaseItem[];
  downloads: ProductDownloadItem[];
  screenshots: string[];
  promoVideoUrl: string | null;
  relatedSlugs: string[];
  statusHistory: ProductStatusHistoryItem[];
  seoTitle: string;
  seoDescription: string;
  createdAt: string;
  updatedAt: string;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  contentHtml: string;
  featuredImage: string;
  authorName: string;
  authorRole: string;
  categorySlug: string;
  categoryName: string;
  tags: string[];
  readingTimeMinutes: number;
  publishingStatus: PublishingStatus;
  isPressRelease: boolean;
  relatedProductSlugs: string[];
  seoTitle: string;
  seoDescription: string;
  publishedAt: string | null;
  updatedAt: string;
}

export interface InnovationItem {
  id: string;
  slug: string;
  section: 'labs' | 'research' | 'experiments';
  title: string;
  summary: string;
  details: string;
  stage: 'Exploring' | 'Prototyping' | 'Active Research' | 'Completed';
  publishingStatus: PublishingStatus;
  relatedProductSlugs: string[];
  updatedAt: string;
}

export interface RoadmapItem {
  id: string;
  title: string;
  description: string;
  categorySlug: string;
  stage: 'Planned' | 'In Progress' | 'Research' | 'Completed';
  quarterLabel: string;
  productSlug: string | null;
  publishingStatus: PublishingStatus;
  displayOrder: number;
}

export interface LeadershipProfile {
  id: string;
  name: string;
  officialTitle: string;
  biography: string;
  responsibilities: string[];
  photoUrl: string | null;
  socialLinks: { label: string; url: string }[];
  displayOrder: number;
  isPublished: boolean;
}

export interface CommitmentItem {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  bodyParagraphs: string[];
  principles: { title: string; description: string }[];
  displayOrder: number;
}

export interface HomepageSectionConfig {
  id: string;
  key: string;
  title: string;
  subtitle: string;
  enabled: boolean;
  displayOrder: number;
}

export interface NavItemConfig {
  id: string;
  label: string;
  href: string;
  group: 'main' | 'about' | 'products' | 'innovation' | 'commitments';
  description?: string;
  displayOrder: number;
  enabled: boolean;
}

export interface FooterColumnConfig {
  id: string;
  title: string;
  displayOrder: number;
  links: { label: string; href: string }[];
}

export interface StaticPage {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  section: 'company' | 'legal' | 'support' | 'brand';
  contentParagraphs: string[];
  requiresOwnerReview: boolean;
  seoTitle: string;
  seoDescription: string;
  updatedAt: string;
}

export interface MediaAsset {
  id: string;
  filename: string;
  url: string;
  uploadthingKey: string | null;
  mimeType: string;
  sizeBytes: number;
  folder: string;
  category: string;
  altText: string;
  isPrivate: boolean;
  storageProvider: 'uploadthing' | 'bundled';
  usedBy: string[];
  uploadedBy: string;
  createdAt: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  name: string;
  status: 'active' | 'unsubscribed';
  consentRecordedAt: string;
  unsubscribeToken: string;
  source: string;
}

export interface ProductSubscription {
  id: string;
  productSlug: string;
  productName: string;
  email: string;
  subscriptionType: 'launch' | 'updates';
  status: 'active' | 'unsubscribed';
  consentRecordedAt: string;
  unsubscribeToken: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  category:
    | 'General Enquiries'
    | 'Product Support'
    | 'Business Partnerships'
    | 'Media Enquiries'
    | 'Career Enquiries'
    | 'Feedback'
    | 'Report a Problem';
  subject: string;
  message: string;
  status: 'New' | 'In Review' | 'Resolved' | 'Archived';
  internalNotes: string;
  createdAt: string;
}

export interface JobListing {
  id: string;
  slug: string;
  title: string;
  category: string;
  employmentType: 'Full-time' | 'Part-time' | 'Contract' | 'Internship';
  location: string;
  isRemote: boolean;
  description: string;
  requirements: string[];
  publishingStatus: PublishingStatus;
  createdAt: string;
}

export interface JobApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  applicantName: string;
  applicantEmail: string;
  portfolioUrl: string;
  coverNote: string;
  resumeAssetId: string | null;
  resumeFilename: string | null;
  status: 'Received' | 'Reviewing' | 'Shortlisted' | 'Closed';
  createdAt: string;
}

export interface RedirectRule {
  id: string;
  fromPath: string;
  toPath: string;
  statusCode: 301 | 302;
  enabled: boolean;
}

export interface SiteSettings {
  siteName: string;
  companyName: string;
  productionDomain: string;
  officialEmail: string;
  primaryTagline: string;
  secondaryTagline: string;
  heroHeadline: string;
  heroDescription: string;
  footerCredit: string;
  logoUrl: string;
  socialLinks: { platform: string; url: string }[];
  robotsPolicy: string;
  googleSiteVerification: string;
  defaultSeoTitle: string;
  defaultSeoDescription: string;
}

export interface AdminUserProfile {
  id: string;
  neonAuthUserId: string | null;
  email: string;
  displayName: string;
  role: AdminRole;
  active: boolean;
  authProvider: 'neon-auth';
  createdAt: string;
  lastLoginAt: string | null;
}

export interface AuditLogEntry {
  id: string;
  actorEmail: string;
  actorRole: AdminRole;
  action: string;
  resourceType: string;
  resourceId: string;
  summary: string;
  createdAt: string;
}

export interface EcosystemStats {
  totalProducts: number;
  liveProducts: number;
  upcomingProducts: number;
  inDevelopmentProducts: number;
  categoriesCount: number;
  supportedPlatformsCount: number;
  publishedArticlesCount: number;
  draftArticlesCount: number;
  newsletterSubscribersCount: number;
  productSubscribersCount: number;
  contactMessagesCount: number;
  jobListingsCount: number;
  jobApplicationsCount: number;
  mediaAssetsCount: number;
  liveWebsitesCount: number;
  androidAppsCount: number;
  browserExtensionsCount: number;
}

export interface SearchResultItem {
  id: string;
  type: 'product' | 'category' | 'article' | 'innovation' | 'commitment' | 'page';
  title: string;
  description: string;
  href: string;
  meta: string;
  score: number;
}
