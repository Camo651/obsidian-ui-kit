import { type App, Modal } from "obsidian";

/** Ask for one name. */
export class NameDialog extends Modal {
	constructor(
		app: App,
		private heading: string,
		private placeholder: string,
		private onSubmit: (name: string) => void,
		private submitLabel = "Create",
	) {
		super(app);
	}

	onOpen(): void {
		this.titleEl.setText(this.heading);
		const input = this.contentEl.createEl("input", {
			type: "text",
			cls: "uik-name-input",
			attr: { placeholder: this.placeholder },
		});
		const row = this.contentEl.createDiv({ cls: "modal-button-container" });
		const ok = row.createEl("button", { text: this.submitLabel, cls: "mod-cta" });
		const submit = () => {
			const name = input.value.trim();
			if (!name) return;
			this.close();
			this.onSubmit(name);
		};
		ok.addEventListener("click", submit);
		input.addEventListener("keydown", (ev) => {
			if (ev.key !== "Enter" || ev.isComposing) return;
			ev.preventDefault();
			ev.stopPropagation();
			submit();
		});
		window.setTimeout(() => input.focus(), 0);
	}

	onClose(): void {
		this.contentEl.empty();
	}
}

/** Check before something is destroyed. Focus starts on Cancel. */
export class ConfirmDialog extends Modal {
	constructor(
		app: App,
		private heading: string,
		private message: string,
		private confirmLabel: string,
		private onConfirm: () => void,
	) {
		super(app);
	}

	onOpen(): void {
		this.titleEl.setText(this.heading);
		this.contentEl.createEl("p", { text: this.message });
		const row = this.contentEl.createDiv({ cls: "modal-button-container" });
		const ok = row.createEl("button", { text: this.confirmLabel, cls: "mod-warning" });
		const cancel = row.createEl("button", { text: "Cancel" });
		ok.addEventListener("click", () => {
			this.close();
			this.onConfirm();
		});
		cancel.addEventListener("click", () => this.close());
		window.setTimeout(() => cancel.focus(), 0);
	}

	onClose(): void {
		this.contentEl.empty();
	}
}
