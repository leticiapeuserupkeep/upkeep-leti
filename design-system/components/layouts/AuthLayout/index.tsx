import React, { forwardRef, useMemo } from 'react';
import { Flex } from '@radix-ui/themes';
import { Text } from 'design-system/components/atoms/Text';
import type {
  AuthPageShellProps,
  AuthCardProps,
  AuthCardHeaderProps,
} from './types';
import {
  AUTH_CARD_DEFAULT_MAX_WIDTH,
  AUTH_CARD_CONTENT_PADDING,
  AUTH_CARD_CONTENT_GAP,
  AUTH_CARD_MIN_HEIGHT,
  AUTH_HEADER_GAP,
  AUTH_HEADER_TEXT_GAP,
  LOGO_WIDTH,
  LOGO_HEIGHT,
} from './constants';
import { AUTH_BACKGROUND_IMAGES, AUTH_SOCIAL_PROOF_LOGOS } from './assets';
import { AUTH_HERO_ROTATION_MS, getAuthHeroSlides } from './slides';
import { useRotatingIndex } from './useRotatingIndex';
import {
  ShellRoot,
  BackgroundLayer,
  BackgroundScrim,
  ShellContent,
  ShellMain,
  MarketingColumn,
  CardColumn,
  WhiteLogoWrap,
  HeroCopy,
  HeroCopyInner,
  HeroTitle,
  HeroSubtitle,
  SocialProof,
  SocialProofLabel,
  SocialProofLogos,
  SocialProofBrand,
  AuthCardFrame,
} from './styled';

/** UpKeep logo. web-app draws it with its @atomic Icon; here it is /images/logo-upkeep.svg. */
const UpKeepLogo = ({ white, 'data-testid': testId }: { white?: boolean; 'data-testid'?: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img
    src="/images/logo-upkeep.svg"
    alt="UpKeep"
    width={LOGO_WIDTH}
    height={LOGO_HEIGHT}
    data-testid={testId}
    style={{ display: 'block', objectFit: 'contain', filter: white ? 'brightness(0) invert(1)' : undefined }}
  />
);

const resolveNestedLabel = (
  dictionary: Record<string, unknown> | undefined,
  path: string,
  fallback: string,
): string => {
  const value = path.split('.').reduce<unknown>((acc, key) => {
    if (acc && typeof acc === 'object' && key in (acc as object)) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, dictionary);
  return typeof value === 'string' && value.length > 0 ? value : fallback;
};

/**
 * Full-viewport auth shell with rotating background + left marketing panel.
 */
export const AuthPageShell = forwardRef<HTMLDivElement, AuthPageShellProps>(
  ({ children, variant = 'signin', belowCard }, ref) => {
    // web-app reads these labels from its translations (useLanguage); this copy uses the English fallbacks.
    const authHero: Record<string, unknown> | undefined = undefined;
    const slides = useMemo(() => getAuthHeroSlides(variant), [variant]);
    const slideIndex = useRotatingIndex(slides.length, AUTH_HERO_ROTATION_MS);
    const bgIndex = slideIndex % AUTH_BACKGROUND_IMAGES.length;
    const activeSlide = slides[slideIndex] ?? slides[0];

    const titleFallback =
      variant === 'signup'
        ? 'The smarter way to run maintenance'
        : 'Keep maintenance running without the chaos';
    const subtitleFallback =
      variant === 'signup'
        ? 'Sign up to bring work orders, asset data, and team operations together.'
        : 'Sign in to manage work orders, assets, inspections, and operations in one place.';

    const title = resolveNestedLabel(
      authHero,
      activeSlide.titleKey,
      titleFallback,
    );
    const subtitle = resolveNestedLabel(
      authHero,
      activeSlide.subtitleKey,
      subtitleFallback,
    );

    const socialProofLabel = resolveNestedLabel(
      authHero,
      'socialProof',
      'JOIN 4,000+ COMPANIES ALREADY GROWING',
    );

    return (
      <ShellRoot ref={ref} data-testid="auth-page-shell">
        {AUTH_BACKGROUND_IMAGES.map((image, index) => (
          <BackgroundLayer
            key={image}
            $image={image}
            $active={index === bgIndex}
            aria-hidden
          />
        ))}
        <BackgroundScrim aria-hidden />
        <ShellContent>
          <ShellMain>
            <MarketingColumn>
              <WhiteLogoWrap>
                <UpKeepLogo white data-testid="auth-layout-logo" />
              </WhiteLogoWrap>
              <HeroCopy>
                <HeroCopyInner key={`${variant}-${slideIndex}`}>
                  <HeroTitle data-testid="auth-hero-title">{title}</HeroTitle>
                  <HeroSubtitle data-testid="auth-hero-subtitle">
                    {subtitle}
                  </HeroSubtitle>
                </HeroCopyInner>
              </HeroCopy>
            </MarketingColumn>
            <CardColumn>
              {children}
              {belowCard}
            </CardColumn>
          </ShellMain>
          <SocialProof data-testid="auth-social-proof">
            <SocialProofLabel>{socialProofLabel}</SocialProofLabel>
            <SocialProofLogos>
              {AUTH_SOCIAL_PROOF_LOGOS.map((logo) => (
                <SocialProofBrand
                  key={logo.name}
                  src={logo.src}
                  alt={logo.name}
                  $height={logo.height}
                  $maxWidth={logo.maxWidth}
                />
              ))}
            </SocialProofLogos>
          </SocialProof>
        </ShellContent>
      </ShellRoot>
    );
  },
);
AuthPageShell.displayName = 'AuthPageShell';

/**
 * White card with subtle shadow used by all auth screens.
 */
export const AuthCard = forwardRef<HTMLDivElement, AuthCardProps>(
  (
    {
      children,
      footer,
      maxWidth = AUTH_CARD_DEFAULT_MAX_WIDTH,
      tallInputs = false,
      minHeight = AUTH_CARD_MIN_HEIGHT,
    },
    ref,
  ) => (
    <AuthCardFrame
      ref={ref}
      data-testid="auth-card"
      $tallInputs={tallInputs}
      $minHeight={minHeight}
      style={{ maxWidth }}
    >
      <Flex
        direction="column"
        pt={AUTH_CARD_CONTENT_PADDING}
        px={AUTH_CARD_CONTENT_PADDING}
        pb="0"
        gap={AUTH_CARD_CONTENT_GAP}
        style={{ flex: 1, minHeight: 0, width: '100%' }}
      >
        {children}
      </Flex>
      {footer}
    </AuthCardFrame>
  ),
);
AuthCard.displayName = 'AuthCard';

/**
 * Optional logo + heading + optional subtitle.
 */
export const AuthCardHeader = forwardRef<HTMLDivElement, AuthCardHeaderProps>(
  ({ title, subtitle, showLogo = false }, ref) => (
    <Flex ref={ref} direction="column" gap={AUTH_HEADER_GAP} align="stretch">
      {showLogo ? (
        <UpKeepLogo data-testid="auth-card-logo" />
      ) : null}
      <Flex
        direction="column"
        gap={AUTH_HEADER_TEXT_GAP}
        align="center"
        style={{
          paddingBottom: 'var(--space-lg)',
          gap: 'var(--space-2xs)',
          textAlign: 'center',
          width: '100%',
        }}
      >
        <Text variant="title2" as="h1" align="center">
          {title}
        </Text>
        {subtitle ? (
          <Text variant="body2" color="muted" align="center">
            {subtitle}
          </Text>
        ) : null}
      </Flex>
    </Flex>
  ),
);
AuthCardHeader.displayName = 'AuthCardHeader';

export { OutsideCardLinkRow } from './styled';
export {
  AUTH_TERMS_URL,
  AUTH_SCHEDULE_TOUR_URL,
  AUTH_FORGOT_CARD_MIN_HEIGHT,
} from './constants';
