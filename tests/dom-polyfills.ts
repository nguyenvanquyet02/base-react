import { installMatchMedia } from './match-media';

/** API trình duyệt mà Radix và sidebar cần nhưng jsdom chưa có. */
export function installDomPolyfills(): void {
  installMatchMedia();

  class ResizeObserverStub {
    observe(): void {
      return undefined;
    }
    unobserve(): void {
      return undefined;
    }
    disconnect(): void {
      return undefined;
    }
  }
  globalThis.ResizeObserver = ResizeObserverStub;

  window.scrollTo = () => undefined;
  Element.prototype.scrollIntoView = () => undefined;
  Element.prototype.hasPointerCapture = () => false;
  Element.prototype.releasePointerCapture = () => undefined;
}
