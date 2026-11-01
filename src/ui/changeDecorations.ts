import * as vscode from 'vscode';
import { CommitChanges } from '../core/files/commitChanges';
import { ChangeKind } from '../core/git/types';
import { relativePath, REVIEW_QUERY } from './repositoryPaths';

// Git's colors rather than contributed ones: VS Code does not define CSS
// variables for colors contributed after the theme was applied, which left
// labels uncolored.
const STYLES: Readonly<Record<ChangeKind, { badge: string; tooltip: string; color: string }>> = {
	added: { badge: 'A', tooltip: 'Added in this commit', color: 'gitDecoration.addedResourceForeground' },
	modified: { badge: 'M', tooltip: 'Modified in this commit', color: 'gitDecoration.modifiedResourceForeground' },
	deleted: { badge: 'D', tooltip: 'Deleted in this commit', color: 'gitDecoration.deletedResourceForeground' },
	renamed: { badge: 'R', tooltip: 'Renamed in this commit', color: 'gitDecoration.renamedResourceForeground' },
};

/**
 * The Explorer marks folders holding changes with a dot by propagating file
 * decorations, but propagation is keyed by URI and the query marker on these
 * entries keeps files from counting as children of their folders.
 */
const FOLDER_BADGE = '\u2022';

/** Colors entries of the Files Changed view by what the commit did to them. */
export class ChangeDecorations implements vscode.FileDecorationProvider, vscode.Disposable {
	private readonly emitter = new vscode.EventEmitter<undefined>();
	private readonly subscription: vscode.Disposable;
	readonly onDidChangeFileDecorations = this.emitter.event;

	constructor(private readonly changes: CommitChanges, private readonly root: vscode.Uri) {
		this.subscription = changes.onDidChange(() => this.emitter.fire(undefined));
	}

	provideFileDecoration(uri: vscode.Uri): vscode.FileDecoration | undefined {
		if (uri.query !== REVIEW_QUERY) {
			return undefined;
		}
		const path = relativePath(this.root, uri);
		const kind = path === undefined ? undefined : this.changes.index.kindOf(path);
		if (!path || !kind) {
			return undefined;
		}
		const style = STYLES[kind];
		const badge = this.changes.index.isChangedFile(path) ? style.badge : FOLDER_BADGE;
		return new vscode.FileDecoration(badge, style.tooltip, new vscode.ThemeColor(style.color));
	}

	dispose(): void {
		this.subscription.dispose();
		this.emitter.dispose();
	}
}
