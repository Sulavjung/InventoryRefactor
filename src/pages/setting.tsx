import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Papa, { ParseResult } from "papaparse";
import { toast } from "sonner";
import { RootState } from "@/store/store";
import {
  setUploadedData,
  addPersistentColumn,
  removePersistentColumn,
  setIdentifierColumn,
} from "@/store/slices/settingSlice";

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/card";

type Item = Record<string, string>;

export default function SettingsPage() {
  const dispatch = useDispatch();
  const { uploadedData, persistentColumns, identifierColumn } = useSelector(
    (state: RootState) => state.settings
  );

  const [headers, setHeaders] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [csvLoaded, setCsvLoaded] = useState(false);

  //Use Effect to load existing headers if uploadedData exists
  useState(() => {
    if (uploadedData.length > 0) {
      setHeaders(Object.keys(uploadedData[0]));
      setCsvLoaded(true);
    }
  });

  // ✅ Handle CSV file upload
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      toast.error("No file selected");
      return;
    }

    setIsLoading(true);
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (result: ParseResult<Item>) => {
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

        dispatch(setUploadedData(parsedItems));
        setHeaders(result.meta.fields);
        setCsvLoaded(true);
        toast.success("CSV uploaded successfully");
        setIsLoading(false);
      },
      error: (error: Error) => {
        toast.error(`Failed to parse CSV: ${error.message}`);
        setIsLoading(false);
      },
    });
  };

  // ✅ Toggle persistent column
  const handleColumnToggle = (column: string) => {
    if (persistentColumns.includes(column)) {
      dispatch(removePersistentColumn(column));
    } else {
      dispatch(addPersistentColumn(column));
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-3xl">
      <h1 className="text-2xl font-bold mb-6">⚙️ Settings</h1>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Upload Inventory Data</CardTitle>
          <CardDescription>
            Upload your main inventory CSV file to extract column names.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Label htmlFor="csvUpload" className="mb-2 block">
            Select CSV File
          </Label>
          <Input
            id="csvUpload"
            type="file"
            accept=".csv"
            onChange={handleFileUpload}
            disabled={isLoading}
          />
          {isLoading && (
            <p className="text-sm text-gray-500 mt-2">Loading...</p>
          )}
          {csvLoaded && (
            <p className="text-sm text-green-600 mt-2">
              ✅ CSV loaded with {uploadedData.length} rows.
            </p>
          )}
        </CardContent>
      </Card>

      {csvLoaded && headers.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Select Persistent Columns</CardTitle>
            <CardDescription>
              These columns will be saved in each new inventory list.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {headers.map((header) => (
                <Button
                  key={header}
                  variant={
                    persistentColumns.includes(header) ? "default" : "outline"
                  }
                  onClick={() => handleColumnToggle(header)}
                  size="sm"
                >
                  {header}
                </Button>
              ))}
            </div>

            {persistentColumns.length > 0 && (
              <div className="mt-4">
                <h3 className="font-semibold text-sm mb-1">
                  Selected Columns:
                </h3>
                <p className="text-gray-700 text-sm">
                  {persistentColumns.join(", ")}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {headers.length > 0 && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Set Identifier Column</CardTitle>
            <CardDescription>
              Choose which column acts as the unique identifier for items.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <select
              className="border rounded px-3 py-2"
              value={identifierColumn || ""}
              onChange={(e) => dispatch(setIdentifierColumn(e.target.value))}
            >
              <option value="">-- Select Identifier Column --</option>
              {headers.map((header) => (
                <option key={header} value={header}>
                  {header}
                </option>
              ))}
            </select>
            {identifierColumn && (
              <p className="mt-2 text-sm text-green-600">
                ✅ Identifier set to <strong>{identifierColumn}</strong>
              </p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
