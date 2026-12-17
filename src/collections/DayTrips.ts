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

export const DayTrips: CollectionConfig = {
  slug: 'dayTrips',
  orderable: true,
  defaultSort: '_order',
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    listSearchableFields: ['title', 'slug'],
    defaultColumns: ['title', 'emirate', 'price.priceType', 'price.amountAED'],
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
      name: 'emirate',
      type: 'relationship',
      relationTo: 'emirates',
      required: true,
    },
    {
      name: 'shortDescription',
      type: 'text',
      required: true,
      maxLength: 90,
      admin: {
        description: 'One line for the card (up to 90 characters).',
      },
    },
    {
      name: 'cardImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Card photo',
      admin: {
        description: 'Landscape photo, at least 1600 × 1200 px (4:3).',
      },
    },
    {
      name: 'durationAndTransport',
      type: 'text',
      label: 'Duration and transport',
      defaultValue: 'Full day · private transport',
      maxLength: 40,
      admin: {
        description: 'Fact tile value (up to 40 characters).',
      },
    },
    {
      name: 'pickup',
      type: 'text',
      maxLength: 40,
      admin: {
        description: 'Where and when guests are collected (up to 40 characters).',
      },
    },
    {
      name: 'highlights',
      type: 'array',
      admin: {
        description: '3–6 key points.',
      },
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
      name: 'included',
      type: 'array',
      admin: {
        description: 'What the price includes.',
      },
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
    priceField(),
    {
      name: 'gallery',
      type: 'array',
      admin: {
        description: '3–6 more landscape photos (at least 1600 × 1200 px).',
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
    faqsField(),
    sectionControlsField([
      { key: 'keyFacts', label: 'Key facts', heading: false, intro: false },
      {
        key: 'highlightsAndIncluded',
        label: 'Highlights & Included',
        heading: false,
        intro: false,
      },
      { key: 'gallery', label: 'Gallery', heading: false, intro: false },
      { key: 'faqs', label: 'FAQs', heading: true, intro: false },
      { key: 'enquiryBand', label: 'Enquiry band', heading: true, intro: true },
    ]),
    extraSectionsField(),
    marketField(),
  ],
}
