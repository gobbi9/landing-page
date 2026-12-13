import { chromium, type Browser } from 'playwright';

export function launch(): Promise<Browser> {
  return chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
}
