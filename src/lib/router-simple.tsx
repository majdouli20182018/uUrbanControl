// Version simplifiée de react-router-dom
import React, { createContext, useContext, useState, useCallback } from 'react';

interface RouterContextType {
  pathname: string;
  navigate: (path: string) => void;
  params: Record<string, string>;
}

const RouterContext = createContext<RouterContextType>({
  pathname: '/',
  navigate: () => {},
  params: {}
});

export function SimpleRouterProvider({ children }: { children: React.ReactNode }) {
  const [pathname, setPathname] = useState(window.location.pathname || '/');
  const [params, setParams] = useState<Record<string, string>>({});

  const navigate = useCallback((path: string) => {
    window.history.pushState({}, '', path);
    setPathname(path);
    // Parse params from path
    const pathParts = path.split('/');
    const newParams: Record<string, string> = {};
    pathParts.forEach((part, index) => {
      if (part && !part.includes('?')) {
        newParams[`param${index}`] = part;
      }
    });
    setParams(newParams);
  }, []);

  // Handle browser back/forward
  React.useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  return (
    <RouterContext.Provider value={{ pathname, navigate, params }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useNavigate() {
  const { navigate } = useContext(RouterContext);
  return navigate;
}

export function useLocation() {
  const { pathname } = useContext(RouterContext);
  return { pathname, search: '', hash: '', state: null };
}

export function useParams() {
  const { params } = useContext(RouterContext);
  return params;
}

interface RouteProps {
  path: string;
  element: React.ReactNode;
}

export function Route({ element }: RouteProps) {
  return <>{element}</>;
}

interface RoutesProps {
  children: React.ReactNode;
}

export function Routes({ children }: RoutesProps) {
  const { pathname } = useContext(RouterContext);
  
  // Find matching route
  const routes = React.Children.toArray(children) as React.ReactElement<RouteProps>[];
  const matchingRoute = routes.find(route => {
    const routePath = route.props.path;
    if (routePath === '*') return true;
    if (routePath === pathname) return true;
    // Simple wildcard matching
    if (routePath.includes(':')) {
      const routeParts = routePath.split('/');
      const pathParts = pathname.split('/');
      if (routeParts.length === pathParts.length) {
        return routeParts.every((part, i) => 
          part.startsWith(':') || part === pathParts[i]
        );
      }
    }
    return false;
  });

  return matchingRoute ? <>{matchingRoute.props.element}</> : null;
}

export function Navigate({ to }: { to: string }) {
  const { navigate } = useContext(RouterContext);
  React.useEffect(() => {
    navigate(to);
  }, [navigate, to]);
  return null;
}

interface NavLinkProps {
  to: string;
  children: React.ReactNode;
  className?: string;
  title?: string;
}

export function NavLink({ to, children, className, title }: NavLinkProps) {
  const { navigate, pathname } = useContext(RouterContext);
  const isActive = pathname === to;
  
  return (
    <a
      href={to}
      className={className}
      title={title}
      onClick={(e) => {
        e.preventDefault();
        navigate(to);
      }}
      data-active={isActive}
    >
      {children}
    </a>
  );
}

export function Link({ to, children }: { to: string; children: React.ReactNode }) {
  const { navigate } = useContext(RouterContext);
  
  return (
    <a
      href={to}
      onClick={(e) => {
        e.preventDefault();
        navigate(to);
      }}
    >
      {children}
    </a>
  );
}

export function BrowserRouter({ children }: { children: React.ReactNode }) {
  return <SimpleRouterProvider>{children}</SimpleRouterProvider>;
}
