import React, { createContext, useContext, useEffect, useState } from 'react';
import { Link, useLocation, useParams, useSearchParams } from 'react-router';
import { PortableText, type PortableTextComponents, type PortableTextBlockComponent } from '@portabletext/react';
import { z } from 'zod';
import { BLOG_PAGE_SIZE, blogImageSchema, blogListSchema, blogPostSchema, getBlogSections, getBlogReadingMinutes, safeBlogLink, type BlogPost, type BlogSummary } from '../../shared/blogSchema';
import { Button } from './primitives';
import { Icon } from './Icon';
import { Brand } from './Brand';

const formatDate = (value: string) => new Intl.DateTimeFormat('en-MY', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Singapore',
}).format(new Date(value));

function useBlogResource<T>(endpoint: string, schema: z.ZodType<T>) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setData(null); setError(''); setNotFound(false);
    const load = async () => {
      try {
        const response = await fetch(endpoint, { signal: controller.signal });
        if (response.status === 404) { setNotFound(true); return; }
        if (!response.ok) throw new Error('Unavailable');
        const result = schema.parse(await response.json());
        if (!controller.signal.aborted) setData(result);
      } catch {
        if (!controller.signal.aborted) setError('We couldn’t load these updates. Please try again in a moment.');
      } finally { if (!controller.signal.aborted) setLoading(false); }
    };
    void load();
    return () => controller.abort();
  }, [endpoint, schema, attempt]);
  return { data, loading, error, notFound, retry: () => setAttempt(value => value + 1) };
}

function useBlogMetadata(title: string, description: string, post?: BlogSummary, noIndex = false) {
  const { pathname, search } = useLocation();
  const image = post?.coverImage?.url;
  const publishedAt = post?.publishedAt;
  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${title} | FoundryOps`;
    const canonicalUrl = new URL(pathname + search, window.location.origin).href;
    const updates: [string, string, string | undefined][] = [
      ['name', 'description', description], ['property', 'og:title', `${title} | FoundryOps`],
      ['property', 'og:description', description], ['property', 'og:url', canonicalUrl],
      ['property', 'og:type', publishedAt ? 'article' : 'website'],
      ['property', 'og:image', image], ['property', 'article:published_time', publishedAt],
      ['name', 'robots', noIndex ? 'noindex' : undefined],
    ];
    const restore = updates.map(([attribute, key, content]) => {
      const existing = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
      const element = existing ?? document.createElement('meta');
      const previous = element.getAttribute('content');
      if (content === undefined) {
        existing?.remove();
        return () => { if (existing) document.head.append(existing); };
      }
      element.setAttribute(attribute, key); element.content = content;
      if (!existing) document.head.append(element);
      return () => { if (existing) element.setAttribute('content', previous ?? ''); else element.remove(); };
    });
    const canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]') ?? document.createElement('link');
    const previousCanonical = canonical.getAttribute('href');
    canonical.rel = 'canonical'; canonical.href = canonicalUrl;
    document.head.append(canonical);
    return () => {
      document.title = previousTitle; restore.forEach(reset => reset());
      if (previousCanonical) canonical.href = previousCanonical; else canonical.remove();
    };
  }, [title, description, image, publishedAt, noIndex, pathname, search]);
}

const SectionsContext = createContext<ReturnType<typeof getBlogSections>>([]);
const BlogHeading: PortableTextBlockComponent = ({ value, children }) => {
  const sections = useContext(SectionsContext);
  const id = sections.find(section => section.key === value._key)?.id;
  return value.style === 'h3' ? <h3 id={id}>{children}</h3> : <h2 id={id}>{children}</h2>;
};
const bodyComponents: PortableTextComponents = {
  block: { h2: BlogHeading, h3: BlogHeading },
  types: {
    image: ({ value }) => {
      const image = blogImageSchema.safeParse(value);
      if (!image.success) return null;
      return <figure><img src={image.data.url} alt={image.data.alt} loading="lazy" />{image.data.caption && <figcaption>{image.data.caption}</figcaption>}</figure>;
    },
  },
  marks: {
    link: ({ value, children }) => {
      const href = typeof value?.href === 'string' ? safeBlogLink(value.href) : undefined;
      return href ? <a href={href}>{children}</a> : <>{children}</>;
    },
  },
};

const PostMeta: React.FC<{ post: BlogSummary }> = ({ post }) => (
  <time className="fo-blog-meta" dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
);

const BlogState: React.FC<{ loading?: boolean; error?: string; retry?: () => void; notFound?: boolean }> = ({ loading, error, retry, notFound }) => (
  <div className="fo-blog-state" role={error ? 'alert' : 'status'}>
    <Icon name={loading ? 'clock' : 'file-text'} size={32} />
    <h2>{loading ? 'Loading updates…' : notFound ? 'Article not found.' : error ? 'Please try again.' : 'A new chapter is on its way.'}</h2>
    {!loading && <p>{error || (notFound ? 'This article may have moved or is no longer published.' : 'Our latest thinking, project notes, and company updates will appear here.')}</p>}
    {error && <Button variant="outline" onClick={retry}>Try again</Button>}
    {notFound && <Button variant="outline" to="/blog" iconStart="arrow-left">Back to Blog</Button>}
  </div>
);

export const BlogPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawPage = Number(searchParams.get('page') ?? 1);
  const page = Number.isSafeInteger(rawPage) && rawPage > 0 && rawPage <= 834 ? rawPage : 1;
  const { data, loading, error, retry } = useBlogResource(`/api/blog?offset=${(page - 1) * BLOG_PAGE_SIZE}`, blogListSchema);
  useBlogMetadata('Blog', 'Project updates and notes from the team.');
  return (
    <main className="am-page fo-blog fo-blog--index" id="main-content">
      <div className="fo-journal-wrap">
        <header className="fo-journal-masthead">
          <h1>Blog</h1>
          <p>Project updates and notes from the team.</p>
        </header>
      <section className="fo-blog-list" aria-labelledby="blog-heading">
        <div className="fo-journal-section-head"><h2 id="blog-heading">{page === 1 ? 'Latest stories' : 'From the archive'}</h2></div>
        {loading || error || !data?.posts.length ? <BlogState loading={loading} error={error} retry={retry} /> : (
          <div className="fo-blog-stories">{data.posts.map(post => <article key={post.id} className="fo-blog-story">
            <Link className={`fo-blog-story__link ${post.coverImage ? 'has-cover' : ''}`} to={`/blog/${post.slug}`}>
              <div className="fo-blog-story__body"><PostMeta post={post} /><h3>{post.title}</h3><p>{post.excerpt}</p><div className="fo-blog-story__end"><span>By {post.author}</span><span>Read story <Icon name="arrow-right" size={14} /></span></div></div>
              {post.coverImage && <img className="fo-blog-story__cover" src={post.coverImage.url} alt={post.coverImage.alt} loading="lazy" />}
            </Link>
          </article>)}</div>
        )}
        {(page > 1 || data?.hasMore) && !loading && !error && <nav className="fo-blog-pagination" aria-label="Blog pages">
          <Button variant="outline" disabled={page === 1} onClick={() => { setSearchParams(page === 2 ? {} : { page: String(page - 1) }); window.scrollTo(0, 0); }} iconStart="arrow-left">Newer posts</Button>
          <span>Page {page}</span>
          <Button variant="outline" disabled={!data?.hasMore} onClick={() => { setSearchParams({ page: String(page + 1) }); window.scrollTo(0, 0); }} iconEnd="arrow-right">Older posts</Button>
        </nav>}
      </section></div>
    </main>
  );
};

const AuthorIdentity: React.FC<{ author: string; closing?: boolean }> = ({ author, closing }) => (
  <div className="fo-blog-author">
    <span className="fo-blog-avatar"><Brand markOnly inverse /></span>
    <div>{closing && <span className="fo-blog-author__label">Written by</span>}<span className="fo-blog-author__name">{closing ? author : `By ${author}`}</span><span className="fo-blog-author__bio">Building software for modern businesses.</span></div>
  </div>
);

const ShareArticle: React.FC<{ title: string; compact?: boolean }> = ({ title, compact }) => {
  const [status, setStatus] = useState('');
  const [fallbackUrl, setFallbackUrl] = useState('');
  const share = async () => {
    const url = window.location.origin + window.location.pathname;
    setStatus(''); setFallbackUrl('');
    try {
      if (!compact && navigator.share) { await navigator.share({ title, url }); return; }
      await navigator.clipboard.writeText(url);
      setStatus('Link copied');
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return;
      setFallbackUrl(url); setStatus('Copy the link below');
    }
  };
  return <div className={`fo-blog-share ${compact ? 'fo-blog-share--compact' : ''}`}>
    <button type="button" onClick={() => void share()} aria-label={compact ? 'Copy article link' : 'Share article'}><Icon name={compact ? 'link' : 'share'} size={16} />{!compact && 'Share'}</button>
    {compact && <a href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(window.location.origin + window.location.pathname)}`} aria-label="Share article by email"><Icon name="mail" size={16} /></a>}
    <span role="status" className="fo-blog-share__status">{status}</span>
    {fallbackUrl && <input aria-label="Article link to copy" readOnly value={fallbackUrl} onFocus={event => event.currentTarget.select()} />}
  </div>;
};

const ArticleContents: React.FC<{ sections: ReturnType<typeof getBlogSections> }> = ({ sections }) => {
  const [active, setActive] = useState('blog-introduction');
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = 'blog-introduction';
      for (const section of sections) {
        if ((document.getElementById(section.id)?.getBoundingClientRect().top ?? Infinity) <= 150) current = section.id;
      }
      const last = sections.at(-1);
      if (last && window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
        && (document.getElementById(last.id)?.getBoundingClientRect().top ?? Infinity) < window.innerHeight - 80) current = last.id;
      setActive(current);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update(); window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(frame); };
  }, [sections]);
  return <nav className="fo-blog-toc" aria-label="On this page">
    <a href="#blog-introduction" className={active === 'blog-introduction' ? 'is-active' : ''} aria-current={active === 'blog-introduction' ? 'location' : undefined}>Introduction</a>
    {sections.map(section => <a key={section.id} href={`#${section.id}`} className={`${active === section.id ? 'is-active' : ''} ${section.level === 'h3' ? 'is-nested' : ''}`} aria-current={active === section.id ? 'location' : undefined}>{section.title}</a>)}
  </nav>;
};

const ContentsPanel: React.FC<{ sections: ReturnType<typeof getBlogSections> }> = ({ sections }) => {
  const [open, setOpen] = useState(() => !window.matchMedia('(max-width: 820px)').matches);
  useEffect(() => {
    const query = window.matchMedia('(max-width: 820px)');
    const onChange = () => setOpen(!query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);
  return <details className="fo-blog-contents" open={open} onToggle={event => setOpen(event.currentTarget.open)}><summary>On this page</summary><ArticleContents sections={sections} /></details>;
};

const RelatedPosts: React.FC<{ slug: string }> = ({ slug }) => {
  const { data } = useBlogResource('/api/blog', blogListSchema);
  const posts = data?.posts.filter(post => post.slug !== slug).slice(0, 3) ?? [];
  if (!posts.length) return null;
  return <section className="fo-blog-related" aria-labelledby="related-heading">
    <div className="fo-journal-section-head"><h2 id="related-heading">More from FoundryOps</h2><Link to="/blog">View all posts <Icon name="arrow-right" size={13} /></Link></div>
    <div className="fo-blog-related__grid">{posts.map(post => <article key={post.id}>
      <Link to={`/blog/${post.slug}`}>
        {post.coverImage && <img src={post.coverImage.url} alt={post.coverImage.alt} loading="lazy" />}
        <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time><h3>{post.title}</h3><Icon name="arrow-right" size={14} />
      </Link>
    </article>)}</div>
  </section>;
};

const Article: React.FC<{ post: BlogPost }> = ({ post }) => {
  const sections = React.useMemo(() => getBlogSections(post), [post]);
  return <div className="fo-blog-layout">
    <aside className="fo-blog-sidebar">
      <Link to="/blog" className="fo-blog-back"><Icon name="arrow-left" size={14} />All posts</Link>
      <ContentsPanel sections={sections} />
      <div className="fo-blog-sidebar__share"><span className="fo-blog-kicker">Share</span><ShareArticle title={post.title} compact /></div>
    </aside>
    <article className="fo-blog-article" aria-label={post.title}>
      <header className="fo-blog-article__header"><PostMeta post={post} /><h1>{post.title}</h1><p className="fo-blog-deck">{post.excerpt}</p><div className="fo-blog-byline"><AuthorIdentity author={post.author} /><span>{getBlogReadingMinutes(post)} min read</span></div></header>
      {post.coverImage && <figure className="fo-blog-article__cover"><img src={post.coverImage.url} alt={post.coverImage.alt} />{post.coverImage.caption && <figcaption>{post.coverImage.caption}</figcaption>}</figure>}
      <SectionsContext.Provider value={sections}><div className="fo-blog-prose" id="blog-introduction"><PortableText value={post.body} components={bodyComponents} /></div></SectionsContext.Provider>
      <div className="fo-blog-article__actions"><span>Thanks for reading.</span><ShareArticle title={post.title} /></div>
      <div className="fo-blog-author-card"><AuthorIdentity author={post.author} closing /><Link to="/blog" className="fo-blog-small-button">More stories</Link></div>
      <RelatedPosts slug={post.slug} />
    </article>
  </div>;
};

export const BlogPostPage: React.FC = () => {
  const { slug = '' } = useParams();
  const { data: post, loading, error, notFound, retry } = useBlogResource(`/api/blog/${encodeURIComponent(slug)}`, blogPostSchema);
  useBlogMetadata(post?.title ?? (notFound ? 'Article not found' : 'Blog'), post?.excerpt ?? 'News and insights from FoundryOps.', post ?? undefined, notFound);
  return (
    <main className="am-page fo-blog" id="main-content">
      {post ? <Article key={post.slug} post={post} /> : <div className="fo-journal-wrap"><BlogState loading={loading} error={error} retry={retry} notFound={notFound} /></div>}
    </main>
  );
};
