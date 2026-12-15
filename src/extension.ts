import * as vscode from 'vscode';
import { registerRecovery } from './recovery';

export function activate(context: vscode.ExtensionContext): void {
  registerRecovery(context);
}
