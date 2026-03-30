export default {
  name: 'event',
  title: 'Event Details',
  type: 'document',
  // Use a singleton pattern since you generally only promote one main event at a time on the homepage
  __experimental_actions: [/* 'create', */ 'update', 'delete', 'publish'],
  fields: [
    {
      name: 'eyebrowText',
      title: 'Eyebrow Text',
      type: 'string',
      description: 'Small text above the main title (e.g., "Official Event")',
    },
    {
      name: 'title',
      title: 'Main Event Title',
      type: 'string',
      description: 'e.g., "Summer Fest 2024"',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'statusText',
      title: 'Status Highlights',
      type: 'string',
      description: 'e.g., "Tickets Now Live" or "Sold Out!"',
    },
    {
      name: 'eventDate',
      title: 'Date and Time',
      type: 'datetime',
      options: {
        dateFormat: 'YYYY-MM-DD',
        timeFormat: 'HH:mm',
      },
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'locationName',
      title: 'Venue Name',
      type: 'string',
      description: 'e.g., "Le Zénith, Tunis"',
    },
    {
      name: 'description',
      title: 'Short Description',
      type: 'text',
      rows: 4,
      description: 'The main paragraph describing the event.',
    },
    {
      name: 'posterImage',
      title: 'Event Poster Image',
      type: 'image',
      options: { hotspot: true },
    }
  ],
  preview: {
    select: {
      title: 'title',
      subtitle: 'eventDate'
    },
    prepare({ title, subtitle }: any) {
        // Format the date for the preview in the studio
        const formattedDate = subtitle ? new Date(subtitle).toLocaleDateString() : 'Date TBA';
        return {
            title,
            subtitle: formattedDate
        }
    }
  }
}