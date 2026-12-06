/// <reference types="node" />
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';

import appJson from './app.json';
import packageJson from './package.json';

describe('app.json', () => {
  it('targets Android, iOS and web', () => {
    expect(appJson.expo.platforms).toEqual(['ios', 'android', 'web']);
  });

  // Web bundles alias react-native to react-native-web. Without it every web bundle fails with
  // `Unable to resolve "react-native-web/dist/index"` (issues/2026-11-12-web-bundle-react-native-web).
  it('installs react-native-web for the web build', () => {
    expect(packageJson.dependencies).toHaveProperty('react-native-web');
  });

  // Icons are only read at prebuild time, so a wrong path would first show up as a failed native build.
  it('points every icon and splash image at a file that exists', () => {
    const { expo } = appJson;
    const splash = expo.plugins.find((plugin) => Array.isArray(plugin) && plugin[0] === 'expo-splash-screen') as
      | [string, { image: string }]
      | undefined;
    const paths = [
      expo.icon,
      `${expo.ios.icon}/icon.json`,
      expo.android.adaptiveIcon.foregroundImage,
      expo.android.adaptiveIcon.backgroundImage,
      expo.android.adaptiveIcon.monochromeImage,
      expo.web.favicon,
      splash?.[1].image ?? 'missing splash plugin',
    ];
    expect(paths.filter((path) => !existsSync(join(__dirname, path)))).toEqual([]);
  });

  it('ships every layer the iOS icon file references', () => {
    const iconDir = join(__dirname, appJson.expo.ios.icon);
    const icon = JSON.parse(readFileSync(join(iconDir, 'icon.json'), 'utf8')) as {
      groups: { layers: { 'image-name': string }[] }[];
    };
    const images = icon.groups.flatMap((group) => group.layers.map((layer) => layer['image-name']));
    expect(images.length).toBeGreaterThan(0);
    expect(images.filter((image) => !existsSync(join(iconDir, 'Assets', image)))).toEqual([]);
  });
});
