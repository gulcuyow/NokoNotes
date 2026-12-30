const fs = require('node:fs');
const path = require('node:path');
const { computeVersionCode } = require('./sync-version');

const PRIVACY_FILE_REF_ID = 'NN0000000000000000000001';
const PRIVACY_BUILD_FILE_ID = 'NN0000000000000000000002';

// NokoNotes 8-language parity (mirrors i18n.js LANGUAGES)
const SUPPORTED_IOS_LOCALES = ['tr', 'en', 'en-GB', 'de', 'fr', 'es', 'it', 'ja'];

/**
 * Mirrors scripts/sync-version.js deterministic build number formula:
 * major * 10000 + minor * 100 + patch (e.g. 1.0.0 -> 10000).
 */
function computeIosBuildNumber(version) {
  return computeVersionCode(version);
}

function escapeXml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function setPlistKeyBlock(xml, key, valueXml) {
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const existingRe = new RegExp(
    `[ \\t]*<key>${escapedKey}</key>\\r?\\n[ \\t]*(?:<(?:string|integer|real)>[\\s\\S]*?</(?:string|integer|real)>|<true\\s*/>|<false\\s*/>|<array>[\\s\\S]*?</array>|<dict>[\\s\\S]*?</dict>|<array\\s*/>|<dict\\s*/>)`,
    'm'
  );
  const replacement = `\t<key>${key}</key>\n${valueXml}`;

  if (existingRe.test(xml)) {
    return xml.replace(existingRe, replacement);
  }
  const closingIdx = xml.lastIndexOf('</dict>');
  if (closingIdx === -1) {
    throw new Error('Malformed Info.plist: missing closing </dict>');
  }
  return `${xml.slice(0, closingIdx)}${replacement}\n${xml.slice(closingIdx)}`;
}

function buildStringArrayXml(items) {
  const lines = items.map((item) => `\t\t<string>${escapeXml(item)}</string>`).join('\n');
  return `\t<array>\n${lines}\n\t</array>`;
}

/**
 * Idempotently configures Info.plist for NokoNotes (100% offline, zero ads/tracking):
 * - Portrait-locked on iPhone, free orientation on iPad (matches CervoCraft <600dp phone / free tablet standard)
 * - 8 supported localizations
 * - Standard HTTPS-only export compliance exemption (ITSAppUsesNonExemptEncryption = false)
 */
function patchInfoPlist(plistXml, options = {}) {
  const appName = (options.appName || 'NokoNotes').trim();
  let out = plistXml.replace(/\r\n/g, '\n');

  out = setPlistKeyBlock(out, 'CFBundleDisplayName', `\t<string>${escapeXml(appName)}</string>`);
  out = setPlistKeyBlock(out, 'CFBundleDevelopmentRegion', '\t<string>en</string>');
  out = setPlistKeyBlock(out, 'CFBundleLocalizations', buildStringArrayXml(SUPPORTED_IOS_LOCALES));

  // iPhone: portrait only; iPad: all orientations
  out = setPlistKeyBlock(
    out,
    'UISupportedInterfaceOrientations',
    buildStringArrayXml(['UIInterfaceOrientationPortrait'])
  );
  out = setPlistKeyBlock(
    out,
    'UISupportedInterfaceOrientations~ipad',
    buildStringArrayXml([
      'UIInterfaceOrientationPortrait',
      'UIInterfaceOrientationPortraitUpsideDown',
      'UIInterfaceOrientationLandscapeLeft',
      'UIInterfaceOrientationLandscapeRight',
    ])
  );

  // Declares no custom non-exempt cryptography so TestFlight never stalls on export compliance
  out = setPlistKeyBlock(out, 'ITSAppUsesNonExemptEncryption', '\t<false/>');

  return out;
}

/**
 * Idempotently patches Xcode project.pbxproj:
 * - Syncs MARKETING_VERSION & CURRENT_PROJECT_VERSION with package.json
 * - Targets both iPhone and iPad (TARGETED_DEVICE_FAMILY = "1,2")
 * - Registers all 8 locales + Base in knownRegions
 * - Bundles PrivacyInfo.xcprivacy into App resources
 * - Optionally applies App-target-only Manual Release signing (never touching Pods)
 */
function patchPbxproj(pbxproj, options) {
  const { marketingVersion, buildNumber, signing } = options;
  let out = pbxproj.replace(/\r\n/g, '\n');

  out = out.replace(/MARKETING_VERSION = [^;]+;/g, `MARKETING_VERSION = ${marketingVersion};`);
  out = out.replace(/CURRENT_PROJECT_VERSION = [^;]+;/g, `CURRENT_PROJECT_VERSION = ${buildNumber};`);
  out = out.replace(/TARGETED_DEVICE_FAMILY = [^;]+;/g, 'TARGETED_DEVICE_FAMILY = "1,2";');

  const profileSpecifier = signing && (signing.profileUuid || signing.profileName);
  if (signing && signing.teamId && profileSpecifier) {
    const safeTeam = String(signing.teamId).trim();
    const safeProfile = String(profileSpecifier).trim().replaceAll('"', '\\"');
    out = out.replace(/ProvisioningStyle = Automatic;/g, 'ProvisioningStyle = Manual;');
    out = out.replace(
      /(\/\* Release \*\/ = \{\s*isa = XCBuildConfiguration;\s*(?:baseConfigurationReference = [^;]+;\s*)?buildSettings = \{\n)([\s\S]*?)(\t\t\t\};)/g,
      (full, header, body, footer) => {
        if (!body.includes('INFOPLIST_FILE = App/Info.plist;')) return full;
        let updated = body.replace(/CODE_SIGN_STYLE = [^;]+;/g, 'CODE_SIGN_STYLE = Manual;');
        const upsert = (src, key, val) => {
          const re = new RegExp(`\\t\\t\\t\\t${key} = [^;]+;`);
          if (re.test(src)) return src.replace(re, `\t\t\t\t${key} = ${val};`);
          return `${src}\t\t\t\t${key} = ${val};\n`;
        };
        updated = upsert(updated, 'CODE_SIGN_IDENTITY', '"Apple Distribution"');
        updated = upsert(updated, 'DEVELOPMENT_TEAM', safeTeam);
        updated = upsert(updated, 'PROVISIONING_PROFILE_SPECIFIER', `"${safeProfile}"`);
        return `${header}${updated}${footer}`;
      }
    );
  }

  out = out.replace(/knownRegions = \(\s*([\s\S]*?)\s*\);/, (_match, body) => {
    const existing = body
      .split(',')
      .map((s) => s.trim().replace(/^"|"$/g, ''))
      .filter(Boolean);
    const merged = Array.from(new Set([...SUPPORTED_IOS_LOCALES, 'Base', ...existing]));
    const formatted = merged
      .map((region) => (region.includes('-') ? `\t\t\t\t"${region}",` : `\t\t\t\t${region},`))
      .join('\n');
    return `knownRegions = (\n${formatted}\n\t\t\t);`;
  });

  if (!out.includes('PrivacyInfo.xcprivacy')) {
    out = out.replace(
      '/* Begin PBXBuildFile section */\n',
      `/* Begin PBXBuildFile section */\n\t\t${PRIVACY_BUILD_FILE_ID} /* PrivacyInfo.xcprivacy in Resources */ = {isa = PBXBuildFile; fileRef = ${PRIVACY_FILE_REF_ID} /* PrivacyInfo.xcprivacy */; };\n`
    );

    out = out.replace(
      '/* Begin PBXFileReference section */\n',
      `/* Begin PBXFileReference section */\n\t\t${PRIVACY_FILE_REF_ID} /* PrivacyInfo.xcprivacy */ = {isa = PBXFileReference; lastKnownFileType = text.xml; path = PrivacyInfo.xcprivacy; sourceTree = "<group>"; };\n`
    );

    out = out.replace(
      /(\/\* App \*\/ = \{\s*isa = PBXGroup;\s*children = \(\n)/,
      `$1\t\t\t\t${PRIVACY_FILE_REF_ID} /* PrivacyInfo.xcprivacy */,\n`
    );

    out = out.replace(
      /(\/\* Resources \*\/ = \{\s*isa = PBXResourcesBuildPhase;[\s\S]*?files = \(\n)/,
      `$1\t\t\t\t${PRIVACY_BUILD_FILE_ID} /* PrivacyInfo.xcprivacy in Resources */,\n`
    );
  }

  return out;
}

function configureIosProject(options = {}) {
  const rootDir = path.resolve(__dirname, '..');
  const iosDir = options.iosDir || path.join(rootDir, 'ios');
  const packageJsonPath = options.packageJsonPath || path.join(rootDir, 'package.json');
  const privacyTemplatePath =
    options.privacyTemplatePath || path.join(rootDir, 'ios-templates', 'PrivacyInfo.xcprivacy');
  const appName = options.appName || 'NokoNotes';
  const envProfileSpecifier = process.env.IOS_PROFILE_UUID || process.env.IOS_PROFILE_NAME;
  const signing =
    options.signing ||
    (process.env.IOS_TEAM_ID && envProfileSpecifier
      ? {
          teamId: process.env.IOS_TEAM_ID,
          profileUuid: process.env.IOS_PROFILE_UUID || undefined,
          profileName: process.env.IOS_PROFILE_NAME || undefined,
        }
      : undefined);

  const infoPlistPath = path.join(iosDir, 'App', 'App', 'Info.plist');
  const pbxprojPath = path.join(iosDir, 'App', 'App.xcodeproj', 'project.pbxproj');
  const privacyDestPath = path.join(iosDir, 'App', 'App', 'PrivacyInfo.xcprivacy');

  if (!fs.existsSync(infoPlistPath) || !fs.existsSync(pbxprojPath)) {
    throw new Error(
      `iOS projesi "${iosDir}" altinda bulunamadi. Once macOS uzerinde "npx cap add ios --packagemanager CocoaPods" calistirin.`
    );
  }
  if (!fs.existsSync(privacyTemplatePath)) {
    throw new Error(`PrivacyInfo.xcprivacy sablonu bulunamadi: "${privacyTemplatePath}".`);
  }

  const pkg = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
  const marketingVersion = String(pkg.version);
  const buildNumber = computeIosBuildNumber(marketingVersion);

  const infoPlist = fs.readFileSync(infoPlistPath, 'utf8');
  fs.writeFileSync(infoPlistPath, patchInfoPlist(infoPlist, { appName }), 'utf8');

  const pbxproj = fs.readFileSync(pbxprojPath, 'utf8');
  fs.writeFileSync(
    pbxprojPath,
    patchPbxproj(pbxproj, { marketingVersion, buildNumber, signing }),
    'utf8'
  );

  fs.copyFileSync(privacyTemplatePath, privacyDestPath);

  return { marketingVersion, buildNumber, infoPlistPath, pbxprojPath, privacyDestPath };
}

if (require.main === module) {
  const result = configureIosProject();
  console.log(
    `iOS projesi yapilandirildi: NokoNotes v${result.marketingVersion} (build ${result.buildNumber}), iPhone portrait / iPad free, PrivacyInfo.xcprivacy eklendi.`
  );
}

module.exports = {
  SUPPORTED_IOS_LOCALES,
  computeIosBuildNumber,
  patchInfoPlist,
  patchPbxproj,
  configureIosProject,
};
