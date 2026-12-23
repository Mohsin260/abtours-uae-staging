import * as migration_20261121_074209_initial from './20261121_074209_initial';
import * as migration_20261121_080828_phase_04_content_collections from './20261121_080828_phase_04_content_collections';
import * as migration_20261121_090655_holiday_style_destinations from './20261121_090655_holiday_style_destinations';
import * as migration_20261121_092237_phase_05_pages_and_blocks from './20261121_092237_phase_05_pages_and_blocks';
import * as migration_20261121_185121_section_controls_scope from './20261121_185121_section_controls_scope';
import * as migration_20261121_193254_phase_09_clients_and_enquiries from './20261121_193254_phase_09_clients_and_enquiries';
import * as migration_20261121_195702_rate_limit_hits_and_thankyou_default from './20261121_195702_rate_limit_hits_and_thankyou_default';
import * as migration_20261121_200833_phase_10_drafts_seo_redirects from './20261121_200833_phase_10_drafts_seo_redirects';
import * as migration_20261130_083615_phase_12b_activities from './20261130_083615_phase_12b_activities';
import * as migration_20261130_115040_phase_12c_tickets_destinations_details from './20261130_115040_phase_12c_tickets_destinations_details';
import * as migration_20261130_130654_phase_12d_filter_bar from './20261130_130654_phase_12d_filter_bar';
import * as migration_20261130_132749_phase_12e_partners_strip_site_details from './20261130_132749_phase_12e_partners_strip_site_details';
import * as migration_20261130_180524_phase_13_destination_trip_length from './20261130_180524_phase_13_destination_trip_length';
import * as migration_20261201_051229_phase_12f_partners_other_group from './20261201_051229_phase_12f_partners_other_group';
import * as migration_20261203_032621_blob_object_key from './20261203_032621_blob_object_key';
import * as migration_20261205_064332_c7_content_options from './20261205_064332_c7_content_options';
import * as migration_20261211_121819_phase15a_destinations_days_and_form_messages from './20261211_121819_phase15a_destinations_days_and_form_messages';
import * as migration_20261212_134617_phase_20_adventure_outdoor_style from './20261212_134617_phase_20_adventure_outdoor_style';
import * as migration_20261212_135844_phase_21_package_extra_stops from './20261212_135844_phase_21_package_extra_stops';
import * as migration_20261212_141054_phase_22_per_collection_editorial_tables from './20261212_141054_phase_22_per_collection_editorial_tables';
import * as migration_20261216_095041_phase_23_destination_important_notes from './20261216_095041_phase_23_destination_important_notes';
import * as migration_20261217_103316_phase_24_orderable_collections from './20261217_103316_phase_24_orderable_collections';
import * as migration_20261218_070310_phase_29_orderable_testimonials from './20261218_070310_phase_29_orderable_testimonials';
import * as migration_20261221_153345_phase_33_good_to_know_heading from './20261221_153345_phase_33_good_to_know_heading';

export const migrations = [
  {
    up: migration_20261121_074209_initial.up,
    down: migration_20261121_074209_initial.down,
    name: '20261121_074209_initial',
  },
  {
    up: migration_20261121_080828_phase_04_content_collections.up,
    down: migration_20261121_080828_phase_04_content_collections.down,
    name: '20261121_080828_phase_04_content_collections',
  },
  {
    up: migration_20261121_090655_holiday_style_destinations.up,
    down: migration_20261121_090655_holiday_style_destinations.down,
    name: '20261121_090655_holiday_style_destinations',
  },
  {
    up: migration_20261121_092237_phase_05_pages_and_blocks.up,
    down: migration_20261121_092237_phase_05_pages_and_blocks.down,
    name: '20261121_092237_phase_05_pages_and_blocks',
  },
  {
    up: migration_20261121_185121_section_controls_scope.up,
    down: migration_20261121_185121_section_controls_scope.down,
    name: '20261121_185121_section_controls_scope',
  },
  {
    up: migration_20261121_193254_phase_09_clients_and_enquiries.up,
    down: migration_20261121_193254_phase_09_clients_and_enquiries.down,
    name: '20261121_193254_phase_09_clients_and_enquiries',
  },
  {
    up: migration_20261121_195702_rate_limit_hits_and_thankyou_default.up,
    down: migration_20261121_195702_rate_limit_hits_and_thankyou_default.down,
    name: '20261121_195702_rate_limit_hits_and_thankyou_default',
  },
  {
    up: migration_20261121_200833_phase_10_drafts_seo_redirects.up,
    down: migration_20261121_200833_phase_10_drafts_seo_redirects.down,
    name: '20261121_200833_phase_10_drafts_seo_redirects',
  },
  {
    up: migration_20261130_083615_phase_12b_activities.up,
    down: migration_20261130_083615_phase_12b_activities.down,
    name: '20261130_083615_phase_12b_activities',
  },
  {
    up: migration_20261130_115040_phase_12c_tickets_destinations_details.up,
    down: migration_20261130_115040_phase_12c_tickets_destinations_details.down,
    name: '20261130_115040_phase_12c_tickets_destinations_details',
  },
  {
    up: migration_20261130_130654_phase_12d_filter_bar.up,
    down: migration_20261130_130654_phase_12d_filter_bar.down,
    name: '20261130_130654_phase_12d_filter_bar',
  },
  {
    up: migration_20261130_132749_phase_12e_partners_strip_site_details.up,
    down: migration_20261130_132749_phase_12e_partners_strip_site_details.down,
    name: '20261130_132749_phase_12e_partners_strip_site_details',
  },
  {
    up: migration_20261130_180524_phase_13_destination_trip_length.up,
    down: migration_20261130_180524_phase_13_destination_trip_length.down,
    name: '20261130_180524_phase_13_destination_trip_length',
  },
  {
    up: migration_20261201_051229_phase_12f_partners_other_group.up,
    down: migration_20261201_051229_phase_12f_partners_other_group.down,
    name: '20261201_051229_phase_12f_partners_other_group',
  },
  {
    up: migration_20261203_032621_blob_object_key.up,
    down: migration_20261203_032621_blob_object_key.down,
    name: '20261203_032621_blob_object_key',
  },
  {
    up: migration_20261205_064332_c7_content_options.up,
    down: migration_20261205_064332_c7_content_options.down,
    name: '20261205_064332_c7_content_options',
  },
  {
    up: migration_20261211_121819_phase15a_destinations_days_and_form_messages.up,
    down: migration_20261211_121819_phase15a_destinations_days_and_form_messages.down,
    name: '20261211_121819_phase15a_destinations_days_and_form_messages',
  },
  {
    up: migration_20261212_134617_phase_20_adventure_outdoor_style.up,
    down: migration_20261212_134617_phase_20_adventure_outdoor_style.down,
    name: '20261212_134617_phase_20_adventure_outdoor_style',
  },
  {
    up: migration_20261212_135844_phase_21_package_extra_stops.up,
    down: migration_20261212_135844_phase_21_package_extra_stops.down,
    name: '20261212_135844_phase_21_package_extra_stops',
  },
  {
    up: migration_20261212_141054_phase_22_per_collection_editorial_tables.up,
    down: migration_20261212_141054_phase_22_per_collection_editorial_tables.down,
    name: '20261212_141054_phase_22_per_collection_editorial_tables',
  },
  {
    up: migration_20261216_095041_phase_23_destination_important_notes.up,
    down: migration_20261216_095041_phase_23_destination_important_notes.down,
    name: '20261216_095041_phase_23_destination_important_notes',
  },
  {
    up: migration_20261217_103316_phase_24_orderable_collections.up,
    down: migration_20261217_103316_phase_24_orderable_collections.down,
    name: '20261217_103316_phase_24_orderable_collections',
  },
  {
    up: migration_20261218_070310_phase_29_orderable_testimonials.up,
    down: migration_20261218_070310_phase_29_orderable_testimonials.down,
    name: '20261218_070310_phase_29_orderable_testimonials',
  },
  {
    up: migration_20261221_153345_phase_33_good_to_know_heading.up,
    down: migration_20261221_153345_phase_33_good_to_know_heading.down,
    name: '20261221_153345_phase_33_good_to_know_heading'
  },
];
