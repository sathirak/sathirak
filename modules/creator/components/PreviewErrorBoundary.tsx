"use client";

import { Component, type ReactNode } from "react";

interface Props {
	children: ReactNode;
}

interface State {
	error: Error | null;
}

/**
 * Keeps a broken preview (e.g. an MDX component that isn't defined) from
 * taking down the whole creator page.
 */
export class PreviewErrorBoundary extends Component<Props, State> {
	state: State = { error: null };

	static getDerivedStateFromError(error: Error): State {
		return { error };
	}

	render() {
		if (this.state.error) {
			return (
				<div className="rounded-utility bg-parchment p-3 text-caption text-ink-muted">
					<p className="font-medium text-red-600">Preview error</p>
					<pre className="mt-1 whitespace-pre-wrap break-words font-mono text-fine-print">
						{this.state.error.message}
					</pre>
					<button
						type="button"
						onClick={() => this.setState({ error: null })}
						className="mt-2 rounded-utility border border-hairline px-2 py-1 text-fine-print hover:bg-surface"
					>
						Retry
					</button>
				</div>
			);
		}

		return this.props.children;
	}
}
