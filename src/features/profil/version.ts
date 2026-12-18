/**
 * App-Version und „Was ist neu“ (aus CHANGELOG.md, beim Bauen eingelesen).
 */
import changelog from '../../../CHANGELOG.md?raw';
import { parseChangelog } from './changelog';

export const APP_VERSION: string = __APP_VERSION__;
export const BUILD_DATE: string = __BUILD_DATE__;
export const CHANGELOG = parseChangelog(changelog);
