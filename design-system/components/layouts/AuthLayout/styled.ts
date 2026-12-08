import styled, { css, keyframes } from 'styled-components';
import {
  AUTH_CARD_RADIUS,
  AUTH_CARD_SHADOW,
  AUTH_CARD_MIN_HEIGHT,
  AUTH_INPUT_HEIGHT,
} from './constants';

export const ShellRoot = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  /* Parent App RadixTheme is height:100vh — min-height alone grows and clips.
     Pin to the viewport so this element is the scrollport on short devices. */
  height: 100vh;
  height: 100dvh;
  max-height: 100vh;
  max-height: 100dvh;
  overflow-x: hidden;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  background: #030712;
  color: var(--color-text-keep-white);
`;

export const BackgroundLayer = styled.div<{ $active: boolean; $image: string }>`
  position: fixed;
  inset: 0;
  background-image: ${({ $image }: { $image: string }) => `url(${$image})`};
  background-size: cover;
  background-position: center;
  opacity: ${({ $active }: { $active: boolean }) => ($active ? 1 : 0)};
  transition: opacity 1.1s ease-in-out;
  pointer-events: none;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const BackgroundScrim = styled.div`
  position: fixed;
  inset: 0;
  background: linear-gradient(
    105deg,
    rgba(3, 7, 18, 0.72) 0%,
    rgba(3, 7, 18, 0.35) 45%,
    rgba(3, 7, 18, 0.55) 100%
  );
  pointer-events: none;
`;

export const ShellContent = styled.div`
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  flex: 1 0 auto;
  width: 100%;
  min-height: 100%;
  padding: 0;
  box-sizing: border-box;

  @media (max-width: 900px) {
    justify-content: flex-start;
    min-height: min-content;
  }
`;

export const ShellMain = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2xl);
  width: 100%;
  max-width: 1200px;
  height: auto;
  margin: 0 auto;
  padding: var(--space-3xl);
  box-sizing: border-box;

  @media (max-width: 900px) {
    flex-direction: column;
    justify-content: flex-start;
    gap: var(--space-sm);
    padding: var(--space-sm);
  }
`;
export const MarketingColumn = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  flex: 1 1 0;
  min-width: 0;
  width: 100%;
  max-width: 420px;
  padding: 28px;
  box-sizing: border-box;

  @media (max-width: 900px) {
    align-items: flex-start;
    width: 100%;
    max-width: 100%;
    padding: 0;
  }
`;

export const CardColumn = styled.div`
  display: flex;
  flex-direction: column;
  align-items: stretch;
  justify-content: center;
  flex: 1 1 0;
  width: 100%;
  max-width: 580px;
  min-width: 0;

  @media (max-width: 900px) {
    flex: 1 1 auto;
    max-width: 100%;
  }
`;

export const WhiteLogoWrap = styled.div`
  margin-bottom: var(--space-xl);

  @media (max-width: 900px) {
    margin-bottom: var(--space-sm);
  }

  /* upkeepFullLogo uses dark fills — invert for dark backgrounds */
  & img,
  & svg {
    filter: brightness(0) invert(1);
  }
`;

const fadeSlide = keyframes`
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

export const HeroCopy = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
  min-height: 160px;

  @media (max-width: 900px) {
    min-height: 0;
    margin-bottom: var(--space-sm);
  }
`;

export const HeroCopyInner = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
  animation: ${fadeSlide} 0.55s ease;

  @media (max-width: 900px) {
    display: none;
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

export const HeroTitle = styled.h2`
  margin: 0;
  color: var(--color-text-keep-white);
  font-family: var(--font-system);
  font-size: clamp(1.75rem, 2.4vw, 2.25rem);
  line-height: 1.2;
  font-weight: var(--font-weight-bold);
  letter-spacing: -0.02em;
`;

export const HeroSubtitle = styled.p`
  margin: 0;
  color: rgba(255, 255, 255, 0.82);
  font-family: var(--font-system);
  font-size: var(--text-font-size-md);
  line-height: var(--text-line-height-md);
  font-weight: var(--font-weight-regular);
  max-width: 34ch;
`;

export const SocialProof = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  flex-shrink: 0;
  gap: var(--space-sm);
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: var(--space-lg) 40px var(--space-md);
  box-sizing: border-box;

  @media (max-width: 900px) {
    display: none;
  }
`;

export const SocialProofLabel = styled.p`
  margin: 0;
  color: rgba(255, 255, 255, 0.55);
  font-family: var(--font-system);
  font-size: var(--text-font-size-xxs);
  line-height: 1.4;
  font-weight: var(--font-weight-medium);
  letter-spacing: 0.12em;
  text-transform: uppercase;
  text-align: center;
`;

export const SocialProofLogos = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: var(--space-3xl);
`;

export const SocialProofBrand = styled.img<{
  $height?: number;
  $maxWidth?: number;
}>`
  display: block;
  height: ${({ $height }: { $height?: number }) =>
    $height != null ? `${$height}px` : '28px'};
  width: auto;
  max-width: ${({ $maxWidth }: { $maxWidth?: number }) =>
    $maxWidth != null ? `${$maxWidth}px` : '140px'};
  object-fit: contain;
  opacity: 0.85;
  /* Logos are white marks on black tiles — screen blend drops the black. */
  mix-blend-mode: screen;
`;

export const OutsideCardLinkRow = styled.div`
  margin-top: var(--space-md);
  text-align: center;
  color: rgba(255, 255, 255, 0.85);
  font-family: var(--font-system);
  font-size: var(--text-font-size-sm);
  line-height: var(--text-line-height-sm);

  a {
    color: var(--color-text-keep-white);
    font-weight: var(--font-weight-semibold);
    text-decoration: underline;
    text-underline-offset: 2px;
  }
`;

export const AuthCardFrame = styled.div<{
  $tallInputs?: boolean;
  $minHeight?: string;
}>`
  display: flex;
  flex-direction: column;
  background-color: var(--color-background-base);
  border-radius: ${AUTH_CARD_RADIUS};
  box-shadow: ${AUTH_CARD_SHADOW};
  width: 100%;
  min-height: ${({ $minHeight }: { $minHeight?: string }) =>
    $minHeight ?? AUTH_CARD_MIN_HEIGHT};

  @media (max-width: 900px) {
    min-height: auto;
  }

  ${({ $tallInputs }: { $tallInputs?: boolean }) =>
    $tallInputs &&
    css`
      .rt-TextFieldRoot {
        --text-field-height: ${AUTH_INPUT_HEIGHT} !important;
        --text-field-border-radius: var(--radius-sm);
        /* Radix size-3 / DS large: 12px inset inside the 40px box */
        --text-field-padding: calc(
          var(--space-sm) - var(--text-field-border-width)
        );
        height: ${AUTH_INPUT_HEIGHT} !important;
        min-height: ${AUTH_INPUT_HEIGHT};
        font-size: var(--font-size-3);
        letter-spacing: var(--letter-spacing-3);
      }

      .rt-TextFieldRoot .rt-TextFieldInput {
        height: 100%;
        padding-bottom: 0;
      }

      .rt-TextFieldRoot .rt-TextFieldSlot {
        padding-left: var(--space-sm);
        padding-right: var(--space-sm);
      }
    `}
`;
