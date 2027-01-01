import { useState, type FormEvent } from "react";
import { Save, Edit2 } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { UserProfileProps, User } from "@/lib/types";

interface EditedUser {
    name: string;
    email: string;
    phone: string;
    role: string;
}

const buildEditedUser = (user: User | null): EditedUser => ({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    role: user?.role || "Administrator",
});

const UserProfile = ({ user, onClose, onUpdate }: UserProfileProps) => {
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [editedUser, setEditedUser] = useState<EditedUser>(() =>
        buildEditedUser(user),
    );

    const handleSave = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const trimmedName = editedUser.name.trim();
        if (!trimmedName) {
            toast.error("Name cannot be empty.");
            return;
        }

        setIsSaving(true);
        try {
            const { error } = await authClient.updateUser({
                name: trimmedName,
            });
            if (error) {
                throw new Error(error.message || "Failed to update profile.");
            }
            onUpdate({ ...editedUser, name: trimmedName });
            setIsEditing(false);
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to update profile.",
            );
        } finally {
            setIsSaving(false);
        }
    };

    const handleCancel = () => {
        setEditedUser(buildEditedUser(user));
        setIsEditing(false);
    };

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="gap-0 p-0 sm:max-w-md">
                <DialogHeader className="border-b px-6 py-4">
                    <DialogTitle>Account Profile</DialogTitle>
                    <DialogDescription>
                        View and update your account profile details.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSave} className="space-y-5 p-6">
                    <div className="flex items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-full bg-slate-900 dark:bg-teal-600 text-white flex items-center justify-center font-medium text-sm shrink-0">
                                {editedUser.name?.charAt(0)?.toUpperCase() ||
                                    "U"}
                            </div>
                            <div className="min-w-0">
                                <p className="font-semibold text-sm text-slate-900 dark:text-slate-100 truncate">
                                    {editedUser.name || "Account User"}
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                    {editedUser.role}
                                </p>
                            </div>
                        </div>
                        {!isEditing && (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setIsEditing(true)}
                                className="shrink-0"
                            >
                                <Edit2 />
                                Edit
                            </Button>
                        )}
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                                Full Name
                            </label>
                            <Input
                                type="text"
                                value={editedUser.name}
                                onChange={(e) =>
                                    setEditedUser({
                                        ...editedUser,
                                        name: e.target.value,
                                    })
                                }
                                disabled={!isEditing}
                                className="w-full px-3 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-teal-600"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                                Email Address
                            </label>
                            <Input
                                type="email"
                                value={editedUser.email}
                                disabled
                                className="w-full px-3 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-teal-600"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                                Phone
                            </label>
                            <Input
                                type="tel"
                                value={editedUser.phone}
                                disabled
                                placeholder="Not set"
                                className="w-full px-3 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-teal-600"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                                Role
                            </label>
                            <Input
                                type="text"
                                value={editedUser.role}
                                disabled
                                className="w-full px-3 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-teal-600"
                            />
                        </div>
                    </div>

                    {isEditing && (
                        <div className="flex items-center justify-end gap-2 pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                disabled={isSaving}
                                onClick={handleCancel}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isSaving}>
                                <Save size={14} />
                                {isSaving ? "Saving..." : "Save Changes"}
                            </Button>
                        </div>
                    )}
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default UserProfile;
