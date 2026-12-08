import bg1Img from './bg1.png';
import bg2Img from './bg2.png';
import bg3Img from './bg3.png';
import bg4Img from './bg4.png';
import bg5Img from './bg5.png';
import logoMarriottImg from './logo-marriott.png';
import logoCaterpillarImg from './logo-caterpillar.png';
import logoYamahaImg from './logo-yamaha.png';
import logoUnileverImg from './logo-unilever.png';
import logoPepsiImg from './logo-pepsi.png';
import logoMcdonaldsImg from './logo-mcdonalds.png';
import logoAramarkImg from './logo-aramark.png';

/** Next.js imports images as objects; web-app's bundler gives the URL. */
const url = (img: string | { src: string }) => (typeof img === 'string' ? img : img.src);
const bg1 = url(bg1Img), bg2 = url(bg2Img), bg3 = url(bg3Img), bg4 = url(bg4Img), bg5 = url(bg5Img);
const logoMarriott = url(logoMarriottImg), logoCaterpillar = url(logoCaterpillarImg), logoYamaha = url(logoYamahaImg), logoUnilever = url(logoUnileverImg), logoPepsi = url(logoPepsiImg), logoMcdonalds = url(logoMcdonaldsImg), logoAramark = url(logoAramarkImg);

export const AUTH_BACKGROUND_IMAGES = [bg1, bg2, bg3, bg4, bg5] as const;

/**
 * Per-logo heights compensate for aspect-ratio differences so marks
 * read at a similar optical size (stacked Marriott vs wide Caterpillar).
 */
export const AUTH_SOCIAL_PROOF_LOGOS = [
  { name: 'Marriott', src: logoMarriott, height: 38, maxWidth: 150 },
  { name: 'Caterpillar', src: logoCaterpillar, height: 22, maxWidth: 150 },
  { name: 'Yamaha', src: logoYamaha, height: 26, maxWidth: 140 },
  { name: 'Unilever', src: logoUnilever, height: 28, maxWidth: 140 },
  { name: 'Pepsi', src: logoPepsi, height: 26, maxWidth: 110 },
  { name: "McDonald's", src: logoMcdonalds, height: 32, maxWidth: 40 },
  { name: 'Aramark', src: logoAramark, height: 26, maxWidth: 140 },
] as const;
