//It is menu that allow action to be taken on the current list.

import {
  Delete,
  Download,
  Edit,
  Ellipsis,
  MenuIcon,
  Trash,
  Upload,
} from "lucide-react";
import { Button } from "../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../ui/sheet";

import { Input } from "../ui/input";
import { Label } from "../ui/label";
import React, { useState } from "react";
import { bool } from "prop-types";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { changeListName, deleteList } from "@/store/slices/listsSlice";
import { RootState } from "@/store/store";
import { toast } from "sonner";

const iconSize = 16;

//the trigger button will primarily sit in the list heading.
export default function ListMenu() {
  const [openChangeNameSheet, setOpenChangeNameSheet] = useState(false);
  const [openDeleteListSheet, setOpenDeleteListSheet] = useState(false);
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button variant={"ghost"} className="rounded-full">
            <Ellipsis />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" forceMount>
          {/* Edit Name of the list. */}
          <DropdownMenuItem asChild>
            <Button
              className=""
              variant={"ghost"}
              onClick={() => {
                setOpenChangeNameSheet(true);
              }}
            >
              <p className="text-sm font-medium leading-none flex flex-row gap-2">
                <Edit height={iconSize} width={iconSize} color="Orange" />
                <span>Change Name</span>
              </p>
            </Button>
          </DropdownMenuItem>
          {/* Delete the Current List and route to the other list before it or after it. */}
          <DropdownMenuItem asChild>
            <Button
              className=""
              variant={"ghost"}
              onClick={() => {
                setOpenDeleteListSheet(true);
              }}
            >
              <p className="text-sm font-medium leading-none flex flex-row gap-2 w-full">
                <Trash height={iconSize} width={iconSize} color="red" />
                <span>Delete List</span>
              </p>
            </Button>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ChangeName
        openSheet={openChangeNameSheet}
        setOpenSheet={setOpenChangeNameSheet}
      />
      <DeleteList
        openSheet={openDeleteListSheet}
        setOpenSheet={setOpenDeleteListSheet}
      />
    </>
  );
}

type SheetProps = {
  openSheet: boolean;
  setOpenSheet: React.Dispatch<React.SetStateAction<boolean>>;
};

export function ChangeName({ openSheet, setOpenSheet }: SheetProps) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { listName } = useParams();
  const { lists } = useSelector((state: RootState) => state.lists);
  const list = lists.find((l) => l.name === listName);
  const [name, setName] = useState(listName);

  if (!list) return null;

  const handleSave = () => {
    if (!name || !list) return;
    dispatch(changeListName({ listId: list.id, newName: name }));
    navigate(`/lists/${encodeURIComponent(name)}`);
    setOpenSheet(false);
    toast.success(`Name changed to ${name}`);
  };

  return (
    <Sheet key="changeName" open={openSheet} onOpenChange={setOpenSheet}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Change Name</SheetTitle>
          <SheetDescription>
            Change the name of the {listName} list.
          </SheetDescription>
        </SheetHeader>

        <div className="grid flex-1 auto-rows-min gap-6 my-6">
          <div className="grid gap-3">
            <Label htmlFor="sheet-demo-name">Name</Label>
            <Input
              id="sheet-demo-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
        </div>

        <SheetFooter>
          <SheetClose asChild>
            <Button variant="outline">Close</Button>
          </SheetClose>
          <Button onClick={handleSave}>Save changes</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

export function DeleteList({ openSheet, setOpenSheet }: SheetProps) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { listName } = useParams();
  const { lists } = useSelector((state: RootState) => state.lists);
  const list = lists.find((l) => l.name === listName);
  const [name, setName] = useState(listName);

  if (!list) return null;

  const handleDelete = () => {
    if (!list) return;

    // Determine the next list to navigate to
    let nextRoute: string;
    if (lists.length === 1) {
      nextRoute = "/settings"; // fallback if this is the only list
    } else {
      // Find the index of the current list
      const index = lists.findIndex((l) => l.id === list.id);
      // Navigate to the previous list if exists, else next list
      if (index > 0) {
        nextRoute = `/lists/${encodeURIComponent(lists[index - 1].name)}`;
      } else {
        nextRoute = `/lists/${encodeURIComponent(lists[1].name)}`;
      }
    }

    // Delete the list
    dispatch(deleteList(list.id));

    // Close the sheet
    setOpenSheet(false);

    // Navigate to the next list
    navigate(nextRoute);

    // Show confirmation
    toast.success(`Deleted list "${list.name}"`);
  };

  return (
    <Sheet key="changeName" open={openSheet} onOpenChange={setOpenSheet}>
      <SheetContent>
        <SheetHeader className="mb-3">
          <SheetTitle>
            Are you sure you want to delete the list{" "}
            <strong> {listName} </strong>
          </SheetTitle>
          <SheetDescription>
            This action cannot be undone. All your items in this list will be
            permanently deleted.
          </SheetDescription>
        </SheetHeader>

        <SheetFooter>
          <SheetClose asChild>
            <Button variant="outline">Cancel</Button>
          </SheetClose>
          <Button onClick={handleDelete} variant={"destructive"}>
            Delete
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
