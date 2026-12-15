import * as vscode from 'vscode';

interface Checkpoint {
  version: 1;
  goal: string;
  progress: string;
  nextStep: string;
  savedAt: number;
}

const key = 'agentPoolPlus.recovery.v1';

export function registerRecovery(context: vscode.ExtensionContext): void {
  context.subscriptions.push(
    vscode.commands.registerCommand('agentPoolPlus.saveCheckpoint', async () => {
      if (!vscode.workspace.isTrusted || !vscode.workspace.workspaceFolders?.length) return;
      const goal = await vscode.window.showInputBox({ prompt: 'Task goal (do not include credentials)' });
      if (!goal?.trim()) return;
      const progress = await vscode.window.showInputBox({ prompt: 'Completed work' });
      if (progress === undefined) return;
      const nextStep = await vscode.window.showInputBox({ prompt: 'Next unfinished step' });
      if (!nextStep?.trim()) return;
      const checkpoint: Checkpoint = { version: 1, goal, progress, nextStep, savedAt: Date.now() };
      await context.workspaceState.update(key, checkpoint);
      void vscode.window.showInformationMessage('Recovery checkpoint saved locally.');
    }),
    vscode.commands.registerCommand('agentPoolPlus.reviewCheckpoint', async () => {
      if (!vscode.workspace.isTrusted) return;
      const saved = context.workspaceState.get<Checkpoint>(key);
      if (!saved || saved.version !== 1) {
        void vscode.window.showInformationMessage('No recovery checkpoint.');
        return;
      }
      const doc = await vscode.workspace.openTextDocument({ language: 'markdown', content: [
        '# Task recovery', '', 'Review before resuming with authorized usage.',
        '', '## Goal', saved.goal, '', '## Progress', saved.progress,
        '', '## Next step', saved.nextStep
      ].join('\n') });
      await vscode.window.showTextDocument(doc, { preview: true });
    }),
    vscode.commands.registerCommand('agentPoolPlus.clearCheckpoint', async () => {
      await context.workspaceState.update(key, undefined);
    })
  );
}
