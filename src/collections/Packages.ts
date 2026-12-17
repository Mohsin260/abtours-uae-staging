import type { CollectionConfig } from 'payload'
import { contentCollectionAccess } from '../access'
import { extraSectionsField } from '../fields/extraSections'
import { faqsField } from '../fields/faqs'
import { marketField } from '../fields/market'
import { priceField } from '../fields/price'
import { sectionControlsField } from '../fields/sectionControls'
import { slugField } from '../fields/slug'
import { checkUrlClash } from '../hooks/checkUrlClash'
import { createAutoRedirect } from '../hooks/createAutoRedirect'
import { revalidateAfterDelete, revalidatePage } from '../hooks/revalidatePage'

export const Packages: CollectionConfig = {
  slug: 'packages',
  orderable: true,
  defaultSort: '_order',
  labels: {
    singular: 'UAE Package',
    plural: 'UAE Packages',
  },
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    listSearchableFields: ['title', 'slug'],
    defaultColumns: ['title', 'days', 'style', 'price.priceType'],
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
      name: 'title',
      type: 'text',
      required: true,
      maxLength: 50,
      admin: {
        description: 'Card & page title (up to 50 characters).',
      },
    },
    slugField('title'),
    {
      name: 'days',
      type: 'number',
      required: true,
      min: 1,
    },
    {
      name: 'style',
      type: 'select',
      required: true,
      options: [
        { label: 'Culture', value: 'Culture' },
        { label: 'Culture · Heritage', value: 'Culture · Heritage' },
        { label: 'Family', value: 'Family' },
        { label: 'Family · Couples', value: 'Family · Couples' },
        { label: 'Shopping', value: 'Shopping' },
        { label: 'Desert', value: 'Desert' },
        { label: 'Adventure', value: 'Adventure' },
        { label: 'Adventure · Outdoor', value: 'Adventure · Outdoor' },
      ],
    },
    {
      name: 'route',
      type: 'relationship',
      relationTo: 'emirates',
      hasMany: true,
      admin: {
        description: 'Emirates in order.',
      },
    },
    {
      name: 'extraStops',
      type: 'array',
      label: 'Extra route stops',
      admin: {
        description:
          "Towns or places that aren't emirates (for example Al Ain). Shown after the emirates above.",
      },
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
          maxLength: 40,
        },
        {
          name: 'emirate',
          type: 'relationship',
          relationTo: 'emirates',
          admin: {
            description:
              "The emirate this place is in. The package then also shows on that emirate's page.",
          },
        },
      ],
    },
    {
      name: 'intro',
      type: 'textarea',
      required: true,
      maxLength: 300,
      admin: {
        description: 'One-line intro for cards (up to 90 characters).',
      },
    },
    {
      name: 'mainImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Main photo',
      admin: {
        description: 'Landscape photo, at least 2400 × 1350 px (16:9).',
      },
    },
    {
      name: 'summary',
      type: 'textarea',
      admin: {
        description: 'Who it suits, what it covers, how it can be adjusted.',
      },
    },
    {
      name: 'itinerary',
      type: 'array',
      label: 'Day-by-day itinerary',
      fields: [
        { name: 'place', type: 'text', required: true },
        { name: 'title', type: 'text', required: true },
        { name: 'text', type: 'textarea', required: true },
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          admin: {
            description: 'Optional landscape photo (at least 1600 × 1200 px).',
          },
        },
      ],
    },
    {
      name: 'included',
      type: 'array',
      fields: [
        {
          name: 'text',
          type: 'text',
          required: true,
          maxLength: 160,
          admin: { description: 'Up to 80 characters.' },
        },
      ],
    },
    {
      name: 'shapedAroundYou',
      type: 'array',
      label: 'Shaped around you',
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
    priceField(),
    {
      name: 'itineraryPdf',
      type: 'upload',
      relationTo: 'media',
      label: 'Itinerary PDF',
      admin: {
        description: 'Optional downloadable PDF itinerary.',
      },
    },
    faqsField(),
    sectionControlsField([
      { key: 'summary', label: 'Summary', heading: false, intro: false },
      { key: 'itinerary', label: 'Day-by-day timeline', heading: false, intro: false },
      { key: 'included', label: 'Included & Shaped around you', heading: false, intro: false },
      { key: 'faqs', label: 'FAQs', heading: true, intro: false },
    ]),
    extraSectionsField(),
    marketField(),
  ],
}
