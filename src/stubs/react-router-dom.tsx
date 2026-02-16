// Stub pour react-router-dom
import React from 'react';

export const BrowserRouter = ({ children }: { children: React.ReactNode }) => <>{children}</>;
export const Routes = ({ children }: { children: React.ReactNode }) => <>{children}</>;
export const Route = ({ element }: { element: React.ReactNode }) => <>{element}</>;
export const Navigate = ({ to: _to }: { to: string }) => null;
export const useNavigate = () => (path: string) => console.log('Navigate to:', path);
export const useParams = () => ({}) as Record<string, string>;
export const useLocation = () => ({ pathname: '/', search: '', hash: '', state: null });
export const NavLink = ({ children, to }: { children: React.ReactNode; to: string }) => (
  <a href={to}>{children}</a>
);
export const Link = ({ children, to }: { children: React.ReactNode; to: string }) => (
  <a href={to}>{children}</a>
);
export const Outlet = () => null;
