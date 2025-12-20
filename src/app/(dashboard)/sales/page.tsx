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
import { Plus, Truck } from "lucide-react";

type Customer = {
  id: number;
  name: string;
  phone: string | null;
};

type Item = {
  id: number;
  name: string;
  type: string;
};

type OrderLine = {
  itemId: string;
  quantity: number;
  unitPrice: number;
};

type SalesOrder = {
  id: number;
  customerId: number;
  customerName?: string;
  date: string;
  status: string;
  total?: number;
  lines?: any[];
};

export default function SalesPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [orders, setOrders] = useState<SalesOrder[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [customerDialogOpen, setCustomerDialogOpen] = useState(false);
  const [orderDialogOpen, setOrderDialogOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [customerFormData, setCustomerFormData] = useState({
    name: "",
    phone: "",
  });
  const [orderFormData, setOrderFormData] = useState({
    customerId: "",
    date: new Date().toISOString().split("T")[0],
    lines: [] as OrderLine[],
  });
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchCustomers();
    fetchOrders();
    fetchItems();
  }, []);

  async function fetchCustomers() {
    try {
      const res = await fetch("/api/customers");
      const data = await res.json();
      setCustomers(data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch customers",
        variant: "destructive",
      });
    }
  }

  async function fetchOrders() {
    try {
      const res = await fetch("/api/sales-orders");
      const data = await res.json();
      setOrders(data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch orders",
        variant: "destructive",
      });
    }
  }

  async function fetchItems() {
    try {
      const res = await fetch("/api/items");
      const data = await res.json();
      setItems(data.filter((i: Item) => i.type === "finished_good"));
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch items",
        variant: "destructive",
      });
    }
  }

  function openCustomerDialog(customer?: Customer) {
    if (customer) {
      setEditingCustomer(customer);
      setCustomerFormData({ name: customer.name, phone: customer.phone || "" });
    } else {
      setEditingCustomer(null);
      setCustomerFormData({ name: "", phone: "" });
    }
    setCustomerDialogOpen(true);
  }

  function addOrderLine() {
    setOrderFormData({
      ...orderFormData,
      lines: [...orderFormData.lines, { itemId: "", quantity: 0, unitPrice: 0 }],
    });
  }

  function removeOrderLine(index: number) {
    setOrderFormData({
      ...orderFormData,
      lines: orderFormData.lines.filter((_, i) => i !== index),
    });
  }

  function updateOrderLine(index: number, field: string, value: string | number) {
    const updated = [...orderFormData.lines];
    updated[index] = { ...updated[index], [field]: value };
    setOrderFormData({ ...orderFormData, lines: updated });
  }

  async function handleCustomerSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const url = editingCustomer
        ? `/api/customers/${editingCustomer.id}`
        : "/api/customers";
      const method = editingCustomer ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(customerFormData),
      });

      if (res.ok) {
        toast({
          title: "Success",
          description: `Customer ${editingCustomer ? "updated" : "created"} successfully`,
        });
        setCustomerDialogOpen(false);
        fetchCustomers();
      } else {
        throw new Error();
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save customer",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleOrderSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/sales-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: parseInt(orderFormData.customerId),
          date: orderFormData.date,
          lines: orderFormData.lines.map((line) => ({
            itemId: parseInt(line.itemId),
            quantity: line.quantity,
            unitPrice: line.unitPrice,
          })),
        }),
      });

      if (res.ok) {
        toast({
          title: "Success",
          description: "Order created successfully",
        });
        setOrderDialogOpen(false);
        setOrderFormData({
          customerId: "",
          date: new Date().toISOString().split("T")[0],
          lines: [],
        });
        fetchOrders();
      } else {
        throw new Error();
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create order",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleDeliverOrder(orderId: number) {
    setLoading(true);

    try {
      const res = await fetch(`/api/sales-orders/${orderId}/deliver`, {
        method: "POST",
      });

      if (res.ok) {
        toast({
          title: "Success",
          description: "Order delivered and inventory updated",
        });
        fetchOrders();
      } else {
        throw new Error();
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to deliver order",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6 w-full max-w-full">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">Sales</h1>
        <p className="text-sm sm:text-base text-muted-foreground">Manage customers and sales orders</p>
      </div>

      <Tabs defaultValue="orders" className="w-full">
        <TabsList className="w-full sm:w-auto">
          <TabsTrigger value="orders" className="flex-1 sm:flex-none">Orders</TabsTrigger>
          <TabsTrigger value="customers" className="flex-1 sm:flex-none">Customers</TabsTrigger>
        </TabsList>

        <TabsContent value="orders" className="space-y-4 w-full">
          <div className="flex justify-end">
            <Button onClick={() => setOrderDialogOpen(true)} className="w-full sm:w-auto">
              <Plus className="mr-2 h-4 w-4" />
              Create Order
            </Button>
          </div>

          <div className="table-responsive w-full overflow-x-auto">

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Total</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-medium">#{order.id}</TableCell>
                  <TableCell>{order.customerName}</TableCell>
                  <TableCell>{order.date}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        order.status === "delivered"
                          ? "default"
                          : order.status === "confirmed"
                          ? "secondary"
                          : "outline"
                      }
                    >
                      {order.status}
                    </Badge>
                  </TableCell>
                  <TableCell>₱{order.total?.toFixed(2) || "0.00"}</TableCell>
                  <TableCell className="text-right">
                    {order.status !== "delivered" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeliverOrder(order.id)}
                        disabled={loading}
                      >
                        <Truck className="mr-2 h-4 w-4" />
                        Deliver
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          </div>
        </TabsContent>

        <TabsContent value="customers" className="space-y-4 w-full">
          <div className="flex justify-end">
            <Button onClick={() => openCustomerDialog()} className="w-full sm:w-auto">
              <Plus className="mr-2 h-4 w-4" />
              Add Customer
            </Button>
          </div>

          <div className="table-responsive w-full overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {customers.map((customer) => (
                <TableRow key={customer.id}>
                  <TableCell className="font-medium">{customer.name}</TableCell>
                  <TableCell>{customer.phone || "-"}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openCustomerDialog(customer)}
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
      </Tabs>

      {/* Customer Dialog */}
      <Dialog open={customerDialogOpen} onOpenChange={setCustomerDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingCustomer ? "Edit Customer" : "Add Customer"}
            </DialogTitle>
            <DialogDescription>
              {editingCustomer
                ? "Update customer information"
                : "Add a new customer"}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCustomerSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="customerName">Name</Label>
              <Input
                id="customerName"
                value={customerFormData.name}
                onChange={(e) =>
                  setCustomerFormData({ ...customerFormData, name: e.target.value })
                }
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={customerFormData.phone}
                onChange={(e) =>
                  setCustomerFormData({ ...customerFormData, phone: e.target.value })
                }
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

      {/* Order Dialog */}
      <Dialog open={orderDialogOpen} onOpenChange={setOrderDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Sales Order</DialogTitle>
            <DialogDescription>Create a new sales order</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleOrderSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="customer">Customer</Label>
                <Select
                  value={orderFormData.customerId}
                  onValueChange={(value) =>
                    setOrderFormData({ ...orderFormData, customerId: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select customer" />
                  </SelectTrigger>
                  <SelectContent>
                    {customers.map((customer) => (
                      <SelectItem key={customer.id} value={customer.id.toString()}>
                        {customer.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="orderDate">Date</Label>
                <Input
                  id="orderDate"
                  type="date"
                  value={orderFormData.date}
                  onChange={(e) =>
                    setOrderFormData({ ...orderFormData, date: e.target.value })
                  }
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Order Lines</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addOrderLine}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              <div className="space-y-2">
                {orderFormData.lines.map((line, index) => (
                  <div key={index} className="flex gap-2">
                    <Select
                      value={line.itemId}
                      onValueChange={(value) =>
                        updateOrderLine(index, "itemId", value)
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

                    <Input
                      type="number"
                      step="0.01"
                      placeholder="Qty"
                      value={line.quantity}
                      onChange={(e) =>
                        updateOrderLine(index, "quantity", parseFloat(e.target.value))
                      }
                      className="w-24"
                    />

                    <Input
                      type="number"
                      step="0.01"
                      placeholder="Price"
                      value={line.unitPrice}
                      onChange={(e) =>
                        updateOrderLine(index, "unitPrice", parseFloat(e.target.value))
                      }
                      className="w-28"
                    />

                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      onClick={() => removeOrderLine(index)}
                    >
                      ×
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            <DialogFooter>
              <Button type="submit" disabled={loading}>
                {loading ? "Creating..." : "Create Order"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
