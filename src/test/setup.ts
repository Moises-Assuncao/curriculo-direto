// Peças do navegador que o jsdom não tem e que bibliotecas (motion, Radix) usam.
class NoopObserver {
  observe() {} unobserve() {} disconnect() {} takeRecords() { return []; }
}
if (typeof window !== "undefined") {
Object.assign(globalThis, { ResizeObserver: NoopObserver, IntersectionObserver: NoopObserver });
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({ matches: false, media: query, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false }),
});
Element.prototype.scrollIntoView = () => {};
Element.prototype.hasPointerCapture = () => false;
Element.prototype.releasePointerCapture = () => {};
}
