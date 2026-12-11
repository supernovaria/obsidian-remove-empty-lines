import { Editor, MarkdownView, Notice, Plugin } from "obsidian";

/** True for lines that are empty or contain only whitespace. */
const isBlank = (line: string): boolean => line.trim().length === 0;

export default class RemoveEmptyLinesPlugin extends Plugin {
	async onload() {
		this.addCommand({
			id: "remove-empty-lines",
			name: "Remove empty lines",
			editorCallback: (editor: Editor) => this.removeEmptyLines(editor),
		});

		this.addCommand({
			id: "remove-empty-lines-current-section",
			name: "Remove empty lines from current section",
			editorCallback: (editor: Editor) => this.removeEmptyLinesFromCurrentSection(editor),
		});

		this.addRibbonIcon(
			"eraser",
			"Remove empty lines (Shift+click for current section/heading)",
			(evt: MouseEvent) => {
				const view = this.app.workspace.getActiveViewOfType(MarkdownView);
				if (!view) return;
				if (evt.shiftKey) {
					this.removeEmptyLinesFromCurrentSection(view.editor);
				} else {
					this.removeEmptyLines(view.editor);
				}
			}
		);
	}

	/** Removes empty lines from the selection, or from the whole file if nothing is selected. */
	removeEmptyLines(editor: Editor) {
		const selection = editor.getSelection();
		const hasSelection = selection.length > 0;
		const lines = (hasSelection ? selection : editor.getValue()).split("\n");
		const kept = lines.filter((line) => !isBlank(line));
		const removed = lines.length - kept.length;

		if (removed === 0) {
			new Notice("Nothing to be removed");
			return;
		}

		if (hasSelection) {
			editor.replaceSelection(kept.join("\n"));
		} else {
			editor.setValue(kept.join("\n"));
		}
		new Notice(`Removed ${removed} empty line(s)`);
	}

	/**
	 * Removes empty lines from the selection; otherwise from the heading section
	 * when the cursor is on a heading, or from the current paragraph.
	 */
	removeEmptyLinesFromCurrentSection(editor: Editor) {
		const selection = editor.getSelection();
		if (selection.length > 0) {
			const lines = selection.split("\n");
			const kept = lines.filter((line) => !isBlank(line));
			const removed = lines.length - kept.length;
			if (removed > 0) {
				editor.replaceSelection(kept.join("\n"));
				new Notice(`Removed ${removed} empty line(s) from selection`);
			} else {
				new Notice("Nothing to be removed from selection");
			}
			return;
		}

		const currentLine = editor.getCursor().line;
		const allLines = editor.getValue().split("\n");

		if (/^#+\s/.test(allLines[currentLine])) {
			this.processHeadingSection(editor, currentLine, allLines);
		} else {
			this.processCurrentParagraph(editor, currentLine, allLines);
		}
	}

	/** The section runs from the heading to just before the next heading of the same or higher level. */
	private processHeadingSection(editor: Editor, headingLine: number, allLines: string[]) {
		const level = allLines[headingLine].match(/^(#+)/)![1].length;
		let endLine = allLines.length - 1;

		for (let i = headingLine + 1; i < allLines.length; i++) {
			const match = allLines[i].match(/^(#+)\s/);
			if (match && match[1].length <= level) {
				endLine = i - 1;
				break;
			}
		}

		this.processLineRange(editor, headingLine, endLine, allLines, "heading section");
	}

	/** The paragraph is the run of non-empty lines around the cursor. */
	private processCurrentParagraph(editor: Editor, currentLine: number, allLines: string[]) {
		let startLine = 0;
		for (let i = currentLine; i >= 0; i--) {
			if (isBlank(allLines[i])) {
				startLine = i + 1;
				break;
			}
		}

		let endLine = allLines.length - 1;
		for (let i = currentLine; i < allLines.length; i++) {
			if (isBlank(allLines[i])) {
				endLine = i - 1;
				break;
			}
		}

		this.processLineRange(editor, startLine, endLine, allLines, "paragraph");
	}

	private processLineRange(
		editor: Editor,
		startLine: number,
		endLine: number,
		allLines: string[],
		sectionType: string
	) {
		const sectionLines = allLines.slice(startLine, endLine + 1);
		const kept = sectionLines.filter((line) => !isBlank(line));
		const removed = sectionLines.length - kept.length;

		if (removed === 0) {
			new Notice(`Nothing to be removed from ${sectionType}`);
			return;
		}

		editor.replaceRange(
			kept.join("\n"),
			{ line: startLine, ch: 0 },
			{ line: endLine, ch: allLines[endLine].length }
		);
		new Notice(`Removed ${removed} empty line(s) from ${sectionType}`);
	}
}
