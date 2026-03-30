export default {
    name: 'ticketOrder',
    title: 'Ticket Reservations',
    type: 'document',
    fields: [
      { name: 'orderNumber', title: 'Reservation #', type: 'string' },
      { name: 'customerName', title: 'Name', type: 'string' },
      { name: 'customerEmail', title: 'Email', type: 'string' },
      { name: 'customerPhone', title: 'Phone', type: 'string' },
      { 
        name: 'paymentMethod', 
        title: 'Payment Method', 
        type: 'string',
        options: { list: ['online', 'agency'] }
      },
      { name: 'totalAmount', title: 'Total (TND)', type: 'number' },
      {
        name: 'status',
        title: 'Order Status',
        type: 'string',
        options: { list: ['paid', 'pending_agency', 'cancelled'] },
      },
      {
        name: 'items',
        title: 'Purchased Tickets',
        type: 'array',
        of: [
          {
            type: 'object',
            fields: [
              { name: 'tierName', title: 'Tier', type: 'string' },
              { name: 'quantity', title: 'Qty', type: 'number' },
              { name: 'price', title: 'Unit Price', type: 'number' },
            ]
          }
        ]
      }
    ],
    preview: {
      select: { title: 'orderNumber', subtitle: 'customerName', status: 'status' },
      prepare({ title, subtitle, status }: any) { 
          return { title, subtitle: `${subtitle} (${status.toUpperCase()})` } 
      }
    }
  }