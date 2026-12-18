import type { CollectionConfig, FieldAccess } from 'payload'
import { isAdmin, isAdminOrEditor } from '../access'

const neverUpdate: FieldAccess = () => false

export const Enquiries: CollectionConfig = {
  slug: 'enquiries',
  admin: {
    useAsTitle: 'interestedIn',
    group: 'Enquiries',
    defaultColumns: [
      'createdAt',
      'client',
      'type',
      'route',
      'interestedIn',
      'status',
      'emailStatus',
      'owner',
    ],
    components: {
      beforeListTable: ['/components/admin/EnquiryExportButton#EnquiryExportButton'],
    },
  },
  access: {
    read: isAdminOrEditor,
    create: isAdmin,
    update: isAdminOrEditor,
    delete: isAdmin,
  },
  hooks: {
    beforeChange: [
      ({ data, req }) => {
        if (!data || !Array.isArray(data.internalNotes)) return data
        const userId = req.user?.id
        const now = new Date().toISOString()
        data.internalNotes = data.internalNotes.map((entry: Record<string, unknown>) => ({
          ...entry,
          author: entry.author || userId || null,
          date: entry.date || now,
        }))
        return data
      },
    ],
  },
  fields: [
    {
      name: 'type',
      type: 'select',
      required: true,
      access: { update: neverUpdate },
      admin: { readOnly: true },
      options: [
        { label: 'Quote panel', value: 'quote_panel' },
        { label: 'Request a quote', value: 'request_a_quote' },
        { label: 'Consultation', value: 'consultation' },
        { label: 'Partner', value: 'partner' },
        { label: 'Enquiry band', value: 'enquiry_band' },
      ],
    },
    {
      name: 'client',
      type: 'relationship',
      relationTo: 'clients',
      required: true,
      access: { update: neverUpdate },
      admin: { readOnly: true },
    },
    {
      name: 'interestedIn',
      type: 'text',
      access: { update: neverUpdate },
      admin: { readOnly: true },
    },
    {
      name: 'sourcePage',
      type: 'text',
      access: { update: neverUpdate },
      admin: { readOnly: true },
    },
    {
      name: 'sourceItem',
      type: 'relationship',
      relationTo: [
        'emirates',
        'dayTrips',
        'packages',
        'holidayStyles',
        'b2bServices',
      ],
      access: { update: neverUpdate },
      admin: { readOnly: true },
    },
    {
      name: 'route',
      type: 'select',
      required: true,
      access: { update: neverUpdate },
      admin: { readOnly: true },
      options: [
        { label: 'Leisure UAE', value: 'leisure' },
        { label: 'Outbound holidays', value: 'outbound' },
        { label: 'B2B & Corporate', value: 'b2b' },
      ],
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'new',
      admin: { position: 'sidebar' },
      options: [
        { label: 'New', value: 'new' },
        { label: 'Contacted', value: 'contacted' },
        { label: 'Proposal sent', value: 'proposal_sent' },
        { label: 'Won', value: 'won' },
        { label: 'Lost', value: 'lost' },
      ],
    },
    {
      name: 'owner',
      type: 'relationship',
      relationTo: 'users',
      admin: { position: 'sidebar' },
    },
    {
      name: 'internalNotes',
      type: 'array',
      fields: [
        { name: 'note', type: 'textarea', required: true },
        {
          name: 'author',
          type: 'relationship',
          relationTo: 'users',
          admin: { readOnly: true },
        },
        {
          name: 'date',
          type: 'date',
          admin: { readOnly: true },
        },
      ],
    },
    {
      name: 'submitterName',
      type: 'text',
      access: { update: neverUpdate },
      admin: { readOnly: true },
    },
    {
      name: 'submitterEmail',
      type: 'text',
      access: { update: neverUpdate },
      admin: { readOnly: true },
    },
    {
      name: 'submitterPhone',
      type: 'text',
      access: { update: neverUpdate },
      admin: { readOnly: true },
    },
    {
      name: 'travelDates',
      type: 'text',
      access: { update: neverUpdate },
      admin: { readOnly: true },
    },
    {
      name: 'nights',
      type: 'number',
      access: { update: neverUpdate },
      admin: { readOnly: true },
    },
    {
      name: 'adults',
      type: 'number',
      access: { update: neverUpdate },
      admin: { readOnly: true },
    },
    {
      name: 'children',
      type: 'number',
      access: { update: neverUpdate },
      admin: { readOnly: true },
    },
    {
      name: 'whereTo',
      type: 'text',
      access: { update: neverUpdate },
      admin: { readOnly: true },
    },
    {
      name: 'budget',
      type: 'text',
      access: { update: neverUpdate },
      admin: { readOnly: true },
    },
    {
      name: 'preferredContact',
      type: 'text',
      access: { update: neverUpdate },
      admin: { readOnly: true },
    },
    {
      name: 'consultationTopic',
      type: 'text',
      access: { update: neverUpdate },
      admin: { readOnly: true },
    },
    {
      name: 'consultationMethod',
      type: 'text',
      access: { update: neverUpdate },
      admin: { readOnly: true },
    },
    {
      name: 'preferredDate',
      type: 'text',
      access: { update: neverUpdate },
      admin: { readOnly: true },
    },
    {
      name: 'timeSlot',
      type: 'text',
      access: { update: neverUpdate },
      admin: { readOnly: true },
    },
    {
      name: 'partnerType',
      type: 'text',
      access: { update: neverUpdate },
      admin: { readOnly: true },
    },
    {
      name: 'company',
      type: 'text',
      access: { update: neverUpdate },
      admin: { readOnly: true },
    },
    {
      name: 'country',
      type: 'text',
      access: { update: neverUpdate },
      admin: { readOnly: true },
    },
    {
      name: 'licenceNumber',
      type: 'text',
      access: { update: neverUpdate },
      admin: { readOnly: true },
    },
    {
      name: 'message',
      type: 'textarea',
      access: { update: neverUpdate },
      admin: { readOnly: true },
    },
    {
      name: 'utmSource',
      type: 'text',
      access: { update: neverUpdate },
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'utmMedium',
      type: 'text',
      access: { update: neverUpdate },
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'utmCampaign',
      type: 'text',
      access: { update: neverUpdate },
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'rawSubmission',
      type: 'json',
      access: { update: neverUpdate },
      admin: { readOnly: true },
    },
    {
      name: 'emailStatus',
      type: 'text',
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'emailError',
      type: 'textarea',
      admin: { readOnly: true, position: 'sidebar' },
    },
  ],
}
