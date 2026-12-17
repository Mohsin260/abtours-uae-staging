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

export const Activities: CollectionConfig = {
  slug: 'activities',
  orderable: true,
  defaultSort: '_order',
  labels: {
    singular: 'Activity',
    plural: 'Activities',
  },
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    listSearchableFields: ['title', 'slug'],
    defaultColumns: [
      'title',
      'emirate',
      'category',
      'featuredOnEmiratePage',
    ],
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
      name: 'category',
      type: 'select',
      options: [
        { label: 'Adventure', value: 'Adventure' },
        { label: 'Desert', value: 'Desert' },
        { label: 'Water', value: 'Water' },
        { label: 'Culture', value: 'Culture' },
        { label: 'Family', value: 'Family' },
        { label: 'Attractions', value: 'Attractions' },
        { label: 'Food', value: 'Food' },
      ],
    },
    {
      name: 'shortDescription',
      type: 'text',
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
      name: 'duration',
      type: 'text',
      label: 'Duration',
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
          maxLength: 240,
          admin: { description: 'Up to 240 characters.' },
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
          maxLength: 240,
          admin: { description: 'Up to 240 characters.' },
        },
      ],
    },
    {
      name: 'ticketTypes',
      type: 'array',
      label: 'Ticket / option types',
      admin: {
        description: 'For example sharing, standard, prime time, private.',
      },
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
          maxLength: 120,
          admin: { description: 'Up to 120 characters.' },
        },
        { name: 'description', type: 'text' },
      ],
    },
    {
      name: 'goodToKnow',
      type: 'array',
      label: 'Good to know',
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
    {
      name: 'sortOrder',
      type: 'number',
      defaultValue: 0,
      admin: {
        hidden: true,
      },
    },
    {
      name: 'featuredOnEmiratePage',
      type: 'checkbox',
      label: 'Featured on emirate page',
      defaultValue: false,
    },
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
