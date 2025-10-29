//Displys the certain list of items given the list name in the url.
//It gets the newInventoryList from the store and filters the item based on the list name.
//It also allows the lookup of items from the old inventory by their identifier.
//Identifier column is set for all lists in the settings page.
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/store/store";
import {
  addListItem,
  updateListItem,
  deleteListItem,
} from "@/store/slices/listsSlice";
import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogContent,
  DialogFooter,
} from "@/components/ui/dialog";
import { Download, Upload } from "lucide-react";
import Papa, { ParseResult } from "papaparse";
import ListMenu from "@/components/lists/ListMenu";

export default function ListPage() {
  const { listName } = useParams();
  const { lists } = useSelector((state: RootState) => state.lists);
  const dispatch = useDispatch();

  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const {
    identifierColumn: skuColumn,
    uploadedData,
    persistentColumns,
  } = useSelector((state: RootState) => state.settings);

  const list = lists.find((l) => l.name === listName);
  const [editingItemIndex, setEditingItemIndex] = useState<number | null>(null);
  const [editingItemData, setEditingItemData] = useState<Record<string, any>>(
    {}
  );

  const [openCreateNewItemModal, setOpenCreateNewItemModal] = useState(false);

  if (!list)
    return <p className="p-6 text-red-600">List “{listName}” not found.</p>;

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, [list]);

  const editItem = (item: Record<string, any>) => {
    const index = list.items.findIndex((i) => i === item);
    if (index !== -1) {
      setEditingItemIndex(index);
      setEditingItemData({ ...item });
    }
  };

  const saveEdit = () => {
    if (editingItemIndex !== null) {
      dispatch(
        updateListItem({
          listId: list.id,
          itemIndex: editingItemIndex,
          updatedItem: editingItemData,
        })
      );
      setEditingItemIndex(null);
      setEditingItemData({});
    }
  };

  const deleteItem = (item: Record<string, any>) => {
    const index = list.items.findIndex((i) => i === item);
    if (index !== -1) {
      dispatch(deleteListItem({ listId: list.id, itemIndex: index }));
    }
  };

  const addItem = (item: Record<string, any>) => {
    dispatch(addListItem({ listId: list.id, item }));
  };

  //Reset search input field.
  const resetInput = () => {
    setSearchTerm("");
  };

  //Highlight existing item in the list by scrolling to it.
  const highlight = (identifierValue: string) => {
    const element = document.getElementById(identifierValue);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "center" });
      element.classList.add("bg-yellow-200");
      setTimeout(() => {
        element.classList.remove("bg-yellow-200");
      }, 10000);
    }
  };

  // Handle Enter key for search
  // Handle search on Enter
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter" || !searchTerm || !skuColumn) return;

    setIsLoading(true);

    // First check if the item already exists in newInventory
    const existsInNewInventory = list.items.some(
      (item) =>
        String(item[skuColumn] || "").toLowerCase() === searchTerm.toLowerCase()
    );

    if (existsInNewInventory) {
      setIsLoading(false);
      toast.warning(
        `Item with ${skuColumn} "${searchTerm}" already exists in new inventory`
      );
      //Highlight the existing item in the list
      highlight(searchTerm);
      setSearchTerm("");
      return; // stop further checks
    }

    // Then check if the item exists in the full items list (CSV)
    const found = uploadedData.find((item) =>
      String(item[skuColumn] || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
    );
    setIsLoading(false);

    if (found) {
      // Filter only persistent columns
      const filteredItem = Object.fromEntries(
        Object.entries(found).filter(([key]) => persistentColumns.includes(key))
      );

      //Save to the list in the store
      dispatch(addListItem({ listId: list.id, item: filteredItem }));
      resetInput();
      toast.success(`Found product: ${found["Name"] || "Unknown"}`);
    } else {
      //TODO: Implement create new item functionality here.
      toast.error(`No product found with ${skuColumn}: "${searchTerm}"`);
      setOpenCreateNewItemModal(true);
    }
  };

  return (
    <div className="p-6 w-full">
      <div className="flex items-center justify-between mb-4">
        <p className="text-4xl font-bold mb-4">{list.name}</p>
        <div>
          <ImportCsvModal />
          <DownloadCSV
            listItems={list.items}
            listName={listName ? listName : ""}
          />
          <ListMenu />
        </div>
      </div>
      <div className="">
        <Label htmlFor="search" className="mb-2 block">
          Search Product
        </Label>
        <Input
          id="search"
          value={searchTerm}
          ref={inputRef}
          onChange={(e) => setSearchTerm(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={`Enter value for ${skuColumn || "selected SKU column"}`}
          className="p-2"
          disabled={isLoading || !skuColumn}
          aria-label={`Search product by ${skuColumn || "selected SKU column"}`}
        />
      </div>
      <ListPreview
        listItems={list.items}
        saveColumns={persistentColumns}
        editItem={editItem}
        deleteItem={deleteItem}
        uniqueIdentifier={skuColumn || ""}
      />
      {/* Edit Modal / Form */}
      {editingItemIndex !== null && (
        <Dialog open={true} onOpenChange={() => setEditingItemIndex(null)}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Edit Item</DialogTitle>
              <DialogDescription>
                Modify the details of the inventory item.
              </DialogDescription>
            </DialogHeader>

            <div className="py-4">
              {persistentColumns.map((col) => (
                <div key={col} className="mb-2">
                  <Label className="block mb-1 font-medium">{col}</Label>
                  <Input
                    value={editingItemData[col] || ""}
                    onChange={(e) =>
                      setEditingItemData((prev) => ({
                        ...prev,
                        [col]: e.target.value,
                      }))
                    }
                    placeholder={`Enter ${col}`}
                  />
                </div>
              ))}
            </div>

            <DialogFooter>
              <DialogClose asChild>
                <Button
                  variant="outline"
                  onClick={() => setEditingItemIndex(null)}
                >
                  Cancel
                </Button>
              </DialogClose>
              <Button onClick={saveEdit}>Save</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
      <CreateListItemModal
        searchTerm={searchTerm}
        openCreateNewItemModal={openCreateNewItemModal}
        setOpenCreateNewItemModal={setOpenCreateNewItemModal}
        resetInput={resetInput}
      />
    </div>
  );
}

interface ListPreviewProps {
  listItems: Record<string, any>[];
  saveColumns: string[];
  editItem: (item: Record<string, any>) => void;
  deleteItem: (item: Record<string, any>) => void;
  uniqueIdentifier: string;
}

// Component to preview list items with edit and delete options.
function ListPreview({
  listItems,
  saveColumns,
  editItem,
  deleteItem,
  uniqueIdentifier,
}: ListPreviewProps) {
  if (!listItems || listItems.length === 0) {
    return <p className="text-sm text-gray-500 mt-4">No items in this list.</p>;
  }

  return (
    <Card className="mt-4">
      <CardHeader>
        <CardTitle>List Items</CardTitle>
      </CardHeader>
      <CardContent>
        <table className="w-full table-auto mb-4">
          <thead>
            <tr>
              {saveColumns.map((col) => (
                <th
                  key={col}
                  className="border px-2 py-1 text-left bg-gray-100"
                >
                  {col}
                </th>
              ))}
              <th className="border px-2 py-1 bg-gray-100">Actions</th>
            </tr>
          </thead>
          <tbody>
            {listItems.map((item, index) => (
              <tr key={index} id={item[uniqueIdentifier || ""]}>
                {saveColumns.map((col) => (
                  <td key={col} className="border px-2 py-1">
                    {item[col] || "N/A"}
                  </td>
                ))}
                <td className="border px-2 py-1">
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => editItem(item)}
                      aria-label={`Edit item`}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deleteItem(item)}
                      aria-label={`Delete item`}
                    >
                      Delete
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}

//Function to create and add a new item given the persistent columns name, unique identifier name, unique identifier value and the add item dispatch function.

//Component to import csv data from a file and add each item to the current list. And also be able to undo the import.
export function ImportCsvModal() {
  const [showDialog, setShowDialog] = useState(false);
  const [csvData, setCsvData] = useState<Record<string, any>[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const dispatch = useDispatch();
  const { listName } = useParams();
  const { lists } = useSelector((state: RootState) => state.lists);
  const list = lists.find((l) => l.name === listName);

  //Get the persisted columns from the settings store.
  const { persistentColumns, identifierColumn } = useSelector(
    (state: RootState) => state.settings
  );

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      toast.error("No file selected");
      return;
    }

    setIsLoading(true);
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (result: ParseResult<Record<string, any>>) => {
        if (!result.meta.fields || result.meta.fields.length === 0) {
          toast.error("CSV has no valid headers");
          setIsLoading(false);
          return;
        }

        const parsedItems = result.data.map((item) =>
          Object.fromEntries(
            Object.entries(item).map(([key, value]) => [
              key,
              String(value || ""),
            ])
          )
        );

        setCsvData(parsedItems);
        setIsLoading(false);
        toast.success(
          `Successfully loaded ${parsedItems.length} items from CSV`
        );
      },
      error: (error) => {
        toast.error(`Error parsing CSV: ${error.message}`);
        setIsLoading(false);
      },
    });
  };

  //Save the uploaded CSV data to the current list in the store.
  const saveCsvDataToList = () => {
    let skippedItems = [];
    if (!list) {
      toast.error("No list selected");
      return;
    }

    const filteredCsvData = csvData.map((item) =>
      Object.fromEntries(
        Object.entries(item).filter(([key]) => persistentColumns.includes(key))
      )
    );

    filteredCsvData.forEach((item) => {
      if (
        list.items.filter(
          (i) => i[identifierColumn || ""] === item[identifierColumn || ""]
        ).length > 0
      ) {
        //Skip adding duplicate items based on identifier column
        skippedItems.push(item);
        return;
      }
      dispatch(addListItem({ listId: list.id, item }));
    });

    toast.success(
      `Imported ${csvData.length - skippedItems.length} items to list "${
        list.name
      }"`
    );
    if (skippedItems.length > 0) {
      toast.warning(
        `Skipped ${skippedItems.length} duplicate items based on identifier column "${identifierColumn}"`
      );
    }
    setCsvData([]);
    setShowDialog(false);
  };

  return (
    <Dialog open={showDialog} onOpenChange={setShowDialog}>
      <DialogTrigger asChild>
        <Button variant="ghost" onClick={() => setShowDialog(true)}>
          <Upload className="h-5 w-5" />
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Import CSV Data</DialogTitle>
          <DialogDescription>Upload CSV data to this list.</DialogDescription>
        </DialogHeader>

        <div className="mb-4">
          <Label htmlFor="csvUpload" className="mb-2 block">
            Upload Inventory CSV
          </Label>
          <Input
            id="csvUpload"
            type="file"
            accept=".csv"
            ref={fileInputRef}
            onChange={handleFileUpload}
            className="p-2"
            disabled={isLoading}
            aria-label="Upload inventory CSV file"
          />

          {/* Display Uploaded CSV data. */}
          {csvData.length > 0 && (
            <div className="mt-4 max-h-64 overflow-y-auto overflow-x-scroll">
              <table className="w-full table-auto mb-4">
                <thead>
                  <tr>
                    {Object.keys(csvData[0]).map((col) => (
                      <th
                        key={col}
                        className="border px-2 py-1 text-left bg-gray-100"
                      >
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {csvData.slice(0, 10).map((item, index) => (
                    <tr key={index}>
                      {Object.keys(item).map((col) => (
                        <td key={col} className="border px-2 py-1">
                          {item[col] || "N/A"}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Give button to add list items to the current list. */}
          <div className="flex justify-end gap-2 mt-4">
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button onClick={saveCsvDataToList} variant={"default"}>
              Save
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

//Modal component to create a new list item.
type CreateListItemModalProps = {
  searchTerm: string;
  showDialogTrigger?: boolean;
  openCreateNewItemModal: boolean;
  setOpenCreateNewItemModal: (open: boolean) => void;
  resetInput: () => void;
};
export function CreateListItemModal({
  searchTerm,
  showDialogTrigger,
  openCreateNewItemModal,
  setOpenCreateNewItemModal,
  resetInput,
}: CreateListItemModalProps) {
  const [itemData, setItemData] = useState<Record<string, any>>({});
  const dispatch = useDispatch();
  const { listName } = useParams();
  const { lists } = useSelector((state: RootState) => state.lists);
  const list = lists.find((l) => l.name === listName);

  const { persistentColumns, identifierColumn } = useSelector(
    (state: RootState) => state.settings
  );

  persistentColumns.forEach((col) => {
    if (!(col in itemData)) {
      itemData[col] = "";
    }
  });

  itemData[identifierColumn || ""] = searchTerm;

  return (
    <Dialog
      open={openCreateNewItemModal}
      onOpenChange={setOpenCreateNewItemModal}
    >
      {showDialogTrigger && (
        <DialogTrigger asChild>
          <Button
            variant="outline"
            onClick={() => setOpenCreateNewItemModal(true)}
          >
            Create New Item
          </Button>
        </DialogTrigger>
      )}

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create a New Item</DialogTitle>
          <DialogDescription>
            Fill in the details for the new inventory item.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          {persistentColumns.map((col) => (
            <div key={col} className="mb-2">
              <Label className="block mb-1 font-medium">{col}</Label>
              <Input
                value={itemData[col] || ""}
                onChange={(e) =>
                  setItemData((prev) => ({
                    ...prev,
                    [col]: e.target.value,
                  }))
                }
                placeholder={`Enter ${col}`}
              />
            </div>
          ))}
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" onClick={resetInput}>
              Cancel
            </Button>
          </DialogClose>
          <Button
            onClick={() => {
              if (!list) {
                toast.error("No list selected");
                return;
              }
              dispatch(addListItem({ listId: list.id, item: itemData }));
              toast.success(`Item created successfully`);
              setItemData({});
              resetInput();
              setOpenCreateNewItemModal(false);
            }}
          >
            Create Item
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

//Download the current list items in the csv format.
type DownloadCSVProps = {
  listItems: Record<string, any>[];
  listName: string;
};

export function DownloadCSV({ listItems, listName }: DownloadCSVProps) {
  const handleDownload = () => {
    if (!listItems || listItems.length === 0) {
      alert("No items available to download.");
      return;
    }

    // Extract CSV headers from keys of first object
    const headers = Object.keys(listItems[0]);
    const csvRows = [
      headers.join(","), // header row
      ...listItems.map((item) =>
        headers.map((header) => JSON.stringify(item[header] ?? "")).join(",")
      ),
    ];

    const csvData = csvRows.join("\n");

    // Create blob and trigger download
    const blob = new Blob([csvData], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${
      listName || "list"
    }_${new Date().toISOString()}inventory.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Button variant="ghost" onClick={handleDownload} aria-label="Download CSV">
      <Download className="h-5 w-5" />
    </Button>
  );
}
