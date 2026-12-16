import type { CollectionConfig } from 'payload'
import { contentCollectionAccess } from '../access'
import { marketField } from '../fields/market'
import { priceField } from '../fields/price'
import { slugField } from '../fields/slug'
import { revalidateAfterDelete, revalidatePage } from '../hooks/revalidatePage'

export const Destinations: CollectionConfig = {
  slug: 'destinations',
  admin: {
    useAsTitle: 'name',
    group: 'Content',
    listSearchableFields: ['name', 'slug'],
    defaultColumns: ['name', 'bestSeason', 'price.priceType'],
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
    afterChange: [revalidatePage],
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
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      label: 'Photo',
      admin: {
        description: 'Landscape photo, at least 1600 × 1200 px (4:3).',
      },
    },
    {
      name: 'shortDescription',
      type: 'textarea',
      maxLength: 500,
      admin: {
        description: '2–3 line description (up to 500 characters).',
      },
    },
    {
      name: 'days',
      type: 'array',
      label: 'Day-by-day itinerary',
      admin: {
        description: 'Optional day-by-day itinerary shown as an accordion on the destination page.',
      },
      fields: [
        {
          name: 'title',
          type: 'text',
          label: 'Day title',
          required: true,
          admin: {
            description: 'e.g. Day 1 · Arrival in Tbilisi',
          },
        },
        {
          name: 'details',
          type: 'textarea',
          label: 'Details',
          required: true,
        },
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          label: 'Image',
        },
      ],
    },
    {
      name: 'importantNotes',
      type: 'textarea',
      label: 'Important notes',
      maxLength: 1000,
      admin: {
        description:
          'Optional notes shown below the day-by-day itinerary, e.g. rate conditions or what to bring (up to 1,000 characters). Press Enter for a new line.',
      },
    },
    {
      name: 'included',
      type: 'array',
      label: 'What is included',
      fields: [
        {
          name: 'text',
          type: 'text',
          required: true,
          maxLength: 80,
          admin: { description: 'Up to 80 characters.' },
        },
      ],
    },
    {
      name: 'bestSeason',
      type: 'text',
      label: 'Sailing dates (cruises only)',
      maxLength: 40,
      admin: {
        description:
          "Shown as 'Sailing dates' on cruise pages. Not shown for other holiday styles.",
      },
    },
    {
      name: 'tripLength',
      type: 'text',
      label: 'Trip length',
      maxLength: 40,
      admin: {
        description: 'e.g. 5 Days, 7 nights (up to 40 characters). Used for the Length filter.',
      },
    },
    {
      name: 'region',
      type: 'select',
      label: 'Region',
      options: [
        { label: 'Middle East & Gulf', value: 'Middle East & Gulf' },
        { label: 'Caucasus & Central Asia', value: 'Caucasus & Central Asia' },
        { label: 'Europe', value: 'Europe' },
        { label: 'Europe & Mediterranean', value: 'Europe & Mediterranean' },
        { label: 'Scandinavia', value: 'Scandinavia' },
        { label: 'Asia', value: 'Asia' },
        { label: 'Indian Ocean', value: 'Indian Ocean' },
        { label: 'Africa', value: 'Africa' },
        { label: 'Americas', value: 'Americas' },
      ],
      admin: {
        description: 'Optional region used for filtering on holiday style pages.',
      },
    },
    priceField(),
    {
      name: 'visaNote',
      type: 'text',
      maxLength: 40,
      admin: {
        description: 'Fact tile value (up to 40 characters).',
      },
    },
    {
      name: 'gallery',
      type: 'array',
      admin: {
        description: 'Optional landscape photos (at least 1600 × 1200 px).',
      },
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
      ],
    },
    {
      name: 'holidayStyles',
      type: 'join',
      collection: 'holidayStyles',
      on: 'destinations',
      admin: {
        allowCreate: false,
        defaultColumns: ['title', 'variant', 'sortOrder'],
        description:
          'Read-only reverse view of holiday styles that include this destination. Edit the ordered list on each Holiday Style.',
      },
    },
    marketField(),
  ],
}
