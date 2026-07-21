import { listCustomersForAdmin } from "@/lib/admin/customers";
import { formatMoney } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  const customerList = await listCustomersForAdmin();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold tracking-tight">Customers</h1>
        <Button render={<a href="/api/admin/customers/export" />} variant="outline">
          Export CSV
        </Button>
      </div>

      {customerList.length === 0 ? (
        <p className="text-muted-foreground">No customers yet.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Email</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Orders</TableHead>
              <TableHead>Total spent</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {customerList.map((customer) => (
              <TableRow key={customer.id}>
                <TableCell>{customer.email}</TableCell>
                <TableCell>{[customer.firstName, customer.lastName].filter(Boolean).join(" ")}</TableCell>
                <TableCell>{customer.phone}</TableCell>
                <TableCell>{customer.orderCount}</TableCell>
                <TableCell>{formatMoney(customer.totalSpentCents)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
