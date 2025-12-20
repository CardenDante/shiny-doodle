"use client";

import { useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Plus, Check } from "lucide-react";

type Item = {
  id: number;
  name: string;
  type: string;
};

type Formula = {
  id: number;
  name: string;
  code: string;
  targetItemId: number;
  targetItemName?: string;
  targetBatchSizeKg: number;
  ingredients?: Ingredient[];
};

type Ingredient = {
  id: number;
  rawItemId: number;
  rawItemName?: string;
  qtyPerBatchKg: number;
};

type Batch = {
  id: number;
  batchNumber: string;
  formulaId: number;
  formulaName?: string;
  date: string;
  shift: string;
  status: string;
  actualQtyKg: number | null;
  notes: string | null;
};

export default function ProductionPage() {
  const [formulas, setFormulas] = useState<Formula[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [formulaDialogOpen, setFormulaDialogOpen] = useState(false);
  const [batchDialogOpen, setBatchDialogOpen] = useState(false);
  const [completeDialogOpen, setCompleteDialogOpen] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  const [formulaFormData, setFormulaFormData] = useState({
    name: "",
    code: "",
    targetItemId: "",
    targetBatchSizeKg: 0,
    ingredients: [] as { rawItemId: string; qtyPerBatchKg: number }[],
  });
  const [batchFormData, setBatchFormData] = useState({
    formulaId: "",
    date: new Date().toISOString().split("T")[0],
    shift: "morning",
    notes: "",
  });
  const [completeFormData, setCompleteFormData] = useState({
    actualQtyKg: 0,
  });
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchItems();
    fetchFormulas();
    fetchBatches();
  }, []);

  async function fetchItems() {
    try {
      const res = await fetch("/api/items");
      const data = await res.json();
      setItems(data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch items",
        variant: "destructive",
      });
    }
  }

  async function fetchFormulas() {
    try {
      const res = await fetch("/api/formulas");
      const data = await res.json();
      setFormulas(data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch formulas",
        variant: "destructive",
      });
    }
  }

  async function fetchBatches() {
    try {
      const res = await fetch("/api/batches");
      const data = await res.json();
      setBatches(data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch batches",
        variant: "destructive",
      });
    }
  }

  function addIngredient() {
    setFormulaFormData({
      ...formulaFormData,
      ingredients: [
        ...formulaFormData.ingredients,
        { rawItemId: "", qtyPerBatchKg: 0 },
      ],
    });
  }

  function removeIngredient(index: number) {
    setFormulaFormData({
      ...formulaFormData,
      ingredients: formulaFormData.ingredients.filter((_, i) => i !== index),
    });
  }

  function updateIngredient(
    index: number,
    field: string,
    value: string | number
  ) {
    const updated = [...formulaFormData.ingredients];
    updated[index] = { ...updated[index], [field]: value };
    setFormulaFormData({ ...formulaFormData, ingredients: updated });
  }

  async function handleFormulaSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/formulas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formulaFormData.name,
          code: formulaFormData.code,
          targetItemId: parseInt(formulaFormData.targetItemId),
          targetBatchSizeKg: formulaFormData.targetBatchSizeKg,
          ingredients: formulaFormData.ingredients.map((ing) => ({
            rawItemId: parseInt(ing.rawItemId),
            qtyPerBatchKg: ing.qtyPerBatchKg,
          })),
        }),
      });

      if (res.ok) {
        toast({
          title: "Success",
          description: "Formula created successfully",
        });
        setFormulaDialogOpen(false);
        setFormulaFormData({
          name: "",
          code: "",
          targetItemId: "",
          targetBatchSizeKg: 0,
          ingredients: [],
        });
        fetchFormulas();
      } else {
        throw new Error();
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create formula",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleBatchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/batches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...batchFormData,
          formulaId: parseInt(batchFormData.formulaId),
        }),
      });

      if (res.ok) {
        toast({
          title: "Success",
          description: "Batch created successfully",
        });
        setBatchDialogOpen(false);
        setBatchFormData({
          formulaId: "",
          date: new Date().toISOString().split("T")[0],
          shift: "morning",
          notes: "",
        });
        fetchBatches();
      } else {
        throw new Error();
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create batch",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleCompleteBatch(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedBatch) return;

    setLoading(true);

    try {
      const res = await fetch(`/api/batches/${selectedBatch.id}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(completeFormData),
      });

      if (res.ok) {
        toast({
          title: "Success",
          description: "Batch completed and inventory updated",
        });
        setCompleteDialogOpen(false);
        setSelectedBatch(null);
        fetchBatches();
      } else {
        throw new Error();
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to complete batch",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  const rawMaterials = items.filter((i) => i.type === "raw_material");
  const finishedGoods = items.filter((i) => i.type === "finished_good");

  return (
    <div className="space-y-6 w-full max-w-full">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">Production</h1>
        <p className="text-sm sm:text-base text-muted-foreground">
          Manage formulas and production batches
        </p>
      </div>

      <Tabs defaultValue="formulas" className="w-full">
        <TabsList className="w-full sm:w-auto">
          <TabsTrigger value="formulas" className="flex-1 sm:flex-none">Formulas</TabsTrigger>
          <TabsTrigger value="batches" className="flex-1 sm:flex-none">Batches</TabsTrigger>
        </TabsList>

        <TabsContent value="formulas" className="space-y-4 w-full">
          <div className="flex justify-end">
            <Button onClick={() => setFormulaDialogOpen(true)} className="w-full sm:w-auto">
              <Plus className="mr-2 h-4 w-4" />
              Add Formula
            </Button>
          </div>

          <div className="grid gap-4 w-full">
            {formulas.map((formula) => (
              <Card key={formula.id}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <div>
                      {formula.name} ({formula.code})
                    </div>
                    <Badge>Target: {formula.targetBatchSizeKg} kg</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-2">
                    Produces: {formula.targetItemName}
                  </p>
                  {formula.ingredients && formula.ingredients.length > 0 && (
                    <div className="space-y-1">
                      <p className="text-sm font-medium">Ingredients:</p>
                      {formula.ingredients.map((ing) => (
                        <div
                          key={ing.id}
                          className="text-sm text-muted-foreground pl-4"
                        >
                          • {ing.rawItemName}: {ing.qtyPerBatchKg} kg
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="batches" className="space-y-4 w-full">
          <div className="flex justify-end">
            <Button onClick={() => setBatchDialogOpen(true)} className="w-full sm:w-auto">
              <Plus className="mr-2 h-4 w-4" />
              Create Batch
            </Button>
          </div>

          <div className="table-responsive w-full overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Batch #</TableHead>
                <TableHead>Formula</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Shift</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actual Qty</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {batches.map((batch) => (
                <TableRow key={batch.id}>
                  <TableCell className="font-medium">
                    {batch.batchNumber}
                  </TableCell>
                  <TableCell>{batch.formulaName}</TableCell>
                  <TableCell>{batch.date}</TableCell>
                  <TableCell className="capitalize">{batch.shift}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        batch.status === "completed"
                          ? "default"
                          : batch.status === "in_progress"
                          ? "secondary"
                          : "outline"
                      }
                    >
                      {batch.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {batch.actualQtyKg ? `${batch.actualQtyKg} kg` : "-"}
                  </TableCell>
                  <TableCell className="text-right">
                    {batch.status !== "completed" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSelectedBatch(batch);
                          setCompleteFormData({ actualQtyKg: 0 });
                          setCompleteDialogOpen(true);
                        }}
                      >
                        <Check className="mr-2 h-4 w-4" />
                        Complete
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          </div>
        </TabsContent>
      </Tabs>

      {/* Formula Dialog */}
      <Dialog open={formulaDialogOpen} onOpenChange={setFormulaDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Formula</DialogTitle>
            <DialogDescription>
              Define a new production formula with ingredients
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleFormulaSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="formulaName">Formula Name</Label>
                <Input
                  id="formulaName"
                  value={formulaFormData.name}
                  onChange={(e) =>
                    setFormulaFormData({ ...formulaFormData, name: e.target.value })
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="code">Code</Label>
                <Input
                  id="code"
                  value={formulaFormData.code}
                  onChange={(e) =>
                    setFormulaFormData({ ...formulaFormData, code: e.target.value })
                  }
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="targetItem">Target Product</Label>
                <Select
                  value={formulaFormData.targetItemId}
                  onValueChange={(value) =>
                    setFormulaFormData({ ...formulaFormData, targetItemId: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select product" />
                  </SelectTrigger>
                  <SelectContent>
                    {finishedGoods.map((item) => (
                      <SelectItem key={item.id} value={item.id.toString()}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="batchSize">Target Batch Size (kg)</Label>
                <Input
                  id="batchSize"
                  type="number"
                  step="0.01"
                  value={formulaFormData.targetBatchSizeKg}
                  onChange={(e) =>
                    setFormulaFormData({
                      ...formulaFormData,
                      targetBatchSizeKg: parseFloat(e.target.value),
                    })
                  }
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Ingredients</Label>
                <Button type="button" variant="outline" size="sm" onClick={addIngredient}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              <div className="space-y-2">
                {formulaFormData.ingredients.map((ing, index) => (
                  <div key={index} className="flex gap-2">
                    <Select
                      value={ing.rawItemId}
                      onValueChange={(value) =>
                        updateIngredient(index, "rawItemId", value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select raw material" />
                      </SelectTrigger>
                      <SelectContent>
                        {rawMaterials.map((item) => (
                          <SelectItem key={item.id} value={item.id.toString()}>
                            {item.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <Input
                      type="number"
                      step="0.01"
                      placeholder="Qty (kg)"
                      value={ing.qtyPerBatchKg}
                      onChange={(e) =>
                        updateIngredient(
                          index,
                          "qtyPerBatchKg",
                          parseFloat(e.target.value)
                        )
                      }
                      className="w-32"
                    />

                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      onClick={() => removeIngredient(index)}
                    >
                      ×
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            <DialogFooter>
              <Button type="submit" disabled={loading}>
                {loading ? "Creating..." : "Create Formula"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Batch Dialog */}
      <Dialog open={batchDialogOpen} onOpenChange={setBatchDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Production Batch</DialogTitle>
            <DialogDescription>Start a new production batch</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleBatchSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="formula">Formula</Label>
              <Select
                value={batchFormData.formulaId}
                onValueChange={(value) =>
                  setBatchFormData({ ...batchFormData, formulaId: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select formula" />
                </SelectTrigger>
                <SelectContent>
                  {formulas.map((formula) => (
                    <SelectItem key={formula.id} value={formula.id.toString()}>
                      {formula.name} ({formula.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="batchDate">Date</Label>
                <Input
                  id="batchDate"
                  type="date"
                  value={batchFormData.date}
                  onChange={(e) =>
                    setBatchFormData({ ...batchFormData, date: e.target.value })
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="batchShift">Shift</Label>
                <Select
                  value={batchFormData.shift}
                  onValueChange={(value) =>
                    setBatchFormData({ ...batchFormData, shift: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="morning">Morning</SelectItem>
                    <SelectItem value="afternoon">Afternoon</SelectItem>
                    <SelectItem value="night">Night</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes (Optional)</Label>
              <Input
                id="notes"
                value={batchFormData.notes}
                onChange={(e) =>
                  setBatchFormData({ ...batchFormData, notes: e.target.value })
                }
              />
            </div>

            <DialogFooter>
              <Button type="submit" disabled={loading}>
                {loading ? "Creating..." : "Create Batch"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Complete Batch Dialog */}
      <Dialog open={completeDialogOpen} onOpenChange={setCompleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Complete Batch</DialogTitle>
            <DialogDescription>
              Enter actual quantity produced. This will update inventory automatically.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCompleteBatch} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="actualQty">Actual Quantity Produced (kg)</Label>
              <Input
                id="actualQty"
                type="number"
                step="0.01"
                value={completeFormData.actualQtyKg}
                onChange={(e) =>
                  setCompleteFormData({
                    actualQtyKg: parseFloat(e.target.value),
                  })
                }
                required
              />
            </div>

            <DialogFooter>
              <Button type="submit" disabled={loading}>
                {loading ? "Completing..." : "Complete Batch"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
