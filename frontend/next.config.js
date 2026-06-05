/** @type {import('next').NextConfig} */
if (typeof globalThis !== 'undefined') {
  try {
    if (globalThis.localStorage) {
      delete globalThis.localStorage;
    }
  } catch (e) {
    globalThis.localStorage = {
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {},
      clear: () => {},
      key: () => null,
      length: 0
    };
  }
}

const nextConfig = {
  /* config options here */
};

module.exports = nextConfig;
