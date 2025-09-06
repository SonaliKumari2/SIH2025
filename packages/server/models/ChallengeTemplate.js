const mongoose = require('mongoose');

const ALLOWED_CATEGORIES = ['waste', 'water', 'energy', 'biodiversity'];
const ALLOWED_REGIONS = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
];

const challengeTemplateSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, required: true, trim: true },
    category: { type: String, required: true, enum: ALLOWED_CATEGORIES },
    points: { type: Number, required: true, min: 0 },
    requiresProof: { type: Boolean, default: false },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'School',
      default: null,
    },
    region: { type: String, enum: ALLOWED_REGIONS, default: null },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

challengeTemplateSchema.index({ category: 1, active: 1 });
challengeTemplateSchema.index({ createdBy: 1 });
challengeTemplateSchema.index({ schoolId: 1 });

const ChallengeTemplate = mongoose.model(
  'ChallengeTemplate',
  challengeTemplateSchema
);

module.exports = { ChallengeTemplate, ALLOWED_CATEGORIES, ALLOWED_REGIONS };
