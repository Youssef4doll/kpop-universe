import { defineType, defineField } from 'sanity'

export default defineType({
  name: 'order',
  title: 'Order',
  type: 'document',
  fields: [
    defineField({
      name: 'orderNumber',
      title: 'Order Number',
      type: 'string', // MODIFIED: Changed to string to accommodate random IDs
      readOnly: true, // This will be set by the frontend logic
    }),
    defineField({
      name: 'orderDate',
      title: 'Order Date',
      type: 'datetime',
      readOnly: true,
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      options: {
        list: [
          { title: 'Pending', value: 'pending' },
          { title: 'Shipped', value: 'shipped' },
          { title: 'Delivered', value: 'delivered' },
          { title: 'Cancelled', value: 'cancelled' },
        ],
        layout: 'radio',
      },
      initialValue: 'pending',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'customer',
      title: 'Customer Details',
      type: 'object',
      fields: [
        { name: 'name', type: 'string', title: 'Name', validation: (Rule) => Rule.required() },
        { name: 'email', type: 'string', title: 'Email' },
        { name: 'phone', type: 'string', title: 'Phone', validation: (Rule) => Rule.required() },
      ],
    }),
    defineField({
      name: 'deliveryLocation',
      title: 'Delivery Location',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'items',
      title: 'Order Items',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'orderItem',
          fields: [
            { name: 'product', title: "Product", type: 'reference', to: [{ type: 'product' }], validation: (Rule) => Rule.required() },
            { name: 'quantity', type: 'number', validation: (Rule) => Rule.required().min(1) },
            { name: 'unit', title: 'Variant (Color / Size)', type: 'string' },
            { name: 'price', title: 'Price per Item (TND)', type: 'number', readOnly: true, validation: (Rule) => Rule.required() },
          ],
          preview: {
              select: {
                  productName: 'product.name',
                  quantity: 'quantity',
                  unit: 'unit',
                  price: 'price',
                  media: 'product.variants.0.images.0',
              },
              prepare({ productName, quantity, unit, price, media }) {
                  return {
                      title: `${productName} (x${quantity})`,
                      subtitle: `${unit} - ${(price * quantity).toFixed(2)} TND`,
                      media,
                  }
              }
          }
        },
      ],
    }),
    defineField({
      name: 'subtotal',
      title: 'Subtotal (TND)',
      type: 'number',
      readOnly: true,
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'deliveryFee',
      title: 'Delivery Fee (TND)',
      type: 'number',
      readOnly: true,
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'total',
      title: 'Total (TND)',
      type: 'number',
      readOnly: true,
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: {
      orderNumber: 'orderNumber',
      customerName: 'customer.name',
      status: 'status',
      total: 'total',
      createdAt: '_createdAt'
    },
    prepare({ orderNumber, customerName, status, total, createdAt }) {
      const date = new Date(createdAt).toLocaleDateString('en-CA');
      return {
        title: `Order #${orderNumber} - ${customerName}`,
        subtitle: `${date} - ${status.charAt(0).toUpperCase() + status.slice(1)} - ${total.toFixed(2)} TND`,
      }
    },
  },
  orderings: [
    {
      title: 'Order Date, Newest',
      name: 'orderDateDesc',
      by: [{ field: 'orderDate', direction: 'desc' }],
    },
  ],
})