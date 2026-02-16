// Déclarations de modules pour les dépendances manquantes

declare module 'react-router-dom' {
  import * as React from 'react';
  
  export interface BrowserRouterProps {
    children?: React.ReactNode;
  }
  export function BrowserRouter(props: BrowserRouterProps): JSX.Element;
  
  export interface RoutesProps {
    children?: React.ReactNode;
  }
  export function Routes(props: RoutesProps): JSX.Element;
  
  export interface RouteProps {
    path?: string;
    element?: React.ReactNode;
  }
  export function Route(props: RouteProps): JSX.Element;
  
  export interface NavigateProps {
    to: string;
    replace?: boolean;
  }
  export function Navigate(props: NavigateProps): null;
  
  export interface NavLinkProps {
    to: string;
    children?: React.ReactNode;
    className?: string | ((props: { isActive: boolean }) => string);
    title?: string;
    onClick?: (e: React.MouseEvent) => void;
  }
  export function NavLink(props: NavLinkProps): JSX.Element;
  
  export interface LinkProps {
    to: string;
    children?: React.ReactNode;
  }
  export function Link(props: LinkProps): JSX.Element;
  
  export function useNavigate(): (path: string) => void;
  export function useParams<T = Record<string, string>>(): T;
  export function useLocation(): { pathname: string; search: string; hash: string; state: unknown };
}

declare module 'react-i18next' {
  import * as React from 'react';
  
  export interface UseTranslationResponse {
    t: (key: string) => string;
    i18n: {
      language: string;
      changeLanguage: (lang: string) => void;
    };
  }
  export function useTranslation(): UseTranslationResponse;
  
  export interface I18nextProviderProps {
    i18n: unknown;
    children?: React.ReactNode;
  }
  export function I18nextProvider(props: I18nextProviderProps): JSX.Element;
  
  export const initReactI18next: {
    type: string;
    init: () => void;
  };
  
  export function Trans(props: { children?: React.ReactNode }): JSX.Element;
}

declare module 'i18next' {
  interface I18n {
    use: (plugin: unknown) => I18n;
    init: (config?: unknown) => Promise<void>;
    changeLanguage: (lang: string) => Promise<void>;
    language: string;
    languages: string[];
    t: (key: string) => string;
    on: (event: string, callback: () => void) => void;
    off: (event: string, callback: () => void) => void;
  }
  
  const i18n: I18n;
  export default i18n;
  export function use(plugin: unknown): I18n;
  export function init(config?: unknown): Promise<void>;
}

declare module 'i18next-browser-languagedetector' {
  const LanguageDetector: {
    type: string;
    init: () => void;
    detect: () => string;
    cacheUserLanguage: (lang: string) => void;
  };
  export default LanguageDetector;
}
