import { useState, type FormEvent } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import CurrencySelector from "./CurrencySelector";
import { useCurrency } from "@/context/CurrencyContext";
import type { UserPreferences, UserSettingsModalProps } from "@/lib/types";

const UserSettings = ({ theme, onClose, onUpdate }: UserSettingsModalProps) => {
    const { currency, setCurrency } = useCurrency();

    // Modal only renders conditionally (never server-rendered), so reading
    // localStorage in the initializer is safe and matches the source.
    const [settings, setSettings] = useState<UserPreferences>(() => {
        try {
            const saved = JSON.parse(
                localStorage.getItem("userSettings") || "{}",
            ) as Partial<UserPreferences>;
            return {
                notifications: saved.notifications ?? true,
                darkMode: theme === "dark",
                autoSave: saved.autoSave ?? true,
                currency: currency || "USD",
            };
        } catch {
            return {
                notifications: true,
                darkMode: theme === "dark",
                autoSave: true,
                currency: currency || "USD",
            };
        }
    });

    const handleSave = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (settings.currency && settings.currency !== currency) {
            setCurrency(settings.currency);
        }
        onUpdate(settings);
    };

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="gap-0 p-0 sm:max-w-md">
                <DialogHeader className="border-b px-6 py-4">
                    <DialogTitle>Workspace Settings</DialogTitle>
                    <DialogDescription>
                        Configure reporting and workspace preferences.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSave} className="space-y-5 p-6">
                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                            Reporting Currency
                        </label>
                        <CurrencySelector
                            selectedCurrency={settings.currency}
                            onCurrencyChange={(code) =>
                                setSettings((prev) => ({
                                    ...prev,
                                    currency: code,
                                }))
                            }
                            fullWidth={true}
                        />
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                            Amounts are entered in USD and converted using the
                            app&apos;s exchange rates.
                        </p>
                    </div>

                    <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-md">
                        <div className="flex items-center justify-between p-3.5">
                            <div>
                                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                                    Dark Mode
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                    Use dark obsidian surface palette
                                </p>
                            </div>
                            <Switch
                                id="preference-dark-mode"
                                checked={settings.darkMode}
                                onCheckedChange={(checked) =>
                                    setSettings({
                                        ...settings,
                                        darkMode: checked,
                                    })
                                }
                            />
                        </div>

                        <div className="flex items-center justify-between p-3.5">
                            <div>
                                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                                    Auto-Save Drafts
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                    Preserve preferences locally between
                                    sessions
                                </p>
                            </div>
                            <Switch
                                id="preference-auto-save"
                                checked={settings.autoSave}
                                onCheckedChange={(checked) =>
                                    setSettings({
                                        ...settings,
                                        autoSave: checked,
                                    })
                                }
                            />
                        </div>

                        <div className="flex items-center justify-between p-3.5">
                            <div>
                                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                                    Activity Alerts
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                    Show confirmation notices for saved entries
                                </p>
                            </div>
                            <Switch
                                id="preference-notifications"
                                checked={settings.notifications}
                                onCheckedChange={(checked) =>
                                    setSettings({
                                        ...settings,
                                        notifications: checked,
                                    })
                                }
                            />
                        </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-1">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                        >
                            Cancel
                        </Button>
                        <Button type="submit">
                            <Save size={14} />
                            Save Preferences
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default UserSettings;
