import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  Article,
  CommitmentItem,
  EcosystemStats,
  FooterColumnConfig,
  HomepageSectionConfig,
  InnovationItem,
  LeadershipProfile,
  NavItemConfig,
  Product,
  ProductCategory,
  ProductPlatform,
  RoadmapItem,
  SiteSettings,
} from '../shared/types';
import { createInitialSeedData } from '../shared/seedData';
import { computeEcosystemStats } from '../lib/domain';

export interface AdminSessionUser {
  id: string;
  neonAuthUserId: string;
  email: string;
  displayName: string;
  role: string;
  authProvider: 'neon-auth';
}

interface BootstrapState {
  loading: boolean;
  error: string | null;
  settings: SiteSettings;
  categories: ProductCategory[];
  platforms: ProductPlatform[];
  homepageSections: HomepageSectionConfig[];
  navigationItems: NavItemConfig[];
  footerColumns: FooterColumnConfig[];
  products: Product[];
  articles: Article[];
  commitments: CommitmentItem[];
  innovation: InnovationItem[];
  roadmap: RoadmapItem[];
  leadership: LeadershipProfile[];
  stats: EcosystemStats;
  adminUser: AdminSessionUser | null;
  authChecked: boolean;
  setAdminUser: (user: AdminSessionUser | null) => void;
  refreshAdminSession: () => Promise<AdminSessionUser | null>;
  refreshCatalog: () => Promise<void>;
}

const seed = createInitialSeedData();
const initialStats = computeEcosystemStats({
  products: seed.products,
  categories: seed.categories,
  platforms: seed.platforms,
  articles: seed.articles,
  newsletterSubscribers: [],
  productSubscriptions: [],
  contactMessages: [],
  jobListings: [],
  jobApplications: [],
  mediaAssets: seed.mediaAssets,
});

const ZunifyContext = createContext<BootstrapState | null>(null);

export const ZunifyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [settings, setSettings] = useState<SiteSettings>(seed.settings);
  const [categories, setCategories] = useState<ProductCategory[]>(seed.categories);
  const [platforms, setPlatforms] = useState<ProductPlatform[]>(seed.platforms);
  const [homepageSections, setHomepageSections] = useState<HomepageSectionConfig[]>(
    seed.homepageSections
  );
  const [navigationItems, setNavigationItems] = useState<NavItemConfig[]>(seed.navigationItems);
  const [footerColumns, setFooterColumns] = useState<FooterColumnConfig[]>(seed.footerColumns);
  const [products, setProducts] = useState<Product[]>(seed.products);
  const [articles, setArticles] = useState<Article[]>(seed.articles);
  const [commitments, setCommitments] = useState<CommitmentItem[]>(seed.commitments);
  const [innovation, setInnovation] = useState<InnovationItem[]>(seed.innovation);
  const [roadmap, setRoadmap] = useState<RoadmapItem[]>(seed.roadmap);
  const [leadership, setLeadership] = useState<LeadershipProfile[]>(seed.leadership);
  const [stats, setStats] = useState<EcosystemStats>(initialStats);

  // Official Neon Auth session state resolved exclusively via server-side HttpOnly cookies
  const [adminUser, setAdminUser] = useState<AdminSessionUser | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  const refreshAdminSession = useCallback(async (): Promise<AdminSessionUser | null> => {
    try {
      const res = await fetch('/api/auth/session', { credentials: 'include' });
      if (!res.ok) {
        setAdminUser(null);
        return null;
      }
      const data = await res.json();
      const user: AdminSessionUser | null = data.authenticated && data.user ? data.user : null;
      setAdminUser(user);
      return user;
    } catch {
      setAdminUser(null);
      return null;
    } finally {
      setAuthChecked(true);
    }
  }, []);

  const refreshCatalog = useCallback(async () => {
    try {
      const res = await fetch('/api/bootstrap', { credentials: 'include' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setSettings(data.settings);
      setCategories(data.categories);
      setPlatforms(data.platforms);
      setHomepageSections(data.homepageSections);
      setNavigationItems(data.navigationItems);
      setFooterColumns(data.footerColumns);
      setProducts(data.products);
      setArticles(data.articles);
      setCommitments(data.commitments);
      setInnovation(data.innovation);
      setRoadmap(data.roadmap);
      setLeadership(data.leadership);
      setStats(data.stats);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load catalog.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshCatalog();
    void refreshAdminSession();
  }, [refreshCatalog, refreshAdminSession]);

  return (
    <ZunifyContext.Provider
      value={{
        loading,
        error,
        settings,
        categories,
        platforms,
        homepageSections,
        navigationItems,
        footerColumns,
        products,
        articles,
        commitments,
        innovation,
        roadmap,
        leadership,
        stats,
        adminUser,
        authChecked,
        setAdminUser,
        refreshAdminSession,
        refreshCatalog,
      }}
    >
      {children}
    </ZunifyContext.Provider>
  );
};

export function useZunify(): BootstrapState {
  const ctx = useContext(ZunifyContext);
  if (!ctx) {
    throw new Error('useZunify must be used inside ZunifyProvider');
  }
  return ctx;
}
