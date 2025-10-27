import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { createList } from "@/store/slices/listsSlice";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function CreateListModal() {
  const dispatch = useDispatch();
  const { uploadedData, persistentColumns } = useSelector(
    (state: RootState) => state.settings
  );

  const [open, setOpen] = useState(false);
  const [listName, setListName] = useState("");

  const handleCreate = () => {
    if (!listName.trim()) {
      toast.error("Please enter a list name");
      return;
    }

    if (uploadedData.length === 0) {
      toast.error("Please upload inventory data in Settings first");
      return;
    }

    if (persistentColumns.length === 0) {
      toast.error("Please select persistent columns in Settings first");
      return;
    }

    dispatch(createList({ name: listName, items: [] }));
    toast.success(`List "${listName}" created successfully`);
    setListName("");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="w-full" variant="outline">
          Create New List
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create a New List</DialogTitle>
          <DialogDescription>
            Name your new inventory list. It will include only the persistent
            columns you defined in the Settings page.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          <Input
            value={listName}
            onChange={(e) => setListName(e.target.value)}
            placeholder="Enter list name"
          />
        </div>

        <DialogFooter>
          <Button onClick={handleCreate}>Create List</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
