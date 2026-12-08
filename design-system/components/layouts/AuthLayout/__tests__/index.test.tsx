import React, { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { AuthPageShell, AuthCard, AuthCardHeader } from '../index';
import { AUTH_SOCIAL_PROOF_LOGOS } from '../assets';

jest.mock('@atomic/atoms/Icon', () => ({
  __esModule: true,
  default: ({ icon, ...rest }: { icon: string; [k: string]: unknown }) => (
    <span data-testid={`icon-${icon}`} {...rest} />
  ),
}));

jest.mock('hooks', () => ({
  useLanguage: () => (key: string) => {
    if (key === 'authHero') {
      return {
        socialProof: 'JOIN 4,000+ COMPANIES ALREADY GROWING',
        signIn: {
          slides: [
            {
              title: 'Keep maintenance running without the chaos',
              subtitle: 'Sign in to manage work orders',
            },
          ],
        },
        signUp: {
          slides: [
            {
              title: 'The smarter way to run maintenance',
              subtitle: 'Sign up to bring work together',
            },
          ],
        },
      };
    }
    return {};
  },
}));

describe('AuthPageShell', () => {
  it('renders children', () => {
    render(
      <AuthPageShell>
        <span>Shell content</span>
      </AuthPageShell>,
    );
    expect(screen.getByText('Shell content')).toBeInTheDocument();
  });

  it('renders marketing logo and social proof', () => {
    render(
      <AuthPageShell>
        <span>Content</span>
      </AuthPageShell>,
    );
    expect(screen.getByTestId('auth-layout-logo')).toBeInTheDocument();
    expect(screen.getByTestId('auth-social-proof')).toBeInTheDocument();
    expect(screen.getByTestId('auth-hero-title')).toHaveTextContent(
      'Keep maintenance running without the chaos',
    );
  });

  it('renders every social proof brand', () => {
    render(
      <AuthPageShell>
        <span>Content</span>
      </AuthPageShell>,
    );
    expect(AUTH_SOCIAL_PROOF_LOGOS.map((logo) => logo.name)).toEqual([
      'Marriott',
      'Caterpillar',
      'Yamaha',
      'Unilever',
      'Pepsi',
      "McDonald's",
      'Aramark',
    ]);
    AUTH_SOCIAL_PROOF_LOGOS.forEach((logo) => {
      expect(screen.getByAltText(logo.name)).toBeInTheDocument();
    });
  });

  it('uses signup slides when variant is signup', () => {
    render(
      <AuthPageShell variant="signup">
        <span>Content</span>
      </AuthPageShell>,
    );
    expect(screen.getByTestId('auth-hero-title')).toHaveTextContent(
      'The smarter way to run maintenance',
    );
  });

  it('forwards a ref to the root element', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <AuthPageShell ref={ref}>
        <span>ref test</span>
      </AuthPageShell>,
    );
    expect(ref.current).toBeInstanceOf(HTMLElement);
  });
});

describe('AuthCard', () => {
  it('renders children', () => {
    render(
      <AuthCard>
        <span>Card body</span>
      </AuthCard>,
    );
    expect(screen.getByText('Card body')).toBeInTheDocument();
  });

  it('renders footer when provided', () => {
    render(
      <AuthCard footer={<span>Footer link</span>}>
        <span>Body</span>
      </AuthCard>,
    );
    expect(screen.getByText('Footer link')).toBeInTheDocument();
  });

  it('applies the default max-width', () => {
    const { container } = render(
      <AuthCard>
        <span>Body</span>
      </AuthCard>,
    );
    const card = container.firstChild as HTMLElement;
    expect(card).toHaveStyle({ 'max-width': '100%' });
  });

  it('respects a custom maxWidth', () => {
    const { container } = render(
      <AuthCard maxWidth="540px">
        <span>Wide card</span>
      </AuthCard>,
    );
    const card = container.firstChild as HTMLElement;
    expect(card).toHaveStyle({ 'max-width': '540px' });
  });

  it('applies the card shadow class via AuthCardFrame', () => {
    const { container } = render(
      <AuthCard>
        <span>Body</span>
      </AuthCard>,
    );
    const card = container.firstChild as HTMLElement;
    expect(card.className.length).toBeGreaterThan(0);
  });

  it('forwards a ref', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <AuthCard ref={ref}>
        <span>ref test</span>
      </AuthCard>,
    );
    expect(ref.current).toBeInstanceOf(HTMLElement);
  });
});

describe('AuthCardHeader', () => {
  it('does not render card logo by default', () => {
    render(<AuthCardHeader title="Test" />);
    expect(screen.queryByTestId('auth-card-logo')).not.toBeInTheDocument();
  });

  it('renders the title as an h1', () => {
    render(<AuthCardHeader title="Welcome" />);
    const heading = screen.getByText('Welcome');
    expect(heading.tagName).toBe('H1');
  });

  it('applies DS title2 typography to the heading', () => {
    const { container } = render(<AuthCardHeader title="Welcome" />);
    const h1 = container.querySelector('h1');
    expect(h1).not.toBeNull();
    const style = h1!.getAttribute('style') || '';
    expect(style).toContain('var(--text-line-height-xl)');
    expect(style).toContain('var(--font-weight-bold)');
  });

  it('renders subtitle when provided', () => {
    render(<AuthCardHeader title="Log In" subtitle="Continue to UpKeep" />);
    const subtitle = screen.getByText('Continue to UpKeep');
    expect(subtitle).toBeInTheDocument();
    expect(subtitle).toHaveStyle({
      color: 'var(--color-text-muted)',
    });
  });

  it('does not render subtitle when omitted', () => {
    render(<AuthCardHeader title="Error" />);
    const container = screen.getByText('Error').parentElement;
    expect(container?.children).toHaveLength(1);
  });

  it('forwards a ref', () => {
    const ref = createRef<HTMLDivElement>();
    render(<AuthCardHeader ref={ref} title="Ref" />);
    expect(ref.current).toBeInstanceOf(HTMLElement);
  });
});
