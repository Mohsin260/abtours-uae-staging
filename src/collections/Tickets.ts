import type { CollectionConfig } from 'payload'
import { contentCollectionAccess } from '../access'
import { faqsField } from '../fields/faqs'
import { marketField } from '../fields/market'
import { priceField } from '../fields/price'
import { slugField } from '../fields/slug'
import { checkUrlClash } from '../hooks/checkUrlClash'
import { createAutoRedirect } from '../hooks/createAutoRedirect'
import { revalidateAfterDelete, revalidatePage } from '../hooks/revalidatePage'

export const Tickets: CollectionConfig = {
  slug: 'tickets',
  orderable: true,
  defaultSort: '_order',
  admin: {
    useAsTitle: 'name',
    group: 'Content',
    listSearchableFields: ['name', 'slug'],
    defaultColumns: ['name', 'emirate', 'price.priceType', 'price.amountAED'],
    components: {
      beforeListTable: [
        '/components/admin/CollectionQuickFilters#CollectionQuickFilters',
      ],
    },
  },
  access: contentCollectionAccess,
  versions: {
    drafts: {
      schedulePublish: true,
    },
  },
  hooks: {
    beforeValidate: [checkUrlClash],
    afterChange: [createAutoRedirect, revalidatePage],
    afterDelete: [revalidateAfterDelete],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      maxLength: 50,
      admin: {
        description: 'Card & page title (up to 50 characters).',
      },
    },
    slugField('name'),
    {
      name: 'emirate',
      type: 'relationship',
      relationTo: 'emirates',
      required: true,
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      label: 'Photo',
      admin: {
        description: 'Landscape photo, at least 1600 × 1200 px (4:3).',
      },
    },
    {
      name: 'whatsIncluded',
      type: 'array',
      label: 'What’s included',
      fields: [
        {
          name: 'text',
          type: 'text',
          required: true,
          maxLength: 240,
          admin: { description: 'Up to 240 characters.' },
        },
      ],
    },
    {
      name: 'ticketTypes',
      type: 'array',
      admin: {
        description: 'For example standard, prime time, combo.',
      },
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
          maxLength: 50,
          admin: { description: 'Up to 50 characters.' },
        },
        { name: 'description', type: 'text' },
      ],
    },
    priceField(),
    faqsField(),
    marketField(),
  ],
}
