import * as vscode from 'vscode';
import { buildRedirectUri } from './auth/loopbackServer.ts';

export const DASHBOARD_URL = 'https://developer.spotify.com/dashboard';
// Must match the `spotifySidebar.redirectPort` default in package.json.
const DEFAULT_REDIRECT_PORT = 8888;
// `<publisher>.<name>#<walkthrough id>`, as declared under `contributes.walkthroughs`.
const WALKTHROUGH_ID = 'alicia111.sidebar-player-for-spotify#spotifySidebar.getStarted';
const CLIENT_ID_PATTERN = /^[0-9a-f]{32}$/i;

export function isValidClientId(value: string): boolean {
  return CLIENT_ID_PATTERN.test(value.trim());
}

export function configuredRedirectUri(): string {
  const port = vscode.workspace.getConfiguration('spotifySidebar').get<number>('redirectPort', DEFAULT_REDIRECT_PORT);
  return buildRedirectUri(port);
}

export async function openDeveloperDashboard(): Promise<void> {
  await vscode.env.openExternal(vscode.Uri.parse(DASHBOARD_URL));
}

export async function copyRedirectUri(): Promise<void> {
  const redirectUri = configuredRedirectUri();
  await vscode.env.clipboard.writeText(redirectUri);
  vscode.window.setStatusBarMessage(`Copied ${redirectUri}`, 4000);
}

export async function openGettingStarted(): Promise<void> {
  await vscode.commands.executeCommand('workbench.action.openWalkthrough', WALKTHROUGH_ID, false);
}

/**
 * Asks for a Client ID, with title-bar buttons that open the Developer Dashboard and copy the Redirect URI,
 * so first-time users can set up their Spotify app without hunting for either.
 * Resolves to the trimmed Client ID, or undefined when the user backs out.
 */
export function promptForClientId(): Promise<string | undefined> {
  const redirectUri = configuredRedirectUri();
  const defaultPrompt = `In the Spotify Developer Dashboard, create an app with Redirect URI ${redirectUri} and "Web API" ticked, then paste its Client ID here.`;
  const openDashboard: vscode.QuickInputButton = { iconPath: new vscode.ThemeIcon('link-external'), tooltip: 'Open Spotify Developer Dashboard' };
  const copyUri: vscode.QuickInputButton = { iconPath: new vscode.ThemeIcon('copy'), tooltip: `Copy Redirect URI (${redirectUri})` };
  const guide: vscode.QuickInputButton = { iconPath: new vscode.ThemeIcon('book'), tooltip: 'Open the step-by-step setup guide' };

  const input = vscode.window.createInputBox();
  input.title = 'Spotify Client ID';
  input.prompt = defaultPrompt;
  input.placeholder = '32 hex characters';
  input.ignoreFocusOut = true;
  input.buttons = [openDashboard, copyUri, guide];

  return new Promise<string | undefined>((resolve) => {
    let isDone = false;
    const finish = (value: string | undefined): void => {
      if (isDone) return;
      isDone = true;
      resolve(value);
      input.dispose();
    };

    input.onDidTriggerButton(async (button) => {
      if (button === openDashboard) {
        await openDeveloperDashboard();
      } else if (button === copyUri) {
        await vscode.env.clipboard.writeText(redirectUri);
        input.prompt = `Copied ${redirectUri}. Paste it under Redirect URIs in your Spotify app, then paste the app's Client ID here.`;
      } else if (button === guide) {
        finish(undefined);
        await openGettingStarted();
      }
    });
    input.onDidChangeValue((value) => {
      input.validationMessage = value.trim() === '' || isValidClientId(value) ? undefined : 'A Client ID is 32 hexadecimal characters';
    });
    input.onDidAccept(() => {
      if (isValidClientId(input.value)) finish(input.value.trim());
    });
    input.onDidHide(() => finish(undefined));
    input.show();
  });
}
