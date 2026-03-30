import { defineConfig } from 'sanity'
import { deskTool } from 'sanity/desk'
import { visionTool } from '@sanity/vision'
import { schemaTypes } from './schemaTypes'

// --- CUSTOM K-POP UNIVERSE ADMIN DASHBOARD STRUCTURE ---
const customDeskStructure = (S) =>
  S.list()
    .title('K-Pop Event Manager')
    .items([
      
      // 1. Singleton for Main Event Details
      S.listItem()
        .title('📍 Current Event Setup')
        .id('mainEvent')
        .child(
          S.document()
            .schemaType('event')
            .documentId('mainEventConfig')
            .title('Homepage Event Info')
        ),

      S.divider(),

      // 2. Ticket Configuration
      S.listItem()
        .title('🎟️ Ticket Types (Tiers)')
        .child(
          S.documentTypeList('ticketTier').title('Available Tickets')
        ),
      
      // 3. User Management
      S.listItem()
        .title('👥 VIP Fan Accounts')
        .child(
            S.documentTypeList('fanAccount').title('VIP Users')
        ),

      S.divider(),

      // 4. Box Office (Reservations/Orders)
      S.listItem()
        .title('💳 Ticket Reservations')
        .child(
          S.documentTypeList('ticketOrder').title('All Checkout Orders')
        ),

      S.divider(),

      // 5. Support Hub (FIXED & IMPROVED)
      S.listItem()
        .title('📨 Support Inquiries')
        .id('supportInquiries')
        .child(
            S.documentTypeList('supportTicket')
              .title('Contact Form Submissions')
              // This ensures the most recent messages are always on top
              .defaultOrdering([{field: 'createdAt', direction: 'desc'}])
        ),
    ])


// --- MAIN CONFIGURATION ---
export default defineConfig({
  name: 'default',
  title: 'K-Pop Universe', 

  projectId: 'if8yml01', 
  dataset: 'production',

  plugins: [
      deskTool({ 
        structure: customDeskStructure 
      }), 
      visionTool()
  ],

  schema: {
    types: schemaTypes,
  },
})