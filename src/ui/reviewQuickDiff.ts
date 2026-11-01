import * as vscode from 'vscode';
import { CommitChanges } from '../core/files/commitChanges';
import { CommitContentProvider } from './commitContentProvider';
import { relativePath } from './repositoryPaths';

/**
 * Lets the editor's quick diff compare files the commit under review
 * changed against its parent, which brings the built-in gutter, peek and
 * revert actions with it.
 */
export class ReviewQuickDiff implements vscode.Disposable {
	private control: vscode.SourceControl | undefined;
	private readonly subscription: vscode.Disposable;

	constructor(private readonly changes: CommitChanges, private readonly root: vscode.Uri) {
		this.subscription = changes.onDidChange(() => this.reset());
		this.reset();
	}

	/**
	 * Editors only ask for an original again when a source control is
	 * added, so a fresh one is registered whenever the reviewed changes do.
	 */
	private reset(): void {
		this.control?.dispose();
		this.control = undefined;
		if (this.changes.rev === undefined) {
			return;
		}
		const control = vscode.scm.createSourceControl('branchReviewer', 'Branch Reviewer', this.root);
		control.inputBox.visible = false;
		control.quickDiffProvider = { provideOriginalResource: uri => this.original(uri) };
		this.control = control;
	}

	private original(uri: vscode.Uri): vscode.Uri | undefined {
		const rev = this.changes.rev;
		const path = relativePath(this.root, uri);
		const original = path === undefined ? undefined : this.changes.index.originalPath(path);
		return rev && original !== undefined ? CommitContentProvider.uri(`${rev}^`, original) : undefined;
	}

	dispose(): void {
		this.subscription.dispose();
		this.control?.dispose();
	}
}
