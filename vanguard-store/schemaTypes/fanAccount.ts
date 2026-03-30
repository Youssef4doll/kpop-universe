export default {
  name: 'fanAccount',
  title: 'VIP Fan Accounts',
  type: 'document',
  fields: [
    {
      name: 'fullName',
      title: 'Full Name',
      type: 'string',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'email',
      title: 'Email Address',
      type: 'string',
      validation: (Rule: any) => Rule.required().email(),
    },
    {
      name: 'password',
      title: 'Password',
      type: 'string',
      description: 'Used for frontend access portal authentication.',
      validation: (Rule: any) => Rule.required(),
    },
    {
      name: 'vipLevel',
      title: 'Access Level',
      type: 'string',
      options: { 
        list: [
            {title: 'Standard', value: 'standard'}, 
            {title: 'Gold VIP', value: 'gold'}, 
            {title: 'Diamond Elite', value: 'diamond'}
        ],
        layout: 'radio'
      },
      initialValue: 'standard'
    }
  ],
  preview: {
    select: {
      title: 'fullName',
      subtitle: 'email',
      level: 'vipLevel'
    },
    prepare({ title, subtitle, level }: any) {
      return {
        title,
        subtitle: `${subtitle} (${level.toUpperCase()})`
      }
    }
  }
}