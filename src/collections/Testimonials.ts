import type { CollectionConfig } from 'payload'
import { contentCollectionAccess } from '../access'
import { marketField } from '../fields/market'
import { revalidateAfterDelete, revalidatePage } from '../hooks/revalidatePage'

export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  orderable: true,
  defaultSort: '_order',
  admin: {
    useAsTitle: 'name',
    group: 'Content',
    defaultColumns: ['name', 'countryOrCompany', 'consentGiven'],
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
      name: 'quote',
      type: 'textarea',
      required: true,
    },
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'countryOrCompany',
      type: 'text',
      label: 'Country or company',
      required: true,
    },
    {
      name: 'relatedItem',
      type: 'relationship',
      relationTo: [
        'emirates',
        'dayTrips',
        'packages',
        'holidayStyles',
        'b2bServices',
      ],
      admin: {
        description: 'Optional related experience or service.',
      },
    },
    {
      name: 'consentGiven',
      type: 'checkbox',
      label: 'Consent given',
      defaultValue: false,
      required: true,
      admin: {
        description: 'Confirm the person agreed to be quoted (required before publishing).',
      },
      validate: (val: boolean | null | undefined) =>
        val === true ? true : 'Consent must be confirmed before publishing.',
    },
    marketField(),
  ],
}
