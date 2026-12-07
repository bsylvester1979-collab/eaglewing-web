import { useLayoutEffect } from "react";
import { useLocation } from "wouter";
import { blogPosts } from "@/data/blogPosts";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import About from "./pages/About";
import Technology from "./pages/Technology";
import Contact from "./pages/Contact";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";

function Router() {
  const [location] = useLocation();
  useLayoutEffect(() => {
    const route = location.replace(/\/$/, "") || "/";
    const core: Record<string, [string, string]> = {"/": ["Commercial Cleaning Melbourne | EagleWing Facility Services", "Commercial cleaning and facility services for Melbourne and Sydney workplaces. Contact EagleWing to discuss your requirements or request a site audit."], "/about": ["About EagleWing | Commercial Cleaning Melbourne & Sydney", "Meet EagleWing Facility Services and learn about our commercial cleaning and facility management approach for Melbourne and Sydney workplaces."], "/technology": ["Cleaning Technology & Hygiene Audits | EagleWing", "Explore EagleWing’s cleaning technology, reporting and hygiene audit approach for commercial facilities in Melbourne and Sydney."], "/contact": ["Request a Commercial Cleaning Quote | EagleWing", "Contact EagleWing Facility Services to discuss commercial cleaning in Melbourne and Sydney or request a site audit. Call 1300 362 402."], "/blog": ["Commercial Cleaning Blog | EagleWing Facility Services", "Practical articles on commercial cleaning, workplace hygiene and facility management for Melbourne and Sydney businesses."]};
    const post = blogPosts.find(p => route === `/blog/${p.slug}`);
    const metadata = post ? [post.metaTitle, post.metaDescription] : core[route];
    document.title = metadata?.[0] ?? "Page Not Found | EagleWing";
    document.querySelector('meta[name="description"]')?.setAttribute("content", metadata?.[1] ?? "The requested EagleWing page could not be found.");
    const canonical = `https://www.eaglewing.com.au${route === "/" ? "/" : route}`;
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", canonical);
    document.querySelector('meta[name="robots"]')?.setAttribute("content", metadata ? "index, follow" : "noindex, follow");
    for (const [property, content] of [["og:title", document.title], ["og:description", metadata?.[1] ?? ""], ["og:url", canonical]]) {
      let tag = document.querySelector(`meta[property="${property}"]`);
      if (!tag) { tag = document.createElement("meta"); tag.setAttribute("property", property); document.head.appendChild(tag); }
      tag.setAttribute("content", content);
    }
  }, [location]);
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/about"} component={About} />
      <Route path={"/technology"} component={Technology} />
      <Route path={"/contact"} component={Contact} />
      <Route path={"/blog"} component={Blog} />
      <Route path={"/blog/:slug"} component={BlogPost} />
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
