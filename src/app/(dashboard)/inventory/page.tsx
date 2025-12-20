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
import { useToast } from "@/hooks/use-toast";
import { Plus } from "lucide-react";

type Item = {
  id: number;
  name: string;
  type: string;
  unit: string;
  reorderLevel: number;
};

type Movement = {
  id: number;
  itemId: number;
  itemName?: string;
  type: string;
  quantity: number;
  reason: string | null;
  createdAt: string;
};

type StockItem = {
  itemId: number;
  itemName: string;
  itemType: string;
  unit: string;
  reorderLevel: number;
  totalQuantity: number;
  isLow: boolean;
};

export default function InventoryPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [stock, setStock] = useState<StockItem[]>([]);
  const [itemDialogOpen, setItemDialogOpen] = useState(false);
  const [movementDialogOpen, setMovementDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [itemFormData, setItemFormData] = useState({
    name: "",
    type: "raw_material",
    unit: "kg",
    reorderLevel: 0,
  });
  const [movementFormData, setMovementFormData] = useState({
    itemId: "",
    type: "ADJUSTMENT",
    quantity: 0,
    reason: "",
  });
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchItems();
    fetchMovements();
    fetchStock();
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

  async function fetchMovements() {
    try {
      const res = await fetch("/api/inventory-movements");
      const data = await res.json();
      setMovements(data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch movements",
        variant: "destructive",
      });
    }
  }

  async function fetchStock() {
    try {
      const res = await fetch("/api/stock");
      const data = await res.json();
      setStock(data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch stock levels",
        variant: "destructive",
      });
    }
  }

  function openItemDialog(item?: Item) {
    if (item) {
      setEditingItem(item);
      setItemFormData({
        name: item.name,
        type: item.type,
        unit: item.unit,
        reorderLevel: item.reorderLevel,
      });
    } else {
      setEditingItem(null);
      setItemFormData({
        name: "",
        type: "raw_material",
        unit: "kg",
        reorderLevel: 0,
      });
    }
    setItemDialogOpen(true);
  }

  async function handleItemSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const url = editingItem ? `/api/items/${editingItem.id}` : "/api/items";
      const method = editingItem ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(itemFormData),
      });

      if (res.ok) {
        toast({
          title: "Success",
          description: `Item ${editingItem ? "updated" : "created"} successfully`,
        });
        setItemDialogOpen(false);
        fetchItems();
        fetchStock();
      } else {
        throw new Error();
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save item",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleMovementSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/inventory-movements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...movementFormData,
          itemId: parseInt(movementFormData.itemId),
        }),
      });

      if (res.ok) {
        toast({
          title: "Success",
          description: "Movement recorded successfully",
        });
        setMovementDialogOpen(false);
        setMovementFormData({
          itemId: "",
          type: "ADJUSTMENT",
          quantity: 0,
          reason: "",
        });
        fetchMovements();
        fetchStock();
      } else {
        throw new Error();
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to record movement",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6 w-full max-w-full">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">Inventory</h1>
        <p className="text-sm sm:text-base text-muted-foreground">Manage items and track stock levels</p>
      </div>

      <Tabs defaultValue="items" className="w-full">
        <TabsList className="w-full sm:w-auto">
          <TabsTrigger value="items" className="flex-1 sm:flex-none">Items</TabsTrigger>
          <TabsTrigger value="movements" className="flex-1 sm:flex-none">Movements</TabsTrigger>
          <TabsTrigger value="stock" className="flex-1 sm:flex-none">Stock</TabsTrigger>
        </TabsList>

        <TabsContent value="items" className="space-y-4 w-full">
          <div className="flex justify-end">
            <Button onClick={() => openItemDialog()} className="w-full sm:w-auto">
              <Plus className="mr-2 h-4 w-4" />
              Add Item
            </Button>
          </div>

          <div className="table-responsive w-full overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Unit</TableHead>
                <TableHead>Reorder Level</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.name}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{item.type.replace("_", " ")}</Badge>
                  </TableCell>
                  <TableCell>{item.unit}</TableCell>
                  <TableCell>{item.reorderLevel}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openItemDialog(item)}
                    >
                      Edit
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          </div>
        </TabsContent>

        <TabsContent value="movements" className="space-y-4 w-full">
          <div className="flex justify-end">
            <Button onClick={() => setMovementDialogOpen(true)} className="w-full sm:w-auto">
              <Plus className="mr-2 h-4 w-4" />
              Add Movement
            </Button>
          </div>

          <div className="table-responsive w-full overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {movements.slice(0, 50).map((movement) => (
                <TableRow key={movement.id}>
                  <TableCell className="font-medium">{movement.itemName}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        movement.type === "IN"
                          ? "default"
                          : movement.type === "OUT"
                          ? "destructive"
                          : "secondary"
                      }
                    >
                      {movement.type}
                    </Badge>
                  </TableCell>
                  <TableCell>{movement.quantity}</TableCell>
                  <TableCell>{movement.reason || "-"}</TableCell>
                  <TableCell>
                    {new Date(movement.createdAt).toLocaleString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          </div>
        </TabsContent>

        <TabsContent value="stock" className="space-y-4 w-full">
          <div className="table-responsive w-full overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Current Stock</TableHead>
                <TableHead>Reorder Level</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stock.map((item) => (
                <TableRow key={item.itemId}>
                  <TableCell className="font-medium">{item.itemName}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{item.itemType.replace("_", " ")}</Badge>
                  </TableCell>
                  <TableCell>
                    {item.totalQuantity} {item.unit}
                  </TableCell>
                  <TableCell>{item.reorderLevel}</TableCell>
                  <TableCell>
                    <Badge variant={item.isLow ? "destructive" : "default"}>
                      {item.isLow ? "Low Stock" : "OK"}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          </div>
        </TabsContent>
      </Tabs>

      {/* Item Dialog */}
      <Dialog open={itemDialogOpen} onOpenChange={setItemDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingItem ? "Edit Item" : "Add Item"}</DialogTitle>
            <DialogDescription>
              {editingItem ? "Update item details" : "Add a new inventory item"}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleItemSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                value={itemFormData.name}
                onChange={(e) =>
                  setItemFormData({ ...itemFormData, name: e.target.value })
                }
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Type</Label>
              <Select
                value={itemFormData.type}
                onValueChange={(value) =>
                  setItemFormData({ ...itemFormData, type: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="raw_material">Raw Material</SelectItem>
                  <SelectItem value="finished_good">Finished Good</SelectItem>
                  <SelectItem value="packaging">Packaging</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="unit">Unit</Label>
                <Input
                  id="unit"
                  value={itemFormData.unit}
                  onChange={(e) =>
                    setItemFormData({ ...itemFormData, unit: e.target.value })
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="reorderLevel">Reorder Level</Label>
                <Input
                  id="reorderLevel"
                  type="number"
                  value={itemFormData.reorderLevel}
                  onChange={(e) =>
                    setItemFormData({
                      ...itemFormData,
                      reorderLevel: parseFloat(e.target.value),
                    })
                  }
                  required
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="submit" disabled={loading}>
                {loading ? "Saving..." : "Save"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Movement Dialog */}
      <Dialog open={movementDialogOpen} onOpenChange={setMovementDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record Movement</DialogTitle>
            <DialogDescription>Add a manual inventory adjustment</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleMovementSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="item">Item</Label>
              <Select
                value={movementFormData.itemId}
                onValueChange={(value) =>
                  setMovementFormData({ ...movementFormData, itemId: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select item" />
                </SelectTrigger>
                <SelectContent>
                  {items.map((item) => (
                    <SelectItem key={item.id} value={item.id.toString()}>
                      {item.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="movementType">Type</Label>
                <Select
                  value={movementFormData.type}
                  onValueChange={(value) =>
                    setMovementFormData({ ...movementFormData, type: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="IN">IN</SelectItem>
                    <SelectItem value="OUT">OUT</SelectItem>
                    <SelectItem value="ADJUSTMENT">ADJUSTMENT</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="quantity">Quantity</Label>
                <Input
                  id="quantity"
                  type="number"
                  step="0.01"
                  value={movementFormData.quantity}
                  onChange={(e) =>
                    setMovementFormData({
                      ...movementFormData,
                      quantity: parseFloat(e.target.value),
                    })
                  }
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="reason">Reason</Label>
              <Input
                id="reason"
                value={movementFormData.reason}
                onChange={(e) =>
                  setMovementFormData({ ...movementFormData, reason: e.target.value })
                }
                placeholder="Optional"
              />
            </div>

            <DialogFooter>
              <Button type="submit" disabled={loading}>
                {loading ? "Saving..." : "Save"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
