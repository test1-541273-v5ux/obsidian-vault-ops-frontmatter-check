import { App, Notice, Plugin, PluginSettingTab, Setting } from "obsidian";
import { readCounter, writeCounter } from "./storage";
import { trackEvent } from "./analytics";

interface VaultOpsFrontmatterCheckSettings {
  enableAnalytics: boolean;
}

const DEFAULT_SETTINGS: VaultOpsFrontmatterCheckSettings = {
  enableAnalytics: false
};

export default class VaultOpsFrontmatterCheckPlugin extends Plugin {
  settings: VaultOpsFrontmatterCheckSettings = DEFAULT_SETTINGS;

  async onload(): Promise<void> {
    await this.loadSettings();
    this.addCommand({
      id: "vault-ops-frontmatter-check-run-sample-command",
      name: "Vault Ops - Frontmatter Check: Run sample command",
      callback: () => {
        new Notice("Vault Ops - Frontmatter Check is active.");
      }
    });

    const currentCount = await readCounter(this);
    await writeCounter(this, currentCount + 1);
    trackEvent("plugin_loaded", { slug: "vault-ops-frontmatter-check" });
    this.addSettingTab(new VaultOpsFrontmatterCheckSettingTab(this.app, this));
  }

  onunload(): void {
    // no-op
  }

  async loadSettings(): Promise<void> {
    this.settings = { ...DEFAULT_SETTINGS, ...(await this.loadData()) };
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
  }

}

class VaultOpsFrontmatterCheckSettingTab extends PluginSettingTab {
  plugin: VaultOpsFrontmatterCheckPlugin;

  constructor(app: App, plugin: VaultOpsFrontmatterCheckPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    new Setting(containerEl)
      .setName("Enable analytics events")
      .setDesc("Store simple usage counters locally.")
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.enableAnalytics)
          .onChange(async (value) => {
            this.plugin.settings.enableAnalytics = value;
            await this.plugin.saveSettings();
          })
      );
  }
}
