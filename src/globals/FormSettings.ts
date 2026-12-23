import type { GlobalConfig } from 'payload'
import { adminFieldOnly, isAdminOrEditor } from '../access'
import { revalidateGlobal } from '../hooks/revalidatePage'

export const FormSettings: GlobalConfig = {
  slug: 'form-settings',
  admin: {
    group: 'Settings',
  },
  access: {
    read: isAdminOrEditor,
    update: isAdminOrEditor,
  },
  hooks: {
    afterChange: [revalidateGlobal],
  },
  fields: [
    {
      name: 'recipients',
      type: 'group',
      label: 'Enquiry recipient emails (Admin only)',
      access: adminFieldOnly,
      fields: [
        { name: 'leisure', type: 'email', label: 'Leisure UAE recipient email' },
        { name: 'outbound', type: 'email', label: 'Outbound holidays recipient email' },
        { name: 'b2b', type: 'email', label: 'B2B & Corporate recipient email' },
      ],
    },
    {
      name: 'replyTimePromise',
      type: 'text',
      label: 'Reply-time promise text (Admin only)',
      admin: {
        // No longer used: success messages show exactly the CMS text (phase 30).
        hidden: true,
        description: 'Optional reply-time phrase (leave blank to omit from confirmation messages).',
      },
      access: adminFieldOnly,
    },
    {
      name: 'messages',
      type: 'group',
      label: 'Messages',
      fields: [
        {
          name: 'quoteSuccess',
          type: 'textarea',
          label: 'Request a Quote success message',
          defaultValue:
            "Thank you, {name}. We've received your request and our team will be in touch shortly.",
          admin: {
            description: 'Shown after submitting Request a Quote. Use {name} for the visitor’s name.',
          },
        },
        {
          name: 'consultationSuccess',
          type: 'textarea',
          label: 'Consultation success message',
          defaultValue:
            "Thank you, {name}. We've received your request and our team will be in touch shortly.",
          admin: {
            description: 'Shown after submitting Consultation Request. Use {name} for the visitor’s name.',
          },
        },
        {
          name: 'partnerSuccess',
          type: 'textarea',
          label: 'Partner enquiry success message',
          defaultValue:
            "Thank you, {name}. We've received your request and our team will be in touch shortly.",
          admin: {
            description: 'Shown after submitting Partner Enquiries. Use {name} for the visitor’s name.',
          },
        },
        {
          name: 'quickEnquirySuccess',
          type: 'textarea',
          label: 'Quick enquiry success message (band, aside, drawer)',
          defaultValue:
            "Thank you, {name}. We've received your request and our team will be in touch shortly.",
          admin: {
            description: 'Shown after submitting Enquiry Band, Quote Aside, or Quote Drawer. Use {name} for the visitor’s name.',
          },
        },
        {
          name: 'errorMessage',
          type: 'textarea',
          label: 'Form error message',
          defaultValue: 'Unable to submit your request. Please try again.',
          admin: {
            description: 'Fallback error message shown when a form submission fails.',
          },
        },
      ],
    },
    {
      name: 'quotePlanningOptions',
      type: 'array',
      label: 'Quote planner — "What are you planning?" options',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'photo', type: 'upload', relationTo: 'media' },
      ],
    },
    {
      name: 'budgetLevels',
      type: 'array',
      fields: [{ name: 'label', type: 'text', required: true }],
    },
    {
      name: 'preferredContactMethods',
      type: 'array',
      fields: [{ name: 'label', type: 'text', required: true }],
    },
    {
      name: 'consultationTopics',
      type: 'array',
      fields: [{ name: 'label', type: 'text', required: true }],
    },
    {
      name: 'consultationMethods',
      type: 'array',
      fields: [{ name: 'label', type: 'text', required: true }],
    },
    {
      name: 'timeSlots',
      type: 'array',
      fields: [{ name: 'label', type: 'text', required: true }],
    },
    {
      name: 'partnerTypes',
      type: 'array',
      fields: [{ name: 'label', type: 'text', required: true }],
    },
    {
      name: 'partnerInterests',
      type: 'array',
      fields: [{ name: 'label', type: 'text', required: true }],
    },
    {
      name: 'thankYouHeading',
      type: 'text',
      defaultValue: 'Your trip is in good hands',
    },
    {
      name: 'thankYouText',
      type: 'textarea',
      defaultValue: "We've received your request and our team will be in touch shortly.",
    },
  ],
}
