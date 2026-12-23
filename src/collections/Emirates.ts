import type { CollectionConfig } from 'payload'
import { contentCollectionAccess } from '../access'
import { extraSectionsField } from '../fields/extraSections'
import { faqsField } from '../fields/faqs'
import { marketField } from '../fields/market'
import { richTextEditor } from '../fields/richText'
import { sectionControlsField } from '../fields/sectionControls'
import { slugField } from '../fields/slug'
import { checkUrlClash } from '../hooks/checkUrlClash'
import { createAutoRedirect } from '../hooks/createAutoRedirect'
import { revalidateAfterDelete, revalidatePage } from '../hooks/revalidatePage'

export const Emirates: CollectionConfig = {
  slug: 'emirates',
  admin: {
    useAsTitle: 'name',
    group: 'Content',
    defaultColumns: ['name', 'slug', 'bestTime', 'sortOrder'],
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
        description: 'Up to 50 characters.',
      },
    },
    slugField('name'),
    {
      name: 'intro',
      type: 'text',
      label: 'One-line intro',
      required: true,
      maxLength: 90,
      admin: {
        description: 'Also used on the homepage card (up to 90 characters).',
      },
    },
    {
      name: 'coverImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Cover photo',
      admin: {
        description: 'Landscape photo, at least 2400 × 1350 px (16:9). Also serves as fallback if a cover video is set.',
      },
    },
    {
      name: 'coverVideo',
      type: 'upload',
      relationTo: 'media',
      label: 'Cover video',
      admin: {
        description: 'Optional MP4 video, 10–20 seconds, 1920 × 1080, under 15 MB. If there is no video, the cover photo is shown.',
      },
    },
    {
      name: 'cardImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Homepage card photo',
      admin: {
        description: 'Portrait photo, at least 1200 × 1600 px (3:4).',
      },
    },
    {
      name: 'storyHeading',
      type: 'text',
      label: 'Story heading',
      admin: {
        description: 'Defaults to "{name}, our way" when left empty.',
      },
    },
    {
      name: 'story',
      type: 'richText',
      label: 'Story text',
      editor: richTextEditor(),
      admin: {
        description: '2–3 short paragraphs.',
      },
    },
    {
      name: 'storyImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Story photo',
      admin: {
        description: 'Portrait photo, at least 1200 × 1600 px (3:4).',
      },
    },
    {
      name: 'bestTime',
      type: 'text',
      label: 'Best time to visit',
      defaultValue: '[Months]',
      maxLength: 40,
      admin: {
        description: 'Short value for the tile, up to 40 characters. Put longer text in Details.',
      },
    },
    {
      name: 'bestTimeDetails',
      type: 'textarea',
      label: 'Best time — Details',
      admin: {
        description: 'Optional longer paragraph shown under the Good to know tiles.',
      },
    },
    {
      name: 'gettingThere',
      type: 'text',
      label: 'Getting there',
      defaultValue: '[From Dubai: time]',
      maxLength: 80,
      admin: {
        description: 'Short value for the tile, up to 40 characters. Put longer text in Details.',
      },
    },
    {
      name: 'gettingThereDetails',
      type: 'textarea',
      label: 'Getting there — Details',
      admin: {
        description: 'Optional longer paragraph shown under the Good to know tiles.',
      },
    },
    {
      name: 'visaNote',
      type: 'text',
      label: 'Visa note',
      defaultValue: 'Depends on passport',
      maxLength: 40,
      admin: {
        description: 'Short value for the tile, up to 40 characters. Put longer text in Details.',
      },
    },
    {
      name: 'visaNoteDetails',
      type: 'textarea',
      label: 'Visa — Details',
      admin: {
        description: 'Optional longer paragraph shown under the Good to know tiles.',
      },
    },
    {
      name: 'transfers',
      type: 'text',
      defaultValue: 'AB Transport',
      maxLength: 80,
      admin: {
        description: 'Short value for the tile, up to 40 characters. Put longer text in Details.',
      },
    },
    {
      name: 'transfersDetails',
      type: 'textarea',
      label: 'Transfers — Details',
      admin: {
        description: 'Optional longer paragraph shown under the Good to know tiles.',
      },
    },
    faqsField(),
    {
      name: 'enquiryBandHeading',
      type: 'text',
      label: 'Enquiry band heading',
      admin: {
        description: 'Defaults to "Plan your {name} experience" when left empty.',
      },
    },
    sectionControlsField([
      { key: 'story', label: 'The story', heading: true, intro: false },
      { key: 'adventures', label: 'Adventures', heading: true, intro: true },
      { key: 'dayTrips', label: 'Activities (formerly Day trips)', heading: true, intro: false },
      { key: 'packages', label: 'Packages', heading: true, intro: false },
      { key: 'tickets', label: 'Tickets', heading: true, intro: false },
      { key: 'goodToKnow', label: 'Good to know', heading: true, intro: false },
      { key: 'faqs', label: 'FAQs', heading: true, intro: false },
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
