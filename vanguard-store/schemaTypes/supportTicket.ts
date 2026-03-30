export default {
    name: 'supportTicket',
    title: 'Support Tickets',
    type: 'document',
    fields: [
        {
            name: 'name',
            title: 'Name',
            type: 'string',
            readOnly: true,
        },
        {
            name: 'email',
            title: 'Email',
            type: 'string',
            readOnly: true,
        },
        {
            name: 'subject',
            title: 'Subject',
            type: 'string',
            readOnly: true,
        },
        {
            name: 'message',
            title: 'Message',
            type: 'text',
            readOnly: true,
        },
        {
            name: 'status',
            title: 'Status',
            type: 'string',
            options: {
                list: [
                    { title: 'New', value: 'new' },
                    { title: 'In Progress', value: 'in_progress' },
                    { title: 'Resolved', value: 'resolved' },
                ],
                layout: 'radio'
            },
            initialValue: 'new'
        },
        {
            name: 'createdAt',
            title: 'Received At',
            type: 'datetime',
            readOnly: true,
        },
        {
            name: 'fanAccount',
            title: 'User Account',
            type: 'reference',
            to: [{ type: 'fanAccount' }],
            readOnly: true,
            description: 'Links this ticket to a registered VIP Fan Account (if the user was logged in).'
        }
    ],
    preview: {
        select: { 
            title: 'subject', 
            subtitle: 'name', 
            status: 'status' 
        },
        prepare({ title, subtitle, status }: any) { 
            return { 
                title, 
                subtitle: `From: ${subtitle || 'Unknown'} (${status ? status.toUpperCase() : 'NEW'})` 
            } 
        }
    }
}