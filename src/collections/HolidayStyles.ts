import type { CollectionConfig } from 'payload'
import { contentCollectionAccess } from '../access'
import { extraSectionsField } from '../fields/extraSections'
import { marketField } from '../fields/market'
import { sectionControlsField } from '../fields/sectionControls'
import { slugField } from '../fields/slug'
import { checkUrlClash } from '../hooks/checkUrlClash'
import { createAutoRedirect } from '../hooks/createAutoRedirect'
import { revalidateAfterDelete, revalidatePage } from '../hooks/revalidatePage'

export const HolidayStyles: CollectionConfig = {
  slug: 'holidayStyles',
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    defaultColumns: ['title', 'slug', 'variant', 'sortOrder'],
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
      name: 'variant',
      type: 'select',
      required: true,
      defaultValue: 'standard',
      options: [
        { label: 'Standard', value: 'standard' },
        { label: 'Bespoke', value: 'bespoke' },
      ],
    },
    {
      name: 'coverImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Cover photo',
      admin: {
        description: 'Landscape photo, at least 2400 × 1350 px (16:9).',
      },
    },
    {
      name: 'intro',
      type: 'textarea',
      required: true,
      maxLength: 90,
      admin: {
        description: 'One-line intro (up to 90 characters).',
      },
    },
    {
      name: 'cardNote',
      type: 'text',
      label: 'Price or visa note',
      admin: {
        description: 'Shown on each destination card.',
      },
    },
    {
      name: 'destinations',
      type: 'relationship',
      relationTo: 'destinations',
      hasMany: true,
      admin: {
        isSortable: true,
        condition: (_, siblingData) => siblingData?.variant !== 'bespoke',
      },
    },
    {
      name: 'showFilters',
      type: 'checkbox',
      label: 'Show filter bar when > 6 items',
      defaultValue: true,
      admin: {
        condition: (_, siblingData) => siblingData?.variant !== 'bespoke',
      },
    },
    {
      name: 'bespokeSteps',
      type: 'array',
      label: 'Four steps',
      admin: {
        condition: (_, siblingData) => siblingData?.variant === 'bespoke',
        description: 'Step name and one line each.',
      },
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'line', type: 'text', required: true },
      ],
    },
    {
      name: 'enquiryBandHeading',
      type: 'text',
      label: 'Enquiry band heading',
    },
    sectionControlsField([
      { key: 'destinations', label: 'Destinations / Steps', heading: true, intro: false },
      { key: 'enquiryBand', label: 'Enquiry band', heading: true, intro: true },
    ]),
    extraSectionsField(),
    {
      name: 'sortOrder',
      type: 'number',
      defaultValue: 0,
      admin: {
        position: 'sidebar',
      },
    },
    marketField(),
  ],
}
