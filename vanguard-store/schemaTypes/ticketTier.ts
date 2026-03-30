export default {
    name: 'ticketTier',
    title: 'Ticket Tiers',
    type: 'document',
    fields: [
        {
            name: 'name',
            title: 'Tier Name',
            type: 'string',
            description: 'e.g., "General Admission" or "VIP All-Access"',
            validation: (Rule: any) => Rule.required(),
        },
        {
            name: 'price',
            title: 'Price (TND)',
            type: 'number',
            validation: (Rule: any) => Rule.required().positive(),
        },
        {
            name: 'description',
            title: 'Benefits Description',
            type: 'text',
            rows: 2,
            description: 'What does this ticket include?',
        },
        {
            name: 'iconType',
            title: 'Visual Icon',
            type: 'string',
            description: 'Controls the icon shown in the frontend modal.',
            options: {
                list: [
                    { title: 'Standard Ticket', value: 'ticket' },
                    { title: 'Premium Star', value: 'star' },
                    { title: 'Diamond', value: 'diamond' }
                ],
                layout: 'radio'
            },
            initialValue: 'ticket'
        },
        {
            name: 'sortOrder',
            title: 'Display Order',
            type: 'number',
            description: 'Order in which this appears in the checkout (1 = Top)',
        }
    ],
    orderings: [
        { title: 'Display Order', name: 'orderAsc', by: [{field: 'sortOrder', direction: 'asc'}] }
    ],
    preview: {
        select: { title: 'name', subtitle: 'price' },
        prepare({ title, subtitle }: any) { return { title, subtitle: `${subtitle} TND` } }
    }
}