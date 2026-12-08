export type AuthHeroVariant = 'signin' | 'signup';

export type AuthHeroSlideKey = {
  titleKey: string;
  subtitleKey: string;
};

/** Left-panel rotating copy for Sign In / Forgot Password / SSO. */
export const SIGN_IN_SLIDES: AuthHeroSlideKey[] = [
  {
    titleKey: 'signIn.slides.0.title',
    subtitleKey: 'signIn.slides.0.subtitle',
  },
  {
    titleKey: 'signIn.slides.1.title',
    subtitleKey: 'signIn.slides.1.subtitle',
  },
  {
    titleKey: 'signIn.slides.2.title',
    subtitleKey: 'signIn.slides.2.subtitle',
  },
  {
    titleKey: 'signIn.slides.3.title',
    subtitleKey: 'signIn.slides.3.subtitle',
  },
  {
    titleKey: 'signIn.slides.4.title',
    subtitleKey: 'signIn.slides.4.subtitle',
  },
];

/** Left-panel rotating copy for Sign Up. */
export const SIGN_UP_SLIDES: AuthHeroSlideKey[] = [
  {
    titleKey: 'signUp.slides.0.title',
    subtitleKey: 'signUp.slides.0.subtitle',
  },
  {
    titleKey: 'signUp.slides.1.title',
    subtitleKey: 'signUp.slides.1.subtitle',
  },
  {
    titleKey: 'signUp.slides.2.title',
    subtitleKey: 'signUp.slides.2.subtitle',
  },
  {
    titleKey: 'signUp.slides.3.title',
    subtitleKey: 'signUp.slides.3.subtitle',
  },
  {
    titleKey: 'signUp.slides.4.title',
    subtitleKey: 'signUp.slides.4.subtitle',
  },
];

export const getAuthHeroSlides = (
  variant: AuthHeroVariant,
): AuthHeroSlideKey[] =>
  variant === 'signup' ? SIGN_UP_SLIDES : SIGN_IN_SLIDES;

export const AUTH_HERO_ROTATION_MS = 7000;
