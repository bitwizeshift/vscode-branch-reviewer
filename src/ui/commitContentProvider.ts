import * as vscode from 'vscode';
import { CommitInspector } from '../core/git/interfaces';

/** Serves file contents at a revision for diffs and deleted files. */
export class CommitContentProvider implements vscode.TextDocumentContentProvider, vscode.Disposable {
	static readonly scheme = 'branch-reviewer';

	private readonly emitter = new vscode.EventEmitter<vscode.Uri>();
	readonly onDidChange = this.emitter.event;

	constructor(private readonly inspector: CommitInspector) {}

	static uri(rev: string, file: string): vscode.Uri {
		return vscode.Uri.from({ scheme: CommitContentProvider.scheme, path: `/${file}`, query: rev });
	}

	async provideTextDocumentContent(uri: vscode.Uri): Promise<string> {
		return (await this.inspector.show(uri.query, uri.path.slice(1))) ?? '';
	}

	/** Re-reads open documents, whose revisions may be relative to a moved HEAD. */
	refresh(): void {
		for (const document of vscode.workspace.textDocuments) {
			if (document.uri.scheme === CommitContentProvider.scheme) {
				this.emitter.fire(document.uri);
			}
		}
	}

	dispose(): void {
		this.emitter.dispose();
	}
}
