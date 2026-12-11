'use client'

import { ProcurementList, PurchaseOrderView, PurchaseRequestView } from '@/app/components/procurement/ProcurementViews'
import { useProcurement } from '@/app/lib/procurement'

/**
 * Procurement: purchase requests and orders. No "Automate" area of its own: Lumen (the drawer, on any page) drafts requests, asks for
 * quotes and checks invoices, and its cards open the matching view here (the request, a PO, a filtered list).
 */
export default function ProcurementPage() {
  const { view } = useProcurement()
  return (
    <div className="flex w-full flex-1 flex-col">
      <ProcurementList />
      {view.kind === 'request' && <PurchaseRequestView />}
      {view.kind === 'po' && <PurchaseOrderView id={view.id} />}
    </div>
  )
}
